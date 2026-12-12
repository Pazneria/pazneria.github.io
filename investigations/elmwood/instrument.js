import {project} from './projection.mjs';
const panel=document.querySelector('.lens');
const [lens,track]=panel.querySelectorAll('input');
const [fLabel,dLabel]=panel.querySelectorAll('output');
const presets=panel.querySelectorAll('button');
function update(){
 const f=Number(lens.value), d=Number(track.value);
 const {length,width,gap}=project(f,d);
 panel.querySelector('[data-roof]').setAttribute('width',length*2.8);
 panel.querySelector('[data-roof]').setAttribute('height',width*2.8);
 panel.querySelector('[data-dim]').textContent=length.toFixed(1)+' × '+width.toFixed(1)+' ft';
 panel.querySelector('[data-gap]').textContent=gap.toFixed(2)+' ft';
 fLabel.textContent=f+' px';dLabel.textContent=d+' ft';
 for(const b of presets)b.setAttribute('aria-pressed',String(+b.dataset.f===f && +b.dataset.d===d));
 panel.querySelector('[role=status]').textContent=
    f===2159&&d===37?'Both dimensions nearly fit here. Compare the 37 ft offset with the map before accepting this solution.':
    f===3340&&d===17?'The length fits, but this roof falls nearly eight feet short across the building.':
    f===950&&d===17?'At 950 pixels the roof spans about a third of the mapped length. Try matching the length.':
    'The modeled roof is '+Math.abs(length-82).toFixed(1)+' ft '+(length<82?'shorter':'longer')+' and '+Math.abs(width-22).toFixed(1)+' ft '+(width<22?'narrower':'wider')+' than the mapped walls.'+(d>18?' This offset also exceeds the distance to the mapped wall.':'');
}
for(const b of presets)b.onclick=()=>{lens.value=b.dataset.f;track.value=b.dataset.d;update()};
lens.oninput=track.oninput=update;
panel.querySelector('[data-controls]').hidden=false;
update();
