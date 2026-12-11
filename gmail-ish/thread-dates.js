// Gmail renders the full date and relative time together as one string.
(() => {
  const selector = '.hx :is(.kv, .h7) .g3';
  function onChange(records) {
    for (const record of records) {
      const parent = record.target.nodeType === Node.ELEMENT_NODE
        ? record.target : record.target.parentElement;
      if (parent?.closest('.a3s, [contenteditable="true"], .gmail-ish-thread-tools, .gmail-ish-action-dock')) continue;
      const timestamp = parent?.closest('.g3');
      if (timestamp?.matches(selector)) update(timestamp);
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE || node.matches('.a3s, [contenteditable="true"]')) continue;
        if (node.matches(selector)) update(node);
        node.querySelectorAll(selector).forEach(update);
      }
    }
  }

  function update(element) {
    if (element.closest('.a3s, [contenteditable="true"]')) return;
    const relative = element.textContent.trim().match(/\(([^()]+)\)$/u)?.[1];
    if (relative) {
      element.dataset.gmailIshRelative = relative;
      if (!element.hasAttribute('tabindex')) {
        element.tabIndex = 0;
        element.dataset.gmailIshTabstop = '';
      }
    } else {
      reset(element);
    }
  }

  function reset(element) {
    delete element.dataset.gmailIshRelative;
    if (element.hasAttribute('data-gmail-ish-tabstop')) {
      element.removeAttribute('tabindex');
      delete element.dataset.gmailIshTabstop;
    }
  }

  watchThreadRoots('.hx', root => {
    root.querySelectorAll(selector).forEach(update);
    const observer = new MutationObserver(onChange);
    observer.observe(root, { childList: true, characterData: true, subtree: true });
    return () => {
      observer.disconnect();
      root.querySelectorAll('[data-gmail-ish-relative]').forEach(reset);
    };
  });
})();
