import test from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {categories} from '../projects.js';
import books from '../assets/js/books.js';
import cases from '../assets/js/investigations.js';
const home='/investigations/';
const file = path=>new URL('..'+path,import.meta.url);
const read = path=>readFileSync(file(path),'utf8');
const html = path=>read(path+'index.html');
test('navigation and discovery cover every investigation',()=>{
 for(const p of [...Object.values(categories).map(c=>c[1]),...books.map(b=>b.href),'/scenes/']){
   const nav=html(p).match(/<nav [^>]*>(.*?)<\/nav>/s)[1];
   assert.match(nav,/href="\/investigations\/"/,p);
 }
 assert.equal(new Set(cases.map(c=>c.href)).size,cases.length);
 for(const c of cases){
   assert.ok(html(home).includes('href="'+c.href+'"'));
   assert.ok(existsSync(file(c.image)));
 }
});
for(const route of [home,...cases.map(c=>c.href)]){
 test(route+' checks internal links, sources, media, sections and reports',()=>{
   const s=html(route);
   assert.equal(s.match(/<h1\b/g).length,1);
   assert.match(s,/Jordan Moren &amp; ChatGPT/);
   assert.doesNotMatch(s,/undefined|\bNaN\b|�|@gmail\.|mailto:|[a-z]:\\Users\\|libfile_|chatgpt\.com\/share/i);
   const ids=[...s.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
   assert.equal(new Set(ids).size,ids.length);
   for(const [,link] of s.matchAll(/(?:src|href)="([^"]+)"/g)){
     const u=new URL(link,'https://pazneria.github.io'+route);
     assert.equal(u.protocol,'https:');
     if(u.hostname!=='pazneria.github.io')continue;
     const path=u.pathname;
     assert.ok(existsSync(file(path.endsWith('/')?path+'index.html':path)),path);
     if(u.hash && path.endsWith('/'))assert.ok(html(path).includes('id="'+u.hash.slice(1)+'"'),u.href);
   }
   if(route===home)return;
   const data=JSON.parse(read(route+'case.json'));
   const sources=typeof data.sources==='string'?JSON.parse(read(route+data.sources)):data.sources;
   assert.equal((s.match(/<li id="source-/g)||[]).length,sources.length);
   assert.match(s,/aria-current="page">Investigations/);
   for(const [name] of data.downloads||[]){
     const raw=readFileSync(file(route+name));
     assert.ok(raw.length>0);
     if(name.endsWith('.zip'))assert.equal(raw.slice(0,2).toString(),'PK');
     if(name.endsWith('.pdf'))assert.equal(raw.slice(0,5).toString(),'%PDF-');
   }
   for(const b of data.chapters.flatMap(c=>c.blocks)){
     if(b.type!=='compare')continue;
     for(const [,x,y,w,h] of b.crops||[])assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=b.size[0]&&y+h<=b.size[1]);
   }
 });
}
test('1908 visual data reproduce the published comparison and search window',()=>{
 const rows=JSON.parse(read(home+'atlantic-1908/pressure.json'));
 for(const [offset,matches,count] of [[0,4765,4765],[1,112,4729],[-1,113,4573],[-10,16,3787],[10,16,4666]]){
   let same=0,total=0;
   for(const [i,row] of rows.entries()){
     const v=rows[i+offset]?.arctic;
     if(v==null||row.archive==null)continue;
     total+=row.count;if(v===row.archive)same+=row.count;
   }
   assert.deepEqual([same,total],[matches,count]);
 }
 const data=JSON.parse(read(home+'atlantic-1908/observations.json'));
 const winds=data.filter(x=>x.day===5&&x.knots!==null);
 assert.equal(data.length,28);
 assert.equal(winds.length,7);
 assert.equal(Math.round(Math.min(...winds.map(x=>x.km_ship))),501);
});
test('Mount Tom ray intersects terrain at eye height and clears it at 366 m',()=>{
 const rows=read(home+'mount-tom/section.csv').trim().split(/\r?\n/).slice(1,502).map(s=>s.split(',').map(Number));
 assert.equal(rows.at(-1)[0],125);
 for(const [idx,want] of [[2,1],[3,-7.9]]){
   const closest=Math.min(...rows.map(row=>row[idx]-row[1]));
   assert.ok(Math.abs(closest-want)<.1);
 }
});

test('global search loads the current investigation index on every hub page',()=>{
 const module='/assets/js/investigations.js';
 const hash=createHash('sha256').update(read(module).replaceAll('\r\n','\n')).digest('hex').slice(0,10);
 const hubs=[...Object.values(categories).map(c=>c[1]),...books.map(b=>b.href),'/scenes/',home,home+'open/',home+'resolved/',...cases.map(c=>c.href)];
 for(const p of hubs){
   const page=html(p);
   if(!page.includes('/assets/js/discover.js'))continue;
   const map=page.match(/<script type="importmap">(.*?)<\/script>/);
   assert.ok(map && map.index<page.indexOf('/assets/js/discover.js'),p);
   assert.equal(JSON.parse(map[1]).imports[module],module+'?v='+hash,p);
 }
});
