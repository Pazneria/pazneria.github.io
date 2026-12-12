import {existsSync,readFileSync,statSync} from 'node:fs';

const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const stamp = day => new Date(day+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});

// A note answers a narrower question. It inherits the case byline and navigation,
// and does not create a second case or an attempt at the original question.
export function readNotes(c, href) {
  const taken = new Set(['start']);
  return (c.notes || []).map(n => {
    if (!/^[a-z][a-z0-9-]*$/.test(n.slug) || taken.has(n.slug)
        || !c.chapters.some(ch=>ch.id===n.chapter) || !n.title || !n.description
        || !/^\d{4}-\d{2}-\d{2}$/.test(n.date) || !Number.isFinite(Date.parse(n.date)))
      throw Error('Invalid note in '+href);
    taken.add(n.slug);
    const url = href+n.slug+'/';
    function asset(f) {
      if (typeof f!=='string'||!/^[a-z0-9][a-z0-9._-]+$/i.test(f)||!existsSync('.'+url+f))
        throw Error('Invalid note asset '+url+f);
      return url+f;
    }
    const markup=readFileSync('.'+asset('note.inc.html'),'utf8');
    if (/<\/?(?:script|style|link|iframe|object|embed|base)\b|\son[a-z]+\s*=|javascript:/i.test(markup))
      throw Error('Unexpected active markup in '+url);
    const downloads=n.downloads.map(([f,label])=>({file:asset(f),label,ext:f.split('.').at(-1).toUpperCase(),
      kb:Math.ceil(statSync('.'+asset(f)).size/1024).toLocaleString('en-US')}));
    return {...n,url,markup,downloads,css:asset('note.css'),image:asset(n.image),
      replay:n.replay?asset(n.replay):null};
  });
}

export function noteLinks(c, chapter) {
  return c.notes.filter(n=>!chapter||n.chapter===chapter).map(n=>
    '<div class="linked-note"><a href="'+n.url+'"><small>Research note · '+stamp(n.date)+'</small>'+esc(n.title)+' ↗</a>'+
    (n.replay?'<a class="note-replay" href="'+n.replay+'">Open replay →</a>':'')+'</div>').join('');
}

export function noteArticle(c,n,by,arrow){
  const replay = n.replay ? '<a class="play-note" href="'+n.replay+'">Open the replay '+arrow+'</a>' : '';
  const files = n.downloads.map(d=>'<a download href="'+d.file+'"><span>'+esc(d.label)+'<small>'+d.ext+' &nbsp; / &nbsp; '+d.kb+' KB</small></span>'+arrow+'</a>').join('');
  return `<article class="research-note" id="top">
    <div class="iv-wrap">
      <a class="breadcrumbs" href="${c.href}">← Nº ${String(c.id).padStart(3,'0')} &nbsp; / &nbsp; ${esc(c.title)}</a>
      <div class="note-head">
        <div><div class="rubric">Research note &nbsp; / &nbsp; <time datetime="${n.date}">${stamp(n.date)}</time></div>
        <h1>${esc(n.title)}</h1><p>${esc(n.description)}</p>
        <div class="authors">By ${esc(by)}</div></div>
        <div class="note-action">${replay}<a href="#files">Reports &amp; data ↓</a></div>
      </div>
    </div>
    ${n.markup}
    <div class="paper"><div class="iv-wrap note-files" id="files">
      <h2>Reports &amp; data</h2><p>${esc(n.scope)}</p>
      <div class="downloads">${files}</div>
      <a class="back-up" href="${c.href}#${n.chapter}">← Return to ${esc(c.title)}</a>
    </div></div>
  </article>`;
}
