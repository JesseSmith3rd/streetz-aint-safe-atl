(() => {
  'use strict';

  const prefersReducedMotion = Boolean(
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* ------------------------------------------------------------------------
     1. Progressive Scroll Reveals (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('.about-reveal');

  if (reveals.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('is-visible'));
    } else {
      document.documentElement.classList.add('reveal-ready');

      const revealObserver = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -36px 0px'
        }
      );

      reveals.forEach(el => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     2. Reading Progress Bar & GPU-Friendly Subtle Parallax (no scroll hijack)
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('aboutProgressBar');
  const parallaxItems = prefersReducedMotion
    ? []
    : Array.from(document.querySelectorAll('[data-parallax]'));

  if (!progressBar && !parallaxItems.length) return;

  let ticking = false;

  function updateScrollEffects() {
    ticking = false;

    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) {
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (parallaxItems.length) {
      const vh = window.innerHeight || 1;
      for (let i = 0; i < parallaxItems.length; i++) {
        const el = parallaxItems[i];
        const rect = el.getBoundingClientRect();
        // Skip off-screen elements to keep GPU work minimal
        if (rect.bottom < -120 || rect.top > vh + 120) continue;

        const speed = parseFloat(el.dataset.parallax) || 0.06;
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const shift = Math.max(-28, Math.min(28, -centerOffset * speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.07)`;
      }
    }
  }

  function scheduleUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }

  updateScrollEffects();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
})();
