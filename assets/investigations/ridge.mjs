import {readFileSync} from 'node:fs';
export function ridge(path){
 const d=JSON.parse(readFileSync(path+'locations.json','utf8'));
 const runs=readFileSync(path+'section.csv','utf8').trim().split(/\r?\n/).slice(1,502).map(t=>t.split(',').map(Number));
 const terrain=runs.map(([s,z])=>s+','+z).join(' ');
 const item=(x,y,t)=>`<circle cx="${x}" cy="${y}" r="16"/><text x="${x+47}" y="${y+10}">${t}</text>`;
 return `<figure class="summit-map">
 <div class="sm-layout">
 <div class="sm-photo">
 <svg viewBox="260 60 1540 1700" role="img" aria-label="Map looking down on the ridge. The station was north of the Summit House.">
 <image href="./aerial.webp" width="2000" height="2200"/>
 <g class="sm-overlay" stroke="#fff6e5" stroke-width="6" fill="#ff8752">
 <polygon points="${d.scenarioRays.points.join(' ')}" fill-opacity=".23" stroke="#ffbd7d" stroke-dasharray="14 9"/>
 <polygon points="${d.plan.join(' ')}" fill-opacity=".55"/>
 <polyline points="${d.viewToCenter.join(' ')}" stroke-dasharray="20 11"/>
 <polyline points="${[d.ridgeA,d.ridgeB].join(' ')}" stroke="#6ff9f1" stroke-width="13"/>
 ${item(...d.camera,'Camera model')}${item(...d.planCenter,'House footprint')}
 <path d="M376 360v-170l-30 75 30-20 30 20-30-75" fill="#fff"/>
 <text x="360" y="169">N</text>
 <path d="M370 1600v20h200v-20" fill="none"/><text x="400" y="1586">30 m</text>
 </g></svg><button hidden aria-pressed="true">Hide overlay</button></div>
 <div class="sm-notes"><h3>The view along the ridge</h3>
 <p>The dashed line runs 142.4 m from a possible camera position to the center of the house. The blue line is our projection of the station roof.</p>
 <p>The orange sector shows other positions 120–180 m away that we considered. Its edges illustrate a range of choices.</p>
 <a href="./aerial.webp" data-inspect data-title="MassGIS · 2023 aerial photograph">Inspect the aerial photograph ↗</a></div></div>
 <div class="sm-profile">
 <h3>Could the camera see the lower wall?</h3>
 <svg viewBox="-11 0 141 44" role="img" aria-label="Cross section of the terrain between the camera and the near wall. At eye height the line of sight passes through the ridge.">
 ${[355,360,365,370].map(z=>`<text x="-10" y="${374-z}">${z}</text><path d="M0 ${373-z}h125" stroke="#ffffff35" stroke-width=".2"/>`).join('')}
 <g transform="translate(0 373) scale(1 -1)">
 <polygon points="0,343 ${terrain} 125,343" fill="#576962"/>
 <polyline points="${terrain}" stroke="#bdd8cc" stroke-width=".43" fill="none"/>
 <path class="sm-beam" d="M0 357.1L125 357.4" stroke="#ff996b" stroke-width=".66"/>
 <circle class="sm-eye" r="1.1" cy="357.1" fill="#ff996b"/></g>
 <text x="0" y="36">Camera</text><text x="125" y="36" text-anchor="end">Near wall · 125 m</text>
 <text x="0" y="43" fill="#bbc3c5">Elevation in meters above sea level</text>
 </svg>
 <label hidden>Lens elevation <input type="range" min="357.1" max="370" step="0.1" value="357.1"><output>357.1 m</output></label>
 <p class="sm-result" aria-live="polite">At standing height, the sightline intersects the ridge.</p>
 <script type="application/json">${JSON.stringify(runs.map(([,g,z])=>+(g-z+366).toFixed(4)))}</script></div>
 <figcaption>Spring 2023 orthophoto, MassGIS (Bureau of Geographic Information), Commonwealth of Massachusetts EOTSS. Grid north is up. The cross section uses USGS 3DEP bare earth and the modeled ray to row 430. Change lens elevation with the angle held fixed. The model omits vegetation and historical changes to the slope.</figcaption>
 </figure>`;
}
