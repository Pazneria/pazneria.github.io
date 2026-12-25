const el=id=>document.getElementById(id), chapters=['','Prerequisites','Equations & inequalities','Functions','Linear functions','Polynomial & rational functions','Exponential & logarithmic functions','The unit circle','Periodic functions','Trig identities & equations','Applications of trigonometry','Systems & matrices','Analytic geometry','Sequences & probability']
const questions=new Map(bank.flatMap(s=>s.items.map((row,i)=>[s.id+'-'+i,{s,i,row}])))
const key='school.at.v1',labels={ok:'Independent',help:'With help',miss:'Missed'}
let data={at:'3.1-0',events:[],drafts:{},seen:{}},page='Practice',open=false,reveal=false,filter='',file=null,write=Promise.resolve()
function warn(t){el('warning').textContent=t}
try{let raw=localStorage.getItem(key);if(raw)data=JSON.parse(raw)}catch{warn('Local storage unavailable. Use Record → Export before closing.')}
if(!questions.has(data.at))data.at=questions.keys().next().value
function save(){
 try{localStorage.setItem(key,JSON.stringify(data));el('save').textContent='✓ Saved in this browser'}catch{el('save').textContent='Export needed';warn('Storage full or blocked. Export your record.')}
 if(file){clearTimeout(backupTimer);backupTimer=setTimeout(()=>{let dest=file;if(!dest)return;el('save').textContent='Saving backup…';write=write.then(async()=>{let stream=await dest.createWritable();await stream.write(JSON.stringify(data));await stream.close();el('save').textContent='✓ Saved to '+dest.name}).catch(()=>{file=null;warn('File backup stopped. Reconnect a file from Record.')})},250)}
}
const latest=id=>data.events.findLast(e=>e.q===id), count=(s,k='ok')=>s.items.filter((_,i)=>latest(s.id+'-'+i)?.k===k).length
const review=()=>[...questions.keys()].filter(q=>['miss','help'].includes(latest(q)?.k))
const code=q=>{let [id,n]=q.split('-');return '§'+id+' · '+(+n<10?'A':'B')+(n%10+1)}
const chip=e=>e?'<span class="chip '+e.k+'">'+labels[e.k]+'</span>':'<small>Unattempted</small>'
function go(q,retry=false){if(!questions.has(q))return;reviewing=retry;if(el('warning').textContent.startsWith('Record merged'))warn('');data.at=q;page='Practice';reveal=false;filter='';el('course').close();save();render();scrollTo(0,0)}
function move(n){let a=[...questions.keys()];go(a[a.indexOf(data.at)+n])}
function tab(p){reviewing=false;page=p;render();scrollTo(0,0)}
function sidebar(){
 let cur=data.at.split('-')[0], c=+cur.split('.')[0]
 el('side').innerHTML='<div class="eyebrow">OpenStax · 2e</div><h2>Algebra &amp; Trigonometry</h2><input aria-label="Find section" placeholder="Find section or topic" id="search" oninput="search(this.value)"><div id="topics"></div><p class="foot"><a href="https://openstax.org/details/books/algebra-and-trigonometry-2e" target="_blank" rel="noopener">Open textbook ↗</a></p>'
 el('search').value=filter;search(filter)
 let selected=el('topics').querySelector('.current')
 if(selected)requestAnimationFrame(()=>el('topics').scrollTop=Math.max(0,selected.offsetTop-240))
}
function search(v){
 filter=v;let term=v.trim().toLowerCase()
 el('topics').innerHTML=chapters.map((name,c)=>{
 let list=bank.filter(s=>parseInt(s.id)==c&&(s.id+' '+s.title+' '+name).toLowerCase().includes(term))
 return list.length?'<details '+(term||parseInt(data.at)==c?'open':'')+'><summary><b>'+String(c).padStart(2,'0')+'</b>'+name+'</summary>'+list.map(s=>{
 let j=s.items.findIndex((_,i)=>!latest(s.id+'-'+i));let q=data.at.startsWith(s.id+'-')?data.at:s.id+'-'+Math.max(0,j)
 return '<button class="'+(data.at.startsWith(s.id+'-')?'current':'')+'" onclick="go(\''+q+'\')">'+s.id+' '+esc(s.title)+'<span>'+count(s)+'/20</span></button>'}).join('')+'</details>':''
 }).join('')||'<p>No matching sections.</p>'
}
function drawOrbit(canvas,ch=3,n=0,poster=false){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,light=!poster&&document.documentElement.dataset.theme==='light'
 g.clearRect(0,0,w,h)
 const grad=g.createRadialGradient(w*.57,h*.5,0,w*.57,h*.5,w*.6)
 if(poster){grad.addColorStop(0,'#49201b');grad.addColorStop(.55,'#1d1823');grad.addColorStop(1,'#0d0f19');g.fillStyle=grad;g.fillRect(0,0,w,h)}
 for(let i=10;i<w;i+=poster?32:24)for(let j=8;j<h;j+=poster?32:24){g.fillStyle=light?'#76553a55':'#ffcca73a';g.fillRect(i,j,2,2)}
 g.translate(w/2,h/2);g.scale(poster?1.52:1,poster?1.52:1)
 g.rotate(-.22)
 const {cos,sin,PI}=Math
 for(let j=0;j<88;j++){
 let t=j/87,a=PI*2*t,r=46+10*sin(a*(2+ch%4)+n*.15)
 g.beginPath()
 for(let k=0;k<=90;k++){
 let b=k/90*2*PI,u=135+r*cos(b),x=u*cos(a),y=.38*u*sin(a)+.92*r*sin(b)+16*sin(3*a+.25*ch)
 g.lineTo(x,y)
 }
 g.closePath()
 g.strokeStyle=light?'hsla('+ (10+24*t)+',89%,34%,.73)':'hsla('+(4+38*t)+',100%,'+(60+15*t)+'%,.87)'
 g.lineWidth=1.9;g.stroke()
 }
 if(poster){g.rotate(.22);g.textAlign='center';g.font='italic 40px Georgia';g.fillStyle='#fff2ce';g.fillText('ƒ(x)',0,10)}
}
function browse(){sidebar();el('course').showModal();el('search').focus()}
function theme(toggle=true){
 let root=document.documentElement
 if(toggle)root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
 let light=root.dataset.theme==='light'
 el('theme').innerHTML=light?'☾':'☼'
 el('theme').title='Switch to '+(light?'dark':'light')+' mode'
 el('theme').setAttribute('aria-label',el('theme').title)
 try{localStorage.setItem('study.theme',light?'light':'dark')}catch{}
}
theme(false)
let expanded=false, paper='lines', font=20
try{paper=localStorage.getItem('study.paper')||paper;font=Number(localStorage.getItem('study.font'))||font}catch{}
function padStyle(){
 let t=el('notes');if(!t)return
 t.style.fontSize=font+'px';t.style.setProperty('--step',Math.round(font*1.75)+'px')
 t.dataset.paper=paper;el('paper').value=paper
 try{localStorage.setItem('study.paper',paper);localStorage.setItem('study.font',font)}catch{}
}
function sizeBy(n){font=Math.min(34,Math.max(15,font+n));padStyle()}
function focusPad(){expanded=!expanded;document.body.classList.toggle('focus',expanded);el('expand').textContent=expanded?'Exit focus':'Focus';el('notes').focus();if(expanded)el('workspace').scrollIntoView()}
function insert(v){
 let t=el('notes');t.focus();let start=t.selectionStart,end=t.selectionEnd,sel=t.value.slice(start,end)
 let s=v.replace('□',sel)
 t.setRangeText(s,start,end,'end')
 if(v.includes('□')&&!sel)t.setSelectionRange(start+v.indexOf('□'),start+v.indexOf('□'))
 draft()
}
let backupTimer
function draft(){data.drafts[data.at]=el('notes').value;save();preview()}
function preview(){
 let p=el('preview');if(!p||p.hidden)return
 p.innerHTML=el('notes').value.split('\n').map(line=>{try{return rich(line)}catch{return esc(line)}}).join('<br>')||'Put math between dollar signs, for example $x^2$ or $\\frac{1}{2}$.'
}
function togglePreview(){let p=el('preview');p.hidden=!p.hidden;el('format').setAttribute('aria-pressed',String(!p.hidden));preview()}
function render(){
 expanded=false;document.body.classList.remove('focus')
 el('nav').innerHTML=['Practice','Review','Record'].map(p=>'<button class="'+(page==p?'active':'')+'" onclick="tab(\''+p+'\')">'+p+(p=='Review'?' <span>'+review().length+'</span>':'')+'</button>').join('')
 if(page=='Record')return record()
 if(page=='Review')return queue()
 let q=data.at,{s,i,row}=questions.get(q),base=i-i%10,e=latest(q),total=count(s),hist=data.events.filter(a=>a.q===q)
 const num=i%10+1
 el('view').innerHTML=`
 <div class="hero"><div><div class="eyebrow">§ ${s.id} &nbsp; / &nbsp; ${esc(chapters[parseInt(s.id)])}</div>
 <h1>${esc(s.title)}</h1><div class="row meter"><progress value="${total}" max="20"></progress><span>${total}/20 independent</span><span>·</span><span>${total>=18?'Target reached':'Target 18'}</span></div></div>
 <canvas id="orbit" width="640" height="250" aria-hidden="true"></canvas></div>
 <div class="sets"><div class="toggle">${[0,10].map(b=>`<button class="${b==base?'current':''}" onclick="go('${s.id}-${b}')">Set ${b?'B':'A'}</button>`).join('')}</div>
 <div class="steps">${Array.from({length:10},(_,j)=>{let id=s.id+'-'+(base+j),status=latest(id);return `<button title="${labels[status?.k]||'Unattempted'}" aria-label="${code(id)} ${labels[status?.k]||'unattempted'}" class="${status?.k||''} ${i==base+j?'selected':''}" onclick="go('${id}')">${j+1}</button>`}).join('')}</div>
 <div class="arrows"><button onclick="move(-1)" ${q==='1.1-0'?'disabled':''} aria-label="Previous problem">←</button><button onclick="move(1)" ${q===[...questions.keys()].pop()?'disabled':''} aria-label="Next problem">→</button></div></div>
 <div id="workspace">
 <article class="sheet task">
 <div class="row spread"><div class="eyebrow">${reviewing?'Review':'Problem'} &nbsp; ${String(num).padStart(2,'0')} / 10</div>${chip(e)}</div>
 <div class="question">${rich(row[0])}</div>
 <div class="answer"><button id="key" onclick="showKey()">${reveal?'Hide':'Show'} solution</button><div id="solution" ${reveal?'':'hidden'}></div></div>
 <div class="grade"><div class="row spread"><b>Record attempt</b><small>Saves &amp; advances</small></div>
 <div class="grades">${Object.keys(labels).map((k,j)=>`<button class="${k}" onclick="grade('${k}')"><span>${['✓','◐','×'][j]}</span> ${labels[k]}</button>`).join('')}</div></div>
 </article>
 <article class="sheet pad"><div class="row tools"><label for="notes">Scratchpad</label><select id="paper" aria-label="Paper style" onchange="paper=this.value;padStyle()"><option value="lines">Ruled</option><option value="grid">Grid</option><option value="plain">Plain</option></select><button onclick="sizeBy(-2)" aria-label="Smaller text">A−</button><button onclick="sizeBy(2)" aria-label="Larger text">A+</button><button id="expand" onclick="focusPad()">Focus</button></div>
 <textarea id="notes" spellcheck="false" placeholder="Write or dictate your steps here…" aria-label="Your work and notes" oninput="draft()">${esc(data.drafts[q]||'')}</textarea>
 <div class="row symbols">${['−','±','×','÷','√(□)','²','π','≤','≥','≠','∞','⇒'].map(v=>`<button onclick="insert('${v}')">${v.replace('(□)','')}</button>`).join('')}<button id="format" aria-pressed="false" onclick="togglePreview()">Math preview</button></div>
 <div id="preview" hidden></div></article></div>
 <div class="row spread foot"><details><summary>Attempts here (${hist.length})</summary>${hist.reverse().map(log).join('')}</details>${data.events.length?`<button onclick="undo()">Undo ${code(data.events.at(-1).q)}</button>`:''}</div>`
 padStyle();drawOrbit(el('orbit'),parseInt(s.id),i)
 if(reveal)setKey()
}
function setKey(){
 let [,a,w]=questions.get(data.at).row
 el('solution').innerHTML='<div class="eyebrow">Answer</div><p>'+rich(a)+'</p><div class="eyebrow">Method</div>'+rich(w)
}
function showKey(){reveal=!reveal;if(reveal){data.seen[data.at]=Date.now();save();setKey()}el('solution').hidden=!reveal;el('key').textContent=reveal?'Hide solution':'Show solution';if(reveal)el('solution').scrollIntoView({block:'nearest'})}

let reviewing=false
function grade(k){
 let q=data.at
 data.events.push({id:crypto.randomUUID?.()||String(Math.random()),q,k,time:Date.now(),notes:data.drafts[q]||'',seen:data.seen[q]||null})
 delete data.drafts[q];delete data.seen[q];save()
 let {s,i}=questions.get(q)
 if(reviewing){reviewing=false;reveal=false;page='Review';render();scrollTo(0,0);return}
 if(i%10==9){
 let start=i-9,list=s.items.slice(start,i+1).map((_,j)=>s.id+'-'+(start+j)),left=list.filter(id=>!latest(id))
 reveal=false;render();el('view').innerHTML='<div class="sheet"><div class="eyebrow">'+s.id+' · Set '+(start?'B':'A')+'</div><h1>'+list.filter(id=>latest(id)?.k=='ok').length+' / 10 independent</h1><p>'+left.length+' unanswered · '+list.filter(id=>review().includes(id)).length+' to review</p><div class="row foot">'+(left.length?'<button onclick="go(\''+left[0]+'\')">First unanswered</button>':'')+'<button onclick="tab(\'Review\')">Review</button><button onclick="undo()">Undo last</button>'+(q===[...questions.keys()].pop()?'':'<button class="primary" onclick="move(1)">Continue →</button>')+'</div></div>';scrollTo(0,0)
 }else move(1)
}
function undo(){let e=data.events.pop();if(!e)return;data.drafts[e.q]=e.notes;data.seen[e.q]=e.seen;go(e.q)}
function log(e){return '<div class="log"><div class="row"><button onclick="go(\''+e.q+'\')">'+code(e.q)+'</button>'+chip(e)+'<small>'+new Date(e.time).toLocaleString()+(e.seen?' · key opened':'')+'</small></div><p>'+esc(e.notes)+'</p></div>'}
function queue(){
 let a=review()
 el('view').innerHTML='<div class="eyebrow">Corrections</div><h1>Review queue</h1><p class="foot">'+(a.length?'Retry without your notes. An independent solve clears the problem.':'Nothing due. Missed and assisted problems will appear here.')+'</p>'+a.map(q=>'<div class="sheet foot"><div class="row spread"><button onclick="go(\''+q+'\',true)">Retry '+code(q)+'</button>'+chip(latest(q))+'</div><p class="question">'+rich(questions.get(q).row[0])+'</p></div>').join('')
}
function record(){
 let ids=new Set(data.events.map(e=>e.q)),first=new Map()
 data.events.forEach(e=>{if(!first.has(e.q))first.set(e.q,e)})
 let stats=[...ids].filter(q=>latest(q).k=='ok').length
 el('view').innerHTML='<div class="eyebrow">Study record · '+bank.length+' sections / '+questions.size+' problems</div><h1>Your progress</h1><div class="stats"><div><strong>'+ids.size+'</strong>Attempted</div><div><strong>'+stats+'</strong>Independent now</div><div><strong>'+[...first.values()].filter(e=>e.k=='ok').length+'</strong>First try</div></div><div class="sheet"><h2>Keep your record</h2><p class="foot">Work saves in this browser. Export before changing devices or clearing storage. Import merges attempts by ID. Your current drafts take priority.</p><div class="row"><button class="primary" onclick="backup()">Export JSON</button><button onclick="el(\'upload\').click()">Import JSON</button><input type="file" accept=".json" id="upload" hidden onchange="restore(this.files[0])">'+(window.showSaveFilePicker?'<button onclick="connect()">'+(file?'Disconnect backup':'Auto-save to file')+'</button>':'')+'</div><small>Backups include notes and answers. Auto-save needs a new file connection each session.</small></div><h2 class="foot">Section results</h2><div id="results"></div><h2 class="foot">Attempt history · '+data.events.length+'</h2>'+data.events.slice().reverse().map(log).join('')
 el('results').innerHTML=bank.filter(s=>s.items.some((_,i)=>ids.has(s.id+'-'+i))).map(s=>'<div class="log"><div class="row spread"><button onclick="go(\''+s.id+'-0\')">'+s.id+' '+esc(s.title)+'</button><small>'+count(s)+' / 20 independent · '+(count(s,'miss')+count(s,'help'))+' to review</small></div><progress max="20" value="'+count(s)+'"></progress></div>').join('')||'<p>Record your first attempt to start tracking.</p>'
}
function backup(){
 let a=document.createElement('a')
 a.download='School-'+new Date().toISOString().slice(0,10)+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
async function connect(){
 if(file){file=null;save();render();return}
 try{file=await showSaveFilePicker({suggestedName:'School-record.json',types:[{description:'School data',accept:{'application/json':['.json']}}]});let prev=await file.getFile();if(prev.size){file=null;warn('Choose a new empty file for automatic backups. Import an existing record first if needed.');return}save();render()}catch(e){file=null;if(e.name!='AbortError')warn('Could not connect. Use Export JSON instead.')}
}
async function restore(f){
 if(!f)return
 try{
 let b=JSON.parse(await f.text())
 if(!questions.has(b.at)||!Array.isArray(b.events)||!b.events.every(e=>typeof e.id=='string'&&questions.has(e.q)&&Object.hasOwn(labels,e.k)&&Number.isFinite(e.time)&&typeof e.notes=='string')||!Object.entries(b.drafts).every(([q,n])=>questions.has(q)&&typeof n=='string'))throw Error()
 let merged=new Map([...b.events,...data.events].map(e=>[e.id,e]))
 data={at:b.at,events:[...merged.values()].sort((a,b)=>a.time-b.time),drafts:{...b.drafts,...data.drafts},seen:{...b.seen,...data.seen}}
 save();warn('Record merged. '+data.events.length+' total attempts.');reveal=false;render()
 }catch{warn('Import failed. Select a School JSON backup.')}
}
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key=='Escape'&&expanded){focusPad();return}if(page!='Practice'||e.target.matches('textarea,input,select,button')||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key=='ArrowRight')move(1);if(e.key=='ArrowLeft')move(-1)})
addEventListener('storage',e=>{if(e.key===key&&e.newValue)warn('Another tab updated your record. Reload this tab before recording more work.')})
if(!el('warning').textContent)el('save').textContent='Local progress'
render()

function tutor(){
 let d=el('tutor')
 el('prompt').value='Work with me in School, starting at '+code(data.at)+'. Give me one problem at a time from this set. Keep the solution closed until I commit to an answer. Let me choose the method. Transcribe my steps in the Scratchpad text field without correcting them as I speak. Use a new line for each step. Use $...$ around LaTeX for Math preview. Wait for me to say final. Then check against Show solution, including equivalent forms, excluded values, and units. If the key seems wrong, work it out independently and pause before grading. Add a short note about the first error if any. Click Independent for a correct unaided solve, With help if I used a hint or saw the method early, or Missed for an incorrect final answer. The button records the attempt and advances automatically. Stop at the set summary. Tell me how many I solved independently and what to review.'
 el('copy').textContent='Copy instructions';d.showModal()
}
async function copyPrompt(){
 const t=el('prompt');t.focus();t.select()
 try{await navigator.clipboard.writeText(t.value);el('copy').textContent='Copied'}catch{el('copy').textContent='Selected · press Ctrl+C'}
}
