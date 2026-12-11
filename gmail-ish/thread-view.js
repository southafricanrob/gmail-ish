// Keep Gmail's own message list, editor and actions in place as it switches threads.
(() => {
  const views = new Map();
  const listSelector = '.hx > [role="list"]';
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
    tools.className = 'gmail-ish-thread-tools';
    const view = { list, panel, tools, history: button('Earlier messages'),
      avatars: document.createElement('span'), label: document.createElement('span'), dock: document.createElement('div'), folded: studioPreferences.current.folded };
    view.history.dataset.history = '';
    view.avatars.className = 'gmail-ish-history-avatars';
    view.avatars.setAttribute('aria-hidden', 'true');
    view.history.replaceChildren(view.avatars, view.label);
    view.dock.className = 'gmail-ish-action-dock';
    view.dock.setAttribute('role', 'group');
    view.dock.setAttribute('aria-label', 'Message actions');
    view.actions = {};
    view.revealedGroups = new WeakSet();
    let viewport = panel.parentElement;
    while (viewport && !/^(auto|scroll)$/.test(getComputedStyle(viewport).overflowY)) {
      viewport = viewport.parentElement;
    }
    view.viewport = viewport || document.documentElement;
    const anchor = '--gmail-ish-reader-' + (++readerId);
    view.viewport.style.setProperty('--gmail-ish-reader-anchor', anchor);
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
    const latest = children.findLastIndex(row => row.matches('.kv, .h7'));
    const rows = [];
    const groups = [];
    let count = 0;
    for (const [index, row] of children.entries()) {
      let earlier = false;
      if (index < latest && !row.querySelector('[contenteditable="true"]')) {
        if (row.matches('.kv, .h7')) {
          earlier = true;
          rows.push(row);
          count++;
        } else if (row.matches('.kQ, .kx')) {
          // Gmail represents a folded group with spacer rows and one count button.
          earlier = true;
          const control = row.querySelector('.adx[role="button"][aria-expanded="false"]');
          if (control && /^\d+$/.test(control.textContent.trim())) {
            count += Number(control.textContent.trim());
            groups.push(control);
          }
        }
      }
      row.toggleAttribute('data-gmail-ish-earlier', earlier);
    }
    updateAvatars(view, rows);
    const label = count + ' earlier message' + (count === 1 ? '' : 's');
    if (view.label.textContent !== label) view.label.textContent = label;
    view.history.hidden = !count;
    view.history.setAttribute('aria-expanded', String(!view.folded));
    list.toggleAttribute('data-gmail-ish-folded', Boolean(count && view.folded));

    if (!view.folded) {
      for (const control of groups) {
        if (!view.revealedGroups.has(control)) {
          view.revealedGroups.add(control);
          control.click();
        }
      }
    }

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
    for (const control of view.dock.children) control.disabled = !actions[control.textContent];
    // Keep Gmail's own controls usable if its footer layout or language changes.
    const useDock = !native || Boolean(actions.Reply || actions['Reply all']) && Boolean(actions.Forward);
    const editors = panel.querySelectorAll(':is(.btDi4d, .hx) [contenteditable="true"][role="textbox"]:not(.a3s *, [role="dialog"] *)');
    view.dock.hidden = !useDock || Array.from(editors).some(editor => editor.checkVisibility());
    if (view.dock.parentElement !== panel) panel.append(view.dock);
  }

  function remove(view) {
    const { list, viewport, dock } = view;
    if (viewport.style.getPropertyValue('--gmail-ish-reader-anchor') === dock.style.positionAnchor) {
      viewport.style.removeProperty('--gmail-ish-reader-anchor');
    }
    view.tools.remove();
    dock.remove();
    list.removeAttribute('data-gmail-ish-folded');
    for (const row of list.children) row.removeAttribute('data-gmail-ish-earlier');
    views.delete(list);
  }

  watchThreadRoots('.a98.iY', panel => {
    let frame = 0;
    function sync() {
      frame = 0;
      const lists = new Set([...panel.querySelectorAll(listSelector)].filter(list =>
        !list.closest('.a3s, [contenteditable="true"]') && list.closest('.a98.iY') === panel));
      for (const view of views.values()) {
        if (view.panel === panel && (!lists.has(view.list) || !view.tools.isConnected)) remove(view);
      }
      for (const list of lists) refresh(views.get(list) || mount(list, panel));
    }
    const observer = new MutationObserver(records => {
      if (frame) return;
      const relevant = records.some(record => {
        const target = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
        if (!target || target.closest('.a3s,.gmail-ish-thread-tools,.gmail-ish-action-dock')) return false;
        return record.attributeName === 'contenteditable' || !target.closest('[contenteditable="true"]');
      });
      if (relevant) frame = requestAnimationFrame(sync);
    });
    sync();
    observer.observe(panel, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['aria-expanded','aria-label','title','data-tooltip','contenteditable','aria-disabled','disabled','hidden','aria-hidden']
    });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const view of views.values()) if (view.panel === panel) remove(view);
    };
  });

  function resetFolding() {
    for (const view of views.values()) {
      view.folded = studioPreferences.current.folded;
      refresh(view);
    }
  }
  window.addEventListener('hashchange', resetFolding);
  studioPreferences.subscribe((next, previous) => {
    if (next.folded !== previous.folded) resetFolding();
  });
})();
