// Mobile: alinea las flechas de sabor a la altura del nombre del sabor (a los lados del título)
export function initStageArrows() {
  const mq = matchMedia('(max-width: 47.99em)');
  const place = () => document.querySelectorAll('.stage--multi').forEach((s) => {
    const picker = s.querySelector('.stage__picker'), card = s.querySelector('.stage__card');
    const name = [...s.querySelectorAll('.stage__flavor-name')].find((n) => n.offsetParent);
    if (!picker || !card || !name) return;
    if (!mq.matches) { picker.style.removeProperty('--arrows-y'); return; }
    const y = name.getBoundingClientRect().top - card.getBoundingClientRect().top + name.offsetHeight / 2;
    picker.style.setProperty('--arrows-y', y.toFixed(1) + 'px');
  });
  place(); addEventListener('resize', place); addEventListener('load', place); document.fonts?.ready.then(place);
  document.addEventListener('click', (e) => { if (e.target.closest('[data-flavor-step]')) setTimeout(place, 50); });
  setInterval(place, 1500);
}
