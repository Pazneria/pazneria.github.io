import data from './readings.js';
const root=document.querySelector('.gm-measure');
const slider=root.querySelector('input'), result=root.querySelector('output');
const presets=root.querySelectorAll('button'), bars=root.querySelectorAll('.gm-bars>div');
const fmt=n=>n.toLocaleString('en-US');
function draw(){
  const limit=Number(slider.value);
  result.textContent=limit+'″';
  slider.setAttribute('aria-valuetext',limit+' arcseconds');
  for(const button of presets)button.setAttribute('aria-pressed',button.dataset.arc===slider.value);
  bars.forEach((bar,i)=>{
    const v=data.series[i], n=v.filter(x=>x<=limit).length,p=n*100/v.length;
    bar.querySelector('b').textContent=fmt(n)+' of '+fmt(v.length)+' · '+p.toFixed(1)+'%';
    bar.querySelector('i').style.width=p+'%';
  });
}
slider.disabled=false;
slider.addEventListener('input',draw);
for(const b of presets){
  b.disabled=false;
  b.addEventListener('click',()=>{slider.value=b.dataset.arc;draw()});
}
draw();
