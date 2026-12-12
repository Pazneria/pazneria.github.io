import observations from './motion.js';
const root=document.querySelector('.gm-wire');
const el=selector=>root.querySelector(selector);
const nights=root.querySelectorAll('[data-night]'), events=root.querySelectorAll('[data-event]');
const slider=el('input');
let active=0;
const times=['14:01:47','13:29:22'];
function draw(){
  const g=observations[active], t=Number(slider.value), k=Math.min(11,Math.floor(t+10));
  const x=g.pos[k]+(g.pos[k+1]-g.pos[k])*(t+10-k);
  const frac=z=>((z+106)/22*100)+'%';
  el('#gw-line').setAttribute('transform','translate('+x+' 0)');
  el('.gw-scale i').style.left=frac(-100);
  el('.gw-scale b').style.left=frac(g.x0);
  el('.gw-scale em').style.left=frac(x);
  el('output').textContent=(t>0?'+':'')+t.toFixed(2)+' s';
  slider.setAttribute('aria-valuetext',t===0?'Printed time':Math.abs(t).toFixed(2)+' seconds '+(t<0?'before':'after')+' the entry');
  const targets=[g.rimtime,g.termtime,0];
  events.forEach((b,i)=>b.setAttribute('aria-pressed',t===targets[i]));
  let summary=t<g.rimtime?'The disk has yet to reach the meridian.':t===g.rimtime?'The geometric edge is on the line. This part of the Moon is dark.':t<g.termtime?'The dark edge is past the line. The sunlit surface has yet to arrive.':t===g.termtime?'The first sunlit point reaches the meridian.':'The meridian now cuts into the bright part of the disk.';
  if(t===0)summary='At the printed time the meridian is '+g.miss.toFixed(2)+'″ past the first light in right ascension.';
  el('.gw-read').textContent=summary;
}
function select(i){
  active=i;
  const g=observations[i];
  nights.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  root.querySelectorAll('.gw-disk').forEach((v,k)=>v.setAttribute('opacity',k===i?'1':'0'));
  el('#gw-code').textContent=g.id;
  el('#gw-clock').textContent=times[i];
  el('#gw-rim').textContent=(-g.rimtime).toFixed(2)+' s earlier';
  el('#gw-term').textContent=(-g.termtime).toFixed(2)+' s earlier';
  slider.value=0;draw();
}
nights.forEach((b,i)=>{b.disabled=false;b.addEventListener('click',()=>select(i))});
events.forEach((b,i)=>{b.disabled=false;b.addEventListener('click',()=>{
 const g=observations[active];
 slider.value=[g.rimtime,g.termtime,0][i];draw();
})});
slider.disabled=false;slider.addEventListener('input',draw);select(0);
