/** 12 · Adopta (v2): entrada al llegar + parallax (mano y gatito se acercan; la sala se mueve más lento). */
export function initAdopt() {
  document.querySelectorAll('[data-adopt]').forEach((section) => {
    if (section.dataset.adoptReady) return; section.dataset.adoptReady = '1';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && section.getBoundingClientRect().top > innerHeight * 0.7) {
      section.setAttribute('data-adopt-anim', '');
      const io = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect(); requestAnimationFrame(() => section.classList.add('is-in'));
      }, { threshold: 0.3 });
      io.observe(section);
    }
    if (reduced) return;
    const room = section.querySelector('.adopt__room:not(.adopt__room--empty)');
    const empty = section.querySelector('.adopt__room--empty');
    const hand = section.querySelector('.adopt__hand');
    const cat = section.querySelector('.adopt__cat');
    const cs = getComputedStyle(section);
    const reach = parseFloat(cs.getPropertyValue('--adopt-reach')) || 14;
    const depth = parseFloat(cs.getPropertyValue('--adopt-depth')) || 18;
    const update = () => {
      const r = section.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      const k = Math.min(1, Math.max(-1, ((vh - r.top) / (vh + r.height) - 0.5) * 2)); // -1 entra · 0 centro · 1 sale
      const roomY = (k * depth * -0.35).toFixed(1);
      room.style.transform = empty.style.transform = 'translate3d(0,' + roomY + 'px,0)';
      const near = (k + 1) / 2;
      hand.style.transform = 'translate3d(' + (-near * reach).toFixed(1) + 'px,' + (near * reach * 0.7 - k * depth * 0.4).toFixed(1) + 'px,0)';
      cat.style.transform = 'translate3d(' + (near * reach * 0.6).toFixed(1) + 'px,' + (-k * depth).toFixed(1) + 'px,0)';
    };
    addEventListener('scroll', update, { passive: true });
    const hook = () => { if (window.__lenis) { window.__lenis.on('scroll', update); return true; } };
    if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 40) clearInterval(iv); }, 250); }
    update();
  });
}

/* v1 archivada en _archive/adopt-v1/adopt.js */
