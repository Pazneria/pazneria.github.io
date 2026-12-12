// The coordinates and centers below come from charts/candidates.csv in the
// research packet. The scan grid was fitted separately on each day.
const marks = [
  {day:3, x:650, y:372, lat:33.12, west:43.97},
  {day:4, x:564, y:464, lat:30.30, west:47.92},
  {day:5, x:530, y:488, lat:27.95, west:50.86},
  {day:6, x:457, y:525, lat:25.92, west:54.93},
  {day:7, x:358, y:584, lat:22.95, west:58.97}
];
const sum = n => n.toLocaleString('en-US');
const days = [3,4,5,6];
const buttons = (title, options, selected, label) =>
  `<div role="group" class="wx-buttons" aria-label="${title}">${options.map(n =>
    `<button type="button" data-choice="${n}" aria-pressed="${n===selected}">${label(n)}</button>`
  ).join('')}</div>`;
const header = (heading, options) => `<div class="wx-head"><strong>${heading}</strong>${options}</div>`;
const dayPicker = (title, dates) => buttons(title, dates, 5, day => day+' Aug');
const pdf = day => `https://library.oarcloud.noaa.gov/swm.docs.lib/1908/1908080${day}.pdf`;

function route(day) {
  const x = p => (176-(p.west-44)*9).toFixed(1);
  const y = p => (18+(34-p.lat)*10.2).toFixed(1);
  return `<svg viewBox="0 0 240 158" role="img" aria-label="Five hand-picked ship reports run from the northeast on 3 August to the southwest on 7 August. Whether they came from one ship is unknown.">
    <path class="wx-grid" d="M14 18H194V130H14Z M14 59H194 M14 110H194 M32 18V130 M122 18V130"/>
    <g class="wx-gridtext" font-size="11"><text x="198" y="62">30°N</text><text x="198" y="113">25°N</text>
    <text x="18" y="146">60°W</text><text x="108" y="146">50°W</text></g>
    <polyline points="${marks.map(p=>x(p)+','+y(p)).join(' ')}" fill="none" stroke="#bdd6df" stroke-dasharray="4 4"/>
    ${marks.map(p => `<g transform="translate(${x(p)} ${y(p)})" fill="${p.day===day?'#ff9061':'#bdd6df'}">
      <circle r="${p.day===day?5:3.2}"/><text x="10" y="8" font-size="13" font-weight="700">${p.day}</text></g>`).join('')}
  </svg>`;
}

function chartView(day) {
  const p = marks.find(m=>m.day===day);
  const src = `./chart-0${day}.webp`;
  return `<div class="wx-plate">
      <img src="${src}" width="1040" height="880" loading="lazy" alt="${day} August 1908, North Atlantic. ${day===5?'A single ship symbol lies inside tight, closed pressure contours.':'Possible ship observation near '+p.lat.toFixed(1)+'° N, '+p.west.toFixed(1)+'° W.'}">
      <svg viewBox="0 0 1040 880" aria-hidden="true"><g transform="translate(${p.x} ${p.y})">
        <circle r="46" fill="none" stroke="#fffc" stroke-width="9"/>
        <circle r="46" fill="none" stroke="#c3320e" stroke-width="5"/>
        <path stroke="#c3320e" stroke-width="5" d="M0-59v20M0 59v-20M59 0h-20M-59 0h20"/>
      </g></svg>
    </div>
    <div class="wx-side">
      <div><div class="wx-kicker">${day===5?'Reported gale':'Candidate observation'}</div>
      <div class="wx-position">${p.lat.toFixed(2)}° N &nbsp; ${p.west.toFixed(2)}° W</div>
      <div class="wx-detail">
        <svg viewBox="${p.x-104} ${p.y-59} 208 118" role="img" aria-label="Detail centered on the selected ship symbol">
          <image href="${src}" width="1040" height="880"/>
        </svg>
      </div>
      <div class="wx-note">Coordinates locate the printed mark. The vessel’s exact position is unknown.</div></div>
      <div><div class="wx-kicker">One ship? · 3–7 August</div>
      ${route(day)}
      <div class="wx-note">Joining these marks would give a ship speed of about 10.5 knots. The dashed line traces a possible voyage, separate from the weather system.</div></div>
    </div>`;
}

function charts() {
  return `${header('Synoptic charts · 1908', dayPicker('Choose a chart date', [3,4,5,6,7]))}
    <div class="wx-pair wx-chart" aria-live="polite">${chartView(5)}</div>
    <div class="wx-foot">
      <label><input type="checkbox" checked> Highlight mark</label>
      <a href="./chart-05.webp" data-inspect>Enlarge chart</a>
      <a class="wx-original" href="${pdf(5)}">Full map (PDF) ↗</a>
    </div>
    <div class="wx-credit">U.S. Weather Bureau via NOAA · Retrospective 13 GMT analyses, cropped and rotated. Magnified detail at center of each mark.</div>
    <noscript>Daily originals ${[3,4,5,6,7].map(d=>`<a href="${pdf(d)}">${d} Aug</a>`).join(' · ')}</noscript>`;
}

// A local equirectangular grid, standard parallel 28° N. Distances are
// spherical great-circle distances. Orange target = chart report, not center.
const rad = Math.PI/180;
const xOf = lon => +(47+(lon+63)*29).toFixed(2);
const yOf = lat => +(18+(34-lat)*29/Math.cos(28*rad)).toFixed(2);
const gx=xOf(-51), gy=yOf(28);
function ring(km) {
  const d=km/6371.0088, b=28*rad;
  return Array.from({length:121}, (_,i)=>{
    const a=3*i*rad;
    const p=Math.asin(Math.sin(b)*Math.cos(d)+Math.cos(b)*Math.sin(d)*Math.cos(a));
    const q=Math.atan2(Math.sin(a)*Math.sin(d)*Math.cos(b),Math.cos(d)-Math.sin(b)*Math.sin(p));
    return xOf(-51+q/rad)+','+yOf(p/rad);
  }).join(' ');
}

const degree = (n, dir) => Math.abs(n)+'°'+dir;
const time = r => String(r.utc_decimal).padStart(2,'0')+':00 UTC';
const from = n => n===361 ? 'Calm' : n===362 ? 'Variable' : n===null ? 'Missing' : n+'°';
const rowsFor = (data,day) => data.filter(r=>r.day===day).sort((a,b)=>a.km_ship-b.km_ship);
const field = (name, value) => `<div><dt>${name}</dt><dd>${value}</dd></div>`;
function stationInfo(r) {
  if (!r) return `<div class="wx-note">No report falls inside this box on 4 August. An empty chart tells us nothing about how hard the wind blew.</div>`;
  return `<dl>
    ${field('Time',time(r))}
    ${field('From gale report',Math.round(r.km_ship)+' km')}
    ${field('Position',degree(r.lat,'N')+' '+degree(r.lon,'W'))}
    ${field('Wind speed',r.knots===null?'Missing':r.knots.toFixed(1)+' kt')}
    ${field('Wind from',from(r.wind_from))}
    ${field('Sea-level pressure',r.slp_hPa===null?'Missing':r.slp_hPa.toFixed(1)+' hPa')}
  </dl>
  ${r.uid==='CZXAMK'?'<div class="wx-note">This pressure is suspect. It matches row 11 of the Arctic series below.</div>':''}
  ${r.uid==='07XHZF'?'<div class="wx-note">This report may be misdated. We retained the archive date here.</div>':''}`;
}

function stationMap(rows, day, index) {
  const selected=rows[index];
  const groups = new Map();
  rows.forEach((r,i)=>{
    const key = r.lat+','+r.lon;
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(i);
  });
  return `<svg class="wx-map" viewBox="0 0 600 389" role="img" aria-label="North Atlantic on ${day} August. ${rows.length} digital reports. ${selected?'Selected report '+selected.uid+' lies '+Math.round(selected.km_ship)+' km from the 5 August gale report.':''}">
    <defs><clipPath id="wx-grid-clip"><rect x="47" y="18" width="522" height="${yOf(24)-18}"/></clipPath></defs>
    <g class="wx-gridtext" font-size="16">
    ${[24,26,28,30,32,34].map(lat=>`<path class="wx-grid" d="M47 ${yOf(lat)}h522"/><text text-anchor="end" x="40" y="${yOf(lat)+5}">${lat}°N</text>`).join('')}
    ${[-63,-60,-57,-54,-51,-48,-45].map(lon=>`<path class="wx-grid" d="M${xOf(lon)} 18V${yOf(24)}"/><text text-anchor="middle" x="${xOf(lon)}" y="373">${-lon}°W</text>`).join('')}
    </g>
    <g clip-path="url(#wx-grid-clip)" stroke="#ffab81" stroke-opacity=".55" stroke-dasharray="4 5" fill="none">
    ${[250,500].map(km=>`<polyline points="${ring(km)}"/>`).join('')}</g>
    <g fill="#ffb493" font-size="16" text-anchor="middle">
      <text x="${gx}" y="${yOf(32.5)-8}">500 km</text><text x="${gx}" y="${yOf(30.25)-8}">250 km</text>
    </g>
    ${selected?`<path stroke="#f8f5eb" stroke-dasharray="4 3" fill="none" d="M${gx} ${gy}L${xOf(selected.lon)} ${yOf(selected.lat)}"/>`:''}
    <path stroke="#ff905b" stroke-width="3.5" d="M${gx-10} ${gy}h20M${gx} ${gy-10}v20"/>
    ${[...groups.values()].map(ids=>{
      const active=ids.includes(index), r=rows[ids[0]];
      const next=ids[(ids.indexOf(index)+1)%ids.length];
      return `<g transform="translate(${xOf(r.lon)} ${yOf(r.lat)})" data-point="${next}">
        <title>${ids.map(i=>rows[i].uid+' · '+time(rows[i])).join(' / ')}</title>
        ${active?'<circle r="13" stroke="#fff" stroke-width="2" fill="none"/>':''}
        ${ids.length>1?'<circle r="9" stroke="#9edfea" fill="none"/>':''}
        <circle r="5.5" stroke="#9edfea" stroke-width="2" fill="${r.knots===null?'#16242c':'#9edfea'}"/>
        <circle r="12" fill="transparent"/>
      </g>`;
    }).join('')}
  </svg>`;
}

function stationView(data, day) {
  const rows = rowsFor(data,day);
  const count=rows.filter(r=>r.knots!==null).length;
  return `<div><div class="wx-locator">${stationMap(rows,day,0)}</div>
    <div class="wx-key"><span class="wx-gale">Gale on 5 Aug</span><span class="wx-wind">Speed</span><span class="wx-open">No speed</span></div></div>
    <div class="wx-readout">
      <div class="wx-kicker">${day} August · ${rows.length} report${rows.length===1?'':'s'}</div>
      ${rows.length?`<label class="wx-select">Report by distance
        <select>${rows.map((r,i)=>`<option value="${i}">${r.uid} · ${Math.round(r.km_ship)} km</option>`).join('')}</select></label>`:''}
      <div class="wx-fields" aria-live="polite">${stationInfo(rows[0])}</div>
      <div class="wx-note">${count} wind speed${count===1?'':'s'} recorded. ${count?'None reached 34 knots.':''}</div>
    </div>`;
}

function stations(data) {
  return `${header('Marine reports · 1908',dayPicker('Choose a day in UTC',days))}
    <div class="wx-pair wx-stations">${stationView(data,5)}</div>
    <div class="wx-credit">ICOADS · Select a point or choose a report by distance. Double rings mark shared positions. Distances are from 28° N, 51° W on every date. Times vary within each day.</div>`;
}

// Each 1908 cast restarts its row count. Weight the matching values by the
// number of reports at that ordinal. Exclude pairs missing either pressure.
function compare(data, offset) {
  let hits=0, comparable=0;
  data.forEach(({archive,count},i)=>{
    const ref=data[i+offset]?.arctic;
    if (archive==null || ref==null) return;
    comparable+=count;
    if (archive===ref) hits+=count;
  });
  return {hits, comparable};
}

function matchCount(data, offset) {
  const {hits,comparable}=compare(data,offset);
  return `<div class="wx-fraction"><strong>${sum(hits)}</strong> of ${sum(comparable)} pressures match</div>
    <div class="wx-meter"><div style="width:${100*hits/comparable}%"></div></div>`;
}

function plotPressure(data, offset) {
  function line(name, shift) {
    let path='', cmd='M';
    data.forEach((_,i)=>{
      const v=data[i+shift]?.[name];
      if (v==null) {cmd='M';return;}
      path+=cmd+i+' '+(1030-v).toFixed(1);
      cmd='L';
    });
    return path;
  }
  return `<svg viewBox="0 0 ${data.length-1} 50" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
    <path d="${line('archive',0)}" vector-effect="non-scaling-stroke" fill="none" stroke="#85ccdb" stroke-width="3.3" stroke-linejoin="round"/>
    <path d="${line('arctic',offset)}" vector-effect="non-scaling-stroke" fill="none" stroke="#ff8d5d" stroke-width="1.9" stroke-dasharray="5 3" stroke-linejoin="round"/>
  </svg>`;
}

const pressureValue = n => n==null?'Missing':n.toFixed(1)+' hPa';
function readRow(data, offset, row) {
  const ref=row+offset;
  const {count, archive}=data[row-1], arctic=data[ref-1]?.arctic;
  return `<div><span>1908 · Row ${row}</span>
      <b>${pressureValue(archive)}</b>${count?` in ${count} report${count===1?'':'s'}`:''}</div>
    <div><span>1907 · ${arctic===undefined?'Outside series':'Row '+ref}</span>
      <b>${arctic===undefined?'No comparison':pressureValue(arctic)}</b></div>`;
}

function pressure(data) {
  return `${header('Shift the 1907 rows',buttons('1907 row offset',[-10,-1,0,1,10],0,k=>k>0?'+'+k:String(k).replace('-','−')))}
    <div class="wx-pressure">
      <div class="wx-match" aria-live="polite">${matchCount(data,0)}</div>
      <div class="wx-key"><span class="wx-archive">1908 · ICOADS</span><span class="wx-arctic">1907 · <i>Belgica</i></span><span>hPa</span></div>
      <div class="wx-trace">
        ${[1030,1020,1010,1000,990,980].map(v=>`<span style="top:${2*(1030-v)}%">${v}</span>`).join('')}
        <div class="wx-lines">${plotPressure(data,0)}</div>
        <div class="wx-cursor" style="left:${19300/(data.length-1)}%"></div>
      </div>
      <div class="wx-axis"><span>1</span><span>1908 sample row</span><span>${data.length}</span></div>
      <div class="wx-slide"><input min="1" max="${data.length}" type="range" step="1" value="194" aria-label="Inspect sample row in the 1908 records"></div>
      <div class="wx-sample" aria-live="polite">${readRow(data,0,194)}</div>
    </div>
    <div class="wx-credit">Move the slider to inspect a row. An offset of +1 pairs row 1 in 1908 with row 2 in 1907. The count includes each 1908 report with a value in both series. Missing values leave gaps.</div>`;
}

export const figures={charts, stations, pressure};

function setup(el) {
  const find = s => el.querySelector(s);
  const source = find('script[type="application/json"]');
  const data = source && JSON.parse(source.textContent);
  const type = el.dataset.wx;
  let choice = type==='pressure'?0:5;

  function setRow() {
    const n=+find('input').value;
    find('.wx-cursor').style.left=100*(n-1)/(data.length-1)+'%';
    find('.wx-sample').innerHTML=readRow(data,choice,n);
  }
  function setReport(index) {
    const rows=rowsFor(data,choice);
    find('select').value=String(index);
    find('.wx-fields').innerHTML=stationInfo(rows[index]);
    find('.wx-locator').innerHTML=stationMap(rows,choice,index);
  }
  function choose(btn) {
    choice=+btn.dataset.choice;
    for (const b of el.querySelectorAll('[data-choice]')) b.setAttribute('aria-pressed',String(b===btn));
    if (type==='charts') {
      find('.wx-chart').innerHTML=chartView(choice);
      find('[data-inspect]').href=`./chart-0${choice}.webp`;
      find('.wx-original').href=pdf(choice);
    } else if (type==='stations') {
      find('.wx-stations').innerHTML=stationView(data,choice);
    } else {
      find('.wx-match').innerHTML=matchCount(data,choice);
      find('.wx-lines').innerHTML=plotPressure(data,choice);
      setRow();
    }
  }
  el.addEventListener('click', e=>{
    const button=e.target.closest('[data-choice]'), marker=e.target.closest('[data-point]');
    if (button) choose(button);
    if (marker) setReport(+marker.dataset.point);
    const plot=e.target.closest('.wx-trace');
    if (plot) {
      const {left,width}=plot.getBoundingClientRect();
      find('input').value=1+Math.round((e.clientX-left)/width*(data.length-1));
      setRow();
    }
  });
  el.addEventListener('change',e=>{
    if (e.target.matches('select')) setReport(+e.target.value);
    if (e.target.type==='checkbox') el.classList.toggle('wx-plain',!e.target.checked);
  });
  if (type==='pressure') {
    find('input').addEventListener('input',setRow);
    setRow();
  }
  el.classList.add('wx-active');
}
if (typeof document!=='undefined') document.querySelectorAll('.wx[data-wx]').forEach(setup);

