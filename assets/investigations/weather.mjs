import {readFileSync} from 'node:fs';
import {figures} from './weather.js';

// Share the rendering code with the browser. The article can be read offline
// and the opening view of each figure is available without JavaScript.
export function weather(name) {
  if (!Object.hasOwn(figures, name)) throw Error('Unknown weather figure ' + name);
  const file = {stations: 'observations', pressure: 'pressure'}[name];
  const data = file ? JSON.parse(readFileSync('investigations/atlantic-1908/' + file + '.json', 'utf8')) : null;
  const json = data ? '<script type="application/json">' + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>' : '';
  return '<div class="wx" data-wx="' + name + '">' + figures[name](data) + json + '</div>';
}
