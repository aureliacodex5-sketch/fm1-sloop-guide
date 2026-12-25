'use strict';
(()=>{
  const {steps,groups,bpm,changes}=study;
  const copy=[
    ['Tempo','Due battute, una mano',
     'Premi **Ascolta** per sentire il risultato. Sul tuo FM-1 vai su **TRACKS** con [HOME] e gira [SELECT] fino a **119 BPM**.',
     'Parti da un loop vuoto e fermo. Salva prima quello a cui stai lavorando.'],
    ['Preset','Scegli FAT LEAD',
     'Gira [ALGORITHM] fino a **T3**, poi [PRESETS] verso destra fino a **FAT LEAD** di ANALOG.',
     'Lascia l’ottava a 0. Tieni premuto il bianco [7] per sentire il Mi di partenza.'],
    ['ARP','Fai ripetere il Mi',
     'Tocca [ARP]. Su **ARP 1/2** gira [KNOB 1] a destra fino a **REPEA** e [KNOB 2] a sinistra fino a **1/8**.',
     'REPEA è REPEAT sul display. Tieni premuto [7] e conta quattro colpi. Puoi suonare con PLAY fermo.'],
    ['GATE','Lascia un piccolo stacco',
     'Resta su **ARP 1/2** e gira [KNOB 4] a destra fino a **GATE 90%**. Prova di nuovo [7].',
     'Alterna FAT LEAD e Questo passo. Il Mi ora occupa quasi tutto l’ottavo. Devi ancora sentire quattro attacchi.'],
    ['Oscillatori','Passa all’onda quadra',
     'Tocca [EDIT]. Su **OSC 1/5** gira [KNOB 1] a destra da **SAW** a **SQR**. Con [KNOB 2] scendi a **DTN 0 ct**.',
     'L’onda quadra dà al riff quel timbro nasale. Con i due oscillatori accordati, le ripetizioni sono più uniformi.'],
    ['Inviluppo','Taglia la coda',
     'Tocca [ENV]. Su **ENV 1/2** gira [KNOB 4] a sinistra fino a **REL 3.7 ms**.',
     'Ascolta lo spazio fra i quattro Mi. GATE decide quando lasciare la nota, REL quanto dura il suono dopo il rilascio.'],
    ['Effetti','Allarga il synth',
     'Tocca [FX]. Su **FX 1/7** porta [KNOB 2] a **CHO 50%**, [KNOB 3] a **DLY 8%** e [KNOB 4] a **REV 6%**.',
     'Prova in cuffia. Il chorus allarga il suono. L’eco e il riverbero restano bassi per lasciare nitido il cambio di nota.'],
    ['Riff','Segui i cinque cambi',
     'Tocca [ARP] e lascia PLAY fermo. Tieni [7] per **4** colpi, [N7] per **4**, [N5] per **3**, [10] per **4** e [N7] per **1**.',
     'N indica un tasto nero. Il La entra già al passo 12. Prova a 90 BPM, poi torna a 119. Per finire, riporta MODE su OFF con KNOB 1.']
  ].map(row=>row.map(i18n));
  const controls=changes.filter(c=>c.id!==17&&c.id!==18);
  const gate=controls.find(c=>c.label==='GATE');
  controls.push({...gate,id:32}); // mirror the ARP gate on the browser sequence
  const sequence=groups.flatMap((g,i)=>Array.from({length:g.count},(_,pulse)=>({i,pulse})));
  const last=steps.length-1, motion=matchMedia('(prefers-reduced-motion: reduce)');
  const sheet=new Image(),zoom=$('#zoomLCD'),big=$('#bigScreen').getContext('2d');
  const chapter=$('#chapter'),scrub=$('#scrub'),canvas=$('#panel');
  let current=0,tone='after',running=false,slow=false,held=-1,beat=-1,frame=0,screen=0;
  const audio=leadAudio(position,()=>{
    $('#audioError').hidden=false;
    stop();
  },{...study,controls});
  const tempo=()=>slow?90:bpm;
  const follow=()=>current===0||current===last;
  function sync(){
    const values=controls.map(c=>tone==='after'||(tone==='step'&&current>=c.step)?c.target:c.base);
    audio({run:running||held>=0,note:groups[held]?.note,values,mask:4,bpm:tempo()});
    const play=$('#play');
    play.innerHTML=running?icon('stop')+i18n('Ferma'):icon('play')+i18n('Ascolta');
    play.setAttribute('aria-pressed',running);
    $('#tempo').innerHTML=icon('tempo')+(slow?bpm:90)+' BPM';
    $('#tempo').setAttribute('aria-pressed',slow);
    $('#meter').textContent=tempo()+' BPM · 1/8';
    for(const btn of $$('[data-tone]')){
      btn.setAttribute('aria-pressed',tone===btn.dataset.tone);
      btn.classList.toggle('playing',tone===btn.dataset.tone&&(running||held>=0));
    }
  }
  function stop(){
    running=false;held=-1;position(-1);sync();animate();
  }
  function listen(sound){
    $('#audioError').hidden=true;
    const manual=held>=0;
    if(!running)position(-1);
    held=-1;running=true;tone=sound;
    sync();
    if(manual||follow())animate();
  }
  function toggle(){if(running)stop();else listen(tone)}
  function hold(i){
    if(held===i)return;
    $('#audioError').hidden=true;
    held=i;running=false;position(-1);sync();
    cancelAnimationFrame(frame);
    lightKey(groups[i].key);
  }
  const release=()=>{if(held>=0)stop()};
  function tile(ctx,id,x,y,size){
    if(sheet.naturalWidth)ctx.drawImage(sheet,id%5*240,Math.floor(id/5)*240,240,240,x,y,size,size);
  }
  function draw(cue,t=1,p=1){
    screen=cue.screen;
    const display={frame:()=>({id:screen,p,offset:0,track:screen<2?1:3,bpm:screen?bpm:90}),draw:tile};
    panel.draw({cues:[cue],display},current,-1,0,t);
    if(zoom.open)tile(big,screen,0,0,240);
    const target=cue.knob||cue.hold||cue.keys[0];
    canvas.dataset.key=target??'';
    for(const k of $$('#instruction kbd'))k.classList.toggle('lit',k.textContent===String(target));
  }
  function lightKey(key){
    draw({keys:[],hold:key,screen:steps[held>=0||current===0?last:current].at(-1).screen});
  }
  function animate(force=false){
    cancelAnimationFrame(frame);
    if(held>=0)return lightKey(groups[held].key);
    if(!running)position(-1);
    if(running&&follow()&&beat>=0)return lightKey(groups[sequence[beat].i].key);
    const cues=steps[current],start=performance.now();
    function tick(now){
      const elapsed=motion.matches&&!force?cues.length:Math.max(0,(now-start)/1050);
      const n=Math.min(Math.floor(elapsed),cues.length-1);
      draw(cues[n],elapsed-n,Math.min(1,elapsed-n));
      if(elapsed<cues.length)frame=requestAnimationFrame(tick);
      else if(current===last&&!running&&force){
        const previewStart=performance.now();
        function rehearse(now){
          const n=Math.floor((now-previewStart)*tempo()/30000);
          if(n>=sequence.length){position(-1);draw(cues.at(-1));return}
          if(n!==beat){position(n);lightKey(groups[sequence[n].i].key)}
          frame=requestAnimationFrame(rehearse);
        }
        frame=requestAnimationFrame(rehearse);
      }
    }
    tick(start);
  }
  function position(step){
    beat=step;
    const group=sequence[step];
    pads.forEach((pad,i)=>{
      const active=held===i||i===group?.i;
      pad.classList.toggle('active',active);
      pad.querySelectorAll('i').forEach((el,j)=>el.classList.toggle('now',active&&j===group?.pulse));
    });
    if(running&&follow()&&group){
      cancelAnimationFrame(frame);
      lightKey(groups[group.i].key);
    }
  }
  // The repeated G# has two different lengths. Give each occurrence its
  // own pad so the last eighth is visible even on narrow screens.
  const pitches={64:i18n('Mi4'),68:i18n('Sol♯4'),63:i18n('Re♯4'),69:i18n('La4')};
  const pads=groups.map(({note,count,key},i)=>{
    const pad=document.createElement('button');
    pad.innerHTML='<b>'+pitches[note]+'</b><span><kbd>'+key+'</kbd> × '+count+'</span><div>'+'<i></i>'.repeat(count)+'</div>';
    pad.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      pad.setPointerCapture(e.pointerId);hold(i);
    };
    pad.onpointermove=e=>{
      if(!pad.hasPointerCapture(e.pointerId))return;
      const j=pads.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('button'));
      if(j>=0)hold(j);
    };
    pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(e.isPrimary)release()};
    pad.oncontextmenu=e=>e.preventDefault();
    pad.onkeydown=e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)hold(i)}
    };
    pad.onkeyup=e=>{if(e.key===' '||e.key==='Enter')release()};
    pad.onblur=release;
    $('#pads').append(pad);
    return pad;
  });
  function show(){
    if(held>=0)release();
    if(!running)position(-1);
    current=Math.min(last,Math.max(0,Number(location.hash.match(/^#passo-(\d+)$/)?.[1]||1)-1));
    tone=current===0||current===last?'after':'step';
    const [,title,body,hint]=copy[current];
    document.body.classList.toggle('perform',current===last);
    chapter.selectedIndex=current;scrub.value=current+1;
    scrub.style.setProperty('--played',(current/last*100)+'%');
    $('#counter').textContent=i18n('Passo')+' '+(current+1)+' / '+steps.length;
    $('#topic').textContent=current===0?'119 BPM · 1/8':'T3 · FAT LEAD';
    $('#stepName').textContent=title;
    $('#instruction').innerHTML=markup(body);
    $('#tip').innerHTML=markup(hint);
    $('#resetHelp').hidden=current!==0;
    $('#prev').disabled=current===0;
    $('#next').innerHTML=current===last?i18n('Torna all’inizio')+icon('replay'):i18n('Avanti')+icon('right');
    sync();animate();
  }
  function go(n){
    history.replaceState(null,'','#passo-'+(n+1));
    show();
  }
  copy.forEach(([name],i)=>chapter.add(new Option(pad(i+1)+' · '+name,i)));
  chapter.onchange=()=>go(chapter.selectedIndex);
  scrub.max=steps.length;scrub.oninput=()=>go(+scrub.value-1);
  $('#play').onclick=toggle;
  $('#tempo').onclick=()=>{slow=!slow;sync()};
  for(const btn of $$('[data-tone]'))btn.onclick=()=>listen(btn.dataset.tone);
  $('#prev').onclick=()=>go(current-1);
  $('#next').onclick=()=>go((current+1)%steps.length);
  $('#replay').onclick=()=>{if(current===last&&running)stop();animate(true)};
  $('#screen').onclick=()=>{tile(big,screen,0,0,240);zoom.showModal()};
  $('#closeLCD').onclick=()=>zoom.close();
  zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
  canvas.onclick=e=>{
    const key=panel.hit(e,[]);
    if(key==='LCD')$('#screen').click();
    else if(key==='PLAY')toggle();
    else animate(true);
  };
  document.addEventListener('keydown',e=>{
    if(zoom.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input'))return;
    if(e.key==='ArrowRight'&&current<last)go(current+1);
    else if(e.key==='ArrowLeft'&&current)go(current-1);
    else if(e.code==='Space'&&!e.target.closest('button,a,summary'))toggle();
    else return;
    e.preventDefault();
  });
  window.addEventListener('blur',release);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('hashchange',show);
  sheet.onload=()=>animate();
  sheet.src=$('#atlas').href;
  document.fonts.ready.then(()=>{panel.background();animate()});
  show();
})();
