// Hero v2: escala del escenario, entrada (zoom out de cámara + productos que crecen sobre sus podios) y brillo ocasional.
// Portado de "Ricocat Hero v2.dc.html". Tiempos y curvas en HERO_V2.
export const HERO_V2 = {
  cam: 1.6,                 // escala inicial de la cámara (zoom out → 1)
  camDur: 2000,
  camEase: 'cubic-bezier(.33,0,.15,1)',
  decodeMax: 2500,          // ms máx. esperando imágenes antes de arrancar igual
  shineFirst: 2300,         // ms: primer brillo (bolsa central)
  shineEvery: [1700, 3000], // ms entre brillos
  breakpoint: 768,
};

export function initHeroV2() {
  document.documentElement.classList.add('hero-v2');
  const root = document.getElementById('hero-v2');
  if (!root) return;
  const C = HERO_V2;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let anims = [], shineT = 0, lastShine = -1, lastM = null;

  function layout() {
    const W = root.clientWidth, H = root.clientHeight;
    const m = W < C.breakpoint;
    const bw = m ? 440 : 1440, bh = 900;
    const s = m ? Math.min(W / bw, H / bh) : Math.min(W / bw, H / bh);
    root.style.setProperty('--s', s);
    root.style.setProperty('--extf', Math.max(0, (W / s - bw) / 2) + 4 + 'px');
    const sc = s * 0.84;
    root.style.setProperty('--ext', Math.max(0, (W / sc - bw) / 2) + 4 + 'px');
    root.style.setProperty('--exty', Math.max(0, (H / sc - bh) / 2) + 4 + 'px');
    root.style.setProperty('--extb', Math.max(0, H / sc - bh) + 4 + 'px');
    return m;
  }

  function shine(idx) {
    if (reduced()) return;
    const bags = [...root.querySelectorAll('[data-bag]')].filter((b) => b.offsetParent);
    if (!bags.length) return;
    let i = idx ?? Math.floor(Math.random() * bags.length);
    if (idx == null && bags.length > 1 && i === lastShine) i = (i + 1 + Math.floor(Math.random() * (bags.length - 1))) % bags.length;
    lastShine = i;
    const band = bags[i]?.querySelector('[data-shine] > div');
    band?.animate([{ opacity: 1, transform: 'translate(0, 20%)' }, { opacity: 1, transform: 'translate(440%, -20%)' }], { duration: 1200, easing: 'cubic-bezier(.45,0,.55,1)' });
  }
  function loopShine() {
    clearTimeout(shineT);
    const [a, b] = C.shineEvery;
    shineT = setTimeout(() => { if (!document.hidden && inView) shine(); loopShine(); }, a + Math.random() * (b - a));
  }

  function intro(skip) {
    anims.forEach((a) => a.cancel());
    anims = [];
    clearTimeout(shineT);
    if (skip || reduced()) { loopShine(); return; }
    const q = (k) => [...root.querySelectorAll(`[data-a="${k}"]`)];
    const E = { out: 'cubic-bezier(.22,1,.36,1)', inOut: 'cubic-bezier(.65,0,.35,1)' };
    const run = (k, frames, delay, dur, easing = E.out) => q(k).forEach((el) => anims.push(el.animate(frames, { delay, duration: dur, easing, fill: 'backwards' })));
    const fade = [{ opacity: 0 }, { opacity: 1 }];
    const grow = [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }];
    // 1) Cámara: zoom out central. --cam registrado: la escala real es --s × --cam, sin saltos al terminar.
    try { CSS.registerProperty({ name: '--cam', syntax: '<number>', inherits: false, initialValue: '1' }); } catch (e) {}
    root.querySelectorAll('[data-stage]').forEach((el) => anims.push(el.animate([{ '--cam': C.cam }, { '--cam': 1 }], { duration: C.camDur, easing: C.camEase, fill: 'backwards' })));
    run('fondo', fade, 0, 600, 'ease-out');
    run('floor', fade, 0, 600, 'ease-out');
    run('halo', fade, 200, 1100, 'ease-out');
    run('st-l', grow, 120, 800, E.inOut);
    run('st-r', grow, 200, 800, E.inOut);
    run('st-1', grow, 300, 850, E.inOut);
    run('st-2', grow, 380, 850, E.inOut);
    run('logo', [{ opacity: 0, transform: 'scale(.82)' }, { opacity: 1, transform: 'scale(1.05)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], 380, 750);
    // 2) Productos: escala 0 → 100 desde la base, sobre su podio, mientras la cámara se aleja
    const pop = [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1.08)', offset: 0.62 }, { opacity: 1, transform: 'scale(.98)', offset: 0.82 }, { opacity: 1, transform: 'scale(1)' }];
    const sh = [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'none' }];
    run('bag-c', pop, 450, 900); run('sh-c', sh, 450, 750);
    run('bag-l', pop, 620, 900); run('sh-l', sh, 620, 750);
    run('bag-r', pop, 740, 900); run('sh-r', sh, 740, 750);
    run('lata', pop, 900, 800); run('sh-lata', sh, 900, 650);
    run('pouch', pop, 1000, 800); run('sh-pouch', sh, 1000, 650);
    // 3) Texto, CTA, nav y beneficios
    const up = [{ opacity: 0, transform: 'translateY(22px)', clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' }];
    run('t1', up, 1650, 550);
    run('t2', up, 1730, 550);
    run('cta', [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.65 }, { opacity: 1, transform: 'scale(1)' }], 1850, 550);
    run('nav', [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], 1700, 600);
    const m = root.clientWidth < C.breakpoint;
    ['b1', 'b2', 'b3'].forEach((k, i) => run(k, [{ opacity: 0, transform: m ? 'translateY(16px)' : 'translateX(18px)' }, { opacity: 1, transform: 'none' }], 1950 + i * 80, 550));
    shineT = setTimeout(() => { shine(1); loopShine(); }, C.shineFirst);
  }

  let inView = true;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(root);

  lastM = layout();
  let lastW = innerWidth;
  addEventListener('resize', () => {
    const m = layout();
    if (m !== lastM) { lastM = m; intro(true); }
    lastW = innerWidth;
  }, { passive: true });

  // Arranca cuando las imágenes del escenario visible están decodificadas (máx. decodeMax)
  root.dataset.wait = '';
  const stage = root.querySelector(lastM ? '[data-stage="m"]' : '[data-stage="d"]');
  const imgs = [...(stage?.querySelectorAll('img') || [])];
  const ready = Promise.all(imgs.map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
  Promise.race([ready, new Promise((r) => setTimeout(r, C.decodeMax))]).then(() => {
    delete root.dataset.wait;
    requestAnimationFrame(() => intro());
  });
}
