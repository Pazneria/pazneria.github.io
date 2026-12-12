import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import data from '../investigations/greenwich-moon/readings.js';
import sweep from '../investigations/greenwich-moon/motion.js';

const read=file=>readFileSync(new URL('../investigations/greenwich-moon/'+file,import.meta.url),'utf8');
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)].toFixed(1);

test('Greenwich observation and prediction counts match the printed figure',()=>{
  assert.deepEqual(data.series.map(a=>a.length),[167,1503,1503]);
  assert.deepEqual(data.series.map(median),['35.8','22.9','109.2']);
  assert.deepEqual(data.series.map(a=>a.filter(x=>x<=60).length),[121,1347,443]);
  assert.deepEqual(data.pairs.map(r=>r[1]).length,167);
  assert.equal(new Set(data.pairs.map(r=>r[1])).size,167);
  assert.equal(data.pairs.filter(r=>Math.abs(r[3])<Math.abs(r[2])).length,125);
  for(const [i,m] of [[2,'175.5'],[3,'81.4']])assert.equal(median(data.pairs.map(r=>Math.abs(r[i]))),m);
  for(const [date,id,,,page] of data.pairs){
    assert.equal(+id.slice(1,4),page);
    assert.ok(page>=33&&page<=112&&date>='1689-11-16'&&date<='1692-07-15');
  }
});

test('Greenwich wire and contact buttons agree with the spherical model',()=>{
  assert.deepEqual(sweep.map(g=>g.id),['H1932','H3431']);
  for(const g of sweep){
    assert.equal(g.pos.length,13);
    assert.ok(g.pos.every((x,i,a)=>!i||a[i-1]<x));
    assert.ok(g.rimtime<-6&&g.termtime>-.6&&g.termtime<0);
    for(const [t,x] of [[g.rimtime,-100],[g.termtime,g.x0]]){
      const i=Math.floor(t+10);
      assert.ok(Math.abs(g.pos[i]+(t+10-i)*(g.pos[i+1]-g.pos[i])-x)<.002);
    }
    assert.equal(((g.pos[10]-g.x0)*g.width/100).toFixed(2),g.miss.toFixed(2));
  }
});

test('Greenwich independent question omits earlier findings',()=>{
  for(const file of ['question.txt','start/index.html']){
    assert.doesNotMatch(read(file),/Sect\.|terminator|H1932|H3431|167 positions|sign change|Virgo|133″/i);
  }
});
