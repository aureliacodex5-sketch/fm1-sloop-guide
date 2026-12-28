'use strict';
(()=>{
  const topics=new Map(faqTopics.map(([id,,title])=>[id,title]));
  const origin=new URLSearchParams(location.search).get('da');
  if(/^(base|intermedio|lead|night|night-intro|avanzato|live|children|smalltown-boy|just-dance|final-countdown|discolabirinto)\.html([?#].*)?$/.test(origin)){
    const lesson=new URL(origin,location.href);
    if(lesson.searchParams.has('lang')) lesson.searchParams.set('lang',i18n.lang);
    $('#lessonLink').href=lesson.pathname.split('/').pop()+lesson.search+lesson.hash;
    $('#lessonLink').hidden=false;
  }
  $('.problems').innerHTML=topicLinks('');
  const panelCanvas=$('#panel'),detail=$('#detail'),big=$('#bigPanel'),large=$('#large');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sheets=new Map();
  let trail=[],step,animation;
  for(const {tiles,src} of [faqLCD,liveLCD]){
    const image=new Image();
    tiles.forEach((id,i)=>sheets.set(id,{image,x:i%5*240,y:Math.floor(i/5)*240}));
    image.src=src;
  }
  function drawLCD(ctx,id,x,y,size){
    const sheet=sheets.get(id);
    if(sheet.image.naturalWidth)ctx.drawImage(sheet.image,sheet.x,sheet.y,240,240,x,y,size,size);
  }
  function draw(t,p){
    const {cue,screen}=step;
    const id=screen==='play0'?'play'+Math.min(7,Math.floor(p*8)):screen;
    const display={frame:()=>({id,p,offset:cue.hold?keyMotion.hold:0,track:3,bpm:120}),draw:drawLCD};
    panel.draw({cues:[cue],display},1,-1,0,t);
    if(detail.open){
      if(detail.classList.contains('wide'))big.getContext('2d').drawImage(panelCanvas,0,0);
      else drawLCD(large.getContext('2d'),id,0,0,240);
    }
  }
  function animate(){
    cancelAnimationFrame(animation);
    if(!step)return;
    const {cue,screen}=step;
    const duration=screen==='play0'?1.9:cue.knob?1.55:cue.hold?1.5:keyMotion.period;
    const start=performance.now();
    function frame(time){
      const t=reduced.matches?duration:Math.min(duration,Math.max(0,(time-start)/1000));
      draw(t,t/duration);
      if(t<duration)animation=requestAnimationFrame(frame);
    }
    frame(start);
  }
  function zoom(wide){
    detail.classList.toggle('wide',wide);
    $('#detailTitle').textContent=wide?i18n('Pannello FM-1'):i18n('Display di esempio');
    $('#caption').innerHTML=$('#action').innerHTML;
    detail.showModal();
    animate();
  }
  $('#lcd').onclick=()=>zoom(false);
  $('#expand').onclick=()=>zoom(true);
  panelCanvas.onclick=e=>zoom(panel.hit(e,[])!=='LCD');
  $('#close').onclick=()=>detail.close();
  $('#replay').onclick=animate;
  $('#trySound').onclick=()=>{
    if(!sloopAudio.enabled)sloopAudio.setEnabled(true);
    $('#trySound').innerHTML=icon('sound')+i18n('Riprova l’audio');
    sloopAudio.note(1,[0,.45]);
  };
  // Only accept a sequence of answers that can be reached from a real topic.
  // This also keeps a direct URL from skipping the save-before-load question.
  function readTrail(){
    const path=location.hash.slice(1).split('/');
    if(!topics.has(path[0]))return [];
    const result=[path[0]];
    for(const id of path.slice(1)){
      if(!Object.values(faqStepFor(result).answers).includes(id))break;
      result.push(id);
    }
    return result;
  }
  function render(moveFocus=true){
    if(detail.open)detail.close();
    cancelAnimationFrame(animation);
    sloopAudio.stop();
    trail=readTrail();
    const id=trail.at(-1);
    step=faqStepFor(trail);
    $('#choose').hidden=!!step;
    $('#wizard').hidden=!step;
    const topic=topics.get(trail[0]);
    document.title=(topic||i18n('Pronto soccorso'))+i18n(' · FAQ guidate FM-1');
    if(step){
      const {title,cue,hint,link,question,answers,solved}=step;
      $('#topic').textContent=topic;
      $('#wizard').dataset.step=id;
      $('#title').textContent=title;
      $('#counter').classList.toggle('ok',!!solved);
      $('#counter').innerHTML=solved?icon('check')+i18n('Risolto'):question?i18n('Controllo ')+pad(trail.length):i18n('Come proseguire');
      $('#action').innerHTML=markup(cue.text);
      for(const key of $$('#action kbd')){
        if(key.textContent===cue.hold)key.className='hold';
        else if(key.textContent===cue.knob||cue.keys.some(k=>String(k)===key.textContent))key.className='active';
      }
      $('#clue').innerHTML=markup(hint);
      $('#keyLegend').hidden=!cue.hold;
      $('#replay').hidden=!(cue.hold||cue.knob||cue.keys.length);
      panelCanvas.setAttribute('aria-label',i18n('Esempio FM-1. ')+$('#action').textContent);
      $('#audioError').hidden=true;
      $('#trySound').hidden=id!=='browser';
      $('#trySound').innerHTML=icon('sound')+(sloopAudio.enabled?i18n('Prova l’audio'):i18n('Attiva i suoni e prova'));
      $('#related').hidden=!link;
      if(!link)$('#related').removeAttribute('href');
      if(link){
        $('#related').href=link[1];
        $('#related').innerHTML=link[0]+icon('right');
      }
      $('#question').textContent=question;
      const options=Object.entries(answers),compact=options.length>=4&&options.every(([s])=>s.length<=8);
      const box=$('#answers');
      box.classList.toggle('multi',options.length>2);
      box.classList.toggle('compact',compact);
      box.innerHTML=options.map(([label,next])=>'<a href="#'+trail.join('/')+'/'+next+'">'+i18n(label)+
        (options.length>2&&!compact?icon('right'):'')+'</a>').join('');
      if(!options.length){
        box.innerHTML='<a href="#">'+icon('help')+i18n('Tutti i problemi</a>');
        if(!$('#lessonLink').hidden){
          const back=document.createElement('a');
          back.href=$('#lessonLink').href;
          back.textContent=i18n('Torna alla lezione');
          box.prepend(back);
        }
      }
      animate();
    }
    if(moveFocus){
      $(step?'#title':'#faqHeading').focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  $('#restart').onclick=()=>{
    if(trail.length===1)animate();
    else location.hash=trail[0];
  };
  $('#prevCheck').onclick=()=>{location.hash=trail.slice(0,-1).join('/')};
  window.addEventListener('hashchange',()=>render());
  render(false);
  Promise.all([document.fonts.ready,...Array.from(new Set([...sheets.values()].map(s=>s.image)),im=>im.decode())])
    .then(()=>{panel.background();animate()});
})();
