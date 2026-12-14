// Let the site's image viewer handle the same three points from the key and the photo.
const desk = document.querySelector('[data-howe-desk]');
const links = [...desk.querySelectorAll('.hd-strip a')];
const entries = links.map(a => document.getElementById(a.hash.slice(1)));
const nav = desk.querySelector('.hd-strip');
const statusLine = document.createElement('p');
statusLine.className = 'hd-live';
statusLine.setAttribute('role', 'status');
desk.append(statusLine);

for (const entry of entries) {
  const frame = entry.querySelector('.hd-mat');
  const picture = frame.querySelector('img');
  const spots = JSON.parse(frame.querySelector('a').dataset.spots);
  const rows = entry.querySelectorAll('.hd-key li');
  for (const [i, [label, x, y]] of spots.entries()) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.dataset.spot = i;
    pin.className = 'hd-pin';
    pin.style.left = (100 * x / Number(picture.getAttribute("width"))) + '%';
    pin.style.top = (100 * y / Number(picture.getAttribute("height"))) + '%';
    pin.textContent = i + 1;
    pin.setAttribute('aria-label', 'Enlarge ' + label.toLowerCase());
    // The larger, labelled control in the key is the keyboard equivalent.
    pin.tabIndex = -1;
    frame.append(pin);
    const key = document.createElement('button');
    key.type = 'button';
    key.dataset.spot = i;
    key.append(...rows[i].childNodes);
    rows[i].append(key);
    for (const [a, b] of [[pin, key], [key, pin]]) {
      for (const event of ['focus', 'pointerenter']) a.addEventListener(event, () => b.classList.add('is-lit'));
      for (const event of ['blur', 'pointerleave']) a.addEventListener(event, () => b.classList.remove('is-lit'));
    }
  }
  const expand = entry.querySelector('.hd-enlarge');
  expand.dataset.spots = JSON.stringify(spots);
}

function choose(index) {
  entries.forEach((entry, j) => {
    entry.hidden = j !== index;
    if (j === index) links[j].setAttribute('aria-current', 'true');
    else links[j].removeAttribute('aria-current');
  });
  statusLine.textContent = links[index].getAttribute('aria-label');
}
function selectFromHash() {
  const index = links.findIndex(a => a.hash === location.hash);
  if (index >= 0) choose(index);
  return index;
}
for (const [i, link] of links.entries()) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    choose(i);
    history.replaceState(history.state, '', link.hash);
  });
}
nav.addEventListener('keydown', event => {
  const current = links.indexOf(event.target);
  if (current === -1) return;
  const i = ({ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: links.length - 1})[event.key];
  if (i == null) return;
  event.preventDefault();
  const next = links[(i + links.length) % links.length];
  next.focus();
  next.click();
});
if (selectFromHash() < 0) choose(0);
window.addEventListener('hashchange', () => {
  if (selectFromHash() >= 0) desk.scrollIntoView({block:'start'});
});
