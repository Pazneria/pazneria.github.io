import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {project} from '../investigations/elmwood/projection.mjs';
import {checkHistory} from '../assets/investigations/questions.mjs';
import index from '../assets/js/investigations.js';
const file = path=>new URL('..'+path,import.meta.url);
const read = path=>readFileSync(file(path),'utf8');
const cases=index.map(({href})=>({href,...JSON.parse(read(href+'case.json'))}));
const home='/investigations/';
test('collections reflect the question rather than review status',()=>{
 for(const key of ['open','resolved']){
   const html=read(home+key+'/index.html');
   assert.equal((html.match(/<article class="file-card/g)||[]).length,cases.filter(c=>c.outcome===key).length);
   for(const c of cases)assert.equal(html.includes('href="'+c.href+'"'),c.outcome===key,c.href);
 }
 for(const c of cases){
   const s=read(c.href+'index.html');
   assert.ok(s.includes('id="attempts"')&&s.includes('What to do next'));
   for(const a of c.attempts)assert.ok(s.includes('href="./'+a.report+'"')&&existsSync(file(c.href+a.report)));
   assert.ok(read(home+'index.html').includes('href="'+c.href+'"'));
 }
});
test('independent handoffs include only the neutral fields and source URLs',()=>{
 for(const c of cases.filter(c=>c.brief)){
   const html=read(c.href+'start/index.html'),txt=read(c.href+'question.txt');
   const ref=Array.isArray(c.sources)?c.sources:JSON.parse(read(c.href+c.sources));
   assert.ok(txt.startsWith(c.question+'\n\n'+c.brief.context));
   for(const [label,n] of c.brief.sources)assert.ok(txt.includes(label+'\n'+ref[n-1].url));
   for(const f of [c.notice,c.lead,c.description,...c.attempts.map(a=>a.summary),...c.actions.map(a=>a[1])]){
     assert.ok(!txt.includes(f)&&!html.includes(f),c.href);
   }
   assert.doesNotMatch(html,/discover\.js|investigations\.js|data-finding|next case/i);
   assert.ok(html.includes('href="../question.txt"'));
   if(c.href.endsWith('/elmwood/'))assert.doesNotMatch(txt,/Illinois|Nebraska|Sanborn|\beave|vanishing|lens/i);
   if(c.href.endsWith('/atlantic-1908/'))assert.doesNotMatch(txt,/Belgica|ICOADS|Arctic|4,765|pressure|ship route/i);
 }
});
test('all section routes and local interactive assets resolve',()=>{
 for(const path of ['open/','resolved/',...cases.filter(c=>c.brief).map(c=>c.href.slice(home.length)+'start/')]){
   const s=read(home+path+'index.html');
   assert.equal(s.match(/<h1\b/g)?.length,1);
   assert.doesNotMatch(s,/undefined|\bNaN\b|�|mailto:|@gmail\./);
   for(const [,l] of s.matchAll(/(?:src|href)="([^"]+)"/g)){
     const u=new URL(l,'https://pazneria.github.io'+home+path);
     assert.equal(u.protocol,'https:');
     if(u.hostname==='pazneria.github.io')assert.ok(existsSync(file(u.pathname+(u.pathname.endsWith('/')?'index.html':''))),l);
   }
 }
});
test('missing briefs and duplicate attempt files fail the build',()=>{
 const c=cases.find(c=>c.brief);
 const refs=Array.isArray(c.sources)?c.sources:JSON.parse(read(c.href+c.sources));
 const check=edits=>checkHistory({...c,...edits},'demo',x=>x,refs);
 assert.throws(()=>check({brief:null,outcome:'open'}));
 assert.throws(()=>check({attempts:[c.attempts[0],c.attempts[0]]}));
 assert.throws(()=>check({brief:{context:'Unknown',sources:[['Record',refs.length+1]]}}));
});
test('Elmwood lens scenarios reproduce the original tests',()=>{
 for(const [f,d,L,W,G] of [[950,17,26.3,17,1.98],[3340,17,82,14.1,6.17],[2159,37,82,22,4.05]]){
   const r=project(f,d);
   assert(Math.abs(r.length-L)<.08&&Math.abs(r.width-W)<.08&&Math.abs(r.gap-G)<.01);
   assert(Math.abs(r.spacing-14.16)<.01);
 }
});
