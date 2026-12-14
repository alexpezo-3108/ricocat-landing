// Un solo CTA: copia el tamaño real (ya escalado) del CTA del Hero a --cta-fs / --cta-pad-* para el resto del sitio.
export function initCtaSync() {
  const sync = () => {
    const btn = [...document.querySelectorAll('[data-a="btn"]')].find((b) => b.getBoundingClientRect().width > 0);
    if (!btn) return false;
    const label = btn.querySelector('span') || btn;
    const r = btn.getBoundingClientRect();
    const scale = r.width / btn.offsetWidth || 1;
    const cs = getComputedStyle(btn), ls = getComputedStyle(label);
    const root = document.documentElement.style;
    root.setProperty('--cta-fs', (parseFloat(ls.fontSize) * scale).toFixed(2) + 'px');
    root.setProperty('--cta-pad-y', (parseFloat(cs.paddingTop) * scale).toFixed(2) + 'px');
    root.setProperty('--cta-pad-x', (parseFloat(cs.paddingLeft) * scale).toFixed(2) + 'px');
    return true;
  };
  let n = 0; const iv = setInterval(() => { if (sync() || ++n > 40) clearInterval(iv); }, 250);
  setTimeout(sync, 4000); setTimeout(sync, 8000); // tras la intro del Hero (zoom)
  addEventListener('resize', () => requestAnimationFrame(sync));
}
