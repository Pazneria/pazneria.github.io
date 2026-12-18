import {checkHistory,collections,viewLinks,sectionTitle,openCard,history,starter} from './questions.mjs';
import {ridge} from './ridge.mjs';
import {readFileSync, writeFileSync, readdirSync, existsSync, statSync} from 'node:fs';
import {icon} from '../../icons.js';
import {weather} from './weather.mjs';
import {map} from './map.mjs';
import {readNotes,noteLinks,noteArticle} from './notes.mjs';
import {marine,makeChart} from './marine.mjs';

const root = '/investigations/';
const assets = '/assets/investigations/';
const by = 'Jordan Moren & ChatGPT';
const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num = n => String(n).padStart(3,'0');
const date = day => new Date(day+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const findings = ['Open','Under investigation','Inconclusive','Proposed identification','Independently confirmed','Officially corrected'];
const reviews = ['Not submitted','Submitted for review','Under review','Response received','Independently confirmed','Officially corrected','Declined'];
const arrow = '<svg aria-hidden="true" class="ar" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const expand = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" fill="none"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>';

function entries(){
 const ids = new Set();
 return readdirSync('.'+root,{withFileTypes:true}).filter(d=>d.isDirectory()&&!d.name.startsWith('_')&&!['open','resolved'].includes(d.name)).map(({name:slug})=>{
   if(!/^[a-z0-9-]+$/.test(slug))throw Error('Invalid slug '+slug);
   const href = root+slug+'/';
   const file = f => {
     if(typeof f!=='string'||!/^[a-z0-9][a-z0-9._-]+$/i.test(f)||!existsSync('.'+href+f))throw Error(href+f+' missing or invalid');
     return f;
   };
   const load = f => JSON.parse(readFileSync('.'+href+file(f),'utf8'));
   const c = load('case.json');
   for(const key of ['id','title','subject','period','published','description','lead','finding','review','institution','notice','cover','original','chapters','conclusions','updates','credits'])
      if(!c[key])throw Error(slug+' missing '+key);
   if(ids.has(c.id)||!Number.isInteger(c.id)||c.id<1)throw Error('Invalid case number '+c.id);
   ids.add(c.id);
   if(!findings.includes(c.finding)||!reviews.includes(c.review))throw Error('Check status for '+slug);
   const sources = Array.isArray(c.sources) ? c.sources : load(c.sources);
   for(const s of sources)if(!s.title||new URL(s.url).protocol!=='https:')throw Error('Invalid source '+slug);
   if(c.chapters.some(s=>s.blocks.some(b=>b.type==='marine')))makeChart('.'+href);
   file(c.original.src);
   if(c.original.source&&!sources[c.original.source-1])throw Error('Check the original source number for '+slug);
   checkHistory(c,slug,file,sources);
   const image = href+file(c.cover);
   const notes = readNotes(c,href);
   const description = [c.description,c.question,c.period,c.subject,c.finding,c.review,...(c.tags||[]),...notes.map(n=>n.title)].join(' ');
   return {...c,sources,slug,href,image,descriptionIndex:description,file,notes};
 }).sort((a,b)=>b.published.localeCompare(a.published)||b.id-a.id);
}

// The panorama is an editorial crop of scan columns 1400–2789 and rows 63–563.
// The summit marker is tied to the predicted skyline at (2263,180), not to the print frame.
function frontispiece(){
 return `<section class="frontispiece"><div class="iv-wrap">
 <a class="summit" href="${root}colorado-springs/#terrain" aria-label="Inspect the Pikes Peak skyline in the Colorado Springs investigation">
 <img alt="Detail from Rampart Range, Stewart Brothers, circa 1913. Library of Congress." src="${assets}skyline.webp" width="1390" height="501" fetchpriority="high">
 <span class="pin-label">Pikes Peak</span><i class="crosshair"></i>
 <span class="plate-label">Rampart Range &nbsp; / &nbsp; c. 1913 ${arrow}</span></a>
 <div class="foreword"><div class="rubric"><i></i>Independent research</div>
 <h1>Investigations</h1>
 <p>We follow clues in old photographs, maps, weather records and astronomical tables. Here’s what we found and how you can check our work.</p>
 <div class="authors">By ${esc(by)}</div></div></div></section>`;
}
function card(c,i){
 return `<article class="file-card" data-finding="${esc(c.finding)}" data-review="${esc(c.review)}" data-topic="${esc(c.subject)}" data-search="${esc(c.title+' '+c.descriptionIndex+' Nº '+num(c.id))}">
 <a href="${c.href}"><div class="file-art"><img src="${c.image}" alt="${esc(c.coverAlt||'')}" loading="${i<3?'eager':'lazy'}">
 <span class="number">Nº ${num(c.id)}</span></div>
 <div class="topic">${esc(c.subject)} <span>/</span> ${esc(c.period)}</div>
 <h2>${esc(c.title)} ${arrow}</h2><p>${esc(c.description)}</p>
 <div class="card-end"><span class="state" data-tone="${esc(c.finding)}">${esc(c.finding)}</span><time datetime="${c.published}">${date(c.published)}</time>${c.reviewEvents?.length?`<span style="flex-basis:100%">${esc(c.institution)} · ${esc(c.review)}</span>`:''}</div></a>
 </article>`;
}
function archive(all,{key,cases}){
 const open=key==='open';
 const opts = key=>[...new Set(cases.map(c=>c[key]))].sort().map(x=>'<option>'+esc(x)+'</option>').join('');
 return `${key==='all'?frontispiece():sectionTitle(key)}<section class="iv-wrap listing" aria-labelledby="archive-title">
 ${viewLinks(all,key)}
 <div class="file-tools"><h2 id="archive-title">Case files <span role="status">${String(cases.length).padStart(2,'0')}</span></h2>
 <form role="search" id="filters" hidden>
 <label class="field">${icon('search')}<input type="search" name="q" placeholder="Search the archive" aria-label="Search the archive" autocomplete="off"></label>
 <label class="pick"><select name="topic" aria-label="Subject"><option value="">All subjects</option>${opts('subject')}</select>${icon('down')}</label>
 <label class="pick"${open?' hidden':''}><select name="status" aria-label="Finding or review status"><option value="">All statuses</option><optgroup label="Research">${opts('finding')}</optgroup><optgroup label="Institution">${opts('review')}</optgroup></select>${icon('down')}</label>
 </form></div>
 <div class="file-grid${open?' open-grid':''}">${cases.map(open?openCard:card).join('')}</div>
 <div id="nothing" hidden>No case matches those filters. <button type="reset" form="filters">Clear filters</button></div>
 <div id="paging" hidden><button aria-label="Previous page">${icon('left')}</button><span></span><button aria-label="Next page">${icon('right')}</button></div>
 <aside class="about-archive"><h2>About the archive</h2><p>Jordan Moren and ChatGPT investigate these questions together. Each case separates our assessment from the response of the institution that holds the record. You’ll find the source material, working files and dated revisions with each article.</p></aside>
 </section>`;
}
function photo(c,b,main=false){
 const spots=b.spots||[];
 return `<figure class="record${main?' original':''}">
 <a class="print-frame" data-inspect data-spots="${esc(JSON.stringify(spots))}" href="./${c.file(b.src)}">
 <img src="./${b.src}" alt="${esc(b.alt)}" ${main?'fetchpriority="high"':'loading="lazy"'}><span>${expand} Inspect</span></a>
 <figcaption>${esc(b.caption)}${b.source?` <a href="${esc(c.sources[b.source-1].url)}">View original ↗</a>`:''}</figcaption>
 ${spots.length?`<div class="targets" hidden>${spots.map(([name],i)=>`<button data-spot="${i}"><b>${i+1}</b> ${esc(name)}</button>`).join('')}</div>`:''}</figure>`;
}
function compare(c,b){
 const [w,h]=b.size;
 const [one,two]=b.images;
 const controls=[['Full view',0,0,w,h,b.hint],...(b.crops||[])];
 const left = b.split||50;
 return `<figure class="comparison" data-size="${w},${h}">
 <div class="pair" style="--slice:${left}%;aspect-ratio:${w}/${h}">
 ${[two,one].map(([src,label])=>`<div><img alt="${esc(label)}" loading="lazy" src="./${c.file(src)}" width="${w}" height="${h}"></div>`).join('')}
 <span class="seam" hidden><span>${icon('left')}${icon('right')}</span></span>
 <input hidden type="range" min="0" max="100" value="${left}" aria-label="Reveal ${esc(one[1])} over ${esc(two[1])}"></div>
 <div class="pair-key">${[one,two].map(([src,label])=>`<a href="./${src}" data-inspect>${esc(label)} ${expand}</a>`).join('')}</div>
 <div class="targets" hidden>${controls.map(([name,x,y,width,height,detail],i)=>`<button aria-pressed="${!i}" data-detail="${esc(detail)}" data-crop="${x},${y},${width},${height}">${esc(name)}</button>`).join('')}</div>
 <figcaption><strong>${esc(b.hint)}</strong> ${esc(b.caption)}</figcaption></figure>`;
}
function reviewLinks(c){
 const event=c.reviewEvents?.at(-1);
 const other=c.companion;
 if(!event&&!other)return '';
 const update=event?`<a href="#attempts"><small>${esc(c.institution)} · ${date(event.date)}</small>${esc(c.review)} ↓</a>`:'';
 const link=other?`<a class="note-replay" href="${other.href}"><small>Companion · Nº ${num(other.id)}</small>${esc(other.title)} →</a>`:'';
 return `<div class="linked-note">${update}${link}</div>`;
}
function article(c,next){
 const cites = t => esc(t).replace(/\[(\d+)\]/g,(_,n)=>{
    const s=c.sources[n-1]; if(!s)throw Error('Missing source '+c.slug+' '+n);
    return `<sup><a href="#source-${n}" title="${esc(s.title)}" aria-label="Source ${n}">[${n}]</a></sup>`;
 });
 function render(b){
    if(typeof b==='string')return '<p>'+cites(b)+'</p>';
    if(b.type==='marine')return marine('.'+c.href,b.name);
    if(b.type==='companion'&&c.companion)return `<div class="linked-note"><a href="${c.companion.href}"><small>Companion · Nº ${num(c.companion.id)}</small>${esc(c.companion.title)} →</a></div>`;
    if(b.type==='instrument'){
       // Repository-authored fragments only. Review with the same care as the site's JS.
       if(!/^[a-z][a-z0-9-]*$/.test(b.name))throw Error('Invalid instrument');
       const markup=readFileSync('.'+c.href+c.file(b.name+'.inc.html'),'utf8');
       if(/<\/?(?:script|style|link|iframe|object|embed|base)\b|\son[a-z]+\s*=|javascript:/i.test(markup))throw Error('Separate instrument assets from markup');
       return markup;
    }
    if(b.type==='photo')return photo(c,b);
    if(b.type==='compare')return compare(c,b);
    if(b.type==='ridge')return ridge('.'+c.href);
    if(b.type==='map')return map();
    if(b.type==='weather')return weather(b.name);
    if(b.type==='timeline')return '<ol class="sequence">'+b.rows.map(([key,detail])=>`<li><b>${esc(key)}</b><span>${cites(detail)}</span></li>`).join('')+'</ol>';
    throw Error('Unknown block '+b.type);
 }
 const sections = [...c.chapters,{id:'findings',heading:'What we can say'},{id:'attempts',heading:'Research history'},{id:'record',heading:'Reports & review'},{id:'sources',heading:'Sources'}];
 return `<article class="case-file" id="top">
 <div class="iv-wrap lead-grid${c.wide?' panoramic':''}">
 <div class="opener"><a href="${root}" class="breadcrumbs">${icon('left')} All investigations</a>
 <div class="rubric">Nº ${num(c.id)} &nbsp; / &nbsp; ${esc(c.subject)} &nbsp; / &nbsp; ${esc(c.period)}</div>
 <h1>${esc(c.title)}</h1><p>${esc(c.lead)}</p>
 <div class="authors">By ${esc(by)} <time datetime="${c.published}">${date(c.published)}</time></div>${reviewLinks(c)}${noteLinks(c)}</div>
 ${photo(c,c.original,true)}</div>
 <div class="paper"><div class="iv-wrap reading-room"><aside><div class="contents">
 <strong>In this case</strong>
 ${sections.map(({id,heading,short},i)=>`<a href="#${id}"><span>${String(i+1).padStart(2,'0')}</span>${esc(short||heading)}</a>`).join('')}
 <dl><dt>Finding</dt><dd class="state" data-tone="${esc(c.finding)}">${esc(c.finding)}</dd><dt>${esc(c.institution)}</dt><dd>${esc(c.review)}</dd></dl>
 </div></aside><div class="chapters">
 ${c.chapters.map(({id,heading,blocks})=>`<section id="${id}" class="chapter"><h2>${esc(heading)}</h2>${blocks.map(render).join('')}${noteLinks(c,id)}</section>`).join('')}
 <section class="chapter" id="findings"><h2>What we can say</h2>
 <dl class="verdict">${c.conclusions.map(([term,detail])=>`<div><dt>${esc(term)}</dt><dd>${cites(detail)}</dd></div>`).join('')}</dl></section>
 ${history(c,cites)}
 <section class="chapter" id="record"><h2>Reports &amp; review</h2>
 <p>${esc(c.notice)}</p>
 <div class="downloads">${(c.downloads||[]).map(([f,label])=>{
   const bytes=statSync('.'+c.href+c.file(f)).size;
   const filename=f.endsWith('.py')||c.keepNames?.includes(f)?f:c.slug+'-'+f;
   return `<a download="${filename}" href="./${f}"><span>${esc(label)}<small>${f.split('.').at(-1).toUpperCase()} &nbsp; / &nbsp; ${Math.ceil(bytes/1024).toLocaleString('en-US')} KB</small></span>${arrow}</a>`;
 }).join('')}</div>${c.downloadNote?`<p class="credits">${cites(c.downloadNote)}</p>`:''}
 <h3>What to do next</h3>${render({type:'timeline',rows:c.actions})}
 <h3>Update history</h3>${render({type:'timeline',rows:c.updates.map(([d,t])=>[date(d),t])})}</section>
 <section id="sources" class="chapter"><h2>Sources</h2>
 <p class="credits">${cites(c.credits)}</p>
 <ol class="bibliography">${c.sources.map(({title,url,note},i)=>`<li id="source-${i+1}"><a href="${esc(url)}">${esc(title)} ↗</a>${note?'<p>'+esc(note)+'</p>':''}</li>`).join('')}</ol>
 <a class="back-up" href="#top">Back to the top ↑</a></section></div></div></div>
 <div class="iv-wrap afterword"><a class="breadcrumbs" href="${root}">${icon('left')} All investigations</a>
 ${next?`<a href="${next.href}"><img alt="" loading="lazy" src="${next.image}"><span><small>Next case</small>${esc(next.title)}</span>${arrow}</a>`:''}</div>
 </article>
 <dialog id="inspection" aria-labelledby="inspection-name"><div class="glass-bar"><strong id="inspection-name"></strong><a download href="#">Download image</a><button aria-label="Close viewer" data-op="close">${icon('close')}</button></div>
 <div class="glass" tabindex="0" aria-label="Zoom with plus and minus, pan with arrow keys, reset with zero"><img draggable="false" alt=""><span class="sight" hidden></span></div>
 <div class="glass-notes"><div class="glass-points"></div><p role="status"></p></div>
 <div class="glass-bottom"><button data-op="out" aria-label="Zoom out">−</button><output></output><button data-op="in" aria-label="Zoom in">+</button><button data-op="fit">Fit</button><button data-op="pixels">1:1</button></div></dialog>`;
}
export function buildInvestigations(emit, versioned){
 const cases = entries();
 for(const c of cases)if(c.companionId){
   const other=cases.find(x=>x.id===c.companionId);
   if(!other||other===c||other.companionId!==c.id)throw Error('Check reciprocal companion for '+c.slug);
   c.companion={id:other.id,href:other.href,title:other.title};
 }
 writeFileSync('assets/js/investigations.js','export default '+JSON.stringify(cases.map(({title,href,image,descriptionIndex:description})=>({title,href,image,description,kind:'Investigation'})))+';\n');
 const head = modules => `<link rel="preload" href="/assets/fonts/instrument-serif-regular.woff2" as="font" type="font/woff2" crossorigin>`+
   ['archive',...modules].map(m=>`<link rel="stylesheet" href="${versioned(assets+m+'.css')}"><script type="module" src="${versioned(assets+m+'.js')}"></script>`).join('')+
   '<noscript><style>.pair>div:first-child{display:none}.pair>div+div{clip-path:none!important}</style></noscript>';
 for(const view of collections(cases))emit(view.route,'investigations',view.key==='all'?'Investigations':view.title+' · Investigations',archive(cases,view),{description:'Historical investigations by Jordan Moren and ChatGPT. Inspect the original records, compare maps and reproduce the findings.',image:assets+'skyline.webp',head:head([])});
 cases.forEach((c,i)=>{
   const blocks=c.chapters.flatMap(s=>s.blocks);
   const modules=['weather','map','marine'].filter(m=>blocks.some(b=>b.type===m));
   if(c.brief)starter(c,emit,head([]));
   const extra=[...new Set(blocks.filter(b=>b.type==='instrument').map(b=>b.name))].map(name=>{
      const resource=ext=>versioned(c.href+c.file(name+ext));
      return `<link rel="stylesheet" href="${resource('.css')}"><script type="module" src="${resource('.js')}"></script>`;
   }).join('');
   for(const n of c.notes)emit(n.url,'investigations',n.title,noteArticle(c,n,by,arrow),{
     description:n.description,image:n.image,head:head([])+'<link rel="stylesheet" href="'+versioned(n.css)+'">'});
   const links=c.notes.length||c.reviewEvents?.length||c.companion?'<link rel="stylesheet" href="'+versioned(assets+'notes.css')+'">':'';
   emit(c.href,'investigations',c.title,article(c,cases.length>1?cases[(i+1)%cases.length]:null),{description:c.description,image:c.image,head:head(modules)+extra+links});
 });
}
