(async () => {
  const form = document.querySelector('form');
  const picker = document.querySelector('#colour');
  const palette = document.querySelector('#palette');
  const status = document.querySelector('output');
  for (const { name, sidebar, end } of studioPalettes) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.colour = sidebar;
    button.textContent = name;
    button.style.setProperty('--rail', sidebar);
    button.style.setProperty('--end', end);
    palette.append(button);
  }
  function render({ colour, width, folded }) {
    for (const swatch of palette.children) swatch.setAttribute('aria-pressed', String(swatch.dataset.colour === colour));
    picker.value = colour;
    document.querySelector('#hex').textContent = colour.toUpperCase();
    form.elements.width.value = width;
    form.elements.folded.value = String(folded);
  }
  async function save(patch) {
    try {
      await chrome.storage.sync.set(patch);
      status.textContent = 'Saved';
    } catch {
      render(studioPreferences.current);
      status.textContent = 'Could not save';
    }
  }
  studioPreferences.subscribe(render);
  try { await studioPreferences.ready; } catch { status.textContent = 'Could not load settings'; }
  render(studioPreferences.current);
  palette.onclick = event => { if (event.target.dataset.colour) save({ colour:event.target.dataset.colour }); };
  picker.onchange = () => save({ colour:picker.value });
  form.onchange = ({ target }) => {
    if (target.name === 'width') save({ width:target.value });
    if (target.name === 'folded') save({ folded:target.value === 'true' });
  };
  document.querySelector('#reset').onclick = () => save(studioPreferences.defaults);
})();
