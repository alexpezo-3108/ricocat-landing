import { products, STAGES, FORMATS, labelOf } from '../data/products.js';
import { storesFor, STORES } from '../data/stores.js';
import { PORTFOLIO, GENERAL_WTB, UTM, VARIANTS } from '../data/portfolio.js';
import { track } from './track.js';
const trackEv = track;

/**
 * Selector "Dónde comprar": un único <dialog> reutilizable.
 * Desktop (≥48em): modal centrado. Mobile: pantalla completa tipo sheet, cerrable con el "atrás" del sistema.
 * Se abre con los eventos `ricocat:where-to-buy` (tienda: { product, trigger }) y `stores:open` (etapas: { flavor }).
 */

// Rutas de public/ ('/stores/…'): en el build se sirven desde la raíz; en la vista previa (sin bundler) desde public/
const publicUrl = (p) => (!p || !p.startsWith('/') ? p : import.meta.env ? `${import.meta.env.BASE_URL}${p.slice(1)}` : `public${p}`);

const desktop = matchMedia('(min-width: 48em)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function imageResolver() {
  const store = document.querySelector('[data-store]');
  const map = JSON.parse(store?.querySelector('[data-store-images]')?.textContent || '{}');
  const base = store?.dataset.imgBase || '';
  return (file) => map[file] ?? base + file;
}

export function initWhereToBuy() {
  const dialog = document.querySelector('[data-wtb]');
  if (!dialog) return;
  const panel = dialog.querySelector('[data-wtb-panel]');
  // El scroll suave (Lenis) no debe capturar la rueda/touch dentro del popup
  dialog.setAttribute('data-lenis-prevent', '');
  const media = dialog.querySelector('[data-wtb-media]');
  const img = dialog.querySelector('[data-wtb-img]');
  const list = dialog.querySelector('[data-wtb-list]');
  const rowProto = dialog.querySelector('[data-wtb-row]'); // prototipo oculto de fila
  const srcOf = imageResolver();
  let trigger = null;
  let keepScroll = false; // al elegir sabor no se reinicia el scroll del popup
  let pushed = false;
  let closing = false;

  function fill(product) {
    dialog.style.setProperty('--card-tint', `var(--${product.palette}-200)`);
    dialog.style.setProperty('--card-accent', `var(--${product.palette}-600)`);
    const size = product.showPresentation ? ` · ${product.presentation}` : '';
    dialog.querySelector('[data-wtb-tag]').textContent = product.tagLabel || `${labelOf(STAGES, product.stage)} · ${labelOf(FORMATS, product.format)}`;
    dialog.querySelector('[data-wtb-name]').textContent = product.name + size;
    const nextSrc = product.image?.startsWith('/') ? publicUrl(product.image) : srcOf(product.image);
    if (img.getAttribute('src') !== nextSrc) img.src = nextSrc;
    img.alt = `Ricocat ${product.name}${size.replace(' · ', ', ')}`;
    const found = shuffle(storesFor(product));
    if (!found.length) {
      const li = document.createElement('li');
      li.className = 'wtb__empty';
      li.textContent = 'Pronto estará disponible en tiendas online. Pregunta por él en tu tienda o pet shop de confianza.';
      list.replaceChildren(li);
      list.scrollTop = 0;
      dialog.scrollTop = 0;
      return;
    }
    list.replaceChildren(...found.map((s, i) => {
      const li = rowProto.cloneNode(true);
      li.removeAttribute('data-wtb-row');
      const a = li.querySelector('a');
      a.href = withUtm(s.url, product.id);
      a.target = '_blank'; a.rel = 'noopener';
      a.dataset.storeId = s.id; a.dataset.productId = product.id || '';
      a.style.setProperty('--i', i);
      li.querySelector('[data-wtb-store-name]').textContent = s.name;
      li.querySelector('[data-wtb-store-type]').textContent = s.type;
      if (s.logo) {
        const logo = li.querySelector('[data-wtb-logo]');
        logo.textContent = '';
        logo.append(Object.assign(new Image(192, 192), { src: publicUrl(s.logo), alt: '', decoding: 'async' }));
      }
      return li;
    }));
    list.scrollTop = 0;
    if (!keepScroll) dialog.scrollTop = 0;
    keepScroll = false;
  }

  function lockScroll(on) {
    const root = document.documentElement;
    if (on) {
      const sw = innerWidth - root.clientWidth;
      root.style.setProperty('--scrollbar-comp', `${sw}px`);
      root.classList.add('is-locked');
    } else {
      root.classList.remove('is-locked');
      root.style.removeProperty('--scrollbar-comp');
    }
  }

  function focusClose() {
    const btn = [...dialog.querySelectorAll('[data-wtb-close]')].find((b) => b.offsetParent);
    btn?.focus({ preventScroll: true });
  }

  function show() {
    closing = false;
    dialog.classList.remove('is-closing');
    dialog.classList.add('is-opening');
    lockScroll(true);
    window.__lenis?.stop();
    dialog.showModal();
    focusClose();
    // El foco inicial de showModal() hace scroll hacia el botón mientras la hoja aún está abajo: volver arriba
    const toTop = () => { dialog.scrollTop = 0; };
    toTop();
    requestAnimationFrame(toTop);
    panel.addEventListener('animationend', function done(e) {
      if (e.target !== panel) return;
      panel.removeEventListener('animationend', done);
      dialog.classList.remove('is-opening');
    });
    if (!desktop.matches) {
      history.pushState({ wtb: true }, '');
      pushed = true;
    }
  }

  // La foto "viaja" desde su tarjeta hasta el modal. El clon vuela DENTRO del diálogo (capa superior), así va
  // siempre por delante; el panel solo aparece con fundido para que el destino no se mueva y la foto no vibre.
  async function fly(sourceImg) {
    const from = sourceImg.getBoundingClientRect(); // origen: se mide antes de que cambie nada
    if (!from.width) return;
    const cs = getComputedStyle(dialog);
    const rawDur = cs.getPropertyValue('--wtb-dur-vt').trim();
    const dur = (parseFloat(rawDur) || 480) * (/ms$/.test(rawDur) || !rawDur ? 1 : 1000);
    const ease = cs.getPropertyValue('--wtb-ease-vt').trim() || 'cubic-bezier(0.22, 1, 0.36, 1)';
    // El clon aparece YA en la tarjeta (sin hueco) y desde ahí viaja: nunca desaparece la foto
    const clone = new Image();
    clone.src = sourceImg.currentSrc || sourceImg.src;
    clone.alt = '';
    clone.setAttribute('aria-hidden', 'true');
    Object.assign(clone.style, {
      position: 'fixed', left: '0px', top: '0px', width: `${from.width}px`, height: `${from.height}px`,
      objectFit: 'contain', objectPosition: getComputedStyle(sourceImg).objectPosition, margin: '0', zIndex: '10',
      pointerEvents: 'none', transformOrigin: '50% 50%', willChange: 'transform',
    });
    dialog.append(clone);
    // Si algún ancestro crea su propio bloque contenedor (transform, filtros), compensar su desplazamiento
    const o = clone.getBoundingClientRect();
    const place = (r) => { clone.style.left = `${r.left - o.left}px`; clone.style.top = `${r.top - o.top}px`; clone.style.width = `${r.width}px`; clone.style.height = `${r.height}px`; };
    place(from);
    img.style.opacity = '0';
    sourceImg.style.opacity = '0';
    const cleanup = () => { img.style.opacity = ''; sourceImg.style.opacity = ''; clone.remove(); };
    // Destino: esperar a que la foto del modal tenga su tamaño real y el layout esté asentado
    await (img.decode?.() ?? Promise.resolve()).catch(() => {});
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const to = img.getBoundingClientRect();
    if (!to.width || !dialog.open) return cleanup();
    clone.style.objectPosition = getComputedStyle(img).objectPosition;
    const k = Math.min(from.width / to.width, from.height / to.height);
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    place(to); // mismo cuadro que la foto del modal; la animación arranca exactamente donde estaba el clon
    clone.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: 'none' }],
      { duration: dur, easing: ease, fill: 'both' },
    ).finished.then(cleanup, cleanup);
  }

  function open(product, from, sourceImg) {
    if (!product || dialog.open) return;
    trigger = from;
    fill(product);
    const canFly = sourceImg && !reduced.matches && sourceImg.getBoundingClientRect().width;
    dialog.classList.toggle('is-fly', !!canFly);
    show();
    if (canFly) fly(sourceImg);
  }

  function finishClose() {
    dialog.classList.remove('is-closing', 'is-opening', 'is-fly');
    dialog.close();
    lockScroll(false);
    window.__lenis?.start();
    closing = false;
    trigger?.focus({ preventScroll: true });
  }

  function close() {
    if (!dialog.open || closing) return;
    closing = true;
    if (pushed) { pushed = false; history.back(); }
    if (reduced.matches) return finishClose();
    dialog.classList.remove('is-opening');
    dialog.classList.add('is-closing');
    let done = false;
    const end = () => { if (!done) { done = true; finishClose(); } };
    panel.addEventListener('animationend', function onEnd(e) {
      if (e.target !== panel) return;
      panel.removeEventListener('animationend', onEnd);
      end();
    });
    setTimeout(end, 800);
  }

  // Clic en una tienda: evento (producto + tienda)
  list.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-store-id]');
    if (a) track('wtb_store_click', { product_id: a.dataset.productId, product_name: dialog.querySelector('[data-wtb-name]').textContent, store_id: a.dataset.storeId });
  });
  // Carril "Productos": modal filtrado al producto (o general si no tiene tiendas)
  // Paso "elige sabor / presentación" (solo productos con VARIANTS). Se crea una vez dentro del panel.
  const pick = document.createElement('div');
  pick.className = 'wtb__pick'; pick.hidden = true;
  pick.innerHTML = '<p class="wtb__pick-label" data-pick-step>Elige el sabor</p><div class="wtb__chips" role="group" aria-label="Sabores" data-pick-flavors></div>'
    + '<p class="wtb__pick-label" data-pick-pres-label hidden>Elige la presentación</p><div class="wtb__chips" role="group" aria-label="Presentación" data-pick-pres hidden></div>';
  dialog.querySelector('.wtb__title')?.before(pick);
  const flavorsEl = pick.querySelector('[data-pick-flavors]'), presEl = pick.querySelector('[data-pick-pres]'), presLabel = pick.querySelector('[data-pick-pres-label]');
  const chip = (label, on) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wtb__chip'; b.textContent = label; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', on); return b; };
  const press = (group, btn) => group.querySelectorAll('.wtb__chip').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  const setPicking = (on) => { dialog.classList.toggle('is-picking', on); };
  function showVersion(p, v, o) {
    const base = toWtb(p);
    const stores = Object.entries(o.links || {}).filter(([, url]) => url).map(([id, url]) => ({ id, url }));
    const prod = { ...base, id: `${p.id}-${v.id}-${o.id}`, name: `${p.name} · ${v.name}`, tagLabel: `${v.stage} · ${o.label}`, image: o.img || p.img, stores };
    keepScroll = true;
    fill(storesFor(prod).length ? prod : { ...prod, stores: toWtb(GENERAL_WTB).stores });
    setPicking(false);
    // Llevar suave a las tiendas (sin perder de vista el sabor elegido)
    requestAnimationFrame(() => {
      const title = dialog.querySelector('.wtb__title');
      const sc = [dialog, panel].find((el) => el && el.scrollHeight > el.clientHeight + 4);
      if (title && sc) sc.scrollTo({ top: Math.max(0, title.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 72), behavior: reduced.matches ? 'auto' : 'smooth' });
    });
    trackEv('wtb_variant_select', { product_id: p.id, variant: v.id, presentation: o.id });
  }
  // Vista previa de la versión elegida: imagen + etiqueta de etapa con transición suave
  let swapToken = 0;
  function previewVersion(p, v, o) {
    const src = publicUrl(o.img || p.img), tag = `${v.stage} · ${o.label}`;
    dialog.querySelector('[data-wtb-tag]').textContent = tag;
    dialog.querySelector('[data-wtb-name]').textContent = `${p.name} · ${v.name}`;
    if (img.getAttribute('src') === src) return;
    const t = ++swapToken;
    const next = new Image(); next.src = src;
    const fadeOut = reduced.matches ? null : img.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
    Promise.all([fadeOut?.finished, next.decode?.().catch(() => {})]).then(() => {
      if (t !== swapToken) return;
      img.src = src; img.alt = `Ricocat ${p.name} ${v.name}, ${o.label}`;
      fadeOut?.cancel();
      if (!reduced.matches) img.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  }
  function startPick(p) {
    const vs = VARIANTS[p.id];
    flavorsEl.replaceChildren(...vs.map((v) => {
      const b = chip(v.name, () => {
        press(flavorsEl, b);
        previewVersion(p, v, v.options[0]);
        if (v.options.length === 1) { presEl.hidden = presLabel.hidden = true; return showVersion(p, v, v.options[0]); }
        presEl.replaceChildren(...v.options.map((o) => { const pb = chip(o.label, () => { press(presEl, pb); previewVersion(p, v, o); showVersion(p, v, o); }); return pb; }));
        presEl.hidden = presLabel.hidden = false;
        setPicking(true);
      });
      return b;
    }));
    presEl.hidden = presLabel.hidden = true;
    pick.hidden = false;
    setPicking(true);
  }
  document.addEventListener('ricocat:buy', (e) => {
    const { id, trigger: from } = e.detail;
    const p = PORTFOLIO.find((x) => x.id === id);
    if (p && VARIANTS[p.id]) {
      const base = toWtb(p);
      open({ ...base, stores: [] }, from); // sin animación de vuelo
      dialog.querySelector('[data-wtb-name]').textContent = p.name;
      startPick(p);
      return;
    }
    pick.hidden = true; setPicking(false);
    const prod = toWtb(p);
    open(storesFor(prod).length ? prod : toWtb(GENERAL_WTB), from);
  });
  document.addEventListener('ricocat:where-to-buy-general', (e) => open(toWtb(GENERAL_WTB), e.detail?.trigger));

  dialog.querySelectorAll('[data-wtb-close]').forEach((b) => b.addEventListener('click', close));
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog && desktop.matches) close(); });
  addEventListener('popstate', () => { if (pushed && dialog.open) { pushed = false; close(); } });

  document.addEventListener('ricocat:where-to-buy', (e) => {
    const { product, trigger: from } = e.detail;
    open(product, from, from?.closest('.product')?.querySelector('.product__img'));
  });
  document.addEventListener('stores:open', (e) => {
    const product = products.find((p) => p.flavorId === e.detail.flavor);
    const from = e.target;
    const art = from.closest('[data-stage]')?.querySelector('[data-flavor][data-active="true"] .stage__item--bag');
    open(product, from, art);
  });
}

/** Fisher–Yates: orden distinto en cada apertura, para no favorecer a ninguna tienda. */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Producto del carril → formato del modal (stores: [{ id, url }], solo tiendas con link). */
function toWtb(p) {
  if (!p) return null;
  return {
    id: p.id, name: p.name, image: p.img, palette: p.color,
    tagLabel: p.tagLabel || [p.tag, { bag: 'Seco', can: 'Húmedo', pouch: 'Húmedo' }[p.kind]].filter(Boolean).join(' · '),
    stores: Object.entries(p.links || {}).filter(([, url]) => url).map(([id, url]) => ({ id, url })),
  };
}
/** Agrega UTM a links reales (no a los pendientes '#'). */
function withUtm(url, productId) {
  if (!url || url === '#') return '#';
  try {
    const u = new URL(url);
    Object.entries(UTM).forEach(([k, v]) => u.searchParams.set(k, v));
    if (productId) u.searchParams.set('utm_content', productId);
    return u.href;
  } catch { return url; }
}
