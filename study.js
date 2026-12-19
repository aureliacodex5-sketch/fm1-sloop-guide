'use strict';
// Each page loads one verified score. Pattern bytes, screen numbers and pad IDs
// are generated together so playback and the written exercise use the same notes.
(()=>{
  const {steps,tracks,presets,masks,bars,play,bpm}=study;
  const piano=study.slug==='children';
  const names={
    start:i18n('Inizio'),lead:i18n(piano?'Pianoforte':'Riff sincopato'),sound:i18n('Durate ed effetti'),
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
    run=false;$('#audioError').hidden=false;update();animate();
  },study);
  let current=0,mask=15,solo=0,run=false,slow=false,beat=-1,frame,override,screen=0;
  function describe(s){
    const {action,value:v,keys,track}=s;
    const letter='ABCD'[v];
    const page=s.pages>1?i18n('Pagina')+' '+s.page+'/'+s.pages:'';
    const group=keys.map(k=>'['+k+']').join(s.simultaneous?' + ':' → ');
    const txt=(str,x=v)=>i18n(str).replace('{x}',x).replace('{s}',letter).replace('{k}',s.knob);
    const setting=x=>txt('Gira [{k}] fino a **{x}**.',x);
    const scope=(track===2?i18n('Gli accordi devono stare dietro alla melodia.'):
      i18n(piano?'Lascia respirare il piano. L’eco riempirà le pause.':'Tieni il riff corto per distinguere bene le due note finali.'));
    const rhythm=txt(v===7?'Ogni tasto copre una battuta intera.':'Otto passi per battuta, due battute per pagina.');
    const patternInfo=txt(piano?'Il piano copre otto battute. Basso e pad ripetono due volte lo stesso giro di quattro.':
      'Il basso alterna due ottave. Il riff entra dopo la prima cassa di ogni battuta.');
    let title,body,tip;
    switch(action){
      case 'start':
        title=i18n('Un giro nuovo');
        body=txt('Salva il brano precedente. Parti da un loop vuoto e fermo con OCT 0. Tocca [HOME] per vedere **TRACKS**.');
        tip=txt('Per un brano nuovo, esporta prima il vecchio via USB. NEW svuota il loop e conserva le sezioni A–D.');
        break;
      case 'tempo':
        title=v+' BPM';body=txt('Gira [SELECT] fino a **{x} BPM**.');tip=patternInfo;break;
      case 'track':
        title=names[s.chapter];body=txt('Gira [ALGORITHM] fino a selezionare **T{x}**.');
        tip='T'+track+' · '+presets[track-1];break;
      case 'preset':
        title=v;body=txt('Su TRACKS, gira [PRESETS] fino a **{x}**.');
        tip=txt('Controlla il nome sulla riga evidenziata.');break;
      case 'oct':
        title='OCT '+(v>0?'+1':'0');body=txt('Tocca [{x}] una volta.',keys[0]);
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
          tip=txt('Usa i numeri della fila bianca. Sul display corrispondono ai passi {x}.',keys.map(k=>k+(s.page-1)*16).join(', '));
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
        tip=txt('Se leggi AGAIN, lascia SAVE senza ripremere. Esporta il vecchio brano prima di sostituirlo.');break;
    }
    const topic=[s.chapter==='start'?study.title:s.chapter==='live'?'A–D':'T'+track+' · '+presets[track-1],s.action!=='page'&&page].filter(Boolean).join(' · ');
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
    if(run)toggle();
    const previous=steps[current];
    current=Math.min(steps.length-1,Math.max(0,i));
    const s=steps[current],copy=describe(s);
    if(s.mask||previous.chapter==='live'){mask=s.mask||15;solo=0}
    chapter.value=s.chapter;scrub.value=current+1;
    scrub.style.setProperty("--played",(current*100/(steps.length-1))+"%");
    $('#counter').textContent=i18n('Passo')+' '+(current+1)+' / '+steps.length;
    $('#topic').textContent=copy.topic;
    $('#stepName').textContent=copy.title;
    $('#instruction').innerHTML=markup(copy.body);
    $('#tip').innerHTML=markup(copy.tip);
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
    showStep(n?Number(n[1])-1:0);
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
    el.onclick=()=>{mask=bits;solo=0;update();gesture('SAVE',i+1,study.recall[i])};
    $('#scenes').append(el);
    return el;
  });
  function gesture(hold,key,id){
    cancelAnimationFrame(frame);clearTimeout(override);
    draw({hold,keys:[key]},id);
    override=setTimeout(()=>{override=null;if(run)follow();else animate()},1350);
  }
  function mix(k,isSolo){
    if(isSolo)solo=solo===(1<<k)?0:1<<k;
    else{solo=0;mask^=1<<k}
    update();
    gesture('GLO',k+1+(isSolo?4:0),study.mix[mask]);
  }
  function follow(){
    if(beat<0)return;
    // The part on T3 is played one octave above the default keyboard.
    let i=beat;
    while(i>0&&tracks[2].pattern[i][5]===1)i--;
    const part=tracks[2].pattern[i];
    const keys=(audible()&4)&&part[4]?[physical(part[0]-65)]:[];
    draw({keys,simultaneous:true},(slow?study.slow:play)[beat]);
    $('#panel').dataset.note=keys.length?note(part[0]):'';
  }
  function position(n){
    if(!run||n<0)return;
    if(beat!==n){
      for(const {roll} of each){
        roll.children[beat]?.classList.remove('now');
        roll.children[n].classList.add('now');
      }
      beat=n;
      $('#bar').textContent=i18n('Battuta')+' '+(1+(n>>3))+' / '+bars+' · '+(slow?90:bpm)+' BPM';
    }
    if(!override)follow();
  }
  function update(){
    for(const [k,{toggle,isolate}] of each.entries()){
      const on=!!(audible()&(1<<k));
      toggle.setAttribute('aria-pressed',on);
      toggle.querySelector('i').innerHTML=icon(on?'sound':'mute');
      isolate.setAttribute('aria-pressed',solo===(1<<k));
    }
    sceneButtons.forEach((b,i)=>b.setAttribute('aria-pressed',!solo&&masks[i]===mask));
    $('#play').innerHTML=icon(run?'stop':'play')+(run?'Stop':i18n('Ascolta'))+' · '+(slow?90:bpm);
    $('#tempo').setAttribute('aria-pressed',slow);
    $('#tempo').innerHTML=icon('tempo')+(slow?bpm:90)+' BPM';
    $('#mixHint').textContent=i18n('Tocca una traccia per accenderla o spegnerla. Sulla FM-1 tieni GLO e tocca 1–4. Con 5–8 la ascolti da sola.');
    if(run)audio({mask:audible(),bpm:slow?90:bpm,run:true});
    else $('#bar').textContent=bars+' × 4/4 · '+(slow?90:bpm)+' BPM';
  }
  function toggle(){
    run=!run;
    clearTimeout(override);override=null;
    cancelAnimationFrame(frame);
    if(!run){
      delete canvas.dataset.note;
      audio({run:false});
      for(const {roll} of each)roll.children[beat]?.classList.remove('now');
      beat=-1;animate();
    }else{
      $('#audioError').hidden=true;
      for(const el of $$('#instruction .lit'))el.classList.remove('lit');
    }
    update();
  }
  function enlarge(){
    tile(big,screen,0,0,240);zoom.showModal();
  }
  for(const [key,name] of Object.entries(names))chapter.add(new Option(name,key));
  chapter.onchange=()=>go(steps.findIndex(s=>s.chapter===chapter.value));
  scrub.max=steps.length;
  scrub.oninput=()=>go(Number(scrub.value)-1);
  $('#play').onclick=toggle;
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
  $('#saveInfo').innerHTML=markup(i18n('Scegli una sezione con [SAVE] + [1]–[4], poi premi [PLAY]. In modalità SONG il file segue questo ordine.'))+' <b>A → B → C → D → B → '+(piano?'D':'C')+'</b>';
  $('#saveInfo').innerHTML+=' · '+markup(i18n('A musica ferma tieni [SAVE] e tocca [13] per passare da LOOP a SONG.'));
  $('#loadInfo').innerHTML=markup(i18n('Prima esporta il tuo brano. Collega l’FM-1 via USB, apri SLOOP Editor e usa **Song & sections → Load a song file** per caricare il file.'));
  sheet.onload=()=>{if(run)follow();else animate()};
  sheet.src=$('#atlas').href;
  document.fonts.ready.then(()=>{panel.background();if(!run)animate()});
  window.addEventListener('hashchange',locate);
  window.addEventListener('pagehide',()=>{if(run)toggle()});
  locate();
})();
