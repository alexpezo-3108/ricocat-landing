/** Anclas internas: en vez de recorrer la página, cortina azul rápida → salto instantáneo → la cortina sigue de largo. */
export const JUMP = { cover: 260, reveal: 380, color: '#00326E', easeIn: 'cubic-bezier(.55,0,.75,.2)', easeOut: 'cubic-bezier(.2,.8,.3,1)' };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let busy = false;

function instant(target) {
  const y = target === 0 ? 0 : target.getBoundingClientRect().top + scrollY;
  if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
  const html = document.documentElement, prev = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  scrollTo(0, y);
  html.style.scrollBehavior = prev;
}

export function jumpTo(target, hash) {
  if (busy) return;
  const done = () => {
    if (hash) history.pushState(null, '', hash);
    const el = target === 0 ? document.body : target;
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    el.addEventListener('blur', () => el.removeAttribute('tabindex'), { once: true });
  };
  if (reduced()) { instant(target); done(); return; }
  busy = true;
  const veil = document.createElement('div');
  veil.setAttribute('aria-hidden', 'true');
  veil.style.cssText = `position:fixed;inset:-2px 0;z-index:2147483000;background:${JUMP.color};pointer-events:none;transform:translateY(101%);will-change:transform;`;
  document.body.appendChild(veil);
  veil.animate([{ transform: 'translateY(101%)' }, { transform: 'translateY(0)' }], { duration: JUMP.cover, easing: JUMP.easeIn, fill: 'forwards' }).finished.then(() => {
    instant(target);
    done();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      veil.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }], { duration: JUMP.reveal, easing: JUMP.easeOut, fill: 'forwards' }).finished.then(() => { veil.remove(); busy = false; });
    }));
  });
}

export function initAnchorJump() {
  if (window.__anchorJump) return;
  window.__anchorJump = true;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href^="#"]');
    if (!a || a.matches('.skip-link, [data-no-jump]')) return;
    const hash = a.getAttribute('href');
    if (hash.length < 2) return;
    let target; try { target = document.querySelector(hash); } catch { return; }
    if (!target) return;
    e.preventDefault();
    jumpTo(target, hash);
  }, true);
}
