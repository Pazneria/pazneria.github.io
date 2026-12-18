// Case 010. All positions and report IDs come from examples.py in the public archive.
import {readFileSync,writeFileSync} from 'node:fs';
const load=(dir,name)=>JSON.parse(readFileSync(dir+name,'utf8'));
const num=n=>n.toLocaleString('en-US');
const day=s=>+s.slice(8,10);
const stamp=s=>day(s)+' May · '+s.slice(11,16);
const xy=([lon,lat])=>[+((lon-112)*40.5).toFixed(1),+((32.5-lat)*45).toFixed(1)];
const pos=r=>xy([r.lon,r.lat]);
const ticks=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
function chart(dir,{early:e,records:r},mode='cover'){
 const q=r[e.uid], [x,y]=pos(q), coast=load(dir,'coast.json');
 const id='sea-'+mode;
 const anchors=e.anchors.map(k=>pos(r[k]));
 const path=ps=>ps.map(p=>p.join(',')).join(' ');
 const land=coast.map(ring=>'M'+path(ring.map(xy))+'Z').join('');
 const alt=mode==='trial', mark=alt?'#ffdd89':'#ff885c';
 const sector=e[alt?'trial':'utc'], [a,b]=[sector.before,sector.after].map(k=>pos(r[k]));
 const [i,j]=pos(sector.midpoint);
 const track=anchors.map((p,k)=>k===0||e.anchors[k]===sector.after?'M'+p:'L'+p).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="2160" height="1542" viewBox="0 0 720 514" role="img" aria-labelledby="${id}-title">
 <title id="${id}-title">East China Sea, 1–3 May 1936. Report ${e.uid}, plotted in sequence at 20 UTC on ${alt?'2 May, the trial date':'1 May, its published date'}.</title>
 <defs>
  <pattern id="${id}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V6" stroke="#948f73" stroke-width="1.4" opacity=".45"/></pattern>
  <pattern id="${id}-dots" width="4.05" height="4.5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".45" fill="#90cdc9" opacity=".25"/></pattern>
 </defs>
 <rect width="720" height="514" fill="#10333d"/><rect width="720" height="514" fill="url(#${id}-dots)"/>
 <path d="${land}" fill="#ded6bb" stroke="#799b91" stroke-width="7" stroke-linejoin="round"/>
 <path d="${land}" fill="url(#${id}-hatch)" stroke="#f6f0d8" stroke-width="1.8"/>
 <g fill="none" stroke="#69968f" opacity=".45" stroke-width=".8">
 ${ticks(113,129).map(m=>`<path d="M${xy([m,0])[0]} 0v514"/>`).join('')}
 ${ticks(22,32).map(n=>`<path d="M0 ${xy([0,n])[1]}h720"/>`).join('')}</g>
 <g fill="#3f4d3e" font-family="Georgia,serif" font-size="20" letter-spacing="6">
 <text x="94" y="164">CHINA</text></g>
 <path d="M366 392h58" stroke="#162d33" stroke-width="4" fill="none"/><path d="M366 392h58" stroke="#edebcd" stroke-width="1.5" fill="none"/>
 <text x="432" y="397" font-family="Georgia,serif" font-size="16" letter-spacing="2" fill="#edebcd">TAIWAN</text>
 <g fill="#a6ccc3" font-family="Georgia,serif" font-style="italic" font-size="24" letter-spacing="2">
 <text x="462" y="235">East China Sea</text></g>
 <g font-family="monospace" font-size="14" fill="#a8c6bd">
 ${[22,26,30].map(n=>`<text x="665" y="${xy([0,n])[1]-5}">${n}°N</text>`).join('')}
 ${[116,120,124].map(n=>`<text x="${xy([n,0])[0]+5}" y="507">${n}°E</text>`).join('')}
 </g>
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="${track}" stroke="#102b37" stroke-width="8"/><path d="${track}" stroke="#87e5da" stroke-width="4"/>
 <polyline points="${path([a,[x,y],b])}" stroke="#182c34" stroke-width="8"/>
 <polyline points="${path([a,[x,y],b])}" stroke="${mark}" stroke-width="4.5" stroke-dasharray="10 7"/>
 </g>
 ${anchors.map(([u,v])=>`<circle cx="${u}" cy="${v}" r="5.2" fill="#f4edcf" stroke="#154555" stroke-width="2.5"/>`).join('')}
 <g stroke="${mark}" fill="none"><circle cx="${x}" cy="${y}" r="14" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="${mark}" stroke="#172f39" stroke-width="2"/>
 <path d="M${x+14} ${y}h27" stroke-width="2"/></g>
 <g font-family="monospace" font-size="21" fill="${mark}" font-weight="bold">
 <text x="494" y="87">${e.uid}</text><text x="494" y="110" font-size="16" fill="#fff4d9">${alt?'02':'01'} MAY · 20 UTC</text></g>
 ${mode==='cover'?'':`<path d="M${i} ${j-10}l10 10-10 10-10-10Z" fill="#122f3a" stroke="white" stroke-width="2.5"/>`}
 <g transform="translate(516 433)" font-family="monospace" font-size="15" fill="#e9e5ca"><path d="M0 -7V0H121.5V-7M40.5 -4V0M81 -4V0" fill="none" stroke="#e9e5ca" stroke-width="2"/><text y="20">300 km at 26°N</text></g>
 </svg>`;
}
export function makeChart(dir){
 writeFileSync(dir+'chart.svg',chart(dir,load(dir,'examples.json'))+'\n');
}
const tabs=(name,labels)=>`<div class="sea-tabs" hidden role="group" aria-label="${name}">${labels.map((s,i)=>`<button type="button" data-pick="${i}" aria-pressed="${i===0}">${s}</button>`).join('')}</div>`;
function route(dir,data){
 const {early:e,records:r}=data,q=r[e.uid];
 return `<figure class="sea sea-track" data-switch>
 <div class="sea-top"><strong>Sheet ${q.sheet} · May 1936</strong>${tabs('Time assigned to '+e.uid,['Published · 1 May','Trial · 2 May'])}</div>
 <div aria-live="polite">
 ${['utc','trial'].map((key,k)=>{
   const z=e[key];
   return `<div data-panel="${k}">
   <div class="sea-map">${chart(dir,data,key)}</div>
   <div class="sea-reading"><div><small>Distance from the midpoint</small><strong>${num(Math.round(z.error_km))} km</strong></div>
   <p>At 20:00 UTC on ${day(q[key])} May, the report sits ${z.error_km} km from the estimated position. The two four-hour legs would cover ${Math.round(z.leg_km[0])} and ${Math.round(z.leg_km[1])} km.</p></div>
   </div>`;
 }).join('')}</div>
 <div class="sea-key"><span>● Nearby reports</span><span>◇ Estimated midpoint</span><span>┄ Legs through ${e.uid}</span></div>
 <details><summary>Inspect the May file in time order</summary><table><thead><tr><th>UID</th><th>UTC</th><th>°N</th><th>°E</th><th>Line</th></tr></thead>
 <tbody>${[...e.anchors,e.uid].sort((i,j)=>r[i].utc.localeCompare(r[j].utc)).map(uid=>{
 const a=r[uid];
 return `<tr${uid===e.uid?' class="sea-mark"':''}><th>${uid}</th><td>${day(a.utc)} May ${a.utc.slice(11,13)}h</td><td>${a.lat.toFixed(1)}</td><td>${a.lon.toFixed(1)}</td><td>${a.line}</td></tr>`;
 }).join('')}</tbody></table><p>Published times throughout. On 1 May the two adjacent IDs are ${e.utc.before} and ${e.utc.after}. On 2 May they are ${e.trial.before} and ${e.trial.after}.</p></details>
 <figcaption>The circle always marks 30.5° N, 123.0° E. Only its place in the sequence changes. Lines join reports, with no assumption about the path between them. Modern coastline from Natural Earth.</figcaption></figure>`;
}

function clock({early,late,records}){
 return `<figure class="sea" data-switch>
 <div class="sea-top"><strong>One conversion, two dates</strong>${tabs('Choose a report',['A day early','A day late'])}</div>
 <div aria-live="polite">${[early,late].map(({uid},i)=>{
  const o=records[uid];
  return `<div data-panel="${i}">
  <div class="sea-id">${uid} · May 1936 · Line ${num(o.line)} · ${o.lon}°${i?'':' E'}</div>
  <ol class="steps">
  <li><small>Card reading</small><strong>${day(o.card)} May · ${i?'24':'04'}:00</strong>Hour code ${o.code} means ${o.local_h} hours from the start of the day in our reading.</li>
  <li><small>Convert once</small><strong>${stamp(o.trial)}</strong>${i?'At longitude 0°, 24:00 is already the start of the next day.':'Subtract eight hours. The clock passes midnight going backward.'}</li>
  <li><small>Published UTC</small><strong>${stamp(o.utc)}</strong>${i?'One more day forward':'One more day back'} gives the date in the file. The hour stays the same.</li></ol>
  <p>${i?'Another candidate, 0JKPYK, already occupies the proposed time. The test excludes such reports as anchors. Inspect both before moving either.':'At 123° E the nearest 15° meridian is 120° E. That puts the local clock eight hours ahead of UTC.'}</p>
  </div>`;
 }).join('')}</div><figcaption>These are two actual reports. The middle step shows a calculation. We have no record of the steps the original software took.</figcaption></figure>`;
}
function twins({pair,records}){
 const [later,first]=pair;
 const rows=[['Sheet ID',o=>o.sheet],['Latitude',o=>o.lat+'° N'],['Longitude',o=>-o.lon+'° W'],['Air',o=>o.air.toFixed(1)+' °C'],['Sea',o=>o.sea.toFixed(1)+' °C'],['Pressure',o=>o.slp+' hPa'],['Wind',o=>o.wind_dir+'° · '+o.wind_ms.toFixed(1)+' m/s']];
 return `<figure class="sea sea-pair" data-switch><div class="sea-top"><strong>At 03:00 UTC in 1908</strong>${tabs('Deck 215 comparison',['Published dates','Try 215 a day earlier'])}</div>
 <div aria-live="polite">${['utc','trial'].map((key,i)=>`<div data-panel="${i}" class="sea-days">
 <span>Deck 192<b>31 Jan</b>${first}</span>
 <strong>${i?'0 h':'24 h'}</strong>
 <span>Deck 215${i?' · trial':''}<b>${day(records[later][key])===31?'31 Jan':'1 Feb'}</b>${later}</span></div>`).join('')}</div>
 <table><thead><tr><th>Field</th><th>Deck 192</th><th>Deck 215</th></tr></thead><tbody>
 ${rows.map(([label,value],i)=>`<tr${i===5?' class="divider"':''}><th>${label}</th>${[first,later].map(id=>`<td>${value(records[id])}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p>We required the first five fields to agree. Pressure and wind also match, though we left them out of the search.</p>
 <figcaption>January file, line 92,215 and February file, line 701. The two strings beginning with 07 are unique report identifiers (UIDs). The sheet number is shared.</figcaption></figure>`;
}
function scale(dir){
 const data=readFileSync(dir+'decades.csv','utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split(','));
 const views=[['All decks',4],['215',1],['203',2],['204',3]];
 return `<figure class="sea" data-switch>
 <div class="sea-top"><strong>Candidate reports</strong>${tabs('Filter by deck',views.map(([s])=>s))}</div>
 <div aria-live="polite">${views.map(([label,key],i)=>{
 const total=data.reduce((n,row)=>n+Number(row[key]),0);
 const high=Math.max(...data.map(row=>+row[key]));
 return `<div data-panel="${i}" class="decades"><h3>${num(total)} <small>${i?'Deck '+label:label}</small></h3>
 ${data.map(row=>`<div><span>${row[0]}${row[0]==='1940'?'':'s'}</span><div class="band">${[1,2,3].filter(k=>k===key||!i).map(k=>`<i class="ship-${k}" style="width:${100*+row[k]/high}%"></i>`).join('')}</div><b>${row[key]===''?'—':num(+row[key])}</b></div>`).join('')}</div>`;
 }).join('')}</div>
 <div class="sea-key"><span><i class="ship-1"></i>215 · German</span><span><i class="ship-2"></i>203 · Selected</span><span><i class="ship-3"></i>204 · Navy</span></div>
 <p>Bars scale to the largest count in each view. A dash means outside the search. The British screen begins in 1929. The last row is a single year.</p>
 <figcaption>Grouped by published UTC month. These are counts, with no adjustment for how many reports survive in each period. <a href="./annual.csv" download="marine-dates-annual.csv">Yearly counts ↓</a></figcaption>
 </figure>`;
}
function feedback(){
 const tests=[['Exact pressure','1,405','645'],['Within 1 hPa','26,157','8,146']];
 return `<figure class="sea" data-switch>
 <div class="sea-top"><strong>ERA-20C · linked flags</strong>${tabs('Allowed pressure difference',tests.map(t=>t[0]))}</div>
 <div aria-live="polite">${tests.map(([label,p,both],i)=>`<div data-panel="${i}" class="sea-counts"><small>${label} · out of 54,042 pairs</small>
 <dl><div><dt>Pressure</dt><dd>${p}</dd></div><div><dt>Wind</dt><dd>12,516</dd></div><div><dt>Both</dt><dd>${both}</dd></div></dl>
 <p>${i?'Allowing a difference of up to 1.0 hPa includes the exact matches. Two distinct observations are more likely to pass this looser test.':'The reported pressures must be identical. Of the 645 pairs meeting both tests, the archive marks both records as unique in 78 pairs.'}</p></div>`).join('')}</div>
 <figcaption>Each field must be marked used on both days. Wind must match in both direction and speed, with speed above zero. The third count is the overlap of the first two.</figcaption></figure>`;
}
export function marine(dir,name){
 const data=load(dir,'examples.json');
 switch(name){
   case 'route': return route(dir,data);
   case 'clock': return clock(data);
   case 'twins': return twins(data);
   case 'scale': return scale(dir);
   case 'feedback': return feedback();
   default: throw Error('Unknown marine figure '+name);
 }
}
