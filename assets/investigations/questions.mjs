// Editorial status answers the original question. Review and confidence stay separate.
import {writeFileSync} from 'node:fs';
const views=[['all','All cases'],['open','Open questions'],['resolved','Resolved']];
const url = key => '/investigations/'+(key==='all'?'':key+'/');
const stamp = v=>new Date(v+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const valid = d=>/^\d{4}-\d\d-\d\d$/.test(d)&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const required = s=>typeof s==='string'&&s.trim().length>0;
const esc = v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num = n=>String(n).padStart(3,'0');
export function checkHistory(c,slug,file,sources){
 const error=note=>{throw Error(slug+': '+note)};
 if(!['open','resolved','unlisted'].includes(c.outcome))error('Choose open, resolved or unlisted');
 if(!required(c.question)||!valid(c.published)||!c.attempts?.length||!c.actions?.length)error('Question, date, attempts and actions required');
 let last='',seen=new Set();
 for(const a of c.attempts){
   if(!valid(a.date)||last>a.date||![a.model,a.summary,a.report].every(required)||seen.has(a.report))error('Each attempt needs a date, model, summary and distinct report, oldest first');
   last=a.date;seen.add(file(a.report));
 }
 last='';
 for(const e of c.reviewEvents||[]){
   if(!valid(e.date)||last>e.date||!required(e.summary))error('Each review event needs a date and public summary, oldest first');
   last=e.date;
 }
 if(!c.actions.every(a=>Array.isArray(a)&&a.length===2&&a.every(required)))error('Each action needs a label and a description');
 if(c.outcome==='open'&&!c.brief)error('An open question needs an independent brief');
 if(c.brief){
    const b=c.brief;
    if(!required(b.context)||!b.sources?.length)error('Missing neutral context or source');
    for(const [label,n] of b.sources)if(!required(label)||!Number.isInteger(n)||!sources[n-1])error('Invalid brief reference');
    if(b.image)file(b.image);
 }
}
export function collections(all){
 return views.map(([key,title])=>({key,title,route:url(key),cases:key==='all'?all:all.filter(c=>c.outcome===key)}));
}
export function viewLinks(all,view){
 return `<div class="iv-views" role="navigation" aria-label="Browse investigations">${collections(all).map(({key,route,title,cases})=>`<a href="${route}"${key===view?' aria-current="page"':''}>${title} <span>${cases.length}</span></a>`).join('')}</div>`;
}
export function sectionTitle(view){
 const open=view==='open';
 return `<div class="iv-wrap shelf-title"><a href="/investigations/" class="rubric">← Investigations</a>
 <h1>${open?'Open questions':'Resolved'}</h1>
 <p>${open?'Take a fresh look at a question we’ve left open. Start with the original record, or see how far we got.':'These are the questions we think we’ve answered. Each report shows our confidence and any separate decision by the institution.'}</p></div>`;
}
export function openCard(c){
 const last=c.attempts.at(-1);
 return `<article class="file-card question-card" data-finding="${esc(c.finding)}" data-review="${esc(c.review)}" data-topic="${esc(c.subject)}" data-search="${esc([c.question,c.subject,c.period,c.brief.context,'Nº '+num(c.id),last.model].join(' '))}">
 <div class="topic">Nº ${num(c.id)} <span>/</span> ${esc(c.subject)} <span>/</span> ${esc(c.period)}</div>
 <h2><a href="${c.href}start/">${esc(c.question)}</a></h2>
 <p>${esc(c.brief.context)}</p>
 <div class="attempt-line">${c.attempts.length} attempt${c.attempts.length===1?'':'s'} · Last tried ${stamp(last.date)} · ${esc(last.model)}</div>
 <div class="entry-pair"><a class="first-look" href="${c.href}start/">Explore the mystery ↗</a><a href="${c.href}">Read our investigation →</a></div>
 </article>`;
}
export function history(c,cites){
 // Interleave institutional updates without changing attempt numbers or reports.
 const entries=c.attempts.map((a,i)=>({date:a.date,html:`<li><div><b>Attempt ${String(i+1).padStart(2,'0')}</b> · <time datetime="${a.date}">${stamp(a.date)}</time> · ${esc(a.model)}</div><p>${cites(a.summary)}</p><a href="./${a.report}">Read this attempt (${esc(a.report.split('.').pop().toUpperCase())}) ↗</a></li>`}));
 for(const e of c.reviewEvents||[]){
   entries.push({date:e.date,html:`<li><div><b>${esc(c.institution)}</b> · <time datetime="${e.date}">${stamp(e.date)}</time></div><p>${cites(e.summary)}</p></li>`});
 }
 entries.sort((a,b)=>a.date.localeCompare(b.date));
 return `<section class="chapter" id="attempts"><h2>Research history</h2>
 <div class="question-note"><b>${c.outcome==='resolved'?'Resolved':c.outcome==='open'?'Open question':'Original question'}</b>${esc(c.question)}</div>
 <ol class="attempt-list">${entries.map(e=>e.html).join('')}</ol>
 ${c.brief?`<a class="brief-link" href="./start/">Open the original question without our analysis ↗</a>`:''}</section>`;
}
// Only these author-selected fields may enter the starter page or plain-text export.
// In particular, never pass the article title, next link, tags, or notes to the head.
export function starter(c,emit,head){
 const b=c.brief;
 const records=b.sources.map(([label,n])=>[label,c.sources[n-1].url]);
 const request='Make your own assessment. Cite the records you use and distinguish what you observed from what you inferred. Leave the question open if you cannot establish an answer. Do not contact anyone or send messages.';
 const text=[c.question,b.context,...records.map(([label,u])=>label+'\n'+u),request].join('\n\n')+'\n';
 writeFileSync('.'+c.href+'question.txt',text);
 const start=`<article class="iv-wrap solo">
 <a class="rubric" href="${url('open')}">← Open questions</a>
 <div class="solo-meta">Nº ${num(c.id)} &nbsp; / &nbsp; Independent attempt</div>
 <h1>${esc(c.question)}</h1><p class="solo-lead">${esc(b.context)}</p>
 ${b.image?`<a class="solo-image" href="../${b.image}"><img alt="${esc(b.alt)}" src="../${b.image}"></a>`:''}
 <h2>Start with the record</h2>
 ${records.map(([label,u])=>`<a class="original-link" href="${esc(u)}">${esc(label)} <span>↗</span></a>`).join('')}
 <p>${esc(request)}</p>
 <div class="entry-pair"><a class="first-look" download="question-${num(c.id)}.txt" href="../question.txt">Download question ↓</a>
 <button type="button" hidden data-copy>Copy for a fresh thread</button><span role="status"></span></div>
 <pre hidden data-brief>${esc(text)}</pre>
 <aside>Ready to compare? <a href="../">Read our investigation →</a></aside>
 <small>Jordan Moren &amp; ChatGPT · Investigations</small>
 </article>`;
 emit(c.href+'start/','investigations',c.question,start,{head,description:b.context,image:b.image?c.href+b.image:'/assets/images/pazneria.svg',independent:true});
}
