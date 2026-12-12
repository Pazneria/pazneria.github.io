import {projects, categories, features, thumb} from '/projects.js?v=rain-post';
import books from './books.js';
import investigations from './investigations.js';
import {icon} from '/icons.js';

const $ = s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const project=id=>projects.find(p=>p.id===(id==='sword'?'rain-post':id));
const savedPage=document.body.dataset.page==='saved';
const storageKey='pazneria.discover.v1';
function load(){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey)||'{}');
    const saved=Array.isArray(data.saved)?data.saved.map(id=>id==='sword'?'rain-post':id):[];
    const opened={...data.opened};
    if(opened.sword){
      opened['rain-post']=Math.max(opened['rain-post']||0,opened.sword);
      delete opened.sword;
    }
    return {saved:new Set(saved.filter(project)),opened,layout:data.layout==='list'?'list':'grid',sort:['curated','name','recent'].includes(data.sort)?data.sort:'curated'};
  }catch{return {saved:new Set(),opened:{},layout:'grid',sort:'curated'}}
}
let state=load();
function persist(){
  try{localStorage.setItem(storageKey,JSON.stringify({...state,saved:[...state.saved]}));return true}catch{return false}
}
let timeout;
function message(text){
  const toast=$('.toast');
  const target=$('.panel[open]')||document.body;
  target.append(toast);
  toast.textContent=text;
  toast.hidden=false; clearTimeout(timeout);
  timeout=setTimeout(()=>{toast.hidden=true},2300);
}
const grid=$('.collection'),rows=all('.project'),sort=$('.sort select');
function sync(){
  all('[data-save]').forEach(b=>{
    const id=b.dataset.save,on=state.saved.has(id),title=project(id).title;
    b.setAttribute('aria-pressed',String(on));
    b.title=on?'Remove '+title+' from saved':'Save '+title;
    b.setAttribute('aria-label',b.title)
  });
  if(!grid)return;
  sort.value=state.sort;
  grid.hidden=false;
  grid.classList.toggle('list',state.layout==='list');
  all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===state.layout)));
  if(savedPage){
    rows.forEach(row=>row.hidden=!state.saved.has(row.dataset.id));
    $('.empty').hidden=state.saved.size!==0;
    $('.display').hidden=state.saved.size===0;
  }
}
function sortGrid(){
  if(!grid)return;
  const order=rows.slice();
  if(state.sort==='name')order.sort((a,b)=>project(a.dataset.id).title.localeCompare(project(b.dataset.id).title));
  if(state.sort==='recent')order.sort((a,b)=>(state.opened[b.dataset.id]||0)-(state.opened[a.dataset.id]||0));
  if(order.some((el,i)=>grid.children[i]!==el))grid.append(...order);
}
sync();sortGrid();
const refresh=()=>{state=load();sync();sortGrid()};
window.addEventListener('storage',event=>{if(event.key===storageKey||event.key===null)refresh()});
window.addEventListener('pageshow',event=>{if(event.persisted)refresh()});
sort?.addEventListener('change',()=>{state.sort=sort.value;persist();sortGrid()});
all('[data-view]').forEach(btn=>btn.addEventListener('click',()=>{state.layout=btn.dataset.view;persist();sync()}));
function save(id){
  const wasSaved=state.saved.has(id);
  if(wasSaved)state.saved.delete(id);else state.saved.add(id);
  const ok=persist();
  sync();
  message(!ok?'Storage is unavailable. Changes last until you leave this page.':wasSaved?'Removed from saved projects':'Saved to your projects');
  if(savedPage&&wasSaved&&!$('dialog[open]'))($('.project:not([hidden]) .save')||$('.empty a')).focus({preventScroll:true});
}
const about=$('#about');
function details(p){
  const links=p.related?[p.related]:p.guide?[['Player guide',p.guide]]:[];
  // Only constant strings from the curated project module enter this template.
  $('#details').innerHTML=`<img src="${thumb(p.id)}" alt=""><div class="detail-body">
    <h2 id="about-title">${p.title}</h2><p class="meta">${icon(p.group)}${categories[p.group][0]} · ${p.type}</p>
    <p>${p.description}</p>${p.hint?`<p class="hint">${p.hint}</p>`:''}
    <div class="launch"><a class="btn primary" href="${p.href}" data-launch="${p.id}">${p.action}</a>
    ${links.map(([label,url])=>`<a class="btn soft" href="${url}">${label}</a>`).join('')}
    <button class="tool save" data-save="${p.id}">${icon('saved')}</button></div></div>`;
  sync();about.showModal();
}
document.addEventListener('click',e=>{
  const control=e.target.closest('a,button');if(!control)return;
  const {save:id,launch,more}=control.dataset;
  if(id)save(id);
  if(more)details(project(more));
  if(launch){state.opened[launch]=Date.now();persist()}
  if(control.matches('[data-close]')||control.matches('dialog a'))control.closest('dialog')?.close();
});
all('.panel').forEach(panel=>{
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
  });
  panel.addEventListener('close',()=>{
    if(panel.contains($('.toast'))){$('.toast').hidden=true;document.body.append($('.toast'))}
  });
});

// A manual carousel keeps the current feature still while the visitor reads.
const slides=all('.slide'),steps=all('[data-slide]'),stage=$('.showcase');
let current=0;
function change(to){
  current=(to+slides.length)%slides.length;
  slides.forEach((slide,i)=>{
    slide.hidden=i!==current;
    slide.classList.toggle('arrive',i===current);
    steps[i].setAttribute('aria-pressed',String(i===current));
  });
}
steps.forEach((b,i)=>b.addEventListener('click',()=>change(i)));
all('[data-turn]').forEach(b=>b.addEventListener('click',()=>change(current+Number(b.dataset.turn))));
stage?.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();change(current+(e.key==='ArrowLeft'?-1:1));
  if(!e.target.closest('.turn'))steps[current].focus({preventScroll:true});
});
let start;
stage?.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
stage?.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*2)change(current+(dx<0?1:-1));
  start=null;
},{passive:true});

const lookup=$('#lookup'),input=$('#lookup input'),results=$('.results');
const catalog=projects.map(p=>({...p,image:thumb(p.id),kind:categories[p.group][0]}))
 .concat(books.map(b=>({...b,kind:'Book',image:thumb('books')})))
 .concat(investigations)
 .concat(projects.filter(p=>p.guide).map(p=>({title:p.title+' guide',href:p.guide,image:thumb(p.id),kind:'Guide',description:'wiki controls'})));
let extra=[],request;
function getScenes(){
  if(!request)request=fetch('/lab/walkable-3d/astra-6-3/manifest.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
    extra=data.entries.filter(p=>!p.failed&&/^[a-z0-9-]+$/i.test(p.id)).map(p=>({title:p.title,kind:'Scene',href:'/scenes/#'+p.id,image:'/lab/walkable-3d/astra-6-3/'+p.preview,description:'Astra 6.3 Walkable worlds SceneBench '+p.route}));
    if(lookup.open&&input.value&&document.activeElement===input)search();
  }).catch(()=>{request=null});
}
function search(){
  const q=input.value.toLowerCase().trim(),words=q.split(/\s+/);
  const hits=q?catalog.concat(extra).filter(p=>words.every(w=>[p.title,p.kind,p.type,p.description].join(' ').toLowerCase().includes(w)))
    .sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q))):catalog.slice(0,projects.length);
  results.replaceChildren();
  $('.found').textContent=q?hits.length?hits.length+(hits.length===1?' result':' results'):'No matches. Try a project name, subject, or game.':'All projects';
  for(const p of hits){
    const a=document.createElement('a'),img=document.createElement('img'),kind=document.createElement('span');
    a.href=p.href;a.className='result';img.alt='';img.src=p.image;img.loading='lazy';kind.textContent=p.kind;
    if(project(p.id))a.dataset.launch=p.id;
    a.append(img,document.createTextNode(p.title),kind);
    results.append(a)
  }
  results.scrollTop=0;
}
function openSearch(){input.value='';search();lookup.showModal();input.focus();getScenes()}
$('.find').addEventListener('click',openSearch);
input.addEventListener('input',search);
lookup.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target===input){e.preventDefault();results.firstElementChild?.click()}
  if(!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const position=Array.from(results.children).indexOf(document.activeElement);
  if(e.key==='ArrowDown')(results.children[position+1]||input).focus();
  else (position<0?results.lastElementChild:results.children[position-1]||input)?.focus();
});
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||$('dialog[open]')||e.altKey||e.target.closest('input,select,textarea,[contenteditable]'))return;
  if(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();openSearch()}
});
// Preserve the three old landing-page fragments for existing bookmarks.
if(stage&&['#arcade','#lab','#library'].includes(location.hash)){
 const dest={'#arcade':'arcade','#lab':'studio','#library':'library'}[location.hash];
 $('[data-id="'+dest+'"] .project-link')?.focus();
}

