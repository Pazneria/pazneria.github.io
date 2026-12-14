import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {projects,categories,features,thumb} from './projects.js';
import {sprite,icon} from './icons.js';
import {buildInvestigations} from './assets/investigations/build.mjs';
const books=JSON.parse(readFileSync('editions.json','utf8'));
// Bind rendered layouts to their styles even when a returning visitor has an older cached page.
const versions = new Map();
function versioned(path){
 if(!versions.has(path)){
   const src=readFileSync('.'+path,'utf8').replaceAll('\r\n','\n');
   versions.set(path,createHash('sha256').update(src).digest('hex').slice(0,10));
 }
 return path+'?v='+versions.get(path);
}
const pages = [...Object.keys(categories), 'scenes'];
const url = id => categories[id][1];
const label = id => categories[id][0];
const item = id => projects.find(p=>p.id===id);
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const logo=`<a class="brand" href="/"><img width="37" height="37" alt="" src="/assets/images/pazneria.svg">Pazneria</a>`;
const github=`<a class="github tool" href="https://github.com/Pazneria" aria-label="Pazneria on GitHub" title="GitHub">${icon('github')}</a>`;
const bookmark=p=>`<button type="button" data-save="${p.id}" class="save tool" aria-pressed="false" aria-label="Save ${p.title}" title="Save ${p.title}">${icon('saved')}</button>`;
function header(page){
 const active=id=>page===id||page==='scenes'&&id==='worlds'?' aria-current="page"':'';
 return `<a class="skip" href="#content">Skip to content</a>
 <header class="mast"><div class="wrap top">
 ${logo}
 <nav aria-label="Sections">${pages.slice(0,5).map(id=>`<a href="${url(id)}"${active(id)}>${label(id)}</a>`).join('')}<a href="/investigations/"${active('investigations')}>Investigations</a></nav>
 <div class="actions">
 <button class="find" type="button" aria-label="Search projects" aria-keyshortcuts="/" aria-haspopup="dialog">${icon('search')}<span>Search projects</span><kbd>/</kbd></button>
 <a href="/saved/" class="saved tool" aria-label="Saved projects" title="Saved projects"${active('saved')}>${icon('saved')}<span>Saved</span></a>
 <i class="separator"></i>${github}</div>
 </div></header>`;
}
function showcase(){
 return `<section aria-label="Featured projects" aria-roledescription="carousel" class="showcase">
 <div class="slides" aria-live="polite" aria-atomic="true">
 ${features.map((id,i)=>{const p=item(id);return `<article class="slide ${id}"${i?' hidden':''}>
 <picture><source media="(max-width:680px)" srcset="${thumb(id)}"><img class="landscape" alt="" fetchpriority="${i?'low':'high'}" ${i?'loading="lazy"':''} src="/assets/art/${id}.webp"></picture>
 ${i?'':'<div class="breeze" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'}
 <div class="wrap caption">
 <div class="eyebrow">${icon('star')} Featured<span></span>${i===0?'SceneBench':i===1?'Racing':'Exploration'}</div>
 <h1>${p.title}</h1><p>${p.description}</p>
 <div class="launch"><a class="btn primary" href="${p.href}" data-launch="${id}">${icon('play')}${p.action}</a>${bookmark(p)}</div>
 </div></article>`}).join('')}
 </div>
 <div class="wrap rail">
 <div class="steps">${features.map((id,i)=>`<button aria-label="Show ${item(id).title}" data-slide="${i}" aria-pressed="${i===0}"></button>`).join('')}</div>
 <div class="turn"><button class="tool" aria-label="Previous project" data-turn="-1">${icon('left')}</button><button class="tool" aria-label="Next project" data-turn="1">${icon('right')}</button></div>
 </div></section>`
}
function card(p,i){
 return `<article class="project" data-id="${p.id}">
 <a class="project-link" href="${p.href}" data-launch="${p.id}"><div class="art"><img alt="" width="640" height="360" loading="${i<4?'eager':'lazy'}" decoding="async" src="${thumb(p.id)}"><span class="art-play">${icon('play')}</span></div>
 <div class="summary"><h3>${p.title}</h3><p class="meta">${icon(p.group)}${{games:'Game',worlds:'World',lab:'Lab',reading:'Library'}[p.group]} <span>·</span> ${p.type}</p></div></a>
 <button class="tool more" aria-haspopup="dialog" aria-label="About ${p.title}" title="Details and links" data-more="${p.id}">${icon('more')}</button>
 ${bookmark(p)}</article>`
}
function tools(){return `<div class="display">
 <label class="sort"><select aria-label="Sort projects"><option value="curated">Featured</option><option value="name">A to Z</option><option value="recent">Last opened</option></select>${icon('down')}</label>
 <i class="separator"></i>
 <div class="views" role="group" aria-label="Project layout"><button class="tool" data-view="grid" aria-label="Grid view" title="Grid view" aria-pressed="true">${icon('grid')}</button><button class="tool" data-view="list" aria-label="List view" title="List view" aria-pressed="false">${icon('list')}</button></div></div>`}
function directory(page){
 const all=page==='home'||page==='saved';
 const pool=all?projects:projects.filter(p=>p.group===page);
 const h=page==='home'?'h2':'h1';
 const headings={home:'All projects',saved:'Saved projects',lab:'Lab',games:'Games',worlds:'Worlds'};
 const extras={games:['Enter the 3D arcade','/arcade/'],lab:['Enter the 3D lab','/lab/lab-space/'],worlds:['Compare in SceneBench','/lab/walkable-3d/']};
 const related=extras[page];
 return `<section class="wrap directory" id="projects" aria-labelledby="page-heading">
 <div class="bar"><${h} id="page-heading">${headings[page]}</${h}>${tools()}</div>
 <div class="collection" ${page==='saved'?'hidden':''}>${pool.map(card).join('\n')}</div>
 ${page==='saved'?`<div class="empty" hidden>${icon('saved')}<h2>Save a project for later</h2><p>Select the bookmark on a project to keep it here on this device.</p><a class="btn primary" href="/">Browse projects</a></div><noscript>Enable JavaScript to see bookmarks from this browser.</noscript>`:''}
 ${related?`<div class="related"><a class="btn soft" href="${related[1]}">${icon(related[1].includes('lab-space')||page==='games'?'worlds':'lab')}${related[0]}</a></div>`:''}
 ${page==='games'?`<section class="guides"><h2>Game guides</h2>${pool.filter(p=>p.guide).map(p=>`<a href="${p.guide}">${icon('reading')} ${p.title}</a>`).join('')}</section>`:''}
 </section>`
}
const dialogs=`<dialog id="lookup" class="panel" aria-label="Search projects">
 <div class="searchbar">${icon('search')}<input type="search" autocomplete="off" placeholder="Search projects, books, scenes and investigations" aria-label="Search projects, books, scenes and investigations" autofocus><button class="tool" data-close aria-label="Close search">${icon('close')}</button></div>
 <div class="found" role="status"></div><div class="results"></div></dialog>
 <dialog id="about" class="panel" aria-labelledby="about-title"><button data-close class="tool" aria-label="Close details">${icon('close')}</button><div id="details"></div></dialog>
 <div role="status" class="toast" hidden></div>`;
function scenes(){return `<section class="wrap subpage">
 <div class="intro"><div><div class="eyebrow">SceneBench <span></span> Astra 6.3</div>
 <h1>Walkable Worlds</h1><p>Choose a scene, then click inside to look around. Walk with WASD and press Esc to release the mouse. Best on desktop.</p></div>
 <a class="btn soft" href="/lab/walkable-3d/">${icon('lab')}Compare models</a></div>
 <div id="notice" role="status">Loading scenes…</div><div class="scenes"></div>
 <p class="fallback"><a href="/lab/walkable-3d/astra-6-3/">Original Astra gallery</a></p></section>
 <dialog id="viewer" aria-labelledby="viewer-title"><div class="viewer-bar"><strong id="viewer-title"></strong><button class="btn soft" id="retry-viewer" hidden>Retry</button><button class="btn soft" id="return-focus">Focus scene</button><button id="grade-scene" hidden>Grade</button><button class="btn primary" id="close-viewer">Back to scenes</button></div><div id="scene-mount"></div><div class="viewer-foot"><span hidden></span><div id="viewer-message" role="status"></div></div></dialog>
 <dialog id="scene-grade-dialog"><label id="scene-grade-label"></label><div id="scene-grade-content"></div><button id="resume-grade">Resume</button><button id="grade-close-scene">Close</button></dialog>`}
function shelf(){return `<section class="wrap subpage"><div class="intro"><div><div class="eyebrow">Hillside Library</div><h1>The First Shelf</h1><p>Three short reads from the shelves of the 3D library.</p></div><a class="btn soft" href="/library/">${icon('worlds')}Enter the 3D library</a></div>
 <div class="shelf">${books.map((b,i)=>`<a class="volume v${i}" href="/reading/${b.id}/"><div class="cover"><small>${escape(b.series)}</small><b>${escape(b.title)}</b>${icon(['star','reading','lab'][i])}<span>${escape(b.edition)}</span></div><h2>${escape(b.title)}</h2><p>${escape(b.subtitle)}</p></a>`).join('')}</div></section>`}
function reader(b){
 return `<article class="reader"><a class="return" href="/reading/">${icon('reading')} The First Shelf</a>
 <h1>${escape(b.title)}</h1><p class="lead">${escape(b.pages[0].paragraphs.join(" "))}</p>
 ${b.pages.slice(1).map(p=>`<section><h2>${escape(p.title)}</h2>${(p.paragraphs||[]).map(t=>`<p>${escape(t)}</p>`).join('')}${p.note?`<aside>${escape(p.note)}</aside>`:''}</section>`).join('')}
 ${b.sources.map(s=>`<p><a href="${s.href}">${escape(s.title)}</a><small>${escape(s.authors)} · ${escape(s.detail)}</small></p>`).join('')}
 <div class="signature">${escape(b.signature)}</div><a href="/reading/" class="btn soft">All books</a></article>`
}
function emit(route,page,title,body,meta={}){
 const folder='.'+route;
 mkdirSync(folder,{recursive:true});
 const desc=escape(meta.description||'Play browser games, walk through AI-generated worlds, and compare models in the lab.');
 const fullTitle=page==='home'?'Pazneria':title+' · Pazneria';
 writeFileSync(folder+'index.html',`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(fullTitle)}</title><meta name="description" content="${desc}">
<meta name="theme-color" content="#101114"><meta name="color-scheme" content="dark">
<link rel="canonical" href="https://pazneria.github.io${route}">
<meta property="og:title" content="${escape(fullTitle)}"><meta property="og:description" content="${desc}"><meta property="og:image" content="https://pazneria.github.io${meta.image||'/assets/art/station.webp'}">
<link rel="icon" href="/assets/images/pazneria.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/dm-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/discover.css"><link rel="stylesheet" href="${versioned('/assets/css/views.css')}">
${meta.independent?'':`<script type="importmap">{"imports":{"/assets/js/investigations.js":"${versioned('/assets/js/investigations.js')}"}}</script>
<script type="module" src="/assets/js/discover.js?v=archive"></script>`}${meta.head||''}
${page==='scenes'?'<script type="module" src="/assets/js/scenes.js"></script>':''}
<noscript><style>.display,.more,.save,.find,.rail,.saved,#notice{display:none!important}</style></noscript>
</head><body data-page="${page}">${sprite}${meta.independent?`<header class="mast"><div class="wrap top">${logo}</div></header>`:header(page)}
<!-- Hub navigation includes /games/, /worlds/, /experiments/, /reading/, /investigations/, /scenes/ and /saved/. Independent projects retain their original URLs. -->
<main id="content" tabindex="-1">${body}</main>
<footer><div class="wrap">${logo}<a href="https://github.com/Pazneria">${icon('github')}GitHub</a></div></footer>
${meta.independent?'':dialogs}</body></html>`);
}
// Write the search index before versioning its module URL on any page.
buildInvestigations(emit,versioned);
for(const page of pages) emit(page==='scenes'?'/scenes/':url(page),page,page==='scenes'?'Walkable Worlds':label(page),page==='scenes'?scenes():page==='reading'?shelf():(page==='home'?showcase():'')+directory(page));
for(const b of books)emit('/reading/'+b.id+'/','reading',b.title,reader(b));
writeFileSync('assets/js/books.js','export default '+JSON.stringify(books.map(b=>({id:b.id,title:b.title,description:b.subtitle,href:'/reading/'+b.id+'/'})))+';\n');


