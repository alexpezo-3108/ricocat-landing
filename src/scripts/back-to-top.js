/** Botón flotante "Volver arriba": aparece al pasar el Hero, se oculta al llegar al footer (que tiene el suyo). */
import { jumpTo } from './anchor-jump.js';

export const BACK_TOP = { showAfter: 0.9 /* × alto de pantalla */ };

export function initBackToTop() {
  if (document.querySelector('[data-back-top]')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.dataset.backTop = '';
  btn.setAttribute('aria-label', 'Volver arriba');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="display:block;transition:translate .35s cubic-bezier(.34,1.6,.64,1)"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const mobile = matchMedia('(max-width: 767px)');
  const size = () => (mobile.matches ? 44 : 52);
  const place = () => {
    const s = size(), gap = mobile.matches ? 16 : 28;
    Object.assign(btn.style, { width: s + 'px', height: s + 'px', right: gap + 'px', bottom: `calc(${gap}px + env(safe-area-inset-bottom, 0px))` });
  };
  btn.style.cssText = 'position:fixed;z-index:60;display:grid;place-items:center;padding:0;border:0;border-radius:50%;cursor:pointer;background:#00326E;box-shadow:0 8px 20px rgb(0 30 70 / .28);opacity:0;transform:translateY(16px) scale(.6);pointer-events:none;transition:background-color .3s ease,opacity .25s ease,transform .45s cubic-bezier(.34,1.5,.64,1);-webkit-tap-highlight-color:transparent;';
  place();
  mobile.addEventListener('change', place);
  document.body.appendChild(btn);

  const arrow = btn.firstChild;
  btn.addEventListener('pointerenter', () => { arrow.style.translate = '0 -3px'; btn.style.transform = 'translateY(-2px) scale(1.06)'; });
  btn.addEventListener('pointerleave', () => { arrow.style.translate = '0 0'; if (shown) btn.style.transform = 'none'; });
  btn.addEventListener('focus', () => { btn.style.outline = '3px solid #00C8DC'; btn.style.outlineOffset = '3px'; });
  btn.addEventListener('blur', () => { btn.style.outline = 'none'; });
  btn.addEventListener('click', () => jumpTo(0));

  let shown = false, footerIn = false, ticking = false;
  const set = (on) => {
    if (on === shown) return;
    shown = on;
    btn.style.opacity = on ? '1' : '0';
    btn.style.transform = on ? 'none' : 'translateY(16px) scale(.6)';
    btn.style.pointerEvents = on ? 'auto' : 'none';
    btn.tabIndex = on ? 0 : -1;
    if (!on && document.activeElement === btn) btn.blur();
  };
  const dark = () => { const y = btn.getBoundingClientRect().top + 20; return [...document.querySelectorAll('#tipos, .band, .prail__stripes')].some((s) => { const r = s.getBoundingClientRect(); return r.top < y && r.bottom > y; }); };
  let inv = null;
  const tone = () => { const d = dark(); if (d === inv) return; inv = d; btn.style.background = d ? '#fff' : '#00326E'; arrow.querySelector('path').setAttribute('stroke', d ? '#00326E' : '#fff'); };
  const update = () => { ticking = false; tone(); set(scrollY > innerHeight * BACK_TOP.showAfter && !footerIn && !document.querySelector('dialog[open]')); };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req, { passive: true });
  const footer = document.querySelector('[data-footer]');
  if (footer) new IntersectionObserver(([en]) => { footerIn = en.isIntersecting; req(); }).observe(footer);
  btn.tabIndex = -1;
  update();
}
