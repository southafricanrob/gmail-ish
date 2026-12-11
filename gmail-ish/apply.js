(() => {
  function readableAccent(hex) {
    const rgb = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
    // Keep white labels and icons readable even with a very pale custom colour.
    function luminance() {
      const [r, g, b] = rgb.map(value => {
        const v = value / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    }
    while (luminance() > 0.12) rgb.forEach((v, i) => { rgb[i] = Math.floor(v * 0.95); });
    return 'rgb(' + rgb.join(' ') + ')';
  }

  function apply({ colour, width }) {
    const style = document.documentElement.style;
    const accent = readableAccent(colour);
    const theme = studioPalettes.find(option => option.sidebar === colour);
    const sidebar = theme?.sidebar ?? accent;
    const action = theme?.action ?? accent;
    const ink = theme?.light ? '#323a3c' : '#ffffff';
    const palette = {
      '--gmail-ish-nav-surface': sidebar, '--gmail-ish-action': action,
      '--gmail-ish-nav-text': ink, '--gmail-ish-nav-muted': theme?.light ? '#495257' : '#e8edef',
      '--studio-icon-invert': theme?.light ? '0' : '1',
      '--gmail-ish-nav-hover': 'color-mix(in srgb, ' + sidebar + ' 90%, ' + ink + ')',
      '--gmail-ish-nav-active': 'color-mix(in srgb, ' + sidebar + ' 82%, ' + ink + ')',
      '--gmail-ish-secondary': theme?.tint ?? 'color-mix(in srgb, ' + accent + ' 14%, white)',
      '--gmail-ish-on-secondary': theme?.light ? action : sidebar, '--studio-selection': action,
      '--studio-mid': sidebar, '--studio-end': theme?.end ?? 'color-mix(in srgb, ' + sidebar + ' 78%, ' + action + ')'
    };
    for (const [key, value] of Object.entries(palette)) {
      style.setProperty(key, value);
    }
    style.setProperty('--gmail-ish-rail-width', width === 'compact' ? '176px' : '208px');
  }
  studioPreferences.subscribe(apply);
})();
