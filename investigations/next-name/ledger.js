import rows from './results.js';
const by=id=>document.querySelector('#rc-'+id);
const panel=by('browser'),q=by('query'),type=by('type'),item=by('item');
const clean=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const add=(el,tag,s)=>{const a=document.createElement(tag);a.textContent=s;el.append(a);return a};
let pos=0,results=[];
function render(){
 const n=results.length;
 by('prev').disabled=!pos;by('next').disabled=pos>=n-1;
 item.replaceChildren();
 if(!n){item.textContent='No records found. Try a shorter name or reset the filters.';by('out').textContent='0 records';return}
 const [lab,listed,proposed,age,error,line,decision,source]=results[pos];
 by('out').textContent=(pos+1)+' of '+n+' · '+lab;
 add(item,'small',lab+'   /   '+Number(age).toLocaleString('en-US')+' ± '+Number(error).toLocaleString('en-US')+' BP');
 const fields=add(item,'div','');
 for(const [title,name] of [['Listed',listed],['Proposed',proposed]]){
 const cell=add(fields,'span',''); add(cell,'small',title);add(cell,'strong',name)}
 add(item,'b',({proposed:'Only the proposed name matched.',listed:'Only the listed name matched.',neither:'Neither name matched.',missing:'No matching measurement.',ambiguous:'More than one matching measurement.', 'listed+proposed':'Both names matched after normalization.'})[decision]);
 add(item,'footer','p3k14c line '+line+(source?' · Workshop row '+source:''));
}
function filter(){const term=clean(q.value);results=rows.filter(r=>(!type.value||r[6]===type.value)&&r.slice(0,3).some(s=>clean(s).includes(term)));pos=0;render()}
q.addEventListener('input',filter);type.addEventListener('change',filter);
by('prev').onclick=()=>{if(pos>0){pos--;render()}};
by('next').onclick=()=>{if(pos+1<results.length){pos++;render()}};
by('clear').onclick=()=>{type.value=q.value='';filter()};
by('counter').onclick=()=>{q.value='';type.value='listed';filter()};
filter();panel.hidden=false;
