// The complete comparisons stay visible in print and without JavaScript.
for (const figure of document.querySelectorAll('.sea[data-switch]')) {
 const group=figure.querySelector('.sea-tabs');
 const choices=[...group.querySelectorAll('button')];
 const panels=[...figure.querySelectorAll('[data-panel]')];
 if(!panels.length || panels.length!==choices.length)continue;
 function show(index){
   choices.forEach((button,i)=>{
     button.setAttribute('aria-pressed',String(i===index));
     panels[i].hidden=i!==index;
   });
 }
 choices.forEach((button,i)=>button.addEventListener('click',()=>show(i)));
 show(0);
 group.hidden=false;
}
