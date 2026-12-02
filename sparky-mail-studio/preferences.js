// Shared by the settings page and the extension's isolated Gmail scripts.
const studioPalettes = [
  { name: 'Porcelain', sidebar: '#faf9f6', end: '#dddcd5', action: '#52534c', tint: '#e8e7e3', light: true },
  { name: 'Mist', sidebar: '#f6f8fa', end: '#d3dee5', action: '#415b69', tint: '#e5ebee', light: true },
  { name: 'Carbon', sidebar: '#373a3d', end: '#212426', action: '#41474a', tint: '#e5e7e7' },
  { name: 'Midnight', sidebar: '#303949', end: '#1c2533', action: '#374b67', tint: '#e2e7ec' },
  { name: 'Saltwater', sidebar: '#193b49', end: '#194651', action: '#176d77', tint: '#d9eeea' }
];

const studioPreferences = (() => {
  const defaults = Object.freeze({ colour: studioPalettes[0].sidebar, width: 'standard', folded: true });
  const listeners = new Set();
  let current = { ...defaults };

  function normalize(values) {
    return {
      colour: typeof values.colour === 'string' && /^#[0-9a-f]{6}$/i.test(values.colour) ? values.colour.toLowerCase() : defaults.colour,
      width: values.width === 'compact' ? 'compact' : 'standard',
      folded: values.folded !== false
    };
  }

  function publish(values) {
    const previous = current;
    current = normalize(values);
    for (const listener of listeners) listener(current, previous);
  }

  // Merge changes arriving while the initial read is in flight.
  const pending = {};
  let loading = true;
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    const patch = {};
    for (const key of Object.keys(defaults)) {
      if (key in changes) patch[key] = changes[key].newValue ?? defaults[key];
    }
    if (!Object.keys(patch).length) return;
    if (loading) Object.assign(pending, patch);
    publish({ ...current, ...patch });
  });
  const ready = chrome.storage.sync.get(defaults).then(values => {
    loading = false;
    publish({ ...values, ...pending });
  });
  return { defaults, get current() { return current; }, ready, subscribe: fn => listeners.add(fn) };
})();
