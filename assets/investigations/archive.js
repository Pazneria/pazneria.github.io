const $=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

function index(form){
 const rows=all('.file-card'), count=$('#archive-title span'), nav=$('#paging');
 const filterKeys=['q','topic','status'], size=12;
 const norm=t=>t.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const words=rows.map(row=>norm(row.dataset.search));
 let page;
 function draw(update){
   const params = new URLSearchParams();
   const {q,topic,status} = Object.fromEntries(new FormData(form));
   const terms=norm(q).trim().split(/\s+/);
   const found=rows.filter((row,i)=>{
      const d=row.dataset;
      return (!topic||topic===d.topic)&&(!status||status===d.finding||status===d.review)&&terms.every(t=>words[i].includes(t));
   });
   const pages=Math.ceil(found.length/size);
   page=clamp(page,1,Math.max(1,pages));
   const show=new Set(found.slice((page-1)*size,page*size));
   for(const row of rows)row.hidden=!show.has(row);
   count.textContent=String(found.length).padStart(2,'0');
   $('#nothing').hidden=!!found.length;
   nav.hidden=pages<=1;
   $('span',nav).textContent='Page '+page+' of '+pages;
   nav.firstElementChild.disabled=page===1;
   nav.lastElementChild.disabled=page===pages;
   if(update){
     for(const [name,value] of new FormData(form))if(value)params.set(name,value);
     if(page>1)params.set('page',page);
     history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));
   }
 }
 function restore(){
    const query=new URLSearchParams(location.search);
    for(const k of filterKeys){
      const el=form.elements[k];
      el.value=el.closest('[hidden]')?'':query.get(k)||'';
      if(el.selectedIndex===-1)el.selectedIndex=0;
    }
    page=parseInt(query.get('page'),10)||1;
    draw(false);
 }
 form.hidden=false;
 form.addEventListener('input',()=>{page=1;draw(true)});
 form.addEventListener('submit',e=>e.preventDefault());
 form.addEventListener('reset',()=>queueMicrotask(()=>{page=1;draw(true);form.elements.q.focus()}));
 nav.addEventListener('click',e=>{
   const b=e.target.closest('button'); if(!b)return;
   page+=b===nav.firstElementChild?-1:1;draw(true);
   $('#archive-title').scrollIntoView({block:'start'});
   $('.file-card:not([hidden]) a').focus({preventScroll:true});
 });
 window.addEventListener('popstate',restore);
 restore();
}
if($('#filters'))index($('#filters'));
const copy=$('[data-copy]');
if(copy&&navigator.clipboard){
 copy.hidden=false;
 copy.onclick=async()=>{
   const status=copy.nextElementSibling;
   try{await navigator.clipboard.writeText($('[data-brief]').textContent);status.textContent='Question copied.'}
   catch{status.textContent='Use Download question instead.'}
 };
}

for(const root of all('.comparison')){
 const frame=$('.pair',root), slider=$('input',frame), controls=$('.targets',root);
 const [w,h]=root.dataset.size.split(',').map(Number);
 const labels=all('.pair-key a',root).map(a=>a.textContent.trim());
 slider.hidden=$('.seam',frame).hidden=controls.hidden=false;
 function wipe(){
   frame.style.setProperty('--slice',slider.value+'%');
   slider.setAttribute('aria-valuetext',slider.value+'% '+labels[0]+', '+(100-slider.value)+'% '+labels[1]);
 }
 slider.addEventListener('input',wipe);wipe();
 for(const button of all('[data-crop]',controls))button.onclick=()=>{
    for(const t of controls.children)t.setAttribute('aria-pressed',String(t===button));
    const [x,y,cw,ch]=button.dataset.crop.split(',').map(Number);
    frame.style.aspectRatio=cw+'/'+ch;
    for(const im of all('img',frame))Object.assign(im.style,{width:w/cw*100+'%',height:h/ch*100+'%',left:-x/cw*100+'%',top:-y/ch*100+'%'});
    $('figcaption strong',root).textContent=button.dataset.detail;
    slider.value=50;wipe();
 };
}

function viewer(dlg){
 const surface=$('.glass',dlg), img=$('img',surface), marker=$('.sight',surface);
 const points=$('.glass-points',dlg), note=$('p',dlg);
 let W,H,fit,k=1,x=0,y=0,focus=null,spots=[],request=0,back;
 const touches=new Map();
 function draw(){
    if(!img.naturalWidth||!W)return;
    const w=img.naturalWidth*k,h=img.naturalHeight*k;
    // Keep at least one full edge visible when panning past a corner.
    x=w<=W?(W-w)/2:clamp(x,W-w,0); y=h<=H?(H-h)/2:clamp(y,H-h,0);
    img.style.transform='translate('+x+'px,'+y+'px) scale('+k+')';
    $('output',dlg).textContent=(Math.round(k/fit*10)/10).toFixed(1)+'×';
    surface.style.cursor=k>fit?'grab':'zoom-in';
    marker.hidden=!focus;
    if(focus){marker.style.left=x+focus[1]*k+'px';marker.style.top=y+focus[2]*k+'px'}
 }
 function size(){
   W=surface.clientWidth; H=surface.clientHeight;
   fit=Math.min(W/img.naturalWidth,H/img.naturalHeight);
 }
 function off(){
   focus=null; note.textContent='Drag to pan. Pinch, scroll or double-click to zoom.';
   for(const b of points.children)b.setAttribute('aria-pressed','false');
 }
 function reset(){
   if(!img.naturalWidth)return;
   off();size();k=fit;x=y=0;draw();
 }
 function zoom(value,a=W/2,b=H/2,nx=a,ny=b){
    if(!img.naturalWidth)return;
    const next=clamp(value,Math.min(1,fit),Math.max(12,fit*12));
    x=nx-(a-x)*next/k;y=ny-(b-y)*next/k;k=next;draw();
 }
 function target(i){
   focus=spots[i];
   note.textContent=focus[4];
   for(const b of points.children)b.setAttribute('aria-pressed',String(b===points.children[i]));
   size(); k=clamp(W/focus[3],fit,Math.max(12,fit*12));
   x=W/2-focus[1]*k; y=H/2-focus[2]*k;draw();
 }
 async function open(link,i,trigger){
   const seq=++request;
   back=trigger;spots=JSON.parse(link.dataset.spots||'[]');
   $('#inspection-name').textContent=$('img',link)?.alt||link.dataset.title||link.textContent.trim()||'Image viewer';
   $('.glass-bar a',dlg).href=link.href;
   points.replaceChildren(...spots.map(([name],j)=>{
     const b=document.createElement('button');b.textContent=(j+1)+' · '+name;b.onclick=()=>target(j);return b;
   }));
   touches.clear();marker.hidden=true;img.style.visibility='hidden';
   note.textContent='Loading scan…';
   dlg.showModal();document.documentElement.classList.add('inspecting');surface.focus();
   img.src=link.href;img.alt=$('#inspection-name').textContent;
   try{await img.decode()}catch{if(seq===request)note.textContent='The image did not load. Try the download link.';return}
   if(seq!==request||!dlg.open)return;
   img.style.visibility='';i==null?reset():target(i);
 }
 for(const el of all('.record .targets'))el.hidden=false;
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[data-inspect]'),b=e.target.closest('[data-spot]');
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!(a||b))return;
   e.preventDefault();
   open(a||$('a[data-inspect]',b.closest('figure')),b?.dataset.spot,a||b);
 });
 dlg.addEventListener('close',()=>{request++;document.documentElement.classList.remove('inspecting');back?.focus({preventScroll:true})});
 const ops={close:()=>dlg.close(),fit:reset,pixels:()=>zoom(1),in:()=>zoom(k*1.55),out:()=>zoom(k/1.55)};
 for(const b of all('[data-op]',dlg))b.onclick=ops[b.dataset.op];
 dlg.addEventListener('keydown',e=>{
   const action={'+':ops.in,'=':ops.in,'-':ops.out,'0':reset,'1':ops.pixels}[e.key];
   if(action){e.preventDefault();action();return}
   if(e.target!==surface||!e.key.startsWith('Arrow'))return;
   e.preventDefault();
   x+=({ArrowLeft:70,ArrowRight:-70}[e.key]||0);y+=({ArrowUp:70,ArrowDown:-70}[e.key]||0);draw();
 });
 const local=e=>{const r=surface.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 surface.addEventListener('wheel',e=>{e.preventDefault();zoom(k*Math.exp(-clamp(e.deltaY*(e.deltaMode?14:1),-200,200)*.003),...local(e))},{passive:false});
 surface.ondblclick=e=>{if(k>fit*1.1)reset();else zoom(fit*3,...local(e))};
 surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);touches.set(e.pointerId,local(e))};
 function fingers(){
   const [a,b]=touches.values();
   return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[...a,1];
 }
 surface.onpointermove=e=>{
   if(!touches.has(e.pointerId))return;
   const [a,b,d]=fingers();touches.set(e.pointerId,local(e));
   const [ax,by,dist]=fingers();zoom(k*dist/d,a,b,ax,by);
 };
 surface.onlostpointercapture=surface.onpointercancel=surface.onpointerup=e=>touches.delete(e.pointerId);
 window.addEventListener('resize',()=>{if(dlg.open)focus?target(spots.indexOf(focus)):reset()});
}
if($('#inspection'))viewer($('#inspection'));
if($('.contents')){
 const links=all('.contents a');
 function scroll(){
   const active=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.35).at(-1);
   for(const a of links)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 }
 scroll();window.addEventListener('scroll',scroll,{passive:true});
}
const sm=$('.summit-map');
if(sm){
 const toggle=$('button',sm), points=$('.sm-overlay',sm), slider=$('input',sm);
 const values=JSON.parse($('script',sm).textContent);
 toggle.hidden=slider.parentElement.hidden=false;
 toggle.onclick=()=>{
    const on=toggle.getAttribute('aria-pressed')==='false';
    points.style.display=on?'':'none';
    toggle.textContent=on?'Hide overlay':'Show overlay';
    toggle.setAttribute('aria-pressed',String(on));
 };
 function raise(){
    const h=Number(slider.value), peak=Math.max(...values), distance=values.indexOf(peak)/4;
    $('.sm-beam',sm).setAttribute('d','M0 '+h+'l125 0.3');
    $('.sm-eye',sm).setAttribute('cy',h);
    $('output',sm).textContent=h.toFixed(1)+' m';
    $('.sm-result',sm).textContent='At '+Math.round(distance)+' m from the camera, the line of sight '+(h<peak?'passes '+(peak-h).toFixed(1)+' m below the ground.':'clears the ridge by '+(h-peak).toFixed(1)+' m.');
 }
 slider.oninput=raise;raise();
}
