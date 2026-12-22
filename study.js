'use strict';
// Each page loads one verified score. Pattern bytes, screen numbers and pad IDs
// are generated together so playback and the written exercise use the same notes.
(()=>{
  const {steps,tracks,presets,masks,bars,play,bpm}=study;
  const piano=study.slug==='children';
  const tuningSteps=steps.filter(s=>s.chapter==='tuning');
  const tuneStart=steps.indexOf(tuningSteps[0]);
  const controls=tuningSteps.filter(s=>s.action==='tweak');
  const inTune=()=>steps[current].chapter==='tuning';
  const names={
    start:i18n('Inizio'),lead:i18n(piano?'Pianoforte':'Riff sincopato'),sound:i18n(piano?'Durate ed effetti':'Il riff di partenza'),
    ...(tuningSteps.length?{tuning:i18n('Il suono del riff')}:{}),
    bass:i18n(piano?'Basso in levare':'Basso in ottave'),pad:i18n('Accordi del pad'),
    drums:i18n('Batteria'),live:i18n('Sezioni A–D')
  };
  const labels=[i18n('Basso'),i18n('Pad'),i18n(piano?'Pianoforte':'Riff'),i18n('Batteria')];
  const high=[1,3,5,8,10,13,15,17,20,22,25];
  const low=[0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26];
  const physical=n=>low.includes(n)?low.indexOf(n)+1:'N'+(high.indexOf(n)+1);
  const pitches='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ');
  const note=n=>pitches[n%12]+(Math.floor(n/12)-1);
  const chapter=$('#chapter'),scrub=$('#scrub'),canvas=$('#panel');
  const sheet=new Image(),zoom=$('#zoomLCD'),big=$('#bigScreen').getContext('2d');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const audible=()=>solo||mask;
  const liveNames=bits=>labels.filter((_,k)=>bits&(1<<k)).join(' + ');
  const audio=leadAudio(position,()=>{
    run=false;introScene=-1;$('#audioError').hidden=false;update();animate();
  },{...study,controls});
  let tone='step';
  // The A/B buttons edit the same voice on the running clock. Up to the
  // chosen step, each knob uses the real value captured by the simulator.
  function patch(){
    const at=inTune()?tone:piano?'after':'before';
    return controls.map(c=>at==='after'||(at==='step'&&steps.indexOf(c)<=current)?c.value:c.base);
  }
  function compare(){
    if(!controls.length)return;
    $('#compare').hidden=!inTune()||introScene>=0;
    $('#openTune').hidden=inTune();
    if(!inTune())return;
    for(const b of $$('[data-tone]')){
      const active=b.dataset.tone===tone;
      b.setAttribute('aria-pressed',active);
      b.classList.toggle('playing',active&&run);
      b.querySelector('svg')?.remove();
      b.insertAdjacentHTML('afterbegin',icon(active&&run?'stop':'play'));
    }
    $('#fullMix').setAttribute('aria-pressed',audible()===15);
  }
  if(controls.length){
    for(const b of $$('[data-tone]'))b.onclick=()=>{
      const stop=run&&tone===b.dataset.tone&&!!(audible()&4);
      tone=b.dataset.tone;
      if(!(audible()&4)){mask=15;solo=4}
      if(stop||!run)toggle();else update();
    };
    $('#fullMix').onclick=()=>{solo=audible()===15?4:0;mask=15;update()};
  }
  let current=0,mask=15,solo=0,run=false,slow=false,beat=-1,frame,override,screen=0;
  let introScene=-1;
  const introButton=$('#introPlay');
  const stages=$$('#buildUp li');
  function describe(s){
    const {action,value:v,keys,track}=s;
    const letter='ABCD'[v];
    const page=s.pages>1?i18n('Pagina')+' '+s.page+'/'+s.pages:'';
    const group=keys.map(k=>'['+k+']').join(s.simultaneous?' + ':' → ');
    const txt=(str,x=v)=>i18n(str).replace('{x}',x).replace('{s}',letter).replace('{k}',s.knob);
    const setting=x=>txt('Gira [{k}] fino a **{x}**.',x);
    const scope=(track===2?i18n('Gli accordi devono stare dietro alla melodia.'):
      i18n(piano?'Lascia respirare il piano. L’eco riempirà le pause.':'Ascolta la pausa prima dell’ultima nota di ogni battuta.'));
    const rhythm=txt(v===7?'Ogni tasto copre una battuta intera.':'Otto passi per battuta, due battute per pagina.');
    const patternInfo=txt(piano?'Il piano copre otto battute. Basso e pad ripetono due volte lo stesso giro di quattro.':
      'Il basso alterna due ottave. Il riff entra dopo la prima cassa di ogni battuta.');
    let title,body,tip;
    switch(action){
      case 'start':
        title=i18n('Un giro nuovo');
        body=txt('Salva il brano precedente. Parti da un loop vuoto e fermo con OCT 0. Tocca [HOME] per vedere **TRACKS**.');
        if(!piano){
          tip=txt('Ascolta l’intro. Ogni quattro battute entra una traccia. Dopo la batteria il giro si ferma prima della strofa.');
          break;
        }
        tip=txt('Per un brano nuovo, esporta prima il vecchio via USB. NEW svuota il loop e conserva le sezioni A–D.');
        break;
      case 'tempo':
        title=v+' BPM';body=txt('Gira [SELECT] fino a **{x} BPM**.');tip=patternInfo;break;
      case 'track':
        title=names[s.chapter];body=txt('Gira [ALGORITHM] fino a selezionare **T{x}**.');
        tip='T'+track+' · '+presets[track-1];break;
      case 'preset':
        title=v;body=txt('Su TRACKS, gira [PRESETS] fino a **{x}**.');
        if(!piano&&track===1){
          tip=txt('Cerca SAW BASS nella famiglia ANALOG. Con S sulla riga T1 puoi ascoltare il basso da solo.');
          break;
        }
        tip=txt('Controlla il nome sulla riga evidenziata.');break;
      case 'oct':
        title='OCT '+(s.octave===-1?'−1':s.octave===0?'0':v>0?'+1':'0');body=txt('Tocca [{x}] una volta.',keys[0]);
        if(track===1){
          tip=txt(s.octave===-1?'Scendi di un’ottava per la seconda pagina. Il Fa deve essere più grave del Si♭.':'Torna a OCT 0 per il pad. Le ultime due battute del basso restano gravi.');
          break;
        }
        tip=txt(v>0?'Ora puoi suonare le note alte del tema.':'Le note già scritte restano alla stessa altezza.');break;
      case 'length':
        title='STEPS · '+v;body=txt('Da TRACKS gira [KNOB 3] fino a **STEPS {x}**.');
        tip='T'+track+' · '+presets[track-1];break;
      case 'div':
        title='DIV · '+(v===1?'1/8':'1BAR');
        body=txt('Tieni [SEQ] e gira [KNOB 2] fino a **DIV {x}**. Rilascia [SEQ].',v===1?'1/8':'1BAR');
        tip=rhythm;break;
      case 'page':
        title=page;body=txt('Tieni [SEQ], tocca [{x}] e lascia [SEQ].',keys[0]);
        tip=txt('Conta i tasti neri da sinistra. Ora i tasti 1–16 scrivono i passi **{x}**.',(v*16-15)+'–'+v*16);
        break;
      case 'note':case 'write':
        title=track===4?({0:i18n('Cassa'),4:i18n('Rullante'),6:'Clap',7:'Hi-hat'})[s.notes[0]]:s.notes.map(note).join(' + ');
        if(action==='note'){
          body=txt(s.simultaneous?'Premi insieme {x}, poi rilascia tutti i tasti.':'Tocca {x} e rilascia subito.',group);
          tip=txt('Per ora lascia SEQ libero. N indica un tasto nero, contato da sinistra.');
        }else{
          body=txt('Tieni [SEQ] e tocca {x}. Poi lascia [SEQ].',group);
          tip=!piano&&track===3&&s.page===2&&s.notes[0]===75?txt('La quarta battuta ripete la prima. Lascia libero il passo 31 (tasto 15) prima dell’ultimo Mi♭.'):
            txt('Usa i numeri della fila bianca. Sul display corrispondono ai passi {x}.',keys.map(k=>k+(s.page-1)*16).join(', '));
        }
        break;
      case 'notes':
        title='NOTES';body=txt('Tocca [SEQ]. Con [SELECT] vai a **NOTES** se necessario.');break;
      case 'cursor':
        title='NOTE · '+v;body=txt('Gira [KNOB 1] fino alla nota del passo **{x}**.',v+'/'+tracks[track-1].pattern.length);break;
      case 'span':
        title='NOTE '+s.pos+' · LEN '+v;body=txt('Gira [KNOB 3] fino a **LEN {x}**.');
        tip=txt('Il piano continua sui passi successivi senza un nuovo attacco.');break;
      case 'pattern':
        title='PATTERN';body=txt('Con [SELECT] passa da **NOTES** a **PATTERN**.');break;
      case 'level':
        title='LEVEL 74';body=setting(title);tip=scope;break;
      case 'ops':
        if(track===1){
          title='EDIT · OSC';
          body=txt('Tocca [EDIT]. Se serve gira [SELECT] fino a **OSC**.');
          tip=txt('Lascia WAVE su SAW e DTN a 6 ct.');break;
        }
        title='EDIT · OPS';
        body=txt('Tocca [EDIT]. Se serve gira [SELECT] fino a **OPS**.');
        tip=txt('Lascia ALG su 5. Cambieremo solo R4, in alto a destra.');break;
      case 'mod':
        if(track===1){
          title='EDIT · FLT';
          body=txt('Gira [SELECT] di uno scatto verso destra fino a **FLT**.');
          tip=txt('Con CUT regoli la brillantezza del basso.');break;
        }
        title='EDIT · MOD';body=txt('Gira [SELECT] di uno scatto verso destra fino a **MOD**.');
        tip=txt('Ascolta il primo Do. Nei prossimi tre passi regoli quanto brilla e per quanto tempo.');break;
      case 'tweak':
        title=s.name+' '+s.display.replace(/(ms|Hz)$/,' $1');
        body=setting(title);
        if(track===1){
          tip=txt({
            LEVEL:'Tieni il basso appena sotto il livello iniziale. Deve lasciare spazio alla cassa.',
            MIX:'Riduci il secondo oscillatore per rendere più nitide le ottave.',
            CUT:'Abbassa il filtro da 392 a 264 Hz. Controlla che la nota alta resti ben distinta.',
            DEC:'Allunga il decadimento da 78 a 230 ms. Il volume scende gradualmente dopo l’attacco.',
            SUS:'Abbassa il livello della coda. Ogni ottavo deve avere un attacco distinto.',
            GATE:'La nota occupa quasi tutto l’ottavo. Ascolta il passaggio dal Si♭ al Fa grave.'
          }[s.name]);break;
        }
        tip=txt({
          R4:'Passa da 3 a 1. Il tintinnio sulle note alte si attenua.',
          IDX:'Abbassa IDX dal 55% al 25%. Il primo Do deve avere un attacco più morbido.',
          MDEC:'Porta a 58 ms la durata della parte brillante del suono. La nota si ammorbidisce dopo l’attacco.',
          FB:'Basta un po’ di feedback per dare grana al pizzicato. Se diventa ruvido torna a 0%.',
          DEC:'Mantieni ATK a 1 ms e SUS a 0%. Con DEC più lungo il suono cala con gradualità.',
          REL:'Lascia risuonare ogni nota. Prima dell’ultimo Mi♭ devi sentire una pausa.',
          GATE:'Prima il tasto restava premuto per il 44% del passo. Ora la nota riempie quasi tutto l’ottavo.',
          CHO:'Riduci il chorus. Il Do torna al centro e oscilla meno.',
          DLY:'Ascolta la pausa dopo il primo Mi♭. Deve rimanere una risposta più leggera.',
          REV:'Se la coda dell’ultimo Mi♭ copre il primo Do del giro successivo, abbassa REV.',
          LEVEL:'Premi **Mix** e alterna **Prima** e **Dopo**. Per aggiornare D e C apri **Salva e carica il brano**.'
        }[s.name]);break;
      case 'env':
        title='ENV';body=txt('Tocca [ENV]. Se serve, gira [SELECT] fino a **ENV 1/2**.');
        if(track===1){tip=txt('Lascia invariati ATK e REL. Regola solo DEC e SUS.');break}
        tip=txt('Ora regoli il volume nel tempo. Lascia invariati ATK e SUS.');break;
      case 'gate':case 'delay':case 'reverb':case 'chorus':
        title=({gate:'GATE',delay:'DLY',reverb:'REV',chorus:'CHO'})[action]+' '+Math.round(v*100/127)+'%';
        body=setting(title);tip=scope;break;
      case 'fx':
        title='FX';body=txt('Tocca [FX] e cerca la pagina **FX** con [SELECT].');break;
      case 'home':
        title='TRACKS';body=txt('Tocca [HOME] per tornare a **TRACKS**.');break;
      case 'mute':
        title='GLO · '+letter;
        body=txt('A loop fermo tieni [GLO], tocca {x} e rilascia [GLO].',group);
        tip=i18n('Tracce attive')+' · '+liveNames(s.mask);break;
      case 'store':
        title='SAVE · '+letter;body=txt('Solo se **{s}** è libera, tieni [SAVE], tocca [{x}] e rilascia [SAVE].',keys[0]);
        if(!piano&&v===3){
          tip=txt('Su AGAIN lascia [SAVE] senza ripremere. Quando leggi **SAVED D**, la base è pronta. Ascoltala prima di passare al tuning.');
          break;
        }
        tip=txt('Se leggi AGAIN, lascia SAVE senza ripremere. Esporta il vecchio brano prima di sostituirlo.');break;
    }
    if(s.intro){
      title=names.tuning;
      body=txt('Ferma il loop sulla sezione **D**. In TRACKS gira [ALGORITHM] fino a **T3**. Verifica **FM PLUCK**.');
      tip=txt('Se parti dal file base, richiama D con [SAVE] + [4]. Confronta **Prima** e **Dopo**, poi scegli **Questo passo**.');
    }
    const part=s.chapter==='start'?study.title:s.chapter==='live'?'A–D':'T'+track+' · '+presets[track-1];
    const count=inTune()?(current-tuneStart+1)+' / '+tuningSteps.length:'';
    const topic=[part,s.action!=='page'&&page,count].filter(Boolean).join(' · ');
    return {title,body,tip:tip||names[s.chapter]+' · '+presets[track-1],topic};
  }
  function tile(ctx,id,x,y,size){
    if(!sheet.naturalWidth)return;
    ctx.drawImage(sheet,id%12*240,Math.floor(id/12)*240,240,240,x,y,size,size);
    if(solo&&study.mix.includes(id)){
      const line=study.solo[solo];
      ctx.drawImage(sheet,line%12*240,Math.floor(line/12)*240+78,240,35,x,y+78*size/240,size,35*size/240);
    }
  }
  function draw(s,id,t=1,p=1){
    screen=id;
    const display={frame:()=>({id,p,offset:s.hold?keyMotion.hold:0,track:s.track||3,bpm:run?(slow?90:bpm):current?bpm:90}),draw:tile};
    const result=panel.draw({cues:[s],display},current,-1,0,t);
    if(zoom.open)tile(big,id,0,0,240);
    return result;
  }
  function animate(force=false){
    cancelAnimationFrame(frame);clearTimeout(override);
    const s=steps[current],start=performance.now(),offset=s.hold?keyMotion.hold:0;
    const length=s.knob?1.7:offset+Math.max(1.05,(s.simultaneous?1:s.keys.length)*keyMotion.period);
    const multi=['write','mute','store'].includes(s.action);
    function tick(time){
      const t=motion.matches&&!force?length:Math.max(0,(time-start)/1000);
      const n=Math.max(0,Math.min(s.keys.length,Math.floor((t-offset-keyMotion.press)/keyMotion.period)+1));
      const result=draw(s,s.screen+(multi?n:0),t,Math.min(1,t/length));
      for(const k of $$('#instruction kbd'))k.classList.toggle('lit',!result.finished&&k.textContent===String(result.target));
      if(!result.finished)frame=requestAnimationFrame(tick);
    }
    tick(start);
  }
  function showStep(i){
    i=Math.min(steps.length-1,Math.max(0,i));
    const previous=steps[current];
    const tuning=steps[i].chapter==='tuning';
    if(run&&(introScene>=0||!inTune()||!tuning))toggle();
    if(tuning!==inTune()){mask=15;solo=tuning?4:0}
    tone='step';
    current=i;
    const s=steps[current],copy=describe(s);
    if(!tuning&&(s.mask||previous.chapter==='live')){mask=s.mask||15;solo=0}
    if(introButton)$('#introPlayer').hidden=tuning&&i!==steps.length-1;
    chapter.value=s.chapter;scrub.value=current+1;
    scrub.style.setProperty("--played",(current*100/(steps.length-1))+"%");
    $('#counter').textContent=i18n('Passo')+' '+(current+1)+' / '+steps.length;
    $('#topic').textContent=copy.topic;
    $('#stepName').textContent=copy.title;
    $('#instruction').innerHTML=markup(copy.body);
    $('#tip').innerHTML=markup(copy.tip);
    if(s.intro){
      const start=document.createElement('a');
      start.href='#passo-3';
      start.textContent=i18n('Programma il riff');
      $('#tip').append(' ',start);
    }
    if(!current){
      const reset=document.createElement('a');
      reset.href='base.html#passo-28-aiuto-4-1';
      reset.textContent=i18n('Azzera il loop');
      $('#tip').append(' ',reset);
    }
    $('#prev').disabled=!current;
    $('#next').innerHTML=current===steps.length-1?i18n('Torna all’inizio')+icon('replay'):i18n('Avanti')+icon('right');
    update();animate();
  }
  function locate(){
    const n=location.hash.match(/^#passo-(\d+)$/);
    showStep(n?Number(n[1])-1:location.hash==='#tuning'&&tuneStart>=0?tuneStart:0);
  }
  function go(i){
    if(i===current||i<0||i>=steps.length)return;
    location.hash='passo-'+(i+1);
  }
  function replay(){
    if(run)toggle();
    animate(true);
  }
  const each=tracks.map((tr,k)=>{
    const row=document.createElement('div');
    row.className='trackRow';
    const toggle=document.createElement('button');
    toggle.className='mute';
    toggle.innerHTML='<b>T'+(k+1)+'</b><span>'+labels[k]+'</span><i></i>';
    toggle.onclick=()=>mix(k,false);
    const isolate=document.createElement('button');
    isolate.textContent='S';isolate.className='isolate';
    isolate.title='Solo · '+labels[k];isolate.setAttribute('aria-label',isolate.title);
    isolate.onclick=()=>mix(k,true);
    const roll=document.createElement('div');roll.className='roll';roll.setAttribute('aria-hidden','true');
    const count=bars*8;
    // One column per eighth note. Drum hits on these patterns use even indices.
    for(let i=0;i<count;i++){
      const cell=document.createElement('span');
      const pattern=tr.pattern;
      const step=pattern[(k===1?i>>3:k===3?2*i:i)%pattern.length];
      if(k===3){
        if(step[0])cell.className=step[0]&1?'hit':'hat';
      }else if(k===1||step[4])cell.className=k===1&&i%8?'tail':'hit';
      else if(step[5]===1)cell.className='tail';
      roll.append(cell);
    }
    row.append(toggle,isolate,roll);$('#parts').append(row);
    return {toggle,isolate,roll};
  });
  const sceneButtons=masks.map((bits,i)=>{
    const el=document.createElement('button');
    el.textContent='ABCD'[i];el.title=el.textContent+' · '+liveNames(bits);
    el.setAttribute('aria-label',el.title);
    el.onclick=()=>{introScene=-1;mask=bits;solo=0;update();gesture('SAVE',i+1,study.recall[i])};
    $('#scenes').append(el);
    return el;
  });
  function gesture(hold,key,id){
    cancelAnimationFrame(frame);clearTimeout(override);
    draw({hold,keys:[key]},id);
    override=setTimeout(()=>{override=null;if(run&&(!inTune()||introScene>=0))follow();else animate()},1350);
  }
  function mix(k,isSolo){
    introScene=-1;
    if(isSolo)solo=solo===(1<<k)?0:1<<k;
    else{solo=0;mask^=1<<k}
    update();
    gesture('GLO',k+1+(isSolo?4:0),study.mix[mask]);
  }
  function follow(){
    if(beat<0)return;
    const scene=study.intro?masks.indexOf(audible()):-1;
    const bass=scene===0||scene===1;
    const track=bass?0:2;
    let i=beat;
    while(i>0&&tracks[track].pattern[i][5]===1)i--;
    const part=tracks[track].pattern[i];
    // T1 changes octave at page two. T3 is played at OCT +1.
    const base=bass?(i<16?29:17):65;
    const keys=(audible()&(1<<track))&&part[4]?[physical(part[0]-base)]:[];
    const intro=inTune()&&introScene>=0?study.finalIntro:study.intro;
    const screens=(scene>=0?intro[+slow][scene]:slow?study.slow:play);
    draw({keys,track:track+1,simultaneous:true},screens[beat]);
    canvas.dataset.note=keys.length?note(part[0]):'';
  }
  function position(n){
    if(!run)return;
    if(typeof n==='object'){
      if(introScene<0)return;
      if(n.end){toggle();return}
      if(introScene!==n.scene){
        introScene=n.scene;
        mask=masks[introScene];
        showMix();
      }
      n=n.step;
    }
    if(n<0)return;
    if(beat!==n){
      for(const {roll} of each){
        roll.children[beat]?.classList.remove('now');
        roll.children[n].classList.add('now');
      }
      beat=n;
      const offset=introScene>=0?introScene*bars:0;
      const total=introScene>=0?masks.length*bars:bars;
      $('#bar').textContent=i18n('Battuta')+' '+(offset+1+(n>>3))+' / '+total+' · '+(slow?90:bpm)+' BPM';
    }
    if(!override&&(!inTune()||introScene>=0))follow();
  }
  function showMix(){
    for(const [k,{toggle,isolate}] of each.entries()){
      const on=!!(audible()&(1<<k));
      toggle.setAttribute('aria-pressed',on);
      toggle.querySelector('i').innerHTML=icon(on?'sound':'mute');
      isolate.setAttribute('aria-pressed',solo===(1<<k));
    }
    sceneButtons.forEach((b,i)=>b.setAttribute('aria-pressed',!solo&&masks[i]===mask));
    stages.forEach((el,i)=>el.classList.toggle('active',i===introScene));
  }
  function update(){
    showMix();
    if(introButton){
      introButton.innerHTML=icon(introScene>=0?'stop':'play')+(introScene>=0?'Stop':i18n(inTune()?'Intro finale':'Ascolta l’intro'));
      introButton.setAttribute('aria-pressed',introScene>=0);
      $('#tempo').disabled=introScene>=0;
    }
    const loopPlaying=run&&introScene<0;
    const label=loopPlaying?'Stop':piano||inTune()?i18n('Ascolta'):i18n('Loop');
    $('#play').innerHTML=icon(loopPlaying?'stop':introScene>=0?'replay':'play')+label+' · '+(slow?90:bpm);
    $('#tempo').setAttribute('aria-pressed',slow);
    $('#tempo').innerHTML=icon('tempo')+(slow?bpm:90)+' BPM';
    $('#mixHint').textContent=i18n('Tocca una traccia per accenderla o spegnerla. Sulla FM-1 tieni GLO e tocca 1–4. Con 5–8 la ascolti da sola.');
    compare();
    if(run)audio({mask:audible(),bpm:slow?90:bpm,values:patch(),run:true,
      arrangement:introScene>=0?{masks,bars}:null});
    else $('#bar').textContent=bars+' × 4/4 · '+(slow?90:bpm)+' BPM';
  }
  function toggle(){
    run=!run;
    clearTimeout(override);override=null;
    cancelAnimationFrame(frame);
    if(!run){
      if(introScene>=0&&inTune()){mask=15;solo=0}
      introScene=-1;
      delete canvas.dataset.note;
      audio({run:false});
      for(const {roll} of each)roll.children[beat]?.classList.remove('now');
      beat=-1;animate();
    }else{
      $('#audioError').hidden=true;
      if(inTune()&&introScene<0)animate();
      else for(const el of $$('#instruction .lit'))el.classList.remove('lit');
    }
    update();
  }
  function enlarge(){
    tile(big,screen,0,0,240);zoom.showModal();
  }
  for(const key of new Set(steps.map(s=>s.chapter)))chapter.add(new Option(names[key],key));
  chapter.onchange=()=>go(steps.findIndex(s=>s.chapter===chapter.value));
  scrub.max=steps.length;
  scrub.oninput=()=>go(Number(scrub.value)-1);
  $('#play').onclick=()=>{
    if(introScene<0){toggle();return}
    // Loop the current section without interrupting the sequencer.
    introScene=-1;
    update();
  };
  if(introButton)introButton.onclick=()=>{
    const stopping=introScene>=0;
    if(run)toggle();
    if(stopping)return;
    if(inTune())tone='after';
    introScene=0;mask=masks[0];solo=0;
    toggle();
  };
  $('#tempo').onclick=()=>{slow=!slow;update()};
  $('#next').onclick=()=>go((current+1)%steps.length);
  $('#prev').onclick=()=>go(current-1);
  $('#replay').onclick=replay;
  $('#screen').onclick=enlarge;
  $('#closeLCD').onclick=()=>zoom.close();
  zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
  canvas.onclick=e=>{
    const key=panel.hit(e,[]);
    if(key==='LCD')enlarge();
    else if(key==='PLAY')toggle();
    else replay();
  };
  document.addEventListener('keydown',e=>{
    if(zoom.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input'))return;
    if(e.key==='ArrowRight'&&current<steps.length-1)go(current+1);
    else if(e.key==='ArrowLeft'&&current)go(current-1);
    else if(e.code==='Space'&&!e.target.closest('button,a,summary'))toggle();
    else return;
    e.preventDefault();
  });
  $('#saveInfo').innerHTML=markup(i18n('Scegli una sezione con [SAVE] + [1]–[4], poi premi [PLAY]. In modalità SONG il file segue questo ordine.'))+' <b>'+[...(study.order||'ABCDBD')].join(' → ')+'</b>';
  $('#saveInfo').innerHTML+=' · '+markup(i18n('A musica ferma tieni [SAVE] e tocca [13] per passare da LOOP a SONG.'));
  if(!piano){
    $('#riffSave').innerHTML=markup(i18n('**Dopo il tuning** · Esporta prima la base. A loop fermo salva D con [SAVE] + [8]. Spegni la batteria con [GLO] + [4] e salva C con [SAVE] + [7]. Su **AGAIN** ripremi lo stesso numero entro tre secondi solo se vuoi sostituire la sezione.'));
    $('#liveIntro').innerHTML=markup(i18n('Sul tuo FM-1 in LOOP, richiama A con [SAVE] + [1] e premi [PLAY]. Nella battuta 4 usa [SAVE] + [2], nella 8 [SAVE] + [3] e nella 12 [SAVE] + [4]. Ogni cambio parte nella battuta successiva. Alla fine della 16 premi [PLAY/STOP].'));
    $('#saveInfo').append(' ',i18n('Il file dell’intro in modalità SONG si ferma dopo 16 battute.'));
  }
  $('#loadInfo').innerHTML=markup(i18n('Prima esporta il tuo brano. Collega l’FM-1 via USB, apri SLOOP Editor e usa **Song & sections → Load a song file** per caricare il file.'));
  sheet.onload=()=>{if(run&&(!inTune()||introScene>=0))follow();else animate()};
  sheet.src=$('#atlas').href;
  document.fonts.ready.then(()=>{panel.background();if(!run)animate()});
  window.addEventListener('hashchange',locate);
  window.addEventListener('pagehide',()=>{if(run)toggle()});
  locate();
})();
