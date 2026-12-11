// Watch for conversation containers coming and going. Each feature watches its
// own container for detailed changes and returns a cleanup function when mounted.
const watchThreadRoots = (() => {
  const desktop = matchMedia('(min-width: 760px) and (forced-colors: none)');
  const ignored = '.a3s, [contenteditable="true"], .gmail-ish-thread-tools, .gmail-ish-action-dock';
  const features = [];
  let selector;

  function mount(root) {
    if (!root.isConnected || root.closest(ignored)) return;
    for (const feature of features) {
      if (root.matches(feature.selector) && !feature.active.has(root)) {
        feature.active.set(root, feature.start(root));
      }
    }
  }

  function prune() {
    for (const { active } of features) {
      for (const [root, stop] of active) {
        if (desktop.matches && root.isConnected) continue;
        stop();
        active.delete(root);
      }
    }
  }

  const observer = new MutationObserver(records => {
    prune();
    for (const record of records) {
      if (record.target.closest(ignored)) continue;
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE || node.matches(ignored)) continue;
        if (node.matches(selector)) mount(node);
        node.querySelectorAll(selector).forEach(mount);
      }
    }
  });

  function activate() {
    observer.disconnect();
    prune();
    if (!desktop.matches) return;
    observer.observe(document.body, { childList: true, subtree: true });
    document.querySelectorAll(selector).forEach(mount);
  }

  desktop.addEventListener('change', activate);
  return (selectorForFeature, start) => {
    features.push({ selector: selectorForFeature, start, active: new Map() });
    selector = features.map(feature => feature.selector).join(',');
    activate();
  };
})();
