const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const tag=(t,s)=>'<'+t+'>'+s+'</'+t+'>'
function tex(s){
 const matrices=[]
 s=s.replace(/\\begin\{([pb]?matrix|cases)\}([\s\S]*?)\\end\{\1\}/g,(_,kind,body)=>{
 const table=tag('mtable',body.split('\\\\').map(r=>tag('mtr',r.split('&').map(c=>tag('mtd',tex(c))).join(''))).join(''))
 matrices.push((kind=='cases'?'<mo>{</mo>':kind=='bmatrix'?'<mo>[</mo>':'<mo>(</mo>')+table+(kind=='cases'?'':kind=='bmatrix'?'<mo>]</mo>':'<mo>)</mo>'))
 return String.fromCharCode(57344+matrices.length-1)})
 const a=s.replace(/\\(left|right|displaystyle)\b/g,'').match(/\\[a-zA-Z]+|\\.|[^\s]/gu)||[]
 const symbols={pi:'π',theta:'θ',phi:'φ',alpha:'α',beta:'β',omega:'ω',Delta:'Δ',sigma:'σ',gamma:'γ',circ:'∘',infty:'∞',le:'≤',leq:'≤',ge:'≥',geq:'≥',ne:'≠',neq:'≠',in:'∈',notin:'∉',pm:'±',cap:'∩',cup:'∪',cdot:'·',div:'÷',times:'×',setminus:'∖',gets:'←',implies:'⇒',to:'→',approx:'≈',ldots:'…',dots:'…',cdots:'⋯',varnothing:'∅',emptyset:'∅',sum:'∑',mid:'|',lvert:'|',rvert:'|',vert:'|',quad:' ',qquad:'  ',angle:'∠',';':' ', ',':' ',' ':' ','!':'',':':' ', '%':'%', '{':'{','}':'}','|':'‖'}
 let i=0
 function group(end){
 let out=[]
 while(i<a.length&&a[i]!==end){
 if(a[i]=='^'||a[i]=='_'){
 let op=a[i++],base=out.pop()||'<mrow/>',arg=atom();if(op=='^')arg=arg.replace('∘','°')
 if(a[i]==(op=='^'?'_':'^')){i++;let b=atom();out.push(tag('msubsup',base+(op=='^'?b+arg:arg+b)))}
 else out.push(tag(op=='^'?'msup':'msub',base+arg))
 }else out.push(atom(true))
 }
 if(end&&a[i++]!==end)throw Error('Missing '+end+' in '+s)
 return tag('mrow',out.join(''))
 }
 function atom(whole=false){
 let x=a[i++]
 if(!x||x=='}')throw Error('Malformed '+s)
 if(x=='{')return group('}')
 if(x.charCodeAt(0)>=57344&&x.charCodeAt(0)<57444)return tag('mrow',matrices[x.charCodeAt(0)-57344])
 if(x.startsWith('\\')){
 let k=x.slice(1)
 if(['frac','dfrac','tfrac','binom'].includes(k)){let pair=atom()+atom();return k=='binom'?'<mrow><mo>(</mo><mfrac linethickness="0">'+pair+'</mfrac><mo>)</mo></mrow>':tag('mfrac',pair)}
 if(k=='sqrt'){if(a[i]=='['){i++;let index=group(']');return tag('mroot',atom()+index)}return tag('msqrt',atom())}
 if(['bar','overline','hat','vec'].includes(k))return tag('mover',atom()+tag('mo',k=='hat'?'^':k=='vec'?'→':'¯'))
 if(k=='mathbb'){return atom().replace(/[RNCQZ](?=<)/g,l=>({R:'ℝ',N:'ℕ',C:'ℂ',Q:'ℚ',Z:'ℤ'})[l])}
 if(k=='text'||k=='mathrm'||k=='operatorname'){i++;let t='';while(i<a.length&&a[i]!='}')t+=a[i++];i++;return tag('mtext',' '+esc(t))}
 if(/^(sin|cos|tan|csc|sec|cot|arcsin|arccos|arctan|log|ln|max|min|det|lim|exp|gcd)$/.test(k))return tag('mi',k)
 if(!(k in symbols))throw Error('Unknown '+k+' '+s)
 x=symbols[k]
 }
 if(/[0-9]/.test(x)){while(whole&&i<a.length&&/^[0-9.]$/.test(a[i])&&!(a[i]=='.'&&!/\d/.test(a[i+1])))x+=a[i++];return tag('mn',x)}
 if('()[]{}'.includes(x))return '<mo lspace="0" rspace="0">'+x+'</mo>';return tag(/^\p{L}$/u.test(x)?'mi':'mo',esc(x=='-'?'−':x))
 }
 return group()
}

// Lay out expressions in ordinary text fonts so inline formulas don't require
// mathematical-alphanumeric fonts or a browser MathML layout engine.
function formula(source){
 const html=tex(source)
 const doc=new DOMParser().parseFromString('<math>'+html+'</math>','text/html')
 function layout(node){
  if(node.nodeType===3)return esc(node.textContent)
  const k=node.localName,t=node.textContent
  const children=Array.from(node.childNodes,layout),v=children.join('')
  const box=(c,x)=>'<span class="'+c+'">'+x+'</span>'
  if(k==='mi')return t.length===1?'<i>'+v+'</i>':box('fn',v)
  if(k==='mo'){
   if(t==='∘')return box('op',v)
  if(t==='°')return v
   if(t===',')return ', '
   if('=+−×÷≤≥<>≈≠±∈∪∩⇒'.includes(t))return box('op',v)
   if('()[]{}'.includes(t)&&node.parentNode.querySelector(':scope > mtable'))return box('big',v)
   return v
  }
  if(k==='msup'||k==='msub'||k==='msubsup'){
   let a=children[0]
   if(k!=='msup')a+='<sub>'+children[1]+'</sub>'
   if(k!=='msub')a+='<sup>'+children.at(-1)+'</sup>'
   return box('power',a)
  }
  if(k==='mfrac')return box(node.getAttribute('linethickness')==='0'?'frac choose':'frac',box('num',children[0])+box('den',children[1]))
  if(k==='msqrt'||k==='mroot')return box('root',(k==='mroot'?'<sup>'+children[1]+'</sup>':'')+'√'+box('rad',children[0]))
  if(k==='mtable')return box('matrix',v)
  if(k==='mtr'||k==='mtd')return box(k,v)
  if(k==='mover')return box('over',children[0])+ (children[1]==='¯'?'':box('accent',children[1]))
  return v
 }
 return '<span class="formula" role="math" aria-label="'+esc(source)+'">'+layout(doc.querySelector('math'))+'</span>'
}
function rich(s){return s.split('$').map((v,i)=>i%2?formula(v):esc(v)).join('')}
