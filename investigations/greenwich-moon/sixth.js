import data from './readings.js';
const list=data.pairs,root=document.querySelector('.gm-sixth');
const day=root.querySelector('a'), range=root.querySelector('input'), pos=root.querySelector('output');
const [p,n,example]=root.querySelectorAll('button'), scores=root.querySelectorAll('.gm-trial b');
const dateNames='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function draw(){
  const i=+range.value-1;
  const [date,id,m,b,page]=list[i];
  const [y,month,d]=date.split('-');
  day.textContent=Number(d)+' '+dateNames[Number(month)-1]+' '+y+' · p. '+page+' ↗';
  day.href='https://www.e-rara.ch/download/pdf/22331932.pdf#page='+(page-31);
  root.querySelector('[data-id]').textContent=id;
  scores[0].textContent=Math.abs(m).toFixed(1)+'″';
  scores[1].textContent=Math.abs(b).toFixed(1)+'″';
  pos.textContent=(i+1)+' of '+list.length;
  range.setAttribute('aria-valuetext',pos.textContent+', '+day.textContent+', published '+scores[0].textContent+', reversed '+scores[1].textContent);
  cells.forEach((cell,j)=>cell.classList.toggle('active',i===j));
  p.disabled=i===0;n.disabled=i===list.length-1;
}
function pick(i){range.value=String(i+1);draw()}
const matrix=root.querySelector('.gm-matrix');
const counter=i=>Math.abs(list[i][2])<Math.abs(list[i][3]);
const cells=list.map((q,i)=>{
  const cell=document.createElement('span');
  if(counter(i))cell.className='minus';
  cell.addEventListener('click',()=>pick(i));
  matrix.append(cell);
  return cell;
});
range.disabled=example.disabled=false;
range.addEventListener('input',draw);
p.addEventListener('click',()=>pick(+range.value-2));
n.addEventListener('click',()=>pick(+range.value));
example.addEventListener('click',()=>{
  for(let i=0;i<list.length;i++){const j=(+range.value+i)%list.length;if(counter(j)){pick(j);break}}
});
draw();
