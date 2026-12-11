// Reuse the Lab's isolated player and current manifest. Never import an entrant into the page.
import {icon} from '/icons.js';
const root='/lab/walkable-3d/astra-6-3/';
const notice=document.querySelector('#notice'), grid=document.querySelector('.scenes');
const element=(name,css,text)=>{
 const el=document.createElement(name);
 if(css)el.className=css;
 if(text)el.textContent=text;
 return el
};
function focusTarget(){
 const target=document.getElementById(location.hash.slice(1));
 if(target?.closest('.scenes')){
   target.scrollIntoView({block:'center'});
   target.querySelector('button')?.focus({preventScroll:true})
 }
}
async function mount(){
 const [response,policy,host]=await Promise.all([
   fetch(root+'manifest.json',{cache:'no-cache'}),
   import(root+'assets/resource-policy.js'),
   import(root+'assets/viewer.js')
 ]);
 if(!response.ok)throw Error('Gallery unavailable');
 const data=await response.json();
 const entries=data.entries.filter(e=>!e.failed&&e.preview&&/^[a-z0-9-]+$/i.test(e.id));
 if(!entries.length)throw Error('No playable scenes');
 const viewer=host.createViewer({
   base:new URL(root,location.origin),
   onReady(){document.querySelector('#viewer-message').textContent='Click inside the scene to begin. Press Esc to release the mouse.'},
   onClose(){notice.textContent=''}
 });
 for(const e of entries){
   policy.approvedResources[e.id]=e.resources;
   const card=element('article'),shot=element('button','shot'),img=element('img'),overlay=element('span','art-play');
   card.id=e.id;
   const title=e.title.charAt(0).toUpperCase()+e.title.slice(1);
   shot.setAttribute('aria-label','Play '+title);
   img.alt='';img.src=root+e.preview;img.loading='lazy';
   overlay.innerHTML=icon('play');
   img.onerror=()=>img.hidden=true;
   shot.append(img,overlay);
   shot.onclick=()=>viewer.open(e,shot);
   const info=element('details'),brief=element('a','','Original prompt');
   brief.href=root+'entries/'+e.id+'/launch-prompt.txt';
   info.append(element('summary','','Route and prompt'),element('p','',e.route),brief);
   card.append(shot,element('h2','',title),info);
   grid.append(card)
 }
 notice.textContent='';
 focusTarget();
 addEventListener('hashchange',focusTarget)
}
mount().catch(()=>{
 notice.textContent='The scene previews didn’t load. Try the original gallery below or reload this page.';
});

