'use strict';
// Language selection precedes the lessons so labels and search use the same locale.
// Only displayed text is localized. Device codes, links, song files and MIDI stay intact.
const i18n=(()=>{
  const locales=['it','en','ru','es'];
  const names=['Italiano','English','Русский','Español'];
  const labels=['Lingua','Language','Язык','Idioma'];
  const key='sloop.guide.language';
  const addr=new URL(location.href);
  let stored,portable=location.protocol==='file:';
  try{stored=localStorage.getItem(key)}catch{portable=true}
  const edition=document.documentElement.dataset.edition;
  const choice=edition||addr.searchParams.get('lang');
  const lang=locales.includes(choice)?choice:locales.includes(stored)?stored:'it';
  const index=locales.indexOf(lang);
  document.documentElement.lang=lang;
  function save(value){
    try{localStorage.setItem(key,value)}catch{portable=true}
  }
  if(choice===lang)save(lang);
  function translate(s){
    if(!index||typeof s!=='string')return s;
    const plain=s.trim(),id=plain.replace(/\s+/g,' ');
    const value=guidePhrases[id]?.[index-1];
    return typeof value==='string'?s.replace(plain,()=>value):s;
  }
  translate.lang=lang;
  translate.fields=(rows,keys=['title','text','hint','chapter'])=>{
    if(index)for(const r of rows||[])for(const field of keys){
      if(typeof r[field]==='string')r[field]=translate(r[field]);
    }
  };
  if(index&&!edition){
    document.title=translate(document.title);
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(!node.parentElement.closest('script,style,kbd,svg,[translate=no]'))node.nodeValue=translate(node.nodeValue);
    }
    for(const attr of ['title','placeholder','aria-label','alt','data-keywords']){
      for(const el of document.querySelectorAll('['+attr+']')){
        const raw=el.getAttribute(attr),value=translate(raw);
        if(raw!==value)el.setAttribute(attr,attr==='data-keywords'?raw+' '+value:value);
      }
    }
  }
  const menu=document.querySelector('.returnMenu');
  if(index&&menu&&document.documentElement.hasAttribute('data-localized-menu')){
    menu.href=lang+'.html';
  }
  const header=document.querySelector('header .wrap');
  const picker=document.createElement('label');
  picker.className='languagePicker';
  picker.title=labels[index];
  picker.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/></svg><b aria-hidden="true">'+lang.toUpperCase()+'</b><select id="language"></select>';
  const select=picker.querySelector('select');
  select.setAttribute('aria-label',labels[index]);
  names.forEach((name,i)=>{
    const option=new Option(name,locales[i],i===index,i===index);
    option.lang=locales[i];select.add(option);
  });
  if(header.classList.contains('menuHead'))header.append(picker);
  else {
    const brand=header.querySelector('.brand'),identity=document.createElement('div');
    identity.className='identity';
    brand.before(identity);
    identity.append(brand,picker);
  }
  select.addEventListener('keydown',event=>event.stopPropagation());
  select.onchange=()=>{
    save(select.value);
    const target=new URL(location.href);
    if(document.documentElement.hasAttribute('data-static')){
      target.pathname=target.pathname.replace(/[^/]*$/,select.value==='it'?'index.html':select.value+'.html');
      target.searchParams.delete('lang');
    }else target.searchParams.set('lang',select.value);
    location.replace(target.href);
  };
  // Standalone file:// pages can have separate storage areas.
  if(portable&&index)document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(!a||!/^[-a-z]+\.html(?:[?#]|$)/.test(a.getAttribute('href')))return;
    const to=new URL(a.href);
    if(to.searchParams.has('lang')||/\/(en|ru|es)\.html$/.test(to.pathname))return;
    to.searchParams.set('lang',lang);
    a.href=to.href;
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted&&!addr.searchParams.has('lang')&&!portable){
      try{if((localStorage.getItem(key)||'it')!==lang)location.reload()}catch{}
    }
  });
  return translate;
})();
