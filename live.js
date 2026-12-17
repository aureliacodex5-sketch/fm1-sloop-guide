'use strict';
(()=>{
  const names=[i18n('Basso'),i18n('Lead 2'),i18n('Lead 1'),i18n('Batteria')],tones=['#2374b9','#088458','#aa6e00','#d34b16'];
  const letters=[...'ABCD'],parts=[i18n('Batteria'),i18n('Pizzicato e basso'),i18n('Lead 1'),i18n('Due lead')];
  const routes=['tracce','sezioni','salva','carica','salva-file','carica-file'];
  const pages={tracce:i18n('GLO · Mixer'),sezioni:i18n('SAVE · Sezioni'),salva:i18n('Salva'),carica:i18n('Carica')};
  const modal=$('#details'),canvas=$('#panel'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const current=()=>lesson[index],isMix=()=>mode==='tracce',isBank=()=>mode==='sezioni';
  let mode='',lesson=[],index=0,slot=3,mask=15,solo=0;
  let playing=false,active=3,pending=-1,tick=-1,animation,screen,gesture;
  const heard=()=>mask&(solo||15);
  const values=lead2Patch.read(location.search),globals=night.globals.slice(),localFx=[];
  if(values){
    const q=lead2Patch.query(values);
    $('#backSong').href='night.html'+q+'#lead-2';
    $('#fxLink').href=$('.fxPath').href='avanzato.html'+q;
    $('#edition').textContent='120 BPM · FX B';
    lead2Params.forEach(({globalFx,id},i)=>{
      if(globalFx)globals[id]=values[i];
      else localFx.push([id,values[i]]);
    });
  }
  // Each performance loop is an aligned set of complete bars from the FM-1 file.
  const full=[];
  const ranges=letters.map(key=>{
    const from=full.length*8;
    full.push(...touchSong.slots[key]);
    return {from,to:full.length*8};
  });
  const beatLights=Array.from({length:8},()=>$('#clock').appendChild(document.createElement('span')));
  const engine=songAudio({full,compact:full,tracks:night.tracks,globals,localFx},n=>{
    if(!playing||!Number.isInteger(n)||n<0)return;
    const i=ranges.findIndex(r=>n>=r.from&&n<r.to);
    if(i<0)return;
    if(i===pending&&n===ranges[i].from)pending=-1;
    active=i;
    tick=n-ranges[i].from;
    transport();
  },()=>{playing=false;pending=-1;$('#error').hidden=false;transport()});
  function transport(){
    $('#play').setAttribute('aria-pressed',playing);
    $('#play').innerHTML=playing?icon('stop')+i18n('Ferma'):icon('play')+i18n('Suona');
    const enabled=names.filter((_,k)=>heard()&(1<<k));
    const label=enabled.length===1?enabled[0]:enabled.length+i18n(' tracce');
    $('#now').textContent=isMix()?'D · '+(enabled.length?label:i18n('Silenzio')):
      pending<0?letters[active]+' · '+parts[active]:letters[active]+' → '+letters[pending]+i18n(' alla prossima battuta');
    const bars=(ranges[active].to-ranges[active].from)/8;
    $('#bar').textContent=playing?i18n('Batt. ')+(1+(tick>>3))+' / '+bars:bars===1?i18n('1 battuta'):bars+i18n(' battute');
    beatLights.forEach((s,i)=>s.className=!playing?'':i===(tick&7)?'beat':i<(tick&7)?'past':'');
    $('#clock').dataset.tick=playing?tick:-1;
    $('#audioRow').dataset.section=letters[active];
    $('#audioRow').dataset.pending=letters[pending]||'';
    $$('#banks button').forEach((el,i)=>{
      el.classList.toggle('playing',isBank()&&playing&&active===i);
      el.classList.toggle('pending',isBank()&&pending===i);
    });
  }
  function stop(){
    if(playing)engine({run:false});
    playing=false;pending=-1;active=isBank()?index:3;tick=0;
    transport();
  }
  function play(){
    if(!isMix()&&!isBank())return;
    if(playing)return stop();
    $('#error').hidden=true;
    playing=true;active=isBank()?index:3;tick=0;
    const range=ranges[active];
    engine({seek:range.from,...range,loop:true,run:true,bpm:120,mask:heard()});
    transport();
  }
  $('#play').onclick=play;
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  // Combine the captured mute row and solo row. Messages on the SAVE layer
  // are separate frames from the same SLOOP host fixture.
  const mixSheet=new Image(),bankSheet=new Image(),large=$('#large'),ctx=large.getContext('2d');
  function paintLCD(){
    const bank=liveLCD.tiles.indexOf(screen),isNative=bank>=0;
    const sheet=isNative?bankSheet:mixSheet;
    if(!sheet.naturalWidth)return;
    const id=isNative?bank:night.tiles[screen],cols=isNative?5:night.cols;
    if(id==null)throw Error(i18n('Display mancante ')+screen);
    ctx.drawImage(sheet,id%cols*240,Math.floor(id/cols)*240,240,240,0,0,240,240);
    if(screen.startsWith('mix')&&solo){
      const other=night.tiles['solo'+solo];
      ctx.drawImage(sheet,other%cols*240,Math.floor(other/cols)*240+78,240,35,0,78,240,35);
    }
  }
  function draw(t,p){
    paintLCD();
    const display={frame:()=>({id:screen,offset:gesture.hold?keyMotion.hold:0,p,track:2,bpm:120}),
      draw:(c,id,x,y,size)=>c.drawImage(large,x,y,size,size)};
    panel.draw({cues:[gesture],display},1,-1,0,t);
  }
  function animate(cue=gesture,id=screen){
    gesture=cue;screen=id;cancelAnimationFrame(animation);
    const duration=(cue.hold?keyMotion.hold:0)+keyMotion.period;
    const start=performance.now();
    function frame(time){
      const t=reduced.matches?duration:Math.min(duration,Math.max(0,(time-start)/1000));
      draw(t,t/duration);
      if(t<duration)animation=requestAnimationFrame(frame);
    }
    frame(start);
  }
  mixSheet.onload=bankSheet.onload=()=>draw(2,1);
  mixSheet.src=night.src;bankSheet.src=liveLCD.src;
  document.fonts.ready.then(()=>{panel.background();draw(2,1)});
  $('#again').onclick=()=>animate();
  function open(id,title){
    $$('#details section').forEach(s=>s.hidden=s.id!==id);
    $('#modalHeading').textContent=title;
    if(id==='readout'){
      paintLCD();
      $('#caption').textContent=screen.startsWith('mix')?$('#mixStatus').textContent:
        screen.startsWith('empty')?i18n('Questa sezione è vuota. Scegline un’altra.'):current().title+i18n(' · Esempio dal simulatore SLOOP 2.8.5');
    }
    modal.showModal();modal.scrollTop=0;
  }
  $('#screens').onclick=()=>open('readout',i18n('Display FM-1'));
  $('#helpBtn').onclick=()=>open('rescue',i18n('Se qualcosa non torna'));
  $('#close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  function zoom(){
    const big=document.body.classList.toggle('enlarged');
    button($('#zoom'),big?i18n('Chiudi ingrandimento'):i18n('Ingrandisci il pannello'),big?'close':'expand');
    for(const node of $$('header,.lesson,.console,footer,.context'))node.inert=big;
    $('#zoom').focus({preventScroll:true});
  }
  $('#zoom').onclick=zoom;

  $('#channels').innerHTML=names.map((name,i)=>
    '<div class="strip" style="--tone:'+tones[i]+'"><div class="status"><strong>T'+(i+1)+' · '+name+'</strong><span></span></div>'+
    '<button data-pad="'+(i+1)+'" aria-label="Mute '+name+'"><kbd>'+(i+1)+'</kbd>Mute</button>'+
    '<button data-pad="'+(i+5)+'" aria-label="Solo '+name+'"><kbd>'+(i+5)+'</kbd>Solo</button></div>').join('');
  function mixer(){
    const sound=heard();
    if(playing)engine({mask:sound});
    $('#channels').dataset.mask=sound;
    transport();
    $$('.strip').forEach((row,i)=>{
      const bit=1<<i;
      row.querySelector('span').textContent=!(mask&bit)?i18n('Muto'):sound&bit?i18n('On'):i18n('Escluso');
      row.classList.toggle('quiet',!(sound&bit));
      const [m,s]=row.querySelectorAll('button');
      m.setAttribute('aria-pressed',!(mask&bit));
      s.setAttribute('aria-pressed',!!(solo&bit));
    });
    const lit=names.filter((name,i)=>sound&(1<<i));
    $('#mixStatus').textContent=lit.length?i18n('Nel mix · ')+lit.join(' + '):i18n('Silenzio. Controlla MUTE e SOLO oppure riattiva tutte.');
    $('#reset').disabled=mask===15&&!solo;
    $('#guided').hidden=mask===(current().mask??15)&&solo===(current().solo??0);
  }
  function key(n){
    if(isBank()&&n<=4)return select(n-1);
    if(!isMix()||n<1||n>8)return;
    if(n<=4)mask^=1<<(n-1);
    else solo^=1<<(n-5);
    mixer();
    animate(combo('','GLO',n),'mix'+(15^mask));
  }
  $$('[data-pad]').forEach(b=>b.onclick=()=>key(+b.dataset.pad));
  $('#reset').onclick=()=>{
    mask=15;solo=0;mixer();
    animate({hold:'GLO',keys:[]},'mix0');
  };
  $('#guided').onclick=()=>select(index);
  function hit(e){
    const id=panel.hit(e,[1,2,3,4,5,6,7,8,'OCT−']);
    if(id==='LCD')return $('#screens').onclick;
    if(id==='PLAY'&&(isBank()||isMix()))return play;
    if(typeof id==='number'&&(isMix()||(isBank()&&id<=4)))return ()=>key(id);
    if(id&&(id===gesture.hold||gesture.keys.includes(id)))return ()=>animate();
  }
  canvas.onpointermove=e=>canvas.style.cursor=hit(e)?'pointer':'';
  canvas.onclick=e=>hit(e)?.();

  function chooseSlot(i){
    slot=i;
    lesson=liveLessons(mode,slot);
    select(index);
  }
  $('#slots').innerHTML=letters.map(l=>i18n('<button aria-label="Sezione ')+l+'">'+l+'</button>').join('');
  $$('#slots button').forEach((b,i)=>b.onclick=()=>chooseSlot(i));
  function reference(){
    const saving=mode==='salva';
    $('#cueSheet').hidden=!isBank();
    $('#refTitle').textContent=isBank()?i18n('Suona le sezioni'):saving?i18n('Salva il giro'):i18n('Carica un giro');
    $('#refHelp').textContent=isBank()?i18n('Scegli una sezione. A musica ferma parte con Suona. Durante il giro cambia al prossimo inizio di battuta.'):
      i18n('Scegli una lettera per vedere il gesto. I nomi si riferiscono al file di Touch in the Night.');
    $('#bankHint').textContent=isBank()?i18n('Rilascia SAVE fra due richiami. Con più tocchi durante la stessa pressione avvii una catena.'):
      saving?i18n('Tieni SAVE e usa 5–8 per scrivere. Se appare AGAIN, aspetta più di tre secondi per annullare.'):i18n('Tieni SAVE e usa 1–4 per leggere. Il richiamo da fermo sostituisce il giro di lavoro.');
    $('#banks').innerHTML=letters.map((l,i)=>'<button style="--tone:'+tones[i]+'"><span>'+l+'</span><strong>'+parts[i]+'</strong>'+
      '<small>SAVE + '+(i+(saving?5:1))+'</small></button>').join('');
    $$('#banks button').forEach((b,i)=>b.onclick=()=>isBank()?select(i):chooseSlot(i));
  }
  function select(n,scroll=false){
    index=n;
    const step=current(),file=mode.endsWith('-file');
    const base=mode.split('-')[0];
    mask=step.mask??15;solo=step.solo??0;
    $('#category').textContent=file?pages[base]+' · USB':pages[base];
    $('#count').textContent=i18n('PASSO ')+(index+1)+' / '+lesson.length;
    $('#title').textContent=step.title;
    $('#hint').textContent=step.hint;
    const action=step.gesture;
    $('#actions').innerHTML='<li><button>'+icon(step.editor?'external':action.hold?'keys':'turn')+'<span>'+markup(action.text)+'</span></button></li>';
    const actionBtn=$('#actions button');
    for(const k of $$('#actions kbd'))k.className=k.textContent===action.hold?'hold':'lit';
    actionBtn.onclick=()=>step.editor?$('#computer').scrollIntoView({block:'center'}):isMix()?select(index):animate(action,step.screen);
    $('#tip').innerHTML=markup(step.tip);
    $('#tip').classList.toggle('warning',!!step.warn);
    const q=$('#quick');
    q.replaceChildren();
    if(step.go){
      const btn=document.createElement('button');
      btn.innerHTML=step.link+icon('right');
      btn.onclick=()=>{
        if(step.go==='carica')slot=3;
        go(step.go,step.go==='sezioni'?slot:0);
      };
      q.append(btn);
    }else if(isMix()&&n===3){
      q.innerHTML=i18n('<a href="night-intro.html#passo-59">FAT LEAD · Imposta GATE 55% ')+icon('right')+'</a>';
    }else if(mode==='carica'&&index===2){
      q.innerHTML=i18n('<button>Vedi EMPTY ')+letters[slot]+' '+icon('lcd')+'</button>';
      q.firstChild.onclick=()=>{
        animate(action,'empty'+letters[slot]);$('#screens').click();
        modal.addEventListener('close',()=>animate(action,step.screen),{once:true});
      };
    }else if(step.editor){
      q.append($('.usbLinks a').cloneNode(true));
    }
    $('#prev').disabled=index===0;
    $('#next').innerHTML=(index<lesson.length-1?i18n('Avanti'):{tracce:i18n('Sezioni'),sezioni:i18n('Salva'),salva:i18n('Carica'),carica:i18n('Suona live'),'salva-file':i18n('Carica file'),'carica-file':i18n('Vai al brano')}[mode])+icon('right');
    for(const b of $$('#slots button,#banks button')){
      b.setAttribute('aria-pressed',Array.from(b.parentElement.children).indexOf(b)===(isBank()?n:slot));
    }
    if(isBank()){
      if(playing){pending=n;engine({queue:ranges[n]})}
      else active=n;
    }else if(isMix())mixer();
    transport();
    animate(action,step.screen);
    if(scroll&&!document.body.classList.contains('enlarged')&&$('.stage').getBoundingClientRect().top<-10)
      $('.stage').scrollIntoView({block:'start'});
  }
  function go(page,n=0){
    if(!routes.includes(page))page='tracce';
    if(document.body.classList.contains('enlarged'))zoom();
    stop();
    mode=page;
    const base=mode.split('-')[0],file=mode.endsWith('-file');
    lesson=liveLessons(mode,slot);
    $$('[data-go]').forEach(b=>b.setAttribute('aria-current',b.dataset.go===base?'page':'false'));
    $$('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scope===(file?'file':'loop')));
    $('#mixer').hidden=!isMix();
    $('#computer').hidden=!file;
    $('#reference').hidden=isMix()||file;
    $('#audioRow').hidden=!isMix()&&!isBank();
    $('#scope').hidden=isMix()||isBank();
    $('#slots').hidden=file||$('#scope').hidden;
    $('#error').hidden=true;
    if(!$('#reference').hidden)reference();
    if(location.hash!=='#'+page)history.replaceState(null,'','#'+page);
    select(n,true);
  }
  $$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  $$('[data-scope]').forEach(b=>b.onclick=()=>go(mode.split('-')[0]+(b.dataset.scope==='file'?'-file':'')));
  $('#prev').onclick=()=>select(Math.max(0,index-1),true);
  $('#next').onclick=()=>{
    if(index<lesson.length-1)return select(index+1,true);
    if(mode==='carica-file'){location.href='night.html'+(values?lead2Patch.query(values):'')+'#fm1';return}
    go({tracce:'sezioni',sezioni:'salva',salva:'carica',carica:'tracce','salva-file':'carica-file'}[mode]);
  };
  window.addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.key==='Escape'&&document.body.classList.contains('enlarged'))zoom();
    if(e.key==='ArrowRight')$('#next').click();
    if(e.key==='ArrowLeft')$('#prev').click();
    if(e.key===' '&&e.target===document.body){e.preventDefault();play()}
    if(/^[1-8]$/.test(e.key))key(+e.key);
  });
  window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
  go(location.hash.slice(1));
})();
