import {test} from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {projects,categories,features,thumb} from '../projects.js';
import books from '../assets/js/books.js';
const file=path=>new URL('..'+path,import.meta.url);
const read=path=>readFileSync(file(path+'index.html'),'utf8');
const pages=[...Object.values(categories).map(v=>v[1]),'/scenes/',...books.map(b=>b.href)];
test('catalog and destinations are unique, local and usable',()=>{
 assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
 assert.equal(new Set(projects.map(p=>p.href)).size,projects.length);
 for(const p of projects){
   assert.match(p.href,/^\/[a-z]/);
   assert(categories[p.group]);
   assert(existsSync(file(thumb(p.id))),p.title);
   assert(read('/').includes('href="'+p.href+'" data-launch="'+p.id+'"'));
   assert(read('/saved/').includes('data-id="'+p.id+'"'));
   if(p.group!=='reading')assert(read(categories[p.group][1]).includes('data-id="'+p.id+'"'));
 }
 for(const id of features)assert(existsSync(file('/assets/art/'+id+'.webp')));
});
test('all pages have a single visible heading, links, local assets and unique ids',()=>{
 for(const url of pages){
   const html=read(url);
   assert.equal((html.replace(/<article class="slide [^"]+" hidden>[\s\S]*?<\/article>/g,'').match(/<h1\b[^>]*>/g)||[]).length,1,url);
   const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
   assert.equal(ids.length,new Set(ids).size,url);
   assert(html.includes('href="/"'));
   assert(!/coming soon|undefined|null\/|\bNaN\b|\bTODO\b/i.test(html));
   for(const m of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)){
     const target=m[1];
     if(target.startsWith('#'))assert(ids.includes(target.slice(1)),target);
     if(target.startsWith('/assets/')||/^\/[a-z]+\.js$/.test(target))assert(existsSync(file(target)),target);
   }
 }
});
test('books link to readable full texts and public editions only',()=>{
 for(const book of books){
    assert(read('/reading/').includes(book.href));
    assert(read(book.href).includes('<section><h2>'));
    assert(!read(book.href).includes('chatgpt.site'));
 }
});


