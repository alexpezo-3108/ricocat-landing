/** Footer: entrada, año automático, navegación (salto con cortina, ver anchor-jump.js) y "Volver arriba". */
import { jumpTo } from './anchor-jump.js';

export function initFooter() {
  const footer = document.querySelector('[data-footer]');
  if (!footer) return;

  const year = footer.querySelector('[data-footer-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  // Los links de navegación del footer los resuelve el salto global de anclas (anchor-jump.js).
  footer.querySelector('[data-footer-top]')?.addEventListener('click', () => jumpTo(0));

  const io = new IntersectionObserver((entries) => {
    if (!entries.some((en) => en.isIntersecting)) return;
    io.disconnect();
    footer.classList.add('is-in');
  }, { threshold: 0.15 });
  io.observe(footer);
}
