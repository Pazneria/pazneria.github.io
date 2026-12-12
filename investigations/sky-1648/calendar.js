// First day and following New Year, as in months.csv. Endpoints are exclusive.
// Whole UTC days keep the historical civil dates independent of the reader's time zone.
const bounds = new Map([
  [4, ['1647-12-26', '1648-01-25']],
  [5, ['1649-01-13', '1649-02-11']],
  [7, ['1650-12-23', '1651-01-21']]
]);
const dayMs = 86400000;
const spot = Date.parse('1648-01-16');
const formatter = options => new Intl.DateTimeFormat('en-GB',
  { timeZone: 'UTC', day: 'numeric', month: 'short', ...options });
const full = formatter({ year: 'numeric' });
const short = formatter({});

export function monthDay(year, day) {
  if (!bounds.has(year) || !Number.isInteger(day) || day < 1 || day > 30) {
    throw new RangeError('Choose a displayed year and a day from 1 to 30.');
  }
  const [first, next] = bounds.get(year).map(date => Date.parse(date));
  const last = next - dayMs;
  const length = (next - first) / dayMs;
  const date = day <= length ? first + (day - 1) * dayMs : null;
  return { first, next, last, length, date, gap: date === null ? null : (date - spot) / dayMs };
}

function mount(panel) {
  const el = selector => panel.querySelector(selector);
  const yearButtons = panel.querySelectorAll('[data-year]');
  let year = 5;
  let day = 30;
  const days = Array.from({ length: 10 }, (_, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(String(i + 21), document.createElement('span'));
    button.addEventListener('click', () => { day = i + 21; render(); });
    return button;
  });
  el('.sky-days').append(...days);
  for (const button of yearButtons) {
    button.addEventListener('click', () => { year = Number(button.dataset.year); render(); });
  }

  function render() {
    const m = monthDay(year, day);
    for (const b of yearButtons) b.setAttribute('aria-pressed', String(Number(b.dataset.year) === year));
    el('[data-span]').textContent = full.format(m.first) + ' – ' + full.format(m.last);
    el('[data-length]').textContent = m.length + ' days';
    days.forEach((b, i) => {
      const n = i + 21;
      const { date } = monthDay(year, n);
      b.classList.toggle('sky-gap', date === null);
      b.setAttribute('aria-pressed', String(day === n));
      b.setAttribute('aria-label', 'Day ' + n + ', ' + (date === null ? 'absent from this month' : full.format(date)));
      b.lastElementChild.textContent = date === null ? 'Absent' : short.format(date);
    });
    el('[data-heading]').textContent = 'Day ' + day + ' · ' + (m.date === null ? 'No such day' : full.format(m.date));
    let reading;
    if (m.date === null) {
      reading = 'Year ' + year + ' ended on day 29. The next morning, ' + full.format(m.next) + ', began year ' + (year + 1) + '.';
    } else if (m.gap === 0) {
      reading = 'The Korean court recorded the black spot on this date. Count eight days forward to the published date for the lights.';
    } else if (m.gap === 8) {
      reading = 'Eight days after the Korean spot. This is the published date, one Shunzhi year earlier than the heading in the gazetteer.';
    } else if (m.gap === -1) {
      reading = 'One day before the Korean spot report.';
    } else {
      reading = m.gap + (m.gap === 1 ? ' day' : ' days') + ' after the Korean spot report of 16 January 1648.';
    }
    el('[data-reading]').textContent = reading;
  }
  render();
  el('.sky-static').hidden = true;
  el('.sky-live').hidden = false;
}

if (typeof document !== 'undefined') document.querySelectorAll('.sky-calendar').forEach(mount);
