// Capture native scrolling from either Gmail list layout, including keyboard scrolls.
(() => {
  const timers = new WeakMap();
  const desktop = matchMedia('(min-width: 760px) and (forced-colors: none)');
  document.addEventListener('scroll', ({ target }) => {
    if (!desktop.matches || !(target instanceof Element) || !target.matches('.Nu, .Tm')) return;
    if (!timers.has(target)) {
      if (!target.querySelector('tr.zA')) return;
      target.setAttribute('data-gmail-ish-scrolling', '');
    }
    clearTimeout(timers.get(target));
    timers.set(target, setTimeout(() => {
      target.removeAttribute('data-gmail-ish-scrolling');
      timers.delete(target);
    }, 650));
  }, { capture: true, passive: true });
})();
