import { track as trackEv } from './track.js';
// Productos: el scroll vertical mueve las cards en horizontal (sección sticky). Swipe en touch, card activa al centro.
export const PRAIL = { holdMobile: 0, lineFast: 0.75, stripes: 0.35, title: 0.012, hold: 0 }; // velocidades relativas a las cards; hold: pantallas de scroll sin mover las cards

export function initProductsRail(root = document) {
  root.querySelectorAll('[data-prail]').forEach(setup);
}

function setup(sec) {
  if (sec.dataset.prailReady) return; sec.dataset.prailReady = '1';
  const track = sec.querySelector('[data-prail-track]');
  const stripes = sec.querySelector('[data-prail-stripes]');
  const title = sec.querySelector('[data-prail-title]');
  const cards = [...sec.querySelectorAll('[data-prail-card]')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cards[0]?.classList.add('is-active'); return; }
  title.dataset.text = title.textContent.trim();
  cards.forEach((c, i) => c.style.setProperty('--i', Math.min(i, 4)));
  if (sec.getBoundingClientRect().top > innerHeight * 0.6) {
    sec.classList.add('prail--anim');
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { io.disconnect(); requestAnimationFrame(() => sec.classList.add('is-in')); setTimeout(() => sec.classList.add('is-done'), 1700); }
    }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(sec);
  }
  let hold = 0, travel = 0, vw = 0, vh = 0, centers = [], raf = 0, visible = false, active = -1, lastW = 0;

  const measure = () => {
    vw = document.documentElement.clientWidth; vh = innerHeight;
    travel = Math.max(0, track.scrollWidth - vw);
    centers = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
    hold = Math.round(vh * (matchMedia('(max-width: 47.99em)').matches ? PRAIL.holdMobile : PRAIL.hold));
    const h = (vh + hold + travel) + 'px';
    if (sec.style.height !== h) {
      const first = !sec.style.height; sec.style.height = h;
      // la altura cambió: recalcula Lenis y los ScrollTrigger de las secciones siguientes (si no, saltan al llegar)
      if (!first) { window.__lenis?.resize?.(); requestAnimationFrame(() => dispatchEvent(new Event('resize'))); }
    }
    lastW = vw; tick();
  };
  const tick = () => {
    const r = sec.getBoundingClientRect(), top = r.top;
    if (top > vh || r.bottom < 0) return;
    const p = travel ? Math.min(1, Math.max(0, (-top - hold) / travel)) : 0;
    const x = -travel * p;
    track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    stripes.style.transform = 'translate3d(' + (x * PRAIL.stripes).toFixed(1) + 'px,0,0)';
    title.style.transform = 'translate3d(' + (x * PRAIL.title).toFixed(1) + 'px,0,0)';
    // líneas = barra de progreso: su borde derecho en pantalla va de PRAIL.lineStart·vw a 100vw según el avance
    // línea 1 más rápida que la 2 (llegan al borde al 75% y al 100% del avance); arrancan en 0
    const off = -x * PRAIL.stripes;
    const e1 = vw * Math.min(1, p / PRAIL.lineFast) + off, e2 = vw * p + off;

    // card activa según el avance: recorre todas, de la primera a la última (la última nunca llega al centro)
    const best = Math.min(cards.length - 1, Math.round(p * (cards.length - 1)));
    if (best !== active) { cards[active]?.classList.remove('is-active'); cards[best].classList.add('is-active'); active = best; }
    // Alimentos: aparecen según cada card se acerca al centro del avance (0 lejos → 1 al centro). Una vez dentro, se quedan.
    const pos = p * (cards.length - 1);
    cards.forEach((c, i) => {
      const n = Math.max(0, Math.min(1, 1.6 - Math.abs(pos - i) * 1.1));
      const prev = +c.dataset.near || 0;
      const v = i < pos - 0.4 ? 1 : (i <= pos ? Math.max(prev, n) : n); // cards ya pasadas: siempre completas (aunque el scroll salte)
      if (Math.abs(v - prev) > 0.004) { c.dataset.near = v.toFixed(3); c.style.setProperty('--near', v.toFixed(3)); }
    });
  };
  // Sincronizado con el scroll (Lenis o nativo) en el mismo frame: sin desfase ni tirones
  const onScroll = () => tick();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) tick(); }).observe(sec);
  addEventListener('scroll', onScroll, { passive: true });
  const hookLenis = () => { if (window.__lenis) { window.__lenis.on('scroll', onScroll); return true; } };
  if (!hookLenis()) { let tries = 0; const iv = setInterval(() => { if (hookLenis() || ++tries > 40) clearInterval(iv); }, 250); }
  addEventListener('resize', () => { if (document.documentElement.clientWidth !== lastW) measure(); });
  addEventListener('load', measure, { once: true });
  document.fonts?.ready.then(measure);
  measure();

  // Tocar una card lateral la lleva al centro; "Comprar" (solo en la activa) abre el modal filtrado
  const goTo = (i) => {
    const y = sec.getBoundingClientRect().top + scrollY + hold + travel * (i / Math.max(1, cards.length - 1));
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 0.9 }); else scrollTo({ top: y, behavior: 'smooth' });
  };
  track.addEventListener('click', (e) => {
    const card = e.target.closest('[data-prail-card]');
    if (!card) return;
    const i = cards.indexOf(card);
    const buy = e.target.closest('[data-prail-buy]');
    if (!buy && i !== active) { goTo(i); return; }
    if (buy) {
      const name = card.querySelector('.prail__name')?.textContent.trim();
      trackEv('prail_buy_click', { product_id: card.dataset.id, product_name: name });
      document.dispatchEvent(new CustomEvent('ricocat:buy', { detail: { id: card.dataset.id, trigger: buy, sourceImg: card.querySelector('.prail__product') } }));
    }
  });

  // Swipe horizontal (touch): convierte el arrastre en scroll vertical equivalente.
  let sx = null, sy = 0, lock = null;
  track.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; lock = null; }, { passive: true });
  track.addEventListener('touchmove', (e) => {
    if (sx == null) return;
    const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (!lock) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
    if (lock === 'x') { window.scrollBy(0, -dx * 1.4); sx = t.clientX; sy = t.clientY; }
  }, { passive: true });
  track.addEventListener('touchend', () => { sx = null; }, { passive: true });
}
