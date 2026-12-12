// Latitudes, longitudes, and eye heights (km) match geometry.py in reproduce.zip.
const stations = {
  Didsbury: [51.66, -114.14, 1.03],
  Pense: [50.416667, -104.983333, 0.58]
};
const east = [-(14 + 41/60), -(24 + 29/60), .01];
const radius = 6371.0088;
const rad = Math.PI / 180;
const arc = h => radius * Math.acos(radius / (radius + h));
const number = km => Math.round(km).toLocaleString('en-US');

// A spherical upper and lower bound for the short arc between the two
// subpoints. It is deliberately independent of the assumed flight direction.
export function bounds(name, height) {
  const [lat, lon, eye] = stations[name];
  const a = Math.sin(rad * (lat - east[0]) / 2) ** 2 +
    Math.cos(rad * lat) * Math.cos(rad * east[0]) * Math.sin(rad * (lon - east[1]) / 2) ** 2;
  const separation = 2 * radius * Math.asin(Math.sqrt(a));
  const reach = arc(eye) + arc(east[2]) + 2 * arc(height);
  return [separation, separation - reach, separation + reach];
}

for (const box of document.querySelectorAll('.cy-limit')) {
  const site = box.querySelector('select');
  const ceiling = box.querySelector('input');
  const band = box.querySelector('.cy-window');
  function display() {
    const [distance, low, high] = bounds(site.value, Number(ceiling.value));
    box.querySelector('output').textContent = ceiling.value + ' km';
    box.querySelector('[data-span]').textContent = number(distance) + ' km';
    box.querySelector('[data-bounds]').textContent = number(low) + '–' + number(high) + ' km';
    band.style.left = (low - 7000) / 80 + '%';
    band.style.width = (high - low) / 80 + '%';
    box.querySelector('.cy-fixed').style.left = (distance - 7000) / 80 + '%';
  }
  box.querySelector('.cy-choices').hidden = false;
  site.addEventListener('change', display);
  ceiling.addEventListener('input', display);
  display();
}
