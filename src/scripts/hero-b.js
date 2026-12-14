/** Hero B (versión publicada). Lógica portada tal cual desde "Ricocat Hero B.dc.html", con un mini runtime en vez del de la vista previa. */
class DCLogic {
  constructor(props) { this.props = props || {}; }
  setState(u, cb) {
    const next = typeof u === 'function' ? u(this.state, this.props) : u;
    this.state = { ...this.state, ...next };
    const m = !!this.state.mobile;
    document.querySelectorAll('[data-hb-disp="d"]').forEach((el) => { el.style.display = m ? 'none' : 'block'; });
    document.querySelectorAll('[data-hb-disp="m"]').forEach((el) => { el.style.display = m ? 'block' : 'none'; });
    if (cb) cb();
  }
}
class Component extends DCLogic {
  rootRef = Object.assign((el) => {
    this.rootRef.current = el;
    if (el && el !== this._root) requestAnimationFrame(() => { if (el.isConnected && el !== this._root) this._init(); });
  }, { current: null });
  anims = [];
  offs = [];
  state = { mobile: false };
  // Motion (ajustable)
  M = {
    pre: { kib: { count: 70, countMobile: 34, start: 0.25, dur: 2600, fall: 650, ranges: [[0.3, 0.62], [0.3, 0.62], [0.5, 0.82], [0.05, 0.3]],
      srcs: ['/hb-assets/images/croqueta-pez.png', '/hb-assets/images/croqueta-triangulo.png', '/hb-assets/images/croqueta-cruz.png', '/hb-assets/images/croqueta-corazon.png', '/hb-assets/images/croqueta-redonda.png'] },
      dur: 1900, hold: 180, exit: 850, logo: 420, ranges: [[0.2, 0.55], [0.2, 0.55], [0.45, 0.8], [0.65, 1]], cols: { delay: [60, 0, 150, 30, 110], dur: [720, 820, 680, 780, 700] } }, // cols: salida de la cortina (ms por columna)
    food: { dur: 750, skew: 25, glow: 0.7 }, // cambio de plato: duración del barrido, inclinación (%), intensidad del resplandor
    doodle: { at: 2500, draw: 650, gap: 250 }, // flecha dibujada a mano: inicio, trazo por flecha, desfase
    shine: { every: 4200, sweep: 1100, stagger: 350 }, // brillo diagonal en bolsa y lata: ciclo, duración del barrido, desfase // cambio de comida en el plato // preloader: progreso, pausa al 100%, salida, vuelta de marquesina
    cam: { base: 1400, dur: 2800, bg: 1.18, scene: 1.3, sceneY: 14, ox: 0.58, oy: 0.85 }, // dolly out
    bg: { blurAt: 350, blurDur: 700, blur: 8, noise: 0.6 },
    title: { chain: 0.7, at: 950, dx: 64, step: 100, t1: 450, t2: 550, t3: 450, heartAt: 1450, heartDur: 420 },
    cta: { afterHeart: -100, at: 1650, dur: 450, ring: 14000, ringHover: 6000, seal: 12000, shine: 3200, pulse: 2000, pulseGap: 350, pulseScale: 1.55 },
    lerp: 0.04,
    pop: { bolsa: 450, lata: 600, dur: 600, over: 1.08 }, // productos: escala 0 → 1.08 → 1 desde su base
    nav: { afterCta: 150, at: 1750, dur: 500 },
    ease: { soft: 'cubic-bezier(.22,1,.36,1)' },
  };
  _el() { const r = this.rootRef.current; return r && r.isConnected ? r : document.getElementById('hero-b'); }
  // flechas doodle: señalan bolsa y luego lata, de vez en cuando (posiciones en unidades de la escena)
  doodles() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const SPOTS = { d: [{ x: 1094, y: 308, w: 124, flip: false, rot: 8 }, { x: 1426, y: 706, w: 115, flip: true, rot: -6 }],
                    m: [{ x: 142, y: 389, w: 68, flip: false, rot: 6 }, { x: 318, y: 622, w: 62, flip: true, rot: -4 }] };
    const PATH = 'M6 72 C 28 78, 50 70, 58 54 C 66 38, 58 20, 45 25 C 32 30, 38 54, 62 58 C 82 61, 98 48, 110 30';
    const HEAD = 'M97 29 L111 29 L108 43';
    const run = (i) => {
      if (this._doodleStop) return;
      const h = [...document.querySelectorAll('[data-hero]')].find((e) => e.offsetParent !== null || getComputedStyle(e).display !== 'none');
      const sc = h && h.querySelector('[data-l="scene"]');
      const rr = h && h.getBoundingClientRect();
      if (!sc || rr.bottom < 80 || document.hidden) { this.doodleN = setTimeout(() => run(0), 4000); return; }
      const p = SPOTS[h.dataset.hero === 'm' ? 'm' : 'd'][i];
      const wrap = document.createElement('div');
      wrap.setAttribute('aria-hidden', 'true'); wrap.setAttribute('data-doodle-arrow', '');
      wrap.style.cssText = `position:absolute;left:${p.x}px;top:${p.y}px;width:${p.w}px;pointer-events:none;z-index:5;transform:rotate(${p.rot}deg)${p.flip ? ' scaleX(-1)' : ''};filter:drop-shadow(0 2px 4px rgba(30,20,10,.35));`;
      wrap.innerHTML = `<svg viewBox="0 0 120 90" style="display:block;width:100%;height:auto;overflow:visible" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="${PATH}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path d="${HEAD}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`;
      sc.appendChild(wrap);
      const [body, head] = wrap.querySelectorAll('path');
      body.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
      head.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 120, delay: 395, easing: 'ease-out', fill: 'forwards' });
      // se desdibuja: primero la punta, luego el trazo desde la cola hacia la punta
      head.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], { duration: 90, delay: 1000, easing: 'ease-in', fill: 'forwards' });
      const out = body.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], { duration: 280, delay: 1020, easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'forwards' });
      out.onfinish = () => wrap.remove();
      this.doodleN = setTimeout(() => run(i ? 0 : 1), i ? 9000 : 1000);
    };
    run(0);
  }
  componentDidMount() {
    this._init();
    // el runtime puede reemplazar los nodos tras montar: vigilar y re-inicializar
    // arranque robusto: reintenta hasta que el escenario visible tenga escala aplicada
    this._watch = setInterval(() => {
      const r = this._el();
      if (!r || !r.isConnected || !r.getBoundingClientRect().width) return;
      const vis = [...r.querySelectorAll('[data-hero]')].find((h) => h.offsetWidth > 0);
      const ok = r === this._root && vis && vis.style.getPropertyValue('--s');
      if (!ok) { try { this._init(); this.fit(); this.play(); } catch (e) { console.error('hero init', e); } }
    }, 200);
  }
  _teardown() {
    cancelAnimationFrame(this.raf); this.offs.forEach((f) => f()); this.offs = [];
    this.anims.forEach((a) => a.cancel()); this.anims = [];
  }
  _init() {
    const root = this._el();
    if (!root || !root.isConnected) return;
    this._teardown();
    this._root = root;
    const mq = matchMedia('(max-width: 767px)');
    const onMq = () => this.setState({ mobile: mq.matches }, () => { this.fit(); this.play(); });
    mq.addEventListener('change', onMq);
    const ro = new ResizeObserver(() => {
      const m = this._el().getBoundingClientRect().width < 768;
      if (m !== this.state.mobile) this.setState({ mobile: m }, () => { this.fit(); this.play(); });
      else this.fit();
    });
    ro.observe(this._el());
    this.offs.push(() => mq.removeEventListener('change', onMq), () => ro.disconnect());
    this.setupParallax();
    this.setupCta();
    this.setupFood();
    const m0 = this._el().getBoundingClientRect().width < 768 || mq.matches;
    this.setState({ mobile: m0 }, () => requestAnimationFrame(() => { this.fit(); this.play(); }));
  }
  componentDidUpdate(prev) {
    if (prev.preloader !== this.props.preloader) { this._preDone = false; this.play(); return; }
    if (this._el() && this._el() !== this._root) { this._init(); return; }
    if (prev.ctaStyle !== this.props.ctaStyle) { this.setupCta(); this.play(); }
  }
  componentWillUnmount() {
    clearTimeout(this.doodleT); clearTimeout(this.doodleN); this._preToken = -1; cancelAnimationFrame(this._preRaf); clearInterval(this._watch); this._teardown(); }
  reduced() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  fit() {
    const root = this._el();
    if (!root) return;
    const r = root.getBoundingClientRect();
    root.querySelectorAll('[data-hero]').forEach((h) => {
      const s = Math.min(r.width / +h.dataset.w, r.height / +h.dataset.h) || 1;
      h.style.setProperty('--s', s.toFixed(4));
      let ks = s;
      if (h.dataset.hero === 'd') {
        // maqueta fiel a los frames 1440×900 y 1920×995: escala k = √(ancho·alto), escena anclada al 30.6% y abajo; título interpolado entre ambos frames
        const W = r.width, H = r.height, t = Math.min(1, Math.max(0, (W - 1440) / 480)), kL = 0.8236;
        // escala por ancho calibrada con los dos frames; si la ventana es más baja que el frame, encoge poco y deja que la mesa se corte abajo
        const kW = W >= 1920 ? W / 1920 : W <= 1440 ? kL * W / 1440 : kL + (1 - kL) * t;
        const Hr = W >= 1920 ? 995 * W / 1920 : W <= 1440 ? 900 * W / 1440 : 900 + 95 * t;
        const k = kW * Math.pow(Math.min(1.15, H / Hr), 0.25), crop = H < Hr ? (Hr - H) * 0.5 * (k / kW) : 0;
        ks = k;
        h.style.setProperty('--ss', k.toFixed(4));
        h.style.setProperty('--gt', t.toFixed(3));
        h.style.setProperty('--sl', (W * 0.306 - k * 1920 * 0.306).toFixed(1) + 'px');
        const v = (a, b) => (a / kL * (1 - t) + b * t) * k;
        const y = (a, b) => H + crop - v(900 - a, 995 - b);
        h.style.setProperty('--sb', (-crop).toFixed(1) + 'px');
        const px = (n) => n.toFixed(1) + 'px';
        const L = { t1: { x: 128, y: 270, f: 74, p: [2.2, 18, 6.8, 16] }, t2: { x: 121.6, y: 339.9, f: 185.7 }, t3: { x: 320, y: 528, f: 71.6, p: [2, 66, 6.4, 16.6], hs: 52.8, g: 12 }, cta: 60 };
        const D = { t1: { x: 129, y: 238, f: 80, p: [4, 26, 11, 22] }, t2: { x: 121.3, y: 314, f: 252 }, t3: { x: 472, y: 566, f: 78, p: [4.4, 92, 10.6, 22.4], hs: 69.6, g: 14 }, cta: 71 };
        let t3b = 0;
        ['t1', 't2', 't3'].forEach((n) => {
          const el = h.querySelector('[data-l="' + n + '"]'); if (!el) return;
          const a = L[n], b = D[n];
          el.style.left = px(v(a.x, b.x)); el.style.top = px(y(a.y, b.y)); el.style.fontSize = px(v(a.f, b.f));
          if (a.p) el.style.padding = a.p.map((q, i) => px(v(q, b.p[i]))).join(' ');
          if (n === 't3') {
            el.style.gap = px(v(a.g, b.g));
            const hs = h.querySelector('[data-l="heart"]'); if (hs) { hs.style.width = hs.style.height = px(v(a.hs, b.hs)); }
            t3b = y(a.y, b.y) + v(a.p[0] + a.f + a.p[2], b.p[0] + b.f + b.p[2]);
          }
        });
        const cta = h.querySelector('[data-l="cta"]');
        if (cta) { const kc = k * 1.12; cta.style.zoom = kc.toFixed(4); cta.style.left = px(v(130, 130) / kc); cta.style.top = px((t3b + v(L.cta, D.cta)) / kc); }
      } else {
        // pantallas bajas (iPhone SE): se permite recortar hasta 110 u. del aire superior antes de encoger; el logo se mantiene arriba
        const sw = r.width / +h.dataset.w, sm = Math.min(sw, r.height / (+h.dataset.h - 110)) || 1;
        h.style.setProperty('--s', sm.toFixed(4)); ks = sm;
        const crop = Math.max(0, +h.dataset.h * sm - r.height);
        let L = Math.max(18 - +h.dataset.tx * sm, r.width - +h.dataset.reach * sm);
        if (sm < sw - 0.005) L = Math.max(L, (r.width - +h.dataset.w * sm) / 2);
        h.style.setProperty('--l', L.toFixed(1) + 'px');
        const br = h.querySelector('[data-l="brand"]'); if (br) br.style.translate = `0 ${(crop / sm).toFixed(1)}px`;
        // pantallas bajas tipo iPhone SE (alto/ancho < 1.95): bodegón algo más pequeño y más abajo (la mesa sale por el borde), más aire para el título
        const tS = Math.min(1, Math.max(0, (1.95 - r.height / r.width) / 0.17));
        const scw = h.querySelector('[data-l="scene"]')?.parentElement;
        if (scw) { scw.style.transformOrigin = '45% 100%'; scw.style.transform = tS ? `translateY(${(2 * tS).toFixed(1)}px) scale(${(1 - 0.12 * tS).toFixed(3)})` : ''; }
        const extra = Math.max(0, r.height - +h.dataset.h * sm) / sm;
        if (br && extra) br.style.translate = `0 ${(-extra).toFixed(1)}px`;
        const h1m = h.querySelector('[data-stage] h1'); if (h1m) h1m.style.translate = `0 ${(34 * tS - extra * 0.75).toFixed(1)}px`;
      }
      const px = r.width * this.M.cam.ox, py = r.height * this.M.cam.oy;
      const bgW = h.querySelector('[data-l="bg"]')?.parentElement, bg = h.querySelector('[data-l="bg"]');
      if (bg) bg.style.transformOrigin = `${(px - bgW.offsetLeft).toFixed(1)}px ${(py - bgW.offsetTop).toFixed(1)}px`;
      const sc = h.querySelector('[data-l="scene"]');
      if (sc) { const st = sc.closest('[data-stage]').getBoundingClientRect(); sc.style.transformOrigin = `${((r.left + px - st.left) / ks).toFixed(1)}px ${((r.top + py - st.top) / ks).toFixed(1)}px`; }
    });
  }
  setupParallax() {
    const root = this._el();
    if (!root) return;
    const heroes = [...root.querySelectorAll('[data-hero]')].map((el) => ({ el, m: el.dataset.hero === 'm', layers: [...el.querySelectorAll('[data-depth]')].map((l) => ({ l, dx: +(l.dataset.dx || 0), dy: +(l.dataset.dy || 0), base: +(l.dataset.base || 1), s: +(l.dataset.scroll || 0), z: +(l.dataset.zoom || 0) })), tx: 0, ty: 0, x: 0, y: 0 }));
    heroes.forEach((h) => {
      const move = (e) => { const r = h.el.getBoundingClientRect(); h.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; h.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
      const leave = () => { h.tx = 0; h.ty = 0; };
      h.el.addEventListener('pointermove', move);
      h.el.addEventListener('pointerleave', leave);
      this.offs.push(() => { h.el.removeEventListener('pointermove', move); h.el.removeEventListener('pointerleave', leave); });
    });
    if (this.reduced()) return;
    const tick = () => {
      const on = this.props.parallax !== false && !this.state.mobile, k = this.M.lerp;
      const rr = root.getBoundingClientRect(), top = rr.top;
      const p = Math.min(1, Math.max(0, -top / rr.height));
      heroes.forEach((h) => {
        h.x += ((on ? h.tx : 0) - h.x) * k; h.y += ((on ? h.ty : 0) - h.y) * k;
        const sc = Math.max(0, -top);
        h.layers.forEach(({ l, dx, dy, base, s, z }) => { const zz = base * (1 + p * z); l.style.transform = `translate3d(${(-h.x * dx).toFixed(2)}px, ${(-h.y * dy + sc * s).toFixed(2)}px, 0) scale(${zz.toFixed(4)})`; });
      });
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  setupCta() {
    const root = this._el();
    if (!root) return;
    root.querySelectorAll('[data-l="cta"]').forEach((cta) => {
      if (cta._bound) return; cta._bound = true;
      const btn = cta.querySelector('[data-l="btn"]'), arrow = cta.querySelector('[data-l="arrow"]');
      const hs = btn.dataset.hs || '1.06', ax = (arrow.dataset.ax || '3,-3').split(',');
      const set = (on) => {
        btn.style.transform = on ? `scale(${hs})` : '';
        arrow.style.transform = on ? `translate(${ax[0]}px, ${ax[1]}px)` : '';
        const ps = cta.querySelector('[data-l="pulses"]');
        if (ps) { ps.style.opacity = on ? '0' : '1'; (cta._pulses || []).forEach((a) => (on ? a.pause() : a.play())); }
        if (cta._ring) cta._ring.playbackRate = on ? this.M.cta.ring / this.M.cta.ringHover : 1;
      };
      const en = () => set(true), lv = () => set(false);
      cta.addEventListener('pointerenter', en); cta.addEventListener('pointerleave', lv);
      cta.addEventListener('focus', en); cta.addEventListener('blur', lv);
      this.offs.push(() => { cta.removeEventListener('pointerenter', en); cta.removeEventListener('pointerleave', lv); cta.removeEventListener('focus', en); cta.removeEventListener('blur', lv); });
    });
  }
  play() {
    const root = this._el();
    if (!root) return;
    this.anims.forEach((a) => a.cancel());
    this.anims = [];
    // Cadena: todos los inicios se estiran en proporción a la duración del zoom out (cam.dur / cam.base)
    const M0 = this.M, k = M0.cam.dur / M0.cam.base;
    const M = { ...M0, bg: { ...M0.bg, blurAt: M0.bg.blurAt * k, blurDur: M0.bg.blurDur * k }, nav: { ...M0.nav, at: M0.nav.at * k },
      title: { ...M0.title, at: M0.title.at * k * M0.title.chain, step: M0.title.step * 1.4 } };
    // corazón al cerrar "TODOS LOS DÍAS", CTA justo después y menú al final (encadenados al título, no a la cámara)
    const T0 = M.title; T0.heartAt = T0.at + T0.step * 2 + T0.t3 * 0.8;
    M.cta = { ...M0.cta, at: T0.heartAt + M0.cta.afterHeart };
    M.nav = { ...M0.nav, at: M.cta.at + M0.nav.afterCta };
    Object.assign(M, {
      pop: { ...M0.pop, bolsa: M0.pop.bolsa * k, lata: M0.pop.lata * k } });
    const E = M.ease, red = this.reduced();
    const hero = root.querySelector(`[data-hero="${this.state.mobile ? 'm' : 'd'}"]`);
    const half = this.state.mobile ? 0.5 : 1;
    const q = (n) => hero.querySelector(`[data-l="${n}"]`);
    const go = (n, frames, delay, duration, easing = E.soft) => { const el = q(n); if (el) { const a = el.animate(frames, { delay, duration, easing, fill: 'both' }); this.anims.push(a); return a; } };
    const cta = q('cta');
    if (red) {
      root.querySelectorAll('[data-pre]').forEach((p) => { p.style.display = 'none'; });
      ['scene', 't1', 't2', 't3', 'cta', 'header', 'brand', 'overlay', 'noise'].forEach((n) => go(n, [{ opacity: 0 }, { opacity: 1 }], 0, 300, 'linear'));
      return;
    }
    this.fit();
    const C = M.cam;
    go('bg', [{ transform: `scale(${C.bg})` }, { transform: 'scale(1)' }], 0, C.dur, E.soft);
    go('scene', [{ transform: `translateY(${C.sceneY}%) scale(${C.scene})` }, { transform: 'none' }], 0, C.dur, E.soft);
    go('bg-sharp', [{ filter: 'blur(0px)' }, { filter: `blur(${M.bg.blur}px)` }], M.bg.blurAt, M.bg.blurDur, 'ease-in-out');
    go('overlay', [{ opacity: 0 }, { opacity: 1 }], M.bg.blurAt, M.bg.blurDur, 'ease-in-out');
    go('noise', [{ opacity: 0 }, { opacity: M.bg.noise }], M.bg.blurAt, M.bg.blurDur, 'ease-in-out');
    go('header', [{ opacity: 0 }, { opacity: 1 }], M.nav.at, M.nav.dur, 'linear');
    go('brand', [{ opacity: 0, transform: `translateY(${-16 * half}px)` }, { opacity: 1, transform: 'none' }], M.title.at - 150, 500, E.soft);
    const P = M.pop;
    const pop = (n, at, origin) => { const el = q(n); if (!el) return; el.style.transformOrigin = origin;
      hero.querySelectorAll(`[data-shine="${n}"], [data-glow="${n}"]`).forEach((sh) => { sh.style.transformOrigin = origin; this.anims.push(sh.animate([{ transform: 'scale(0)' }, { transform: `scale(${P.over})`, offset: 0.62 }, { transform: 'scale(0.98)', offset: 0.82 }, { transform: 'scale(1)' }], { delay: at, duration: P.dur, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'both' })); });
      go(n, [{ transform: 'scale(0)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `scale(${P.over})`, offset: 0.62 }, { transform: 'scale(0.98)', offset: 0.82 }, { transform: 'scale(1)', opacity: 1 }], at, P.dur, 'cubic-bezier(.33,1,.68,1)'); };
    pop('bolsa', P.bolsa, '62% 84%');
    pop('lata', P.lata, '65% 70%');
    const T = M.title;
    go('t1', [{ clipPath: 'inset(0 100% 0 0)', transform: `translateX(${-T.dx * half}px)` }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], T.at, T.t1, E.soft);
    go('t2', [{ opacity: 0, clipPath: 'inset(0 100% 0 0)', transform: `translateX(${-T.dx * 1.5 * half}px)` }, { opacity: 1, clipPath: 'inset(0 -20% 0 0)', transform: 'none' }], T.at + T.step, T.t2, E.soft);
    go('t3', [{ clipPath: 'inset(0 100% 0 0)', transform: `translateX(${-T.dx * half}px)` }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], T.at + T.step * 2, T.t3, E.soft);
    go('heart', [{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: 0.6 }, { transform: 'scale(1)' }], T.heartAt, T.heartDur, E.soft);
    const seal = !!(q('ring') && q('ring').dataset.seal);
    const round = (!!q('ring') && !seal) || !!q('pulses');
    go('cta', q('pulses') ? [{ transform: 'scale(0)' }, { transform: 'scale(1.1)', offset: 0.65 }, { transform: 'none' }] : round ? [{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.08) rotate(0deg)', offset: 0.7 }, { transform: 'none' }]
      : [{ transform: `translateY(${24 * half}px) scale(.9)`, opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], M.cta.at, M.cta.dur, round ? E.soft : 'cubic-bezier(.34,1.4,.64,1)');
    const ring = q('ring');
    if (ring) { const r = ring.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { delay: M.cta.at + M.cta.dur, duration: seal ? M.cta.seal : M.cta.ring, iterations: Infinity, easing: 'linear' }); this.anims.push(r); if (cta) cta._ring = r; }
    this.drawDoodle(hero);
    // flechas: lo último, cuando toda la entrada terminó
    // reloj ligado a la entrada: se pausa con el preloader y arranca junto con ella
    { const end = Math.max(M.cam.base + M.cam.dur, M.cta.at + M.cta.dur, M.nav.at + M.nav.dur, M.title.heartAt + M.title.heartDur);
      if (this._doodleClock) this._doodleClock.cancel();
      clearTimeout(this.doodleT); clearTimeout(this.doodleN);
      document.querySelectorAll('[data-doodle-arrow]').forEach((w) => w.remove());
      const clk = hero.animate([{ opacity: 1 }, { opacity: 1 }], { duration: end - 500 });
      clk.onfinish = () => { if (this._doodleClock === clk) this.doodles(); };
      this._doodleClock = clk; this.anims.push(clk); }
    hero.querySelectorAll('[data-shine]').forEach((sh, i) => { const b = sh.querySelector('[data-band]'); const S = M.shine;
      this.anims.push(b.animate([{ transform: 'translateX(-160%) skewX(-20deg)' }, { transform: 'translateX(320%) skewX(-20deg)', offset: S.sweep / S.every }, { transform: 'translateX(320%) skewX(-20deg)' }],
        { delay: M.cta.at + i * S.stagger, duration: S.every, iterations: Infinity, easing: 'cubic-bezier(.45,0,.25,1)' })); });
    const shine = q('shine');
    if (shine) this.anims.push(shine.animate([{ transform: 'translateX(-150%) skewX(-18deg)' }, { transform: 'translateX(300%) skewX(-18deg)', offset: 0.35 }, { transform: 'translateX(300%) skewX(-18deg)' }],
      { delay: M.cta.at + M.cta.dur + 200, duration: M.cta.shine, iterations: Infinity, easing: 'cubic-bezier(.45,0,.25,1)' }));
    const pulses = [...hero.querySelectorAll('[data-l="pulse"]')];
    if (cta) cta._pulses = pulses.map((el, i) => { const a = el.animate([{ transform: 'scale(1)', opacity: 0.75 }, { transform: `scale(${M.cta.pulseScale})`, opacity: 0, offset: 0.6 }, { transform: `scale(${M.cta.pulseScale})`, opacity: 0 }],
      { delay: M.cta.at + M.cta.dur + i * M.cta.pulseGap, duration: M.cta.pulse, iterations: Infinity, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }); this.anims.push(a); return a; });
    this.runPre(root);
  }
  // Preloader: congela la entrada del hero, dibuja las 3 franjas con el progreso y al salir la libera.
  runPre(root) {
    const pre = root.querySelector('[data-pre]');
    const token = (this._preToken = (this._preToken || 0) + 1);
    (this.preAnims || []).forEach((a) => a.cancel()); this.preAnims = [];
    cancelAnimationFrame(this._preRaf);
    if (!pre) return;
    if (this._preDone || this.reduced()) { pre.style.display = 'none'; document.documentElement.classList.add('hero-b-ready'); return; }
    pre.style.display = 'flex';
    const heroAnims = this.anims.slice(); heroAnims.forEach((a) => a.pause());
    const P = this.M.pre, kind = pre.dataset.pre, pct = pre.querySelector('[data-pct]');
    const sts = [...pre.querySelectorAll('[data-st]')];
    const crazy = kind === 'croquetas';
    const ranges = crazy ? P.kib.ranges : P.ranges; // [centro izq, centro der, arriba, abajo]: tramo del progreso en que se pinta cada franja
    const an = (el, fr, o) => { if (!el) return; const a = el.animate(fr, { fill: 'both', ...o }); this.preAnims.push(a); return a; };
    an(pre.querySelector('[data-logo]'), [{ transform: 'scale(0)' }, { transform: 'scale(1.08)', offset: 0.6 }, { transform: 'scale(0.98)', offset: 0.82 }, { transform: 'scale(1)' }], { duration: P.logo, easing: 'cubic-bezier(.33,1,.68,1)' });
    an(pre.querySelector('[data-seal]'), [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.08)', offset: 0.7 }, { transform: 'none' }], { duration: 600, delay: 150, easing: 'cubic-bezier(.22,1,.36,1)' });
    an(pre.querySelector('[data-spin]'), [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 12000, iterations: Infinity, easing: 'linear' });
    const elastic = (x) => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3.2) + 1;
    const ease = crazy ? elastic : (x) => 1 - Math.pow(1 - x, 3);
    const box = pre.querySelector('[data-kibbles]');
    if (box) box.innerHTML = '';
    let spawned = 0;
    const K = P.kib, W = pre.clientWidth, Hh = pre.clientHeight;
    const sh = sts[3] ? sts[3].parentElement.offsetHeight : 40, floor = Hh / 2 + 1.5 * sh;
    const nK = W < 768 ? K.countMobile : K.count, bins = new Array(28).fill(0);
    const spawn = () => {
      const src = K.srcs[spawned % K.srcs.length], sz = sh * (0.7 + Math.random() * 0.45);
      const x = W * (0.04 + Math.random() * 0.92) - sz / 2, b = Math.max(0, Math.min(bins.length - 1, Math.floor((x + sz / 2) / W * bins.length)));
      const land = floor - bins[b] - sz * 0.78;
      bins[b] += sz * 0.42; if (b > 0) bins[b - 1] += sz * 0.18; if (b < bins.length - 1) bins[b + 1] += sz * 0.18;
      const im = document.createElement('img'); im.src = src; im.alt = '';
      im.style.cssText = `position:absolute;left:0;top:0;width:${sz.toFixed(1)}px;height:auto;will-change:transform;`;
      box.appendChild(im);
      const r0 = Math.random() * 360, r1 = r0 + (Math.random() < 0.5 ? -1 : 1) * (160 + Math.random() * 200), bh = sz * (0.4 + Math.random() * 0.5);
      const T = (y, r) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(0)}deg)`;
      this.preAnims.push(im.animate([
        { transform: T(-sz * 1.5, r0), easing: 'cubic-bezier(.55,0,1,.45)' },
        { transform: T(land, r1), offset: 0.62, easing: 'cubic-bezier(0,.55,.45,1)' },
        { transform: T(land - bh, r1 + 25), offset: 0.8, easing: 'cubic-bezier(.55,0,1,.45)' },
        { transform: T(land, r1 + 35) }], { duration: K.fall + Math.random() * 250, fill: 'both' }));
      spawned++;
    };
    const t0 = performance.now();
    // carga real: el preloader no termina hasta que las imágenes del Hero estén descargadas y decodificadas (tope 8 s)
    const imgs = [...new Set([...(this._el() || document).querySelectorAll('img[src*="hero-b/"]')].filter((im) => !pre.contains(im)))];
    let loaded = 0; const total = imgs.length || 1;
    imgs.forEach((im) => { const done = () => { loaded++; }; (im.complete && im.naturalWidth ? im.decode() : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }).then(() => im.decode())).then(done, done); });
    const tick = () => {
      if (token !== this._preToken) return;
      const el = performance.now() - t0, ready = loaded >= imgs.length || el > 8000;
      const tt = Math.min(1, el / (crazy ? K.dur : P.dur)), pl = ready ? 1 : 0.99 * loaded / total;
      const t = Math.min(tt, pl), p = 1 - Math.pow(1 - t, 1.8);
      if (pct) pct.textContent = Math.round(p * 100) + '%';
      if (crazy && box) { const want = Math.floor(Math.max(0, (p - K.start) / (1 - K.start)) * nK); while (spawned < want) spawn(); }
      sts.forEach((el, i) => { const [a, b] = ranges[i]; const l = ease(Math.max(0, Math.min(1, (p - a) / (b - a)))); el.style.transform = `scaleX(${l.toFixed(4)})`; });
      if (t < 1) { this._preRaf = requestAnimationFrame(tick); return; }
      if (crazy) {
        sts.forEach((el) => an(el.parentElement, [{ transform: 'none' }, { transform: 'scaleY(1.45)', offset: 0.3 }, { transform: 'scaleY(0.85)', offset: 0.6 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }));
        an(pre.querySelector('[data-logo]'), [{ transform: 'none' }, { transform: 'translateY(-22%) scale(1.1)', offset: 0.4 }, { transform: 'translateY(4%) scale(.97)', offset: 0.75 }, { transform: 'none' }], { duration: 480, easing: 'ease-out', composite: 'replace' });
      }
      setTimeout(() => { if (token === this._preToken) this.exitPre(pre, kind, heroAnims); }, P.hold + (crazy ? 520 : 0));
    };
    tick();
  }
  exitPre(pre, kind, heroAnims) {
    const P = this.M.pre, E = 'cubic-bezier(.76,0,.24,1)';
    const an = (el, fr, o) => { if (!el) return; const a = el.animate(fr, { fill: 'both', ...o }); this.preAnims.push(a); return a; };
    const pct = pre.querySelector('[data-pct]'), logo = pre.querySelector('[data-logo]');
    let lead = 0;
    if (kind === 'croquetas') {
      pre.querySelectorAll('[data-kibbles] img').forEach((im) => { const m = new DOMMatrix(getComputedStyle(im).transform);
        an(im, [{ transform: m.toString() }, { transform: `translate(${m.e}px, ${m.f + pre.clientHeight}px) rotate(${Math.random() * 400 - 200}deg)` }], { duration: 650 + Math.random() * 250, easing: 'cubic-bezier(.55,0,1,.45)', composite: 'replace' }); });
    }
    if (kind === 'cortina' || kind === 'croquetas') {
      // logo y % suben; el panel se levanta con el borde inferior curvo
      // franjas, logo y % suben y se van; luego 5 columnas suben de abajo hacia arriba con desfase irregular
      an(pre.querySelector('[data-stripes]'), [{ transform: 'none' }, { transform: 'translateY(-8vh)', opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.5,0,.75,0)' });
      an(pct, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
      lead = 200;
      const C = P.cols;
      pre.querySelectorAll('[data-col]').forEach((c, i) => an(c, [{ transform: 'none' }, { transform: 'translateY(-101%)' }], { duration: C.dur[i], delay: lead + C.delay[i], easing: E }));
      P.exitCortina = Math.max(...C.dur.map((d, i) => d + C.delay[i]));
    } else if (kind === 'puertas') {
      // las franjas salen disparadas y el panel se abre desde el centro como dos puertas
      const wraps = [...pre.querySelectorAll('[data-st]')].map((x) => x.parentElement);
      const dirs = [-1, 1, 1, -1];
      wraps.forEach((w, i) => an(w, [{ transform: 'none' }, { transform: `translateX(${dirs[i] * 110}%)` }], { duration: 520, delay: i * 50, easing: 'cubic-bezier(.6,0,.3,1)' }));
      an(logo, [{ transform: 'none' }, { transform: 'scale(1.25)', offset: 0.3 }, { transform: 'scale(0)', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.5,0,.75,0)' });
      an(pct, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
      lead = 260;
      an(pre, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 50% 0 50%)' }], { duration: P.exit, delay: lead, easing: E });
    } else {
      // el sello hace pop y la pantalla se cierra en círculo hacia el sello
      const sl = pre.querySelector('[data-seal]'), r = sl.getBoundingClientRect(), pr = pre.getBoundingClientRect();
      const cx = r.left + r.width / 2 - pr.left, cy = r.top + r.height / 2 - pr.top, R = Math.hypot(Math.max(cx, pr.width - cx), Math.max(cy, pr.height - cy));
      an(sl, [{ transform: 'none' }, { transform: 'scale(1.2)', offset: 0.35 }, { transform: 'scale(0) rotate(90deg)' }], { duration: 560, delay: 200, easing: 'cubic-bezier(.5,0,.75,0)' });
      an(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
      lead = 120;
      an(pre, [{ clipPath: `circle(${R}px at ${cx}px ${cy}px)` }, { clipPath: `circle(0px at ${cx}px ${cy}px)` }], { duration: P.exit, delay: lead, easing: E });
    }
    setTimeout(() => { heroAnims.forEach((a) => a.play()); document.documentElement.classList.add('hero-b-ready'); }, lead);
    const total = kind === 'cortina' || kind === 'croquetas' ? P.exitCortina : P.exit;
    setTimeout(() => { if (!pre.isConnected) return; pre.style.display = 'none'; (this.preAnims || []).forEach((a) => a.cancel()); this.preAnims = []; this._preDone = true; }, lead + total + 60);
  }
  // Flecha estilo dibujo a mano (Rough.js) que invita a pasar el cursor por bolsa y lata
  drawDoodle(hero) {
    const svg = hero.querySelector('[data-doodle]'), label = hero.querySelector('[data-doodle-label]');
    if (!svg) return;
    if (!window.rough) return; // Rough.js no se carga en producción
    if (hero._doodleOff) { svg.style.opacity = '0'; if (label) label.style.opacity = '0'; return; }
    svg.innerHTML = ''; svg.style.opacity = '1';
    const rc = rough.svg(svg), opt = { stroke: '#fff', strokeWidth: 4.5, roughness: 1.4, bowing: 1.5, disableMultiStroke: false };
    const D = this.M.doodle, red = this.reduced();
    JSON.parse(svg.dataset.arrows).forEach((pts, i) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.appendChild(rc.curve(pts, opt));
      const [x2, y2] = pts[pts.length - 1], [x1, y1] = pts[pts.length - 2], a = Math.atan2(y2 - y1, x2 - x1), L = 30;
      [-0.5, 0.5].forEach((o) => g.appendChild(rc.line(x2, y2, x2 - L * Math.cos(a + o), y2 - L * Math.sin(a + o), opt)));
      svg.appendChild(g);
      const start = D.at + i * (D.draw + D.gap);
      [...g.querySelectorAll('path')].forEach((p, k, all) => {
        const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeLinecap = 'round';
        if (red) return;
        const head = k >= all.length - 4; // las puntas se trazan al final
        this.anims.push(p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { delay: start + (head ? D.draw * 0.85 : 0), duration: head ? 220 : D.draw, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' }));
      });
    });
    if (label && !red) this.anims.push(label.animate([{ opacity: 0, transform: 'translateY(10px) scale(.9)' }, { opacity: 1, transform: 'none' }], { delay: D.at - 150, duration: 450, easing: 'cubic-bezier(.34,1.5,.64,1)', fill: 'both' }));
    else if (label) label.style.opacity = '1';
  }
  // el usuario ya descubrió la interacción: las flechas no vuelven
  stopDoodles() {
    if (this._doodleStop) return; this._doodleStop = true;
    clearTimeout(this.doodleT); clearTimeout(this.doodleN);
    document.querySelectorAll('[data-doodle-arrow]').forEach((w) => { const a = w.animate([{ opacity: 1, transform: w.style.transform }, { opacity: 0, transform: w.style.transform + ' scale(.85)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => w.remove(); });
  }
  hideDoodle(hero) {
    if (hero._doodleOff) return; hero._doodleOff = true;
    hero.querySelectorAll('[data-doodle], [data-doodle-label]').forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }));
  }
  // Plato: hover/tap en bolsa → croquetas, en lata → húmedo
  setupFood() {
    const root = this._el();
    if (!root) return;
    root.querySelectorAll('[data-hero]').forEach((h) => {
      const plate = h.querySelector('[data-l="plato"]');
      if (!plate || plate._bound) return; plate._bound = true;
      plate._kind = 'seco';
      [['bolsa', 'seco'], ['lata', 'humedo']].forEach(([n, kind]) => {
        const el = h.querySelector(`[data-l="${n}"]`);
        if (!el) return;
        el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer';
        const glow = h.querySelector(`[data-glow="${n}"]`);
        const on = () => { if (glow) glow.style.opacity = '0.55'; this.hideDoodle(h); this.stopDoodles(); this.swapFood(plate, kind); };
        const off = () => { if (glow) glow.style.opacity = '0'; };
        el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off); el.addEventListener('click', on);
        this.offs.push(() => { el.removeEventListener('pointerenter', on); el.removeEventListener('pointerleave', off); el.removeEventListener('click', on); });
      });
      this.offs.push(() => { plate._bound = false; });
    });
  }
  swapFood(plate, kind) {
    if (plate._kind === kind) return;
    plate._kind = kind;
    const tok = plate._tok = (plate._tok || 0) + 1;
    const inc = plate.querySelector(`[data-food="${kind}"]`), out = plate.querySelector(`[data-food="${kind === 'seco' ? 'humedo' : 'seco'}"]`);
    const F = this.M.food;
    // no cambia hasta que la imagen nueva esté descargada y decodificada
    const ready = (inc.complete && inc.naturalWidth) ? inc.decode() : new Promise((r) => { inc.addEventListener('load', r, { once: true }); inc.addEventListener('error', r, { once: true }); }).then(() => inc.decode());
    ready.catch(() => {}).then(() => {
      if (tok !== plate._tok) return;
      (plate._a || []).forEach((a) => a.cancel());
      if (plate._band) { plate._band.remove(); plate._band = null; }
      inc.alt = out.alt || inc.alt; out.alt = '';
      inc.style.zIndex = '1'; out.style.zIndex = '0';
      inc.style.opacity = '1'; out.style.opacity = '0';
      if (this.reduced()) return;
      // barrido diagonal (izq → der) con resplandor, como el brillo de bolsa y lata
      const P = (x) => `polygon(0% 0%, ${x}% 0%, ${x - F.skew}% 100%, 0% 100%)`;
      const E = 'cubic-bezier(.65,0,.35,1)';
      const a1 = inc.animate([{ clipPath: P(0) }, { clipPath: P(100 + F.skew) }], { duration: F.dur, easing: E });
      const a2 = out.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: F.dur, easing: 'linear' });
      const band = document.createElement('div');
      const m = 'url("/hero-b/plato-mask.png") 0 0 / 100% 100% no-repeat'; // solo el plato (sin la sombra)
      band.style.cssText = `position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;-webkit-mask:${m};mask:${m};`;
      const b = document.createElement('div');
      b.style.cssText = 'position:absolute;top:-30%;bottom:-30%;left:0;width:40%;background:linear-gradient(100deg,rgba(255,255,255,0) 0%,rgba(255,250,230,' + F.glow + ') 50%,rgba(255,255,255,0) 100%);transform:translateX(-120%) skewX(-20deg);';
      band.appendChild(b); plate.appendChild(band); plate._band = band;
      const a3 = b.animate([{ transform: 'translateX(-120%) skewX(-20deg)' }, { transform: 'translateX(270%) skewX(-20deg)' }], { duration: F.dur, easing: E });
      a3.onfinish = () => { if (plate._band === band) { band.remove(); plate._band = null; } };
      plate._a = [a1, a2, a3];
    });
  }
  renderVals() {
    const m = this.state.mobile;
    const opts = ['Dorado con sello', 'Pulso dorado', 'Estrella sticker', 'Píldora Dónde comprar', 'Bloque editorial', 'Cristal'];
    const pv = ['Cortina', 'Croquetas', 'Puertas', 'Sello', 'Ninguno'].includes(this.props.preloader) ? this.props.preloader : 'Puertas';
    const cs = opts.includes(this.props.ctaStyle) ? this.props.ctaStyle : 'Dorado con sello';
    return { rootRef: this.rootRef, chrome: !this.props.embedded, embedded: !!this.props.embedded, replay: () => { this._preDone = false; this.play(); },
      preCortina: pv === 'Cortina', preCroquetas: pv === 'Croquetas', prePuertas: pv === 'Puertas', preSello: pv === 'Sello',
      ctaSticker: cs === 'Estrella sticker', ctaPulse: cs === 'Pulso dorado', ctaSeal: cs === 'Dorado con sello', ctaPill: cs === 'Píldora Dónde comprar', ctaBlock: cs === 'Bloque editorial', ctaGlass: cs === 'Cristal', dDisplay: m ? 'none' : 'block', mDisplay: m ? 'block' : 'none' };
  }
}

export function initHeroB() {
  const el = document.getElementById('hero-b');
  if (!el) return;
  const c = new Component({ embedded: true, preloader: 'Puertas', ctaStyle: 'Dorado con sello' });
  c.rootRef(el);
  if (typeof c.componentDidMount === 'function') c.componentDidMount();
}
