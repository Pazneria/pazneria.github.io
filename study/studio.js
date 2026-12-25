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
const code=q=>{let [id,n]=q.split('-');return '§'+id+' · '+('ABC'[Math.floor(n/10)])+(n%10+1)}
const chip=e=>e?'<span class="chip '+e.k+'">'+labels[e.k]+'</span>':'<small>Unattempted</small>'
function go(q,retry=false){let wasLesson=page==="Learn"&&el("course").open;if(!questions.has(q))return;reviewing=retry;if(el('warning').textContent.startsWith('Record merged'))warn('');data.at=q;page=wasLesson?'Learn':'Practice';reveal=false;filter='';el('course').close();save();render();scrollTo(0,0)}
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
 return '<button class="'+(data.at.startsWith(s.id+'-')?'current':'')+'" onclick="go(\''+q+'\')">'+s.id+' '+esc(s.title)+'<span>'+count(s)+'/'+s.items.length+'</span></button>'}).join('')+'</details>':''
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
let chartId=0
function graph(g,ink=null,interactive=false){
 const [a,b]=g.x,[c,d]=g.y,W=520,H=g.polar?500:365,
 X=x=>54+(x-a)*440/(b-a),Y=y=>18+(d-y)*(H-62)/(d-c),right=X(b),bottom=Y(c),id='p'+(++chartId)
 let grid='',curves='',legend='',ticks=''
 if(g.shade&&g.series.length){
 const points=g.series[0].points.filter(([x])=>g.shade==='below'||(x>=-1&&x<=2))
 if(g.shade==='below')points.push([points.at(-1)[0],c],[points[0][0],c])
 curves='<polygon fill="var(--blue)" opacity=".23" points="'+points.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>'
 }
 function step(z){let m=10**Math.floor(Math.log10(z));return m*[1,2,2.5,5,10].find(u=>u*m>=z)}
 const fmt=n=>Math.abs(n)<1e-10?'0':String(+n.toPrecision(6))
 const sx=step((b-a)/10),sy=step((d-c)/8)
 function axis(v,h,w,t){
 for(let i=Math.ceil(v/w);i<=Math.floor(h/w)&&i-Math.ceil(v/w)<30;i++){
 let n=i*w,x=t?X(n):49,y=t?bottom+21:Y(n)+5
 grid+='<path class="'+(i?'line':'axis')+'" d="'+(t?'M'+x+' 18V'+bottom:'M54 '+Y(n)+'H'+right)+'"/>'
 ticks+='<text x="'+x+'" y="'+y+'" text-anchor="'+(t?'middle':'end')+'">'+fmt(n)+'</text>'
 }}
 axis(a,b,sx,true);axis(c,d,sy,false)
 if(g.polar){let r=Math.max(b,-a,d,-c)
 for(let i=1;i<=6;i++)grid+='<ellipse class="ring" cx="'+X(0)+'" cy="'+Y(0)+'" rx="'+(X(r*i/6)-X(0))+'" ry="'+(Y(0)-Y(r*i/6))+'"/>'
 for(let i=0;i<24;i++){let angle=i*Math.PI/12;grid+='<path class="ring" d="M'+X(0)+' '+Y(0)+'L'+X(r*Math.cos(angle))+' '+Y(r*Math.sin(angle))+'"/>'}}
 const labels=[...new Set(g.series.map(s=>s.label||''))]
 for(let s of g.series){
 let label=s.label||'',k=labels.indexOf(label),color=['var(--blue)','var(--accent)','var(--green)','var(--red)','var(--gold)'][k%5],p=s.points
 let dashed=s.dashed||(!s.solid&&label==='g'),dash=dashed?'9 5':label==='h'?'3 4':'none'
 const dot=([x,y],open=false)=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="'+(open?'var(--panel)':color)+'" stroke="'+color+'" stroke-width="2.5"/>'
 if(s.dots||s.scatter||p.length===1)curves+=p.map(pt=>dot(pt)).join('')
 else{
 curves+='<polyline fill="none" stroke="'+color+'" stroke-linejoin="round" stroke-width="3" stroke-dasharray="'+dash+'" points="'+p.map(([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ')+'"/>'
 if(s.ends!==false&&(s.startOpen!==undefined||s.endOpen!==undefined||s.ends||s.mark))curves+=dot(p[0],s.startOpen)+dot(p.at(-1),s.endOpen)
 }
 if(label&&g.series.find(v=>v.label===label)===s)legend+='<span style="color:'+color+'"><b>'+(dashed?'╌╌':label==='h'?'···':'━━')+'</b> '+esc(label)+'</span>'
 }
 return '<figure class="graph">'+(legend?'<figcaption>'+legend+'</figcaption>':'')+'<svg '+(interactive?'id="drawing" aria-label="Sketch your graph"':'role="img" aria-label="Graph of '+esc(labels.join(', '))+' from x '+a+' to '+b+'"')+' viewBox="0 0 '+W+' '+H+'"><defs><clipPath id="'+id+'"><rect x="48" y="12" width="452" height="'+(H-50)+'"/></clipPath></defs><g clip-path="url(#'+id+')">'+grid+curves+'</g>'+ticks+'<text x="507" y="'+(bottom+3)+'">x</text><text x="34" y="15">y</text><g class="ink">'+inkHTML(ink)+'</g></svg></figure>'
}
function inkHTML(strokes){
 if(!Array.isArray(strokes))return ''
 return strokes.map(s=>!Array.isArray(s)||!s.length?'':s.length===1?'<circle cx="'+Number(s[0]?.[0])+'" cy="'+Number(s[0]?.[1])+'" r="5" stroke="currentColor" stroke-width="2.4" fill="'+(s[0]?.[2]?'var(--panel)':'currentColor')+'"/>':'<polyline points="'+s.map(p=>Number(p?.[0])+','+Number(p?.[1])).join(' ')+'" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>').join('')
}
function visual(v){
 if(!v)return ''
 let out=v.plot?graph(v.plot):''
 if(v.table)out+='<div class="scroll"><table>'+v.table.map((row,i)=>'<tr>'+row.map(t=>i?'<td>'+rich(String(t))+'</td>':'<th scope="col">'+rich(String(t))+'</th>').join('')+'</tr>').join('')+'</table></div>'
 if(v.caption)out+='<small>'+esc(v.caption)+'</small>'
 return out
}
function sketchGrid(v){let g=v.answerPlot||v.plot||{x:[-5,5],y:[-5,5]};return {...g,series:[]}}
function sketch(v){
 if(!v?.sketch)return ''
 return '<div class="sketch"><div class="row"><b>Sketch</b><select id="pen" aria-label="Sketch tool"><option value="draw">Pencil</option><option value="segment">Line</option><option value="open">Open point</option><option value="closed">Filled point</option></select><button onclick="undoInk()">Undo stroke</button></div>'+graph(sketchGrid(v),data.ink?.[data.at],true)+'<small>Draw with a mouse, pen or finger. Compare with the key before grading.</small></div>'
}
function undoInk(){data.ink?.[data.at]?.pop();refreshInk();save()}
function refreshInk(){el('drawing').querySelector('.ink').innerHTML=inkHTML(data.ink?.[data.at])}
function bindInk(){
 let svg=el('drawing');if(!svg)return
 let strokes=(data.ink??={})[data.at]??=[],current=null,mode
 function pt(e){let t=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [Math.round(t.x),Math.round(t.y)]}
 svg.onpointerdown=e=>{if(current||e.button!==0)return;e.preventDefault();svg.setPointerCapture(e.pointerId);mode=el('pen').value;let p=pt(e);if(mode==='open')p.push(1);current=[p];strokes.push(current);refreshInk()}
 svg.onpointermove=e=>{if(!current||!svg.hasPointerCapture(e.pointerId))return;let p=pt(e);if(mode==='segment')current[1]=p;else if(mode==='draw'&&Math.hypot(p[0]-current.at(-1)[0],p[1]-current.at(-1)[1])>=2)current.push(p);refreshInk()}
 svg.onlostpointercapture=()=>{if(current){current=null;save()}}
}
function jump(s,r){let i=10*'ABC'.indexOf(r[0])+Number(r.slice(1))-1;go(s+'-'+i)}
function learn(){
 let {s}=questions.get(data.at),d=guide[s.id]
 let refs=str=>esc(str).replace(/\b[ABC]\d+\b/g,m=>`<button class="jump" onclick="jump('${s.id}','${m}')">${m}</button>`)
 el('view').innerHTML=`<div class="lesson"><div class="eyebrow">Section ${s.id} · Learn</div><h1>${esc(s.title)}</h1>
 <div class="row foot"><button class="primary" onclick="go('${s.id}-20')">Practice new skills · C</button><button onclick="tab('Practice')">Resume ${code(data.at)}</button><button onclick="el('map').scrollIntoView()">Skill map ↓</button></div>
 <div class="studygrid"><article class="sheet prose"><h2>What to learn</h2><ul>${d.goals.map(t=>'<li>'+rich(t)+'</li>').join('')}</ul><h2>How it works</h2>${d.lesson.map(t=>'<p>'+rich(t)+'</p>').join('')}</article>
 <div><h2>Worked examples</h2>${d.examples.map(([q,w,v],i)=>`<article class="sheet example"><div class="eyebrow">Example ${i+1}</div><p>${rich(q)}</p>${visual(v)}<details open><summary>Reasoning</summary><p>${rich(w)}</p>${v?.answerPlot?graph(v.answerPlot):''}</details></article>`).join('')}</div></div>
 <h2 class="foot" id="map">Skill map</h2><div class="sheet map">${d.map.map(([skill,r,n])=>`<div class="maprow"><b>${rich(skill)}</b><div>${refs(r)}</div><p>${rich(n)}</p></div>`).join('')}</div>
 <div class="sheet foot"><h3>Review notes</h3><p>${rich(d.review)}</p><p class="foot">Aligned with <a target="_blank" rel="noopener" href="${esc(d.source)}">OpenStax Algebra and Trigonometry 2e · §${s.id} ↗</a>. Lessons and questions are written for School.</p></div>
 <div class="row"><button onclick="go('${s.id}-0')">Set A</button><button onclick="go('${s.id}-10')">Set B</button><button class="primary" onclick="go('${s.id}-20')">Set C · additional skills</button></div></div>`
}


function render(){
 expanded=false;document.body.classList.remove('focus')
 el('nav').innerHTML=['Practice','Learn','Review','Record'].map(p=>'<button class="'+(page==p?'active':'')+'" onclick="tab(\''+p+'\')">'+p+(p=='Review'?' <span>'+review().length+'</span>':'')+'</button>').join('')
 if(page=='Learn')return learn()
 if(page=='Record')return record()
 if(page=='Review')return queue()
 let q=data.at,{s,i,row}=questions.get(q),base=i-i%10,e=latest(q),total=count(s),hist=data.events.filter(a=>a.q===q)
 const num=i%10+1
 el('view').innerHTML=`
 <div class="hero"><div><div class="eyebrow">§ ${s.id} &nbsp; / &nbsp; ${esc(chapters[parseInt(s.id)])}</div>
 <h1>${esc(s.title)}</h1><div class="row meter"><progress value="${total}" max="${s.items.length}"></progress><span>${total}/${s.items.length} independent</span><span>·</span><span>${s.items.slice(0,20).filter((_,j)=>latest(s.id+'-'+j)?.k==='ok').length}/20 A+B · goal 18</span></div></div>
 <canvas id="orbit" width="640" height="250" aria-hidden="true"></canvas></div>
 <div class="lessonbar"><button onclick="tab('Learn')">Section lesson &amp; examples →</button><small>Sets A &amp; B · Core practice &nbsp; / &nbsp; Set C · Additional skills</small></div><div class="sets"><div class="toggle">${[0,10,20].map(b=>`<button class="${b==base?'current':''}" onclick="go('${s.id}-${b}')">Set ${'ABC'[b/10]}</button>`).join('')}</div>
 <div class="steps">${Array.from({length:Math.min(10,s.items.length-base)},(_,j)=>{let id=s.id+'-'+(base+j),status=latest(id);return `<button title="${labels[status?.k]||'Unattempted'}" aria-label="${code(id)} ${labels[status?.k]||'unattempted'}" class="${status?.k||''} ${i==base+j?'selected':''}" onclick="go('${id}')">${j+1}</button>`}).join('')}</div>
 <div class="arrows"><button onclick="move(-1)" ${q==='1.1-0'?'disabled':''} aria-label="Previous problem">←</button><button onclick="move(1)" ${q===[...questions.keys()].pop()?'disabled':''} aria-label="Next problem">→</button></div></div>
 <div id="workspace">
 <article class="sheet task">
 <div class="row spread"><div class="eyebrow">${reviewing?'Review':'Problem'} &nbsp; ${String(num).padStart(2,'0')} / ${Math.min(10,s.items.length-base)}</div>${chip(e)}</div>
 <div class="question">${rich(row[0])}</div><div class="supplied">${visual(row[3])}</div>
 <div class="answer"><button id="key" onclick="showKey()">${reveal?'Hide':'Show'} solution</button><div id="solution" ${reveal?'':'hidden'}></div></div>
 <div class="grade"><div class="row spread"><b>Record attempt</b><small>Saves &amp; advances</small></div>
 <div class="grades">${Object.keys(labels).map((k,j)=>`<button class="${k}" onclick="grade('${k}')"><span>${['✓','◐','×'][j]}</span> ${labels[k]}</button>`).join('')}</div></div>
 </article>
 <article class="sheet pad"><div class="row tools"><label for="notes">Scratchpad</label><select id="paper" aria-label="Paper style" onchange="paper=this.value;padStyle()"><option value="lines">Ruled</option><option value="grid">Grid</option><option value="plain">Plain</option></select><button onclick="sizeBy(-2)" aria-label="Smaller text">A−</button><button onclick="sizeBy(2)" aria-label="Larger text">A+</button><button id="expand" onclick="focusPad()">Focus</button></div>
 <textarea id="notes" spellcheck="false" placeholder="Write or dictate your steps here…" aria-label="Your work and notes" oninput="draft()">${esc(data.drafts[q]||'')}</textarea>
 ${sketch(row[3])}<div class="row symbols">${['−','±','×','÷','√(□)','²','π','≤','≥','≠','∞','⇒'].map(v=>`<button onclick="insert('${v}')">${v.replace('(□)','')}</button>`).join('')}<button id="format" aria-pressed="false" onclick="togglePreview()">Math preview</button></div>
 <div id="preview" hidden></div></article></div>
 <div class="row spread foot"><details><summary>Attempts here (${hist.length})</summary>${hist.reverse().map(log).join('')}</details>${data.events.length?`<button onclick="undo()">Undo ${code(data.events.at(-1).q)}</button>`:''}</div>`
 bindInk();padStyle();drawOrbit(el('orbit'),parseInt(s.id),i)
 if(reveal)setKey()
}
function setKey(){
 let [,a,w,v]=questions.get(data.at).row
 el('solution').innerHTML='<div class="eyebrow">Answer</div><p>'+rich(a)+'</p><div class="eyebrow">Method</div>'+rich(w)+(v?.answerPlot?graph(v.answerPlot):'')
}
function showKey(){reveal=!reveal;if(reveal){data.seen[data.at]=Date.now();save();setKey()}el('solution').hidden=!reveal;el('key').textContent=reveal?'Hide solution':'Show solution';if(reveal)el('solution').scrollIntoView({block:'nearest'})}

let reviewing=false
function grade(k){
 let q=data.at
 data.events.push({id:crypto.randomUUID?.()||String(Math.random()),q,k,time:Date.now(),notes:data.drafts[q]||'',ink:data.ink?.[q],seen:data.seen[q]||null})
 if(data.ink)delete data.ink[q];delete data.drafts[q];delete data.seen[q];save()
 let {s,i}=questions.get(q)
 if(reviewing){reviewing=false;reveal=false;page='Review';render();scrollTo(0,0);return}
 if(i%10==9||i===s.items.length-1){
 let start=i-i%10,list=s.items.slice(start,i+1).map((_,j)=>s.id+'-'+(start+j)),left=list.filter(id=>!latest(id))
 reveal=false;render();el('view').innerHTML='<div class="sheet"><div class="eyebrow">'+s.id+' · Set '+'ABC'[start/10]+'</div><h1>'+list.filter(id=>latest(id)?.k=='ok').length+' / '+list.length+' independent</h1><p>'+left.length+' unanswered · '+list.filter(id=>review().includes(id)).length+' to review</p><div class="row foot">'+(left.length?'<button onclick="go(\''+left[0]+'\')">First unanswered</button>':'')+'<button onclick="tab(\'Review\')">Review</button><button onclick="undo()">Undo last</button>'+(q===[...questions.keys()].pop()?'':'<button class="primary" onclick="move(1)">Continue →</button>')+'</div></div>';scrollTo(0,0)
 }else move(1)
}
function undo(){let e=data.events.pop();if(!e)return;if(e.ink)(data.ink??={})[e.q]=e.ink;data.drafts[e.q]=e.notes;data.seen[e.q]=e.seen;go(e.q)}
function log(e){return '<div class="log"><div class="row"><button onclick="go(\''+e.q+'\')">'+code(e.q)+'</button>'+chip(e)+'<small>'+new Date(e.time).toLocaleString()+(e.seen?' · key opened':'')+'</small></div><p>'+esc(e.notes)+'</p>'+(e.ink?.length?graph(sketchGrid(questions.get(e.q).row[3]),e.ink):'')+'</div>'}
function queue(){
 let a=review()
 el('view').innerHTML='<div class="eyebrow">Corrections</div><h1>Review queue</h1><p class="foot">'+(a.length?'Retry without your notes. An independent solve clears the problem.':'Nothing due. Missed and assisted problems will appear here.')+'</p>'+a.map(q=>'<div class="sheet foot"><div class="row spread"><button onclick="go(\''+q+'\',true)">Retry '+code(q)+'</button>'+chip(latest(q))+'</div><p class="question">'+rich(questions.get(q).row[0])+'</p>'+visual(questions.get(q).row[3])+'</div>').join('')
}
function record(){
 let ids=new Set(data.events.map(e=>e.q)),first=new Map()
 data.events.forEach(e=>{if(!first.has(e.q))first.set(e.q,e)})
 let stats=[...ids].filter(q=>latest(q).k=='ok').length
 el('view').innerHTML='<div class="eyebrow">Study record · '+bank.length+' sections / '+questions.size+' problems</div><h1>Your progress</h1><div class="stats"><div><strong>'+ids.size+'</strong>Attempted</div><div><strong>'+stats+'</strong>Independent now</div><div><strong>'+[...first.values()].filter(e=>e.k=='ok').length+'</strong>First try</div></div><div class="sheet"><h2>Keep your record</h2><p class="foot">Work saves in this browser. Export before changing devices or clearing storage. Import merges attempts by ID. Your current drafts take priority.</p><div class="row"><button class="primary" onclick="backup()">Export JSON</button><button onclick="el(\'upload\').click()">Import JSON</button><input type="file" accept=".json" id="upload" hidden onchange="restore(this.files[0])">'+(window.showSaveFilePicker?'<button onclick="connect()">'+(file?'Disconnect backup':'Auto-save to file')+'</button>':'')+'</div><small>Backups include notes and answers. Auto-save needs a new file connection each session.</small></div><h2 class="foot">Section results</h2><div id="results"></div><h2 class="foot">Attempt history · '+data.events.length+'</h2>'+data.events.slice().reverse().map(log).join('')
 el('results').innerHTML=bank.filter(s=>s.items.some((_,i)=>ids.has(s.id+'-'+i))).map(s=>'<div class="log"><div class="row spread"><button onclick="go(\''+s.id+'-0\')">'+s.id+' '+esc(s.title)+'</button><small>'+count(s)+' / '+s.items.length+' independent · '+(count(s,'miss')+count(s,'help'))+' to review</small></div><progress max="'+s.items.length+'"  value="'+count(s)+'"></progress></div>').join('')||'<p>Record your first attempt to start tracking.</p>'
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
 if(!b||Object.values(b.ink||{}).some(st=>!Array.isArray(st))||!questions.has(b.at)||!Array.isArray(b.events)||!b.events.every(e=>typeof e.id=='string'&&questions.has(e.q)&&Object.hasOwn(labels,e.k)&&Number.isFinite(e.time)&&typeof e.notes=='string')||!Object.entries(b.drafts).every(([q,n])=>questions.has(q)&&typeof n=='string'))throw Error()
 let merged=new Map([...b.events,...data.events].map(e=>[e.id,e]))
 data={at:b.at,events:[...merged.values()].sort((a,b)=>a.time-b.time),drafts:{...b.drafts,...data.drafts},ink:{...b.ink,...data.ink},seen:{...b.seen,...data.seen}}
 save();warn('Record merged. '+data.events.length+' total attempts.');reveal=false;render()
 }catch{warn('Import failed. Select a School JSON backup.')}
}
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key=='Escape'&&expanded){focusPad();return}if(page!='Practice'||e.target.matches('textarea,input,select,button')||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key=='ArrowRight')move(1);if(e.key=='ArrowLeft')move(-1)})
addEventListener('storage',e=>{if(e.key===key&&e.newValue)warn('Another tab updated your record. Reload this tab before recording more work.')})
const requested=new URLSearchParams(location.search).get('start')?.match(/^(\d+\.\d+)-(learn|[ABC]\d+)$/)
if(requested){
 const id=requested[1],which=requested[2],q=id+'-'+(which==='learn'?0:10*'ABC'.indexOf(which[0])+Number(which.slice(1))-1)
 if(questions.has(q)){data.at=q;if(which==='learn')page='Learn'}
 try{history.replaceState(null,'',location.pathname)}catch{}
}
if(!el('warning').textContent)el('save').textContent='Local progress'
render()

function tutor(){
 let d=el('tutor')
 el('prompt').value='Work with me in School, starting at '+code(data.at)+'. Give me one problem at a time from this set. Use the supplied graph or table when present. For sketch problems let me draw or dictate the pieces and endpoints. Keep the solution closed until I commit to an answer. Let me choose the method. Transcribe my steps in the Scratchpad text field without correcting them as I speak. Use a new line for each step. Use $...$ around LaTeX for Math preview. Wait for me to say final. Then check against Show solution, including equivalent forms, excluded values, and units. If the key seems wrong, work it out independently and pause before grading. Add a short note about the first error if any. Click Independent for a correct unaided solve, With help if I used a hint or saw the method early, or Missed for an incorrect final answer. The button records the attempt and advances automatically. Stop at the set summary. Tell me how many I solved independently and what to review.'
 el('copy').textContent='Copy instructions';d.showModal()
}
async function copyPrompt(){
 const t=el('prompt');t.focus();t.select()
 try{await navigator.clipboard.writeText(t.value);el('copy').textContent='Copied'}catch{el('copy').textContent='Selected · press Ctrl+C'}
}


// Small arithmetic grammar. Only numeric operations and listed functions are allowed.
function parseRule(text){
 let src=text.toLowerCase().replaceAll('π','pi').replaceAll('−','-').replaceAll('²','^2').replaceAll('√','sqrt').replace(/\s/g,'')
 if(src.length>250)throw Error('Use a shorter expression.')
 const a=src.match(/(?:\d+\.?\d*|\.\d+)|[a-z]+|[()+*/^-]/g)||[]
 if(a.join('')!==src)throw Error('Use numbers, parentheses and + − * / ^.')
 let i=0
 const funcs={sin:Math.sin,cos:Math.cos,tan:Math.tan,sec:x=>1/Math.cos(x),cot:x=>1/Math.tan(x),csc:x=>1/Math.sin(x),asin:Math.asin,acos:Math.acos,atan:Math.atan,ln:Math.log,log:Math.log10,exp:Math.exp,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,floor:Math.floor}
 function expr(min=0){
 let k=a[i++],left
 if(k==='-'||k==='+'){let inner=expr(3);left=x=>(k==='-'?-1:1)*inner(x)}
 else if(k==='x'||k==='t')left=x=>x
 else if(k==='pi'||k==='e')left=()=>k==='e'?Math.E:Math.PI
 else if(Number.isFinite(Number(k)))left=()=>Number(k)
 else if(k==='('||Object.hasOwn(funcs,k)){
 if(k!=='('&&a[i++]!=='(')throw Error('Use parentheses, for example sin(x).')
 let body=expr()
 if(a[i++]!==')')throw Error('Check the closing parentheses.')
 left=k==='('?body:x=>funcs[k](body(x))
 }else throw Error('Check the expression. Use * for multiplication and x or t as the variable.')
 while(i<a.length&&a[i]!==')'){
 let op=a[i],prec={'+':1,'-':1,'*':2,'/':2,'^':4}[op]
 if(!prec)throw Error('Include a multiplication sign, for example 2*x.')
 if(prec<min)break
 i++;let l=left,r=expr(prec+(op==='^'?0:1))
 left=x=>{let u=l(x),v=r(x);return op==='+'?u+v:op==='-'?u-v:op==='*'?u*v:op==='/'?u/v:u**v}
 }
 return left
 }
 let f=expr();if(i!==a.length)throw Error('Check the parentheses.');return f
}
function fitModel(points,type){
 const mean=a=>a.reduce((s,t)=>s+t,0)/a.length
 let x=points.map(p=>p[0]),y=points.map(p=>p[1])
 if(type==='logistic'){
 if(y.some(v=>v<=0)||x.length<4)throw Error('Use at least four positive measurements.')
 let K=Math.max(...y)*1.06,A=Math.max(.01,K/y[0]-1),r=1/Math.max(1,Math.abs(x[1]-x[0]))
 let params=[Math.log(K),Math.log(A)+r*x[0],r]
 const model=([k,a,b],u)=>Math.exp(k)/(1+Math.exp(a-b*u))
 const loss=p=>points.reduce((s,[u,v])=>s+(model(p,u)-v)**2,0)
 let damp=.001
 for(let h=0;h<180;h++){
 let m=Array.from({length:3},()=>[0,0,0,0])
 for(let [u,v] of points){
 let z=model(params,u),w=z*(1-z/Math.exp(params[0])),j=[z,-w,w*u]
 for(let i=0;i<3;i++){for(let n=0;n<3;n++)m[i][n]+=j[i]*j[n];m[i][3]+=j[i]*(v-z)}
 }
 for(let i=0;i<3;i++)m[i][i]+=damp*(1+m[i][i])
 for(let i=0;i<3;i++){let f=m[i][i];m[i]=m[i].map(z=>z/f);for(let n=0;n<3;n++)if(n!==i){let f=m[n][i];m[n]=m[n].map((z,k)=>z-f*m[i][k])}}
 let next=params.map((u,i)=>u+m[i][3])
 if(loss(next)<loss(params)){params=next;damp=Math.max(1e-10,damp/3)}else damp*=5
 }
 let [k,a,b]=params
 return [u=>model(params,u),'K / (1 + A exp(−rx))     K = '+short(Math.exp(k))+', A = '+short(Math.exp(a))+', r = '+short(b)]
 }
 if(type==='log')x=x.map(Math.log)
 if(type==='exp')y=y.map(Math.log)
 let u=mean(x),v=mean(y),b=x.reduce((s,t,i)=>s+(t-u)*(y[i]-v),0)/x.reduce((s,t)=>s+(t-u)**2,0),a=v-b*u
 if(!Number.isFinite(b))throw Error('Check the input spread and log restrictions.')
 if(type==='exp')return [t=>Math.exp(a+b*t),short(Math.exp(a))+' × '+short(Math.exp(b))+'^x']
 return [t=>a+b*(type==='log'?Math.log(t):t),short(a)+(b<0?' − ':' + ')+short(Math.abs(b))+(type==='log'?' ln(x)':' x')]
}
const short=v=>Number.isFinite(v)?String(+v.toPrecision(7)):'undefined'
function lab(){
 if(!el('lab')){
 const d=document.createElement('dialog');d.id='lab'
 d.innerHTML='<div class="row spread"><h2>Math lab</h2><button onclick="el(\'lab\').close()">Close</button></div><form id="labform"><select aria-label="Model" id="mode"><option value="curve">Function</option><option value="param">Parametric</option><option value="polar">Polar</option><option value="line">Linear regression</option><option value="exp">Exponential regression</option><option value="log">Logarithmic regression</option><option value="logistic">Logistic regression</option></select><div id="inputs"></div><label>Evaluate at <input id="probe" type="number" step="any" value="1" required></label><button class="primary">Calculate and plot</button></form><div role="status" id="labout"></div><small>Angles in radians. Use * for multiplication, ^ for powers, pi, e, sin, cos, tan, asin, acos, atan, ln, log (base 10), sqrt, cbrt and abs. The graph samples points, so small features or breaks can be missed.</small>'
 document.body.append(d)
 el('mode').onchange=labFields;el('labform').onsubmit=e=>{e.preventDefault();computeLab()}
 labFields()
 }
 el('lab').showModal()
}
function labFields(){
 let mode=el('mode').value,par=mode==='param',polar=mode==='polar',fn=mode==='curve'
 el('inputs').innerHTML=fn||par||polar?
 '<label>'+(par?'x(t)':polar?'r(t)':'f(x)')+'<input id="rule" value="'+(par?'2*cos(t)':polar?'3*sin(2*t)':'x^2-3')+'"></label>'+(par?'<label>y(t)<input id="rule2" value="sin(3*t)"></label>':fn?'<label>Optional g(x)<input id="other" placeholder="Second function"></label>':'')+
 '<div class="row"><label>From<input type="number" step="any" id="lo" value="'+(fn?'-4':'0')+'"></label><label>To<input type="number" step="any" id="hi" value="'+(fn?'4':'6.2831853')+'"></label></div><label>Optional y-window, min and max<input id="yr" placeholder="-5, 5"></label>':
 '<label>Data pairs, one x,y per line<textarea id="pairs" rows="5">0,6\n1,10\n2,23\n3,39\n4,61\n5,77\n6,89\n7,95</textarea></label>'
 el('labout').textContent=''
}
function computeLab(){
 try{
 let mode=el('mode').value,probe=+el('probe').value,pairs=[],fn,fx=t=>t,fy,low,high,msg='',polar=mode==='polar',par=mode==='param'
 if(el('pairs')){
 pairs=el('pairs').value.trim().split(/\n/).map(l=>l.trim().split(/[\s,]+/).map(Number)).sort((a,b)=>a[0]-b[0])
 if(pairs.length<2||pairs.length>500||pairs.some(p=>p.length!==2||!p.every(Number.isFinite)))throw Error('Enter 2–500 pairs, one per line.')
 low=pairs[0][0];high=pairs.at(-1)[0]
 if(high===low)throw Error('Use different x values.')
 ;[fn,msg]=fitModel(pairs,mode)
 msg+=' · SSE = '+short(pairs.reduce((s,[x,y])=>s+(fn(x)-y)**2,0))+' · '
 }else{
 low=+el('lo').value;high=+el('hi').value
 if(!(high>low))throw Error('The upper bound must exceed the lower.')
 fn=parseRule(el('rule').value)
 }
 if(par){fx=fn;fy=parseRule(el('rule2').value)}
 else if(polar){fx=t=>fn(t)*Math.cos(t);fy=t=>fn(t)*Math.sin(t)}
 else fy=fn
 let pts=Array.from({length:721},(_,i)=>{let t=low+(high-low)*i/720;return [fx(t),fy(t)]})
 let valid=pts.concat(pairs).filter(p=>p.every(Number.isFinite))
 if(!valid.length)throw Error('No finite points in this window.')
 const range=i=>{let z=valid.map(p=>p[i]),a=Math.min(...z),b=Math.max(...z),pad=(b-a)*.08||1;return [a-pad,b+pad]}
 let x=range(0),y=range(1)
 if(polar){let r=Math.max(...x.map(Math.abs),...y.map(Math.abs));x=y=[-r,r]}
 if(el('yr')?.value){y=el('yr').value.trim().split(/[\s,]+/).map(Number);if(y.length!==2||!y.every(Number.isFinite)||!(y[1]>y[0]))throw Error('Enter two increasing bounds.')}
 if([...x,...y].some(v=>!Number.isFinite(v)||Math.abs(v)>1e12)||x[1]-x[0]<1e-10||y[1]-y[0]<1e-10)throw Error('Choose a more moderate window.')
 const series=[];let seg=[]
 for(let p of pts){if(!p.every(Number.isFinite)||Math.abs(p[1])>1e12||(seg.length&&Math.abs(p[1]-seg.at(-1)[1])>2*(y[1]-y[0]))){seg=[];continue}if(!seg.length)series.push({label:mode==='curve'?'f':'model',points:seg});seg.push(p)}
 if(el('other')?.value){
 let other=parseRule(el('other').value),group=[]
 for(let j=0;j<=720;j++){
 let u=low+(high-low)*j/720,v=other(u)
 if(!Number.isFinite(v)||Math.abs(v)>1e12||group.length&&Math.abs(v-group.at(-1)[1])>2*(y[1]-y[0])){group=[];continue}
 if(!group.length)series.push({points:group,label:'g'})
 group.push([u,v])
 }
 msg+='g('+probe+') = '+short(other(probe))+' · f '
 }
 if(pairs.length)series.push({label:'data',points:pairs,dots:true})
 msg+='At '+probe+' → '+(par?'('+short(fx(probe))+', '+short(fy(probe))+')':short(fn(probe)))
 el('labout').innerHTML=esc(msg)+graph({x,y,series,polar})
 }catch(e){el('labout').textContent=e.message}
}
