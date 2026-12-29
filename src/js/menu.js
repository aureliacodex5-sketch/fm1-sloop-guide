'use strict';
(()=>{
  const input=$('#search'),filters=$$('.filters button'),resume=$('#resume');
  $('.problems').innerHTML=topicLinks('faq.html');
  const problems=$$('.problems a');
  const courses=$$('.course'),guides=$$('.guides a');
  // Content lives in the links, so the entire catalogue works without a server.
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60)).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/ё/g,'е').replace(/♯/g,'#').replace(/\s+/g,' ').trim();
  const terms=new Map([...courses,...problems,...guides].map(a=>[a,normalize([a.dataset.keywords,...Array.from(a.querySelectorAll('h2,h3,p,.level'),n=>n.textContent)].join(' '))]));
  // Share one audio element. The home never loads the synth or audio until a click.
  const clip=new Audio();
  let active;
  function reset(){
    if(!active)return;
    clip.pause();
    button(active,i18n('Ascolta')+' · '+active.dataset.title,'play');
    active=null;
  }
  clip.onended=reset;
  clip.onerror=()=>{
    if(active)active.hidden=true;
    reset();
  };
  window.addEventListener('pagehide',reset);
  for(const el of $$('.preview')){
    el.hidden=false;
    el.dataset.title=el.previousElementSibling.querySelector('h2').textContent;
    button(el,i18n('Ascolta')+' · '+el.dataset.title,'play');
    el.onclick=()=>{
      const stop=active===el;
      reset();
      if(stop)return;
      active=el;
      button(el,i18n('Ferma')+' · '+el.dataset.title,'stop');
      clip.src=el.dataset.audio;
      clip.play().catch(()=>{if(active===el)reset()});
    };
  }
  let category='all';
  function render(){
    const tokens=normalize(input.value).split(' ').filter(Boolean);
    let total=0;
    for(const [a,text] of terms){
      const inGroup=!a.dataset.group||category==='all'||a.dataset.group===category;
      a.hidden=(!tokens.length&&problems.includes(a))||!inGroup||!tokens.every(t=>text.includes(t));
      if(!a.hidden)total++;
    }
    for(const box of $$('.teaser'))box.hidden=box.querySelector('.course').hidden;
    if(active?.parentElement.hidden)reset();
    for(const b of filters)b.setAttribute('aria-pressed',category===b.dataset.filter);
    $('#lezioni').hidden=!courses.some(c=>!c.hidden);
    $('#faqEntry').hidden=!!tokens.length;
    $('#faqResults').hidden=!problems.some(a=>!a.hidden);
    $('#mini-guide').hidden=!guides.some(c=>!c.hidden);
    $('.filters').hidden=!!tokens.length;
    $('.noResults').hidden=total>0;
    $('#clear').hidden=!input.value;
    $('.searchBar kbd').hidden=!!input.value;
    $('#count').textContent=tokens.length?total+(total===1?i18n(' risultato'):i18n(' risultati')):
      guides.filter(a=>!a.hidden).length+i18n(' mini guide');
    resume.hidden=!!tokens.length||!resume.hasAttribute('href');
  }
  function search(){
    category='all';
    render();
  }
  function clear(){
    input.value='';search();input.focus();
  }
  for(const b of filters)b.onclick=()=>{category=b.dataset.filter;render()};
  input.oninput=search;
  $('#clear').onclick=clear;
  $('.noResults button').onclick=clear;
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='SELECT')return;
    if(e.key==='/'&&e.target!==input){e.preventDefault();input.focus()}
    if(e.key==='Escape'&&input.value)clear();
    if(e.key==='Enter'&&e.target===input){
      const results=[...terms.keys()].filter(a=>!a.hidden);
      if(results.length===1)results[0].click();
      else results[0]?.focus();
    }
  });
  const links=$$('nav a[href^="#"]');
  for(const link of links)link.onclick=()=>{input.value='';search()};
  function current(){
    const last=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3;
    const mini=!$('#mini-guide').hidden&&($('#lezioni').hidden||
      $('#mini-guide').getBoundingClientRect().top<=100||(window.scrollY>30&&last));
    for(const a of links){
      if(a.hash===(mini?'#mini-guide':'#lezioni'))a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  // Accept known guide names and numbered steps only, including alternate leads.
  function restore(){
    resume.removeAttribute('href');
    try{
      const data=JSON.parse(localStorage.getItem(resumeKey));
      if(!data)return;
      const {page,step,lead}=data;
      const course=['base.html','intermedio.html','night-intro.html','children.html','smalltown-boy.html','just-dance.html','final-countdown.html','discolabirinto.html'].indexOf(page);
      if(course<0||!Number.isInteger(step)||step<2||step>500)return;
      const variant=course===1&&['arpeggio','intro','modifica'].includes(lead)?'?lead='+lead:'';
      resume.href=page+variant+'#passo-'+step;
      resume.querySelector('span').textContent=courses[course].querySelector('h2').textContent+i18n(' · Passo ')+step;
    }catch{}
  }
  function refresh(){restore();render();current()}
  window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',e=>{if(e.key===resumeKey)refresh()});
  window.addEventListener('scroll',current,{passive:true});
  refresh();
})();
