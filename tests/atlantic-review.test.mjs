import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {checkHistory,history} from '../assets/investigations/questions.mjs';

const read = name=>readFileSync(new URL('../investigations/atlantic-1908/'+name,import.meta.url));
const c = JSON.parse(read('case.json'));
const page = read('index.html').toString();

test('case 001 separates the pressure reply from the open storm question',()=>{
  const index=read('../index.html').toString();
  const card=index.split('<article class="file-card"').find(x=>x.includes('href="/investigations/atlantic-1908/"')).split('</article>')[0];
  assert.equal(c.published,'2026-12-12');
  assert.equal(c.outcome,'open');
  assert.equal(c.finding,'Inconclusive');
  assert.equal(c.review,'Independently confirmed');
  assert.ok(index.includes('<option>Independently confirmed</option>'));
  assert.match(card,/data-finding="Inconclusive" data-review="Independently confirmed"/);
  assert.match(card,/>Inconclusive<.*NOAA · 37 pressure pairs · Independently confirmed/s);
  assert.ok(read('../open/index.html').includes('data-review="Independently confirmed"'));
  assert.match(page,/href="#attempts"><small>NOAA · 37 pressure pairs · 17 Dec 2026/);
  const log=page.split('id="attempts"')[1].split('</section>')[0];
  assert.match(log,/Attempt 01.*15 Dec 2026.*located the 37 pairs/s);
  assert.match(log,/17 Dec 2026.*NOAA compared both months with WOD13/s);
  assert.doesNotMatch(log,/Attempt 02/);
  assert.match(page,/id="record".*5,438 reports.*remains unknown.*inconclusive/s);
  assert.doesNotMatch(page,/no reply to report|Wait for the ICOADS|has yet to validate/);
  for(const f of ['start/index.html','question.txt'])assert.doesNotMatch(read(f).toString(),/ICOADS|37 pairs|Response received|wod13_icoads/i);
});

test('review entries are chronological and do not renumber research attempts',()=>{
  const later={...c.attempts[0],date:'2026-12-19',report:'later.pdf'};
  const html=history({...c,attempts:[...c.attempts,later]},s=>s);
  assert.match(html,/Attempt 01.*15 Dec 2026.*17 Dec 2026.*Attempt 02.*19 Dec 2026/s);
  const check=reviewEvents=>checkHistory({...c,reviewEvents},'001',x=>x,JSON.parse(read(c.sources)));
  assert.throws(()=>check([{date:'2026-12-15',summary:''}]));
  assert.throws(()=>check([...c.reviewEvents,{date:'2026-12-14',summary:'Earlier'}]));
});

test('the first edition and the source supplied on December 15 remain byte-for-byte intact',()=>{
  const hashes={
    'report.pdf':'fe232958fa9df55f3ea935384408a75d687b0ae9c84fbb4c49119185d1d3526d',
    'report.txt':'0eb1546b97af39bbf86d5772554f75e2f08bf87dd11a514f638da3849d684973',
    'evidence.zip':'edba512a240587487687ab3e9f779016e6623ac9e0e865b476484f058aea6081',
    'wod13_icoads.py':'8b8ea1930cd4009f5555e0520e8e159688f6305a3cf9b4038b62b57d3bcf2449'
  };
  for(const [file,hash] of Object.entries(hashes)){
    assert.equal(createHash('sha256').update(read(file)).digest('hex'),hash,file);
    const name=file.endsWith('.py')?file:'atlantic-1908-'+file;
    assert.ok(page.includes('download="'+name+'" href="./'+file+'"'),file);
  }
  for(const f of ['SURF_ALL.gz','IMMA1_R3.1.0_1907-07.gz','IMMA1_R3.1.0_1908-08.gz'])assert.ok(page.includes('/'+f+'"'));
});
