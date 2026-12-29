'use strict';
// Language selection precedes the lessons so labels and search use the same locale.
// Only displayed text is localized. Device codes, links, song files and MIDI stay intact.
const i18n=(()=>{
  const locales=['it','en','ru','es','ja'];
  const names=['Italiano','English','Русский','Español','日本語'];
  const labels=['Lingua','Language','Язык','Idioma','言語'];
  const key='sloop.guide.language';
  const addr=new URL(location.href);
  let stored,portable=location.protocol==='file:';
  try{stored=localStorage.getItem(key)}catch{portable=true}
  const edition=document.documentElement.dataset.edition;
  const choice=edition||addr.searchParams.get('lang');
  function preferredLanguage(saved){
    if(locales.includes(saved))return saved;
    const preferences=navigator.languages?.length?navigator.languages:[navigator.language];
    for(const tag of preferences){
      const code=tag?.toLowerCase().split('-')[0];
      if(locales.includes(code))return code;
    }
    return 'en';
  }
  const explicit=locales.includes(choice);
  const lang=explicit?choice:preferredLanguage(stored);
  const index=locales.indexOf(lang);
  document.documentElement.lang=lang;
  function save(value){
    try{localStorage.setItem(key,value)}catch{portable=true}
  }
  if(explicit)save(lang);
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
  // The shared home is English without JS. Other languages start from the
  // original Italian catalogue, just like the unbuilt, offline guide.
  const source=document.getElementById('menu-source');
  if(source&&lang!=='en'){
    document.title=source.dataset.title;
    document.querySelector('header').replaceWith(source.content.querySelector('header'));
    document.querySelector('main').replaceWith(source.content.querySelector('main'));
  }
  source?.remove();
  if(index&&!edition&&!(source&&lang==='en')){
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
  if(menu&&document.documentElement.hasAttribute('data-localized-menu')&&
      (explicit||locales.includes(stored))){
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
      target.pathname=target.pathname.replace(/[^/]*$/,select.value+'.html');
      target.searchParams.delete('lang');
    }else target.searchParams.set('lang',select.value);
    location.replace(target.href);
  };
  // Standalone file:// pages can have separate storage areas.
  if(portable&&(explicit||locales.includes(stored)))document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(!a||!/^[-a-z]+\.html(?:[?#]|$)/.test(a.getAttribute('href')))return;
    const to=new URL(a.href);
    if(to.searchParams.has('lang')||locales.some(code=>to.pathname.endsWith('/'+code+'.html')))return;
    to.searchParams.set('lang',lang);
    a.href=to.href;
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted&&!explicit&&!portable){
      try{if(preferredLanguage(localStorage.getItem(key))!==lang)location.reload()}catch{}
    }
  });
  return translate;
})();
