// Figure centers are measured in the original JPEG pixel grids. Guides stay in
// those grids as the CSS scales the images. Points come from the two plot checks.
const positions = {
  low: { range: 2856, height: 42.4, speed: 8.60 },
  high: { range: 4743, height: 100, speed: 8.03 }
};

function guide(svg, x0, y0, x, y) {
  svg.querySelector('path').setAttribute('d', 'M' + x0 + ' ' + y + 'H' + x + 'V' + y0);
  const ring = svg.querySelector('circle');
  ring.setAttribute('cx', x);
  ring.setAttribute('cy', y);
}

for (const figure of document.querySelectorAll('.cy-plots')) {
  const controls = figure.querySelector('.cy-switch');
  const buttons = controls.querySelectorAll('button');
  const [altitude, velocity] = figure.querySelectorAll('.cy-graph svg');
  function select(key) {
    const {range, height, speed} = positions[key];
    guide(altitude, 26, 456, 26 + 322 * (range - 1000) / 5000, 456 - 433 * height / 100);
    guide(velocity, 28, 584, 28 + 418.5 * range / 6000, 584 - 554.5 * (speed - 4) / 9);
    figure.querySelector('[data-range]').textContent = range.toLocaleString('en-US') + ' km';
    figure.querySelector('[data-height]').textContent = height + ' km';
    figure.querySelector('[data-speed]').textContent = String(speed) + ' km/s';
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.point === key));
  }
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.point));
  select('high');
  controls.hidden = false;
}
