// Rampart Range. Crop and projection coordinates refer to the unscaled source images.
// The photograph columns and residuals come from buildings.csv and sensitivity.csv.
// Distances use dem.py's local projection from the adopted and terrain positions.
// All three ties entered the combined fit.
const sites = [
  { short:'Courthouse', name:'County courthouse', point:[691,837], marker:[775,837], col:1048, row:385, m:[3448,3327], dx:[-1.57,-65.84] },
  { short:'Bank', name:'Exchange National Bank', point:[671.1,763], marker:[560,763], col:1238, row:393, m:[3311,3175], dx:[-3.03,-65.49] },
  { short:'St. Mary’s', name:'St. Mary’s spire', point:[624.2,705], marker:[624,582], col:1442, row:386, m:[3361,3212], dx:[-1,-55.81] }
];
const city = [435,205,1050,700], blocks = [215,100,855,570];
const historic = [260,8,1320,880], terrain = [0,80,1920,1280];
const cameras = [[1241.8,375.4],[1202.4,368.5]];
const osm = '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>';
const position = ([x,y,w,h],[u,v]) => `left:${100*(u-x)/w}%;top:${100*(v-y)/h}%`;
const label = (crop,point,text) => `<span class="gm-label" style="${position(crop,point)}">${text}</span>`;
const dot = ([x,y]) => `<circle class="gm-dot" cx="${x}" cy="${y}" r="10"/>`;
const scale = (length,units) => `<span class="gm-scale" style="width:${length*100}%">${units}</span>`;

function cropImage(file,alt,imageWidth,[x,y,w,h]) {
  return `<img src="./${file}" alt="${alt}" loading="lazy" decoding="async" style="width:${imageWidth/w*100}%;${position([x,y,w,h],[0,0])}">`;
}

function sheet(file,alt,imageWidth,crop,drawing,labels,credit){
  return `<div class="gm-map">
    ${cropImage(file,alt,imageWidth,crop)}
    <svg viewBox="${crop.join(' ')}" aria-hidden="true">${drawing}</svg>
    <span class="gm-north" aria-label="North is up">↑ N</span>${labels}
    <span class="gm-credit">${credit}</span>
  </div>`;
}

function sightlines(){
  const drawing = cameras.map((point,i) => `<g data-gm-fit="${i}">
    ${sites.map(({point:end,marker},n) => `<g data-gm-ray="${n}">
      <path class="gm-edge" d="M${point} L${end} ${marker}"/>
      <path class="gm-ray" d="M${point} L${end} ${marker}"/>${dot(end)}
    </g>`).join('')}
    ${dot(point)}</g>`).join('');
  const pins = sites.map(({marker,name},n) => `<button type="button" data-gm-site="${n}" class="gm-marker" aria-label="Locate ${name}" aria-pressed="${!n}" style="${position(city,marker)}">${n+1}</button>`).join('');
  const tags = cameras.map(([x,y],i) => `<span data-gm-fit="${i}">${label(city,[x,y-85], 'Camera')}</span>`).join('');
  return sheet('city.webp','Lines from the estimated camera position southwest to three buildings in downtown Colorado Springs.',1597,city,drawing,pins+tags+scale(1000/4.815/city[2],'1 km'),osm);
}

function measurements(s){
  const detail = [s.col-100,s.row-41,168,82];
  return `<div class="gm-detail">
    <div class="gm-photo">
      ${cropImage('scan.jpg',s.name+' in the Library of Congress panorama.',4189,detail)}
      <i class="gm-observed" style="left:${100*100.5/168}%"></i>
      ${s.dx.map((d,i)=>`<i class="gm-predicted" data-gm-fit="${i}" style="left:${100*(100.5+d)/168}%"></i>`).join('')}
    </div>
    <strong>${s.name}</strong>
    ${s.m.map((d,i)=>`<div class="gm-read" data-gm-fit="${i}"><span>Distance</span>${(d/1000).toFixed(2)} km</div>`).join('')}
    <div class="gm-read"><span>Photo column</span> ${s.col}</div>
    ${s.dx.map((d,i)=>`<div data-gm-fit="${i}">
      <div class="gm-read gm-ink"><span>Predicted</span> ${(s.col+d).toFixed(2)}</div>
      <div class="gm-read"><span>Offset</span> ${(-d).toFixed(2)} px left</div>
    </div>`).join('')}
  </div>`;
}

function neighbourhood(){
  // 0.787 m per original map pixel, rounding the displayed radii.
  return sheet('area.webp','On East San Miguel Street, the combined fit lies east of Bonfoy Avenue. Fitting terrain alone shifts the camera west-northwest.',1220,blocks,
    `<circle class="gm-area" cx="766.2" cy="401" r="127.06"/><circle class="gm-area" cx="766.2" cy="401" r="63.53"/>
    <path class="gm-ray" stroke-dasharray="5 4" d="M525.1 359L766.2 401"/>${dot([766.2,401])}${dot([525.1,359])}`,
    label(blocks,[766.2,215],'City + skyline')+label(blocks,[490,283],'Skyline only')+scale(100/.787/blocks[2],'100 m'),osm);
}

function earlyCity(){
  // The old plate is not registered to the precision of the modern maps.
  return sheet('history.webp','The 1909 sheet shows the street grid ending abruptly at open ground east of Colorado Springs.',1720,historic,
    '<circle class="gm-area" cx="1201" cy="500" r="43"/>',label(historic,[1201,630],'Camera area'),
    '<a href="https://pubs.usgs.gov/gf/203/quad-1_topography.pdf">USGS · Folio 203</a>');
}

function mountains(){
  // 22 m per pixel. Both limiting rays extend beyond the crop.
  return sheet('relief.jpg','The camera faces roughly west from the plains. Pikes Peak lies just south of due west.',1920,terrain,
    `<path class="gm-fan" d="M1500 704.5L1180 1623L-40 1623V-120H928Z"/>
    <path class="gm-edge" d="M1500 704.5L512.1 752.5"/><path class="gm-ray" d="M1500 704.5L512.1 752.5"/>
    ${dot([1500,704.5])}${dot([512.1,752.5])}`,
    label(terrain,[1500,531],'Camera')+label(terrain,[512,925],'Pikes Peak')+scale(10000/22/terrain[2],'10 km'),
    '<a href="https://gaftp.epa.gov/aqmg/3dep/08-2024/1_arcsecond/">Relief from USGS 3DEP</a>');
}

export function map(){
  const choices = sites.map((s,n)=>`<button type="button" data-gm-site="${n}" aria-pressed="${!n}"><b>${n+1}</b>${s.short}</button>`).join('');
  return `<div class="geo-map" role="group" aria-label="Colorado Springs, four views of the camera position" data-fit="0" data-site="0">
  <div class="gm-tabs" role="group" aria-label="Map view">
    ${['Sightlines','Camera','1909 map','Terrain'].map((name,i)=>`<button type="button" data-gm-view="${i}" aria-pressed="${!i}">${name}</button>`).join('')}
  </div>
  <div class="gm-layer">
    <div class="gm-sites" role="group" aria-label="Choose a landmark">${choices}</div>
    <div class="gm-grid">
      ${sightlines()}
      <div class="gm-side">
        <div aria-live="polite" aria-atomic="true">${sites.map(measurements).join('')}</div>
        <div class="gm-switch" role="group" aria-label="Fit the camera position">
          <button type="button" data-gm-model="0" aria-pressed="true">City + skyline</button>
          <button type="button" data-gm-model="1" aria-pressed="false">Skyline only</button>
        </div>
      </div>
    </div>
    <div class="gm-note">The white mark shows where we picked the building on the print. Orange shows where the model places it. All three buildings helped fit the camera. Choose <b>Skyline only</b> to see what changes when we leave out the buildings and roads.</div>
  </div>
  <div class="gm-layer gm-grid">
    ${neighbourhood()}
    <div class="gm-side">
      <span class="gm-kicker">Search area</span><strong>East San Miguel Street</strong>
      <div>The rings mark 50 and 100 meters around the combined estimate. That’s the area we’d search for a repeat view. We can’t place the tripod on a particular lot.</div>
      <div>The mountains alone favor a point about 192 m farther west-northwest.</div>
      <a href="https://www.openstreetmap.org/?mlat=38.85033&amp;mlon=-104.79233#map=17/38.85033/-104.79233">38.85033° N, 104.79233° W ↗</a>
    </div>
  </div>
  <div class="gm-layer gm-grid">
    ${earlyCity()}
    <div class="gm-side">
      <span class="gm-kicker">USGS · July 1909</span><strong>Where the streets ran out</strong>
      <div>Follow the city grid east. Streets give way to open ground near the camera, much like the foreground in the panorama. On the modern map, houses fill that space.</div>
      <div>The circle places the neighborhood by eye. The USGS surveyed this sheet in 1906–07 and reprinted it in December 1914. Folio 203 appeared in 1916.</div>
      <a href="./history.webp">Open the full map crop ↗</a>
    </div>
  </div>
  <div class="gm-layer gm-grid">
    ${mountains()}
    <div class="gm-side">
      <span class="gm-kicker">View from the plains</span><strong>Across the Front Range</strong>
      <div>The shaded fan spans about 126° of the panorama. The solid line points to the high point of the modeled Pikes Peak skyline. From here a nearer ridge can hide the true summit.</div>
      <div class="gm-read"><span>True bearing</span>267.22°</div>
      <div class="gm-read"><span>Distance</span>21.76 km</div>
      <div class="gm-read"><span>Photo column</span>2263</div>
    </div>
  </div>
</div>`;
}
