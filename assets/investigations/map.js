// The build supplies a readable four-panel atlas even without this enhancement.
for (const atlas of document.querySelectorAll('.geo-map')) {
  const all = selector => [...atlas.querySelectorAll(selector)];
  const layers = all('.gm-layer');
  const controls = {
    gmView: i => layers.forEach((panel,j) => { panel.hidden = j !== +i; }),
    gmSite: i => { atlas.dataset.site = i; },
    gmModel: i => { atlas.dataset.fit = i; }
  };
  for (const [key, act] of Object.entries(controls)) {
    const buttons = all('button').filter(b => b.dataset[key] !== undefined);
    for (const b of buttons) b.addEventListener('click', () => {
      act(b.dataset[key]);
      for (const other of buttons)
        other.setAttribute('aria-pressed', String(other.dataset[key] === b.dataset[key]));
    });
  }
  controls.gmView(0);
  atlas.classList.add('gm-ready');
}
