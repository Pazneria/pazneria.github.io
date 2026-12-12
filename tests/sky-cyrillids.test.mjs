import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {monthDay} from '../investigations/sky-1648/calendar.js';

const read = file => readFileSync(new URL('../investigations/' + file, import.meta.url), 'utf8');

test('The Shunzhi calendar keeps the printed date separate from possible repairs', () => {
  for (const [year, lastDay, lastDate] of [
    [4, 30, '1648-01-24'], [5, 29, '1649-02-10'], [7, 29, '1651-01-20']
  ]) {
    const end = Date.parse(lastDate);
    for (let day = 1; day <= 30; day++) {
      const value = monthDay(year, day);
      assert.equal(value.length, lastDay);
      assert.equal(value.date, day > lastDay ? null : end - (lastDay - day) * 86400000);
    }
  }
  assert.equal(monthDay(4, 30).gap, 8);
  assert.equal(monthDay(5, 30).gap, null);
  assert.throws(() => monthDay(5, 31), RangeError);
});

test('The visibility interval expands at both ends without moving either observer', async t => {
  // The article module mounts any instruments it finds at import time.
  globalThis.document = {querySelectorAll: () => []};
  t.after(() => { delete globalThis.document; });
  const {bounds} = await import('../investigations/cyrillids-1913/horizon.js');
  for (const [station, expected] of [
    ['Didsbury', [11259, 9392, 13127]], ['Pense', [10605, 8766, 12444]]
  ]) {
    assert.deepEqual(bounds(station, 60).map(Math.round), expected);
    let previous = 0;
    for (let height = 40; height <= 120; height += 5) {
      const [distance, low, high] = bounds(station, height);
      assert.equal(Math.round(distance), expected[0]);
      assert.ok(Math.abs((low + high) / 2 - distance) < 1e-8);
      assert.ok(high - low > previous);
      previous = high - low;
    }
  }
  assert.match(read('cyrillids-1913/horizon.inc.html'), /9,392–13,127 km/);
});

test('Independent briefs give the original questions without the proposed answers', () => {
  for (const [slug, clues] of [
    ['sky-1648', /29 days|thirtieth|Xiao County|Shunzhi|1649/i],
    ['cyrillids-1913', /Didsbury|Loveland|Vinnen|Pense|11,251|0ACW0/i]
  ]) {
    for (const file of ['question.txt', 'start/index.html']) {
      assert.doesNotMatch(read(slug + '/' + file), clues);
    }
  }
});
