// Gmail renders the full date and relative time together as one string.
(() => {
  const selector = '.hx :is(.kv, .h7) .g3';
  const desktop = matchMedia('(min-width: 760px) and (forced-colors: none)');
  const observer = new MutationObserver(records => {
    for (const record of records) {
      const parent = record.target.nodeType === Node.ELEMENT_NODE
        ? record.target : record.target.parentElement;
      if (parent?.closest('.a3s, [contenteditable="true"], .sparky-thread-tools, .sparky-action-dock')) continue;
      const timestamp = parent?.closest('.g3');
      if (timestamp?.matches(selector)) update(timestamp);
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE || node.matches('.a3s, [contenteditable="true"]')) continue;
        if (node.matches(selector)) update(node);
        node.querySelectorAll(selector).forEach(update);
      }
    }
  });

  function update(element) {
    if (element.closest('.a3s, [contenteditable="true"]')) return;
    const relative = element.textContent.trim().match(/\(([^()]+)\)$/u)?.[1];
    if (relative) {
      element.dataset.sparkyRelative = relative;
      if (!element.hasAttribute('tabindex')) {
        element.tabIndex = 0;
        element.dataset.sparkyTabstop = '';
      }
    } else {
      reset(element);
    }
  }

  function reset(element) {
    delete element.dataset.sparkyRelative;
    if (element.hasAttribute('data-sparky-tabstop')) {
      element.removeAttribute('tabindex');
      delete element.dataset.sparkyTabstop;
    }
  }

  function sync() {
    observer.disconnect();
    if (desktop.matches) {
      document.querySelectorAll(selector).forEach(update);
      observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    } else {
      document.querySelectorAll('[data-sparky-relative]').forEach(reset);
    }
  }

  desktop.addEventListener('change', sync);
  sync();
})();
