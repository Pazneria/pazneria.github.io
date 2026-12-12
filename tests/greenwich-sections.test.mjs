import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {readNotes} from '../assets/investigations/notes.mjs';

const root='/investigations/greenwich-moon/';
const read=(name,encoding='utf8')=>readFileSync(new URL('..'+root+name,import.meta.url),encoding);
const c=JSON.parse(read('case.json'));
const page=read('sections/index.html');
const replay=read('sections/Greenwich-At-the-Wire.html');

test('The Newton comparison and fresh-start files keep their first-edition Git blobs',()=>{
  const first={
    "attempt-01.pdf": "7a5917360cc8bc46c6c87a98283be3fd02045d4d",
    "attempt-01.txt": "7d55b6d05cca15eeea62b9977558df30bbca53d4",
    "greenwich-audit.zip": "52015a122470c805ab507c4c2b279dd8ecb7ea26",
    "summary.pdf": "9ae9d1e021a59597a058ac6a461061d075961cac",
    "question.txt": "a6d20c7291fe2e10ac8884a969836b94dadd8b56",
    "start/index.html": "615df087fe72c27b49294a6db59f1ab0d2093f44"
};
  for(const [name,hash] of Object.entries(first)){
    const data=read(name,null);
    assert.equal(createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),hash,name);
  }
});

test('The note and the standalone replay are linked at the opening and in the relevant chapter',()=>{
  const article=read('index.html');
  const chapter=article.split('id="sect"')[1].split('</section>')[0];
  for(const area of [article.split('class="paper"')[0],chapter]){
    for(const target of ['sections/','sections/Greenwich-At-the-Wire.html'])
      assert.ok(area.includes('href="'+root+target+'"'));
  }
  const note=c.notes.find(n=>n.slug==='sections');
  assert.equal(note.downloads.length,6);
  for(const [file] of note.downloads){
    assert.ok(page.includes('download href="'+root+'sections/'+file+'"'));
    assert.ok(read('sections/'+file,null).length>500);
  }
  assert.doesNotMatch(page,/Greenwich-Section-Research\.zip|Greenwich-Next-Steps|mailto:/i);
  assert.match(page,/unclassified/);
  assert.match(page,/Internal review only/);
  assert.doesNotMatch(replay,/<(?:script|img|iframe)\s[^>]*src=["']https?:|\bfetch\(/i);
  assert.match(replay,/id="paired"/);
});

test('The two reconstructed contact times agree with the data embedded in the replay',()=>{
  const data=JSON.parse(replay.match(/<script id="bundle" type="application\/json">(.+?)<\/script>/s)[1]);
  assert.equal(Object.keys(data.cases).length,8);
  for(const [key,day] of [['H1932','1725-06-28T02:01:47'],['H3431','1728-11-19T01:29:22']]){
    const r=data.cases[key];
    assert.ok(r.civil.startsWith(day));
    for(const val of [r.events.limb_first.dt,r.events.light_first.dt])assert.ok(page.includes(Math.abs(val).toFixed(2)+' s early'));
    assert.ok(page.includes(Math.abs(r.model.best.quadrature.dt).toFixed(2)));
  }
});

test('Notes reject conflicting slugs, missing chapters and paths outside the note',()=>{
  const note=c.notes[0];
  for(const change of [{slug:'start'},{slug:'../open'},{chapter:'unknown'},{image:'../plate.svg'}])
    assert.throws(()=>readNotes({...c,notes:[{...note,...change}]},root));
  assert.throws(()=>readNotes({...c,notes:[note,note]},root));
});
