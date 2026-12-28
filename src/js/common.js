const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
  help:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m5 5 4 4m6 6 4 4M5 19l4-4m6-6 4-4"/>',
  check:'<path d="m4 12 5 5 11-11"/>',
  record:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  open:'<path d="M3 19V5c0-1 .6-2 2-2h5l3 3h6c1 0 2 1 2 2v2M3 19l3-9h16l-3 10H4a1 1 0 0 1-1-1"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
  download:'<path d="M12 3v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
  gate:'<path d="M2 18h3V6h5v12h4V6h5v12h3"/>',
  lights:'<path d="M3 12h18v8H3ZM9 12v8m6-8v8M12 3v4M5 5l2 3m12-3-2 3"/>',
  blocks:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  arrowUp:'<path d="M5 19 19 5M6 5h13v13"/>',
  lcd:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 12h2l2-4 2 8 2-4h2"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  play:'<path d="M6 4a1.2 1.2 0 0 1 1.8-1l13.1 8a1.2 1.2 0 0 1 0 2l-13.1 8A1.2 1.2 0 0 1 6 20z" fill="currentColor" stroke="none"/>',
  stop:'<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" stroke="none"/>',
  sound:'<path d="M3 9v6h4l5 4V5L7 9zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute:'<path d="M3 9v6h4l5 4V5L7 9zm13 1 5 5m0-5-5 5"/>',
  turn:'<path d="M21 4v6h-6m6 0a9 9 0 1 0-1.5 7"/>',
  sliders:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  drum:'<ellipse cx="12" cy="11" rx="9" ry="3"/><path d="M3 11v7c1 4.5 17 4.5 18 0v-7M3 11l4 9 5-6 5 6 4-9M4 3l6 7M19 2l-5 8"/>',
  wave:'<path d="M2 12h1c3 0 3-8 6-8s3 16 6 16 3-8 6-8h1"/>',
  keys:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M9 5v14m6-14v14"/><path stroke-width="3.5" d="M9 6v6m6-6v6"/>',
  save:'<path d="M3 5a2 2 0 0 1 2-2h10l6 6v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M7 3v6h8V3m-8 18v-7h10v7"/>',
  undo:'<path d="M4 10h10a6 6 0 0 1 0 12H9M9 5l-5 5 5 5" transform="translate(0,-2)"/>',
  down:'<path d="M5 9l7 7 7-7"/>',
  erase:'<path d="M4 16l11-12a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3L11 21H8l-4-3a2 2 0 0 1 0-2m4-5 7 6m-5 4h11"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7"/>',
  reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1.5 7m5-8 6 6m0-6-6 6"/>',
  replay:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1.5 7"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  external:'<path d="M6 18 18 6M6 6h12v12"/>',
  tempo:'<path d="M8 3h7l5 18H3L8 3zm2 14L21 3M5 17h14"/>',
};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>';
$$('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon));
const pad=n=>String(n).padStart(2,'0');
const markup=t=>t.replace(/\[([^\]]+)\]/g,'<kbd>$1</kbd>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
const button=(node,name,glyph)=>{
  if(node.title===name)return;
  node.title=name;node.setAttribute('aria-label',name);node.innerHTML=icon(glyph);
};


// Keep just the last numbered step. The device, recordings and presets are untouched.
const resumeKey='sloop.guide.step';
if(document.querySelector('.returnMenu')){
  window.addEventListener('pagehide',()=>{
    const page=location.pathname.split('/').pop();
    const step=location.hash.match(/^#passo-(\d+)$/);
    if(!['base.html','intermedio.html','night-intro.html','children.html','smalltown-boy.html','just-dance.html','final-countdown.html','discolabirinto.html'].includes(page)||!step||+step[1]<2)return;
    const lead=page==='intermedio.html'?new URLSearchParams(location.search).get('lead'):null;
    try{localStorage.setItem(resumeKey,JSON.stringify({page,step:+step[1],lead}))}catch{}
  });
}

// Preserve the lesson and its exact step when opening help from a lesson.
for(const link of $$('.openFaq')){
  const remember=()=>{
    const from=location.pathname.split('/').pop()+location.search+location.hash;
    link.href='faq.html?da='+encodeURIComponent(from);
  };
  remember();
  window.addEventListener('hashchange',remember);
  link.addEventListener('click',remember);
}
