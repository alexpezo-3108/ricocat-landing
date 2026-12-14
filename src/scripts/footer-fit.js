// Footer: el tagline mide exactamente el ancho del logo Ricocat
export function initFooterFit() {
  const fit = () => {
    const logo = document.querySelector('.footer__logo'), tag = document.querySelector('.footer__tagline');
    if (!logo || !tag) return;
    const w = logo.getBoundingClientRect().width; if (!w) return;
    tag.style.whiteSpace = 'nowrap'; tag.style.display = 'inline-block'; tag.style.fontSize = '20px';
    const tw = tag.scrollWidth || 1;
    tag.style.fontSize = (20 * w / tw).toFixed(2) + 'px';
  };
  fit(); document.fonts?.ready.then(fit); addEventListener('load', fit); addEventListener('resize', () => requestAnimationFrame(fit));
}
