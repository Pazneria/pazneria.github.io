import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';

const read = f => readFileSync(new URL('../investigations/marine-dates/'+f,import.meta.url));
const page = read('index.html').toString();
const data = JSON.parse(read('examples.json'));
const {records} = data;
const hour = 3600000;

test('case 010 has its own review, links both ways and leaves a neutral brief',()=>{
  const article=JSON.parse(read('case.json'));
  const storm=JSON.parse(read('../atlantic-1908/case.json'));
  assert.equal(article.id,10);
  assert.equal(storm.companionId,article.id);
  assert.equal(article.companionId,storm.id);
  assert.match(page,/Companion · Nº 001.*The Ship Inside the Circle/i);
  assert.match(read('../atlantic-1908/index.html').toString(),/Companion · Nº 010.*A day out of place/);
  for(const index of ['../index.html','../open/index.html']){
    const s=read(index).toString();
    assert.match(s,/data-finding="Under investigation" data-review="Submitted for review"[^>]*>[^]*?marine-dates\//);
  }
  assert.match(page,/awaiting external verification.*left it out of the December 18 submission/);
  assert.match(page,/no external scientific peer review/);
  for(const f of ['question.txt','start/index.html'])
    assert.doesNotMatch(read(f).toString(),/355,209|Submitted for review|ERA-20C|rollovers\.txt|whole-degree/);
});

test('the public programs are the December 18 files with their original names and bytes',()=>{
  const sent={
    'deck215.txt':'1498f92ed40f8c4b808debe0ffb19ba5005e2b4ed1568686d33dc69a9657110a',
    'pairs.txt':'e6208e4dabed3c4d75999d41df19bc669e82b3f6d5b896d233cb46d315529703',
    'rollovers.txt':'89b972ceebe2cd5c5a458afaed09627fe1f20e00572643c23ab5ab6112975bff'
  };
  for(const [name,sha] of Object.entries(sent)){
    assert.equal(createHash('sha256').update(read(name)).digest('hex'),sha);
    assert.ok(page.includes('download="'+name+'" href="./'+name+'"'));
  }
  for(const [file] of JSON.parse(read('case.json')).downloads)assert.ok(read(file).length>0);
  assert.equal(read('replication.zip').readUInt32LE(),0x04034b50);
});

test('a single clock conversion predicts both shifts and aligns the German pair',()=>{
  for(const key of ['early','late']){
    const r=records[data[key].uid];
    const local=Date.parse(r.card)+4*Number(r.code)*hour;
    const zone=Math.sign(r.lon)*Math.round(Math.trunc(Math.abs(r.lon))/15);
    const trial=local-zone*hour;
    assert.equal(trial,Date.parse(r.trial));
    assert.equal(Date.parse(r.utc)-trial,(key==='early'?-24:24)*hour);
  }
  const [a,b]=data.pair.map(id=>records[id]);
  assert.equal(Date.parse(a.utc)-Date.parse(b.utc),24*hour);
  assert.equal(a.trial,b.utc);
  for(const k of ['lat','lon','air','sea','sheet','wind_dir','wind_ms','slp'])assert.equal(a[k],b[k]);
});

test('plotted distances use four-hour brackets on each day and the same fixed position',()=>{
  const deg=Math.PI/180, r=records[data.early.uid];
  function distance(o){
    const h=Math.sin(deg*(o.lat-r.lat)/2)**2+
      Math.cos(deg*r.lat)*Math.cos(deg*o.lat)*Math.sin(deg*(o.lon-r.lon)/2)**2;
    return Math.round(12742.0176*Math.asin(Math.sqrt(h))*1000)/1000;
  }
  for(const key of ['utc','trial']){
    const s=data.early[key], a=records[s.before], b=records[s.after];
    assert.equal(Date.parse(r[key])-Date.parse(a.utc),4*hour);
    assert.equal(Date.parse(b.utc)-Date.parse(r[key]),4*hour);
    assert.deepEqual([distance(a),distance(b)],s.leg_km);
    assert.equal(distance({lat:(a.lat+b.lat)/2,lon:(a.lon+b.lon)/2}),s.error_km);
    assert.ok(page.includes(s.error_km+' km'));
  }
});

test('972 months reconcile by year and decade, preserving blanks outside the search',()=>{
  const table=f=>read(f+'.csv').toString().trim().split(/\r?\n/).slice(1).map(row=>row.split(','));
  const months=table('monthly');
  const sum=rows=>[1,2,3,4].map(k=>rows.reduce((n,row)=>n+Number(row[k]),0));
  assert.equal(months.length,972);
  assert.deepEqual(sum(months),[227817,121613,5779,355209]);
  months.forEach(([m,a,b,c,t],i)=>{
    assert.equal(m,new Date(Date.UTC(1860,i,1)).toISOString().slice(0,7));
    assert.equal(+a + +b + +c,+t);
    for(const v of [b,c]) assert.equal(v==='',m<'1929-01');
  });
  for(const [f,n,len] of [['annual',4,81],['decades',3,9]]){
    const rows=table(f);
    assert.equal(rows.length,len);
    for(const row of rows)
      assert.deepEqual(row.slice(1).map(Number),sum(months.filter(m=>m[0].startsWith(row[0].slice(0,n)))));
  }
});

test('each switch selects one panel and the unenhanced page contains both comparisons',()=>{
  const groups=Array.from(page.matchAll(/<figure class="sea[^"]*" data-switch>([\s\S]*?)<\/figure>/g),m=>m[1]);
  assert.equal(groups.length,5);
  assert.match(groups[4],/1,405.*645.*26,157.*8,146/s);
  const figures=groups.map(html=>{
    const panels=Array.from(html.matchAll(/data-panel="(\d+)"/g),()=>({}));
    const buttons=Array.from(html.matchAll(/data-pick="(\d+)"/g),()=>({
      setAttribute(name,v){this[name]=v},addEventListener(name,f){this[name]=f}
    }));
    const group={hidden:true,querySelectorAll:()=>buttons};
    return {panels,buttons,group,querySelector:()=>group,querySelectorAll:()=>panels};
  });
  assert.deepEqual(figures.map(f=>f.panels.length),[2,2,2,4,2]);
  runInNewContext(read('../../assets/investigations/marine.js').toString(),{document:{querySelectorAll:()=>figures}});
  for(const {buttons,panels,group} of figures){
    assert.equal(group.hidden,false);
    for(const [i,b] of buttons.entries()){
      b.click();
      assert.deepEqual(panels.filter(p=>!p.hidden),[panels[i]]);
      assert.deepEqual(buttons.filter(a=>a['aria-pressed']==='true'),[b]);
    }
  }
});
