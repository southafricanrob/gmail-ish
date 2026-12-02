// Keep Gmail's own message list, editor and actions in place as it switches threads.
(() => {
  const desktop = matchMedia('(min-width: 760px) and (forced-colors: none)');
  const views = new Map();
  const listSelector = '.a98.iY .hx > [role="list"]';
  const dirtyPanels = new Set();
  let discover = true;
  let frame = 0;
  let readerId = 0;

  function button(label) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    return element;
  }

  function updateAvatars(view, rows) {
    const people = new Map();
    for (const row of rows) {
      const sender = row.querySelector('[email], .gD, .yP, .zF');
      const photo = row.querySelector('img.ajn, .aju img, .adw img, img[alt][src*="googleusercontent.com"]');
      const name = sender?.getAttribute('name') || sender?.textContent.trim() || photo?.alt || '';
      const email = sender?.getAttribute('email');
      const key = email || name;
      if (key && !people.has(key)) people.set(key, name || email);
      if (people.size === 3) break;
    }
    const signature = JSON.stringify([...people.values()]);
    if (signature === view.avatarSignature) return;
    view.avatarSignature = signature;
    view.avatars.replaceChildren();
    for (const name of people.values()) {
      const avatar = document.createElement('span');
      const words = name.split('@')[0].trim().split(/[\s._-]+/u).filter(Boolean);
      avatar.textContent = ((words[0]?.[0] || '?') + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase();
      view.avatars.append(avatar);
    }
    if (!people.size) view.avatars.textContent = '↶';
  }

  function mount(list, panel) {
    const tools = document.createElement('div');
    tools.className = 'sparky-thread-tools';
    const view = { list, panel, tools, history: button('Earlier messages'),
      avatars: document.createElement('span'), label: document.createElement('span'), dock: document.createElement('div'), folded: studioPreferences.current.folded };
    view.history.dataset.history = '';
    view.avatars.className = 'sparky-history-avatars';
    view.avatars.setAttribute('aria-hidden', 'true');
    view.history.replaceChildren(view.avatars, view.label);
    view.dock.className = 'sparky-action-dock';
    view.dock.setAttribute('role', 'group');
    view.dock.setAttribute('aria-label', 'Message actions');
    view.actions = {};
    let viewport = panel.parentElement;
    while (viewport && !/^(auto|scroll)$/.test(getComputedStyle(viewport).overflowY)) {
      viewport = viewport.parentElement;
    }
    view.viewport = viewport || document.documentElement;
    const anchor = '--sparky-reader-' + (++readerId);
    view.viewport.style.setProperty('--sparky-reader-anchor', anchor);
    view.dock.style.positionAnchor = anchor;
    panel.append(view.dock);
    for (const [label, path] of Object.entries({
      Reply: 'M9 6l-6 6 6 6 M4 12h8q7 0 9 7',
      'Reply all': 'M8 6l-6 6 6 6 M14 6l-6 6 6 6 M9 12h5q5 0 8 7',
      Forward: 'M15 6l6 6-6 6 M20 12h-8q-7 0-9 7'
    })) {
      const control = button(label);
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('aria-hidden', 'true');
      const stroke = document.createElementNS(icon.namespaceURI, 'path');
      stroke.setAttribute('d', path);
      icon.append(stroke);
      control.prepend(icon);
      control.setAttribute('aria-label', label);
      control.onclick = event => {
        const target = view.actions[label];
        if (event.isTrusted && target?.isConnected && panel.contains(target)) target.click();
      };
      view.dock.append(control);
    }
    view.history.onclick = () => {
      view.folded = !view.folded;
      refresh(view);
    };
    tools.append(view.history);
    list.before(tools);
    views.set(list, view);
    return view;
  }

  function refresh(view) {
    const { list, panel } = view;
    const children = Array.from(list.children);
    const firstOpen = children.findIndex(row => row.matches('.h7[aria-expanded="true"]'));
    const rows = [];
    let count = 0;
    for (const [index, row] of children.entries()) {
      let earlier = false;
      if (index < firstOpen) {
        if (row.matches('.kv[aria-expanded="false"]')) {
          earlier = true;
          rows.push(row);
          count++;
        } else if (row.matches('[role="button"], button') || row.querySelector('[role="button"], button')) {
          const value = row.textContent.trim();
          earlier = /^\d+$/.test(value);
          if (earlier) count += Number(value);
        }
      }
      row.toggleAttribute('data-sparky-earlier', earlier);
    }
    updateAvatars(view, rows);
    const label = count + ' earlier message' + (count === 1 ? '' : 's');
    if (view.label.textContent !== label) view.label.textContent = label;
    view.history.hidden = !count;
    view.history.setAttribute('aria-expanded', String(!view.folded));
    list.toggleAttribute('data-sparky-folded', Boolean(count && view.folded));

    const native = panel.querySelector('.amr .amn:has(.ams):not(.a3s *, [contenteditable="true"] *)');
    const actions = {};
    const selector = '[role="button"], button, a[href], [role="link"], .ams';

    for (const node of native?.querySelectorAll(selector) || []) {
      // Gmail sometimes wraps the label in .ams inside the clickable button.
      const wrapper = node.parentElement.closest(selector);
      if (wrapper && native.contains(wrapper)) continue;
      if (node.closest('[hidden], [aria-hidden="true"]')) continue;
      const labels = [node.getAttribute('aria-label'), node.textContent, node.title, node.dataset.tooltip]
        .filter(Boolean).map(value => value.trim().toLowerCase());
      if (labels.includes('reply to all')) labels.push('reply all');
      const control = [...view.dock.children].find(button =>
        labels.includes(button.textContent.toLowerCase()));
      if (!control || actions[control.textContent] || node.matches(':disabled, [aria-disabled="true"]')) {
        continue;
      }
      actions[control.textContent] = node;
    }
    view.actions = actions;
    const editing = !!panel.querySelector('.btDi4d [contenteditable="true"]');
    for (const control of view.dock.children) control.disabled = editing || !actions[control.textContent];
    // Keep Gmail's own controls usable if its footer layout or language changes.
    const useDock = !native || Boolean(actions.Reply || actions['Reply all']) && Boolean(actions.Forward);
    view.dock.hidden = !useDock;
    if (view.dock.parentElement !== panel) panel.append(view.dock);
  }

  function sync() {
    frame = 0;
    const lists = discover ? (desktop.matches ? [...document.querySelectorAll(listSelector)] : []) : [...views.keys()];
    discover = false;
    for (const [list, view] of views) {
      if (lists.includes(list) && view.tools.isConnected) continue;
      if (view.viewport.style.getPropertyValue('--sparky-reader-anchor') === view.dock.style.positionAnchor) {
        view.viewport.style.removeProperty('--sparky-reader-anchor');
      }
      view.tools.remove();
      view.dock.remove();
      list.removeAttribute('data-sparky-folded');
      for (const row of list.children) row.removeAttribute('data-sparky-earlier');
      views.delete(list);
    }
    for (const list of lists) {
      if (list.closest('.a3s, [contenteditable="true"]')) continue;
      const view = views.get(list);
      if (!view) refresh(mount(list, list.closest('.a98.iY')));
      else if (dirtyPanels.has(view.panel)) refresh(view);
    }
    dirtyPanels.clear();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(sync);
  }
  window.addEventListener('hashchange', () => {
    for (const view of views.values()) {
      view.folded = studioPreferences.current.folded;
      dirtyPanels.add(view.panel);
    }
    discover = true;
    schedule();
  });
  const observer = new MutationObserver(records => {
    for (const record of records) {
      const target = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
      if (!target || target.closest('.a3s,.sparky-thread-tools,.sparky-action-dock')) continue;
      if (target.closest('[contenteditable="true"]') && record.attributeName !== 'contenteditable') continue;
      const panel = target.closest('.a98.iY');
      if (panel) dirtyPanels.add(panel);
      if (record.type === 'childList') {
        for (const node of [...record.addedNodes, ...record.removedNodes]) {
          if (node.nodeType === Node.ELEMENT_NODE &&
              (node.matches('[role="list"], .sparky-thread-tools') || node.querySelector('.hx > [role="list"], .sparky-thread-tools'))) discover = true;
        }
      }
    }
    if (discover || dirtyPanels.size) schedule();
  });
  function activate() {
    observer.disconnect();
    discover = true;
    if (desktop.matches) observer.observe(document.body, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['aria-expanded','aria-label','title','data-tooltip','contenteditable','aria-disabled','disabled','hidden','aria-hidden']
    });
    sync();
  }
  studioPreferences.subscribe((next, previous) => {
    if (next.folded === previous.folded) return;
    for (const view of views.values()) {
      view.folded = next.folded;
      dirtyPanels.add(view.panel);
    }
    schedule();
  });
  desktop.addEventListener('change', activate);
  activate();
})();
