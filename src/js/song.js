'use strict';
(()=>{
  const {full,parts:extended,order,slots}=touchSong;
  i18n.fields(extended);
  i18n.fields(order);
  const compact=order.flatMap(p=>Array.from({length:p.bars},(_,i)=>slots[p.slot][i%slots[p.slot].length]));
  const cues=[
    {id:'pizzicato',start:6,track:1},{id:'basso',start:14,track:0},
    {id:'lead-1',start:18,track:2},{id:'lead-2',start:26,track:1}
  ];
  const physical=[53,55,57,59,60,62,64,65,67,69,71,72,74,76,77,79];
  const noteNames=[i18n('Fa'),i18n('Sol'),i18n('La'),i18n('Si'),i18n('Do'),i18n('Re'),i18n('Mi'),i18n('Fa'),i18n('Sol'),i18n('La'),i18n('Si'),i18n('Do'),i18n('Re'),i18n('Mi'),i18n('Fa'),i18n('Sol')];
  const chords={A:i18n('Lam'),F:i18n('Fa'),D:i18n('Rem'),G:i18n('Sol'),E:i18n('Mi')};
  const voices=[i18n('Basso'),i18n('Pizzicato'),i18n('Lead 1'),i18n('Batteria')];
  const slotsLabel={A:i18n('Batteria'),B:i18n('Pizzicato'),C:i18n('Lead 1'),D:i18n('Due lead')};
  const end=full.length*8,slider=$('#seek'),modal=$('#details'),lcd=$('#bigScreen');
  const screen=lcd.getContext('2d'),atlas=new Image();
  let device=location.hash==='#fm1',step=0,running=false,done=false,bpm=120,mask=15;
  let parts=device?order:extended;
  let sectionLoop=false,study=-1,pair=-1,previousPart=-1,previousBar=-1,prepared=false;
  const score=()=>device?compact:full;
  const bar=()=>step>>3;
  const partIndex=()=>parts.findLastIndex(p=>p.start<=bar());
  const part=()=>parts[partIndex()];
  let half=0,displayTrack=-1;
  const high=b=>['both','answer'].includes(score()[b].voice);
  const nameAt=(k,b)=>k===1&&high(b)?i18n('Lead 2'):voices[k];
  function follow(){
    if($('#follow').value!=='auto')return Number($('#follow').value);
    return {pluck:1,bass:0,one:2,both:1,answer:1,base:0,drums:3}[score()[bar()].voice];
  }
  const sixteenths=(k,b)=>k===3||(k===1&&!high(b));
  const harmony=(row,i)=>chords[row.h[i>=4?1:0]];
  function action(k,b,i){
    const row=score()[b],j=sixteenths(k,b)?i*2:i;
    const value=k===0?row.b[i]:k===1?row.k[Math.round(i*2)]:k===2?row.l[i]:row.d[j];
    if(k===3){
      const keys=physical.map((_,n)=>n+1).filter(n=>value&(1<<(n-1)));
      return {keys,text:keys.length?i18n('Colpo'):i18n('Pausa')};
    }
    const hold=value===-1;
    const seq=k===0?row.b:k===1?row.k:row.l;
    let pos=k===1?i*2:i;
    while(pos>0&&seq[pos]===-1)pos--;
    const v=seq[pos];
    if(!v)return {keys:[],text:i18n('Pausa')};
    const oct=k===0?([2,4].includes(v%12)?-1:0):k===2?-1:high(b)?1:0;
    const key=physical.indexOf(v+(k===0?24:0)-12*oct)+1;
    return {keys:[key],hold,oct,text:hold?i18n('Tieni'):noteNames[key-1]+(Math.floor(v/12)-1)};
  }
  $('#follow').onchange=()=>{displayTrack=-1;paint();updateMixer()};
  const octLabel=act=>act.oct===-1?'OCT −1':act.oct===1?'OCT +1':'OCT 0';
  const clock=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60));
  const when=s=>clock(s*30/bpm);
  const titleAt=i=>device?parts[i].slot+' · '+slotsLabel[parts[i].slot]:parts[i].title;
  function setText(el,t){if(el.textContent!==t)el.textContent=t}
  const values=lead2Patch.read(location.search);
  const globals=night.globals.slice(),localFx=[];
  if(values){
    lead2Params.forEach(({id,globalFx},i)=>{
      if(globalFx)globals[id]=values[i];
      else localFx.push([id,values[i]]);
    });
    $('#fxNotice').hidden=false;
    for(const a of $$('.liveLinks a,.usbHelp'))a.href='live.html'+lead2Patch.query(values)+a.hash;
    const edit='avanzato.html'+lead2Patch.query(values);
    $('.nextSong').href=$('#fxNotice a').href=edit;
    $('#downloads p').textContent=i18n('Qui trovi i file originali. Per scaricare la tua versione per FM-1 scegli «Effetti Lead 2» e poi «Salva B».');
    $('#export p').textContent=i18n('Questo file conserva il suono originale. Per includere gli effetti di B usa «Salva B» nella lezione avanzata.');
  }
  const engine=songAudio({full,compact,globals,localFx,tracks:night.tracks},n=>{
    if(!running)return;
    if(n===-1){
      running=false;prepared=false;done=true;step=end-1;controls();paint();
    }else{
      half=n%1;step=Math.floor(n);
      if(!half||sixteenths(follow(),bar()))paint();
    }
  },()=>{
    running=prepared=false;$('#error').hidden=false;controls();
  });
  function sync(){
    const a=part();
    const from=study>=0?study*8:sectionLoop?a.start*8:0;
    const to=study>=0?(study+2)*8:sectionLoop?(a.start+a.bars)*8:end;
    prepared=running;
    engine({run:running,seek:step+half,bpm,mask,compact:device,loop:study>=0||sectionLoop,from,to});
  }
  function seek(target,autoplay=running){
    target=Math.max(0,Math.min(end-.5,target));half=target%1;step=Math.floor(target);
    if(study>=0&&(bar()<study||bar()>study+1))study=Math.min(bar(),full.length-2);
    done=false;running=autoplay;sync();controls();paint();
  }
  function toggle(){
    $('#error').hidden=true;
    if(!running&&[1,2,4].includes(mask)&&study<0){
      const offset=[112,48,144][Math.log2(mask)];
      if(step<offset||done)return seek(offset,true);
    }
    if(done)return seek(0,true);
    running=!running;
    if(prepared)engine({run:running,mask,bpm});
    else sync();
    controls();paint();
  }
  function pause(){
    if(running)toggle();
  }
  function choosePart(i){
    if(i<0||i>=parts.length)return;
    if([1,2,4,8].includes(mask)){
      const range=score().slice(parts[i].start,parts[i].start+parts[i].bars);
      const column='bkld'[Math.log2(mask)];
      if(!range.some(row=>row[column].some(n=>n>0))){
        mask=15;$('#follow').value='auto';updateMixer();
      }
    }
    study=pair=previousBar=-1;seek(parts[i].start*8);
  }
  function switchVersion(value){
    if(device===value)return;
    device=value;parts=device?order:extended;buildMap();pair=previousBar=previousPart=-1;
    history.replaceState(null,'',device?'#fm1':'#brano');
    seek(step);
  }
  $('#whole').onclick=()=>switchVersion(false);
  $('#device').onclick=()=>switchVersion(true);
  $('#intro').onclick=()=>location.href='night-intro.html';
  $('#play').onclick=toggle;
  $('#stop').onclick=()=>{
    study=-1;sectionLoop=false;
    if(mask===1||mask===2||mask===4){mask=15;$('#follow').value='auto'}
    seek(0,false);updateMixer();
  };
  $('#previous').onclick=()=>choosePart(partIndex()-1);
  $('#forward').onclick=()=>choosePart(partIndex()+1);
  $('#again').onclick=()=>seek(8*bar(),true);
  $('#repeat').onchange=e=>{
    sectionLoop=e.target.checked;study=-1;
    seek(sectionLoop?part().start*8:step);
  };
  $('#study').onclick=()=>{
    study=study<0?pair:-1;sectionLoop=false;
    seek(study>=0?study*8:step,study>=0||running);
  };
  function jumpBar(delta){
    const target=Math.min(full.length-2,Math.max(0,pair+delta));
    if(study>=0)study=target;
    pair=previousBar=-1;
    seek(target*8);
  }
  $('#backBar').onclick=()=>jumpBar(-1);
  $('#nextBar').onclick=()=>jumpBar(1);
  slider.oninput=()=>seek(+slider.value);
  for(const btn of $$('.rates button'))btn.onclick=()=>{
    bpm=+btn.dataset.bpm;
    previousPart=-1;
    if(prepared)engine({bpm});
    controls();paint();
  };
  for(const [i,name] of voices.entries()){
    const btn=document.createElement('button');
    btn.innerHTML='<small>T'+(i+1)+'</small>'+name;
    btn.title=['FM BASS','FM PLUCK','FAT LEAD','80S'][i]+' · GLO + '+(i+1);
    btn.onclick=()=>{mask^=1<<i;updateMixer()};
    $('#stems').appendChild(btn);
  }
  function updateMixer(){
    if(prepared)engine({mask});
    $$('#stems button').forEach((el,i)=>el.setAttribute('aria-pressed',!!(mask&(1<<i))));
    refreshTrack();
    setText($('#guide'),mask?guideText():i18n('Tutte le tracce sono spente. Tocca una delle quattro qui sotto per riattivarla.'));
  }
  function refreshTrack(){
    const b=bar(),k=follow(),name=nameAt(k,b);
    const second=$$('#stems button')[1].lastChild;
    if(second.nodeValue!==nameAt(1,b))second.nodeValue=nameAt(1,b);
    const single=[1,2,4,8].includes(mask);
    setText($('#solo'),single?i18n('Riattiva tutte'):i18n('Solo T')+(k+1));
    $('#solo').setAttribute('aria-pressed',single);
    setText($('#lessonLink span'),i18n('Impara · ')+name);
    $('#lessonLink').href='night-intro.html#passo-'+[13,high(b)?78:34,55,3][k];
    setText($('#backing'),single||mask===9?i18n('Riattiva tutte'):i18n('Base per suonare'));
    $$('#entries button').forEach((btn,i)=>{
      const cue=cues[i];
      setText(btn.querySelector('small'),when(cue.start*8));
      btn.setAttribute('aria-current',b>=cue.start&&b<(cues[i+1]?.start||34)?'step':'false');
    });
  }
  $('#solo').onclick=()=>{
    const k=follow();
    if([1,2,4,8].includes(mask)){mask=15;$('#follow').value='auto'}
    else{
      mask=1<<k;$('#follow').value=String(k);
      const first=[14,6,18,0][k];
      if(bar()<first){study=-1;seek(first*8)}
    }
    updateMixer();paint();
    if(!running)toggle();
  };
  $('#backing').onclick=()=>{
    mask=[1,2,4,8,9].includes(mask)?15:9;updateMixer();
    if(!running)toggle();
  };
  function guideText(){
    if(!device)return part().hint;
    const p=part();
    if(partIndex()===2)return i18n('B riparte. La T1 resta vuota per quattro battute e aggiunge il basso alla battuta 15.');
    return i18n('Riga ')+(partIndex()+1)+i18n(' · KNOB 2 su ')+p.slot+i18n(' · KNOB 3 su ')+p.bars+' BARS. '+p.title+'.';
  }
  function controls(){
    $('#whole').setAttribute('aria-current',device?'false':'page');
    $('#device').setAttribute('aria-current',device?'page':'false');
    $('#fileGuide').hidden=!device;refreshTrack();
    $('#repeat').checked=sectionLoop;
    $('#study').setAttribute('aria-pressed',study>=0);
    $('#play').innerHTML=icon(running?'pause':'play')+(running?i18n('Pausa'):done?i18n('Riascolta'):prepared&&step?i18n('Riprendi'):i18n('Suona'));
    $('#play').setAttribute('aria-pressed',running);
    $('#play').disabled=false;
    $$('.rates button').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.bpm===bpm));
    setText($('#edition'),device?i18n('RIDUZIONE A–D'):i18n('4 TRACCE · 165 BATTUTE'));
    setText($('#mapTip'),device?i18n('16 righe SONG · sezione e numero di battute'):i18n('Tocca una parte per raggiungerla. Attiva «Ripeti parte» per studiarla in loop.'));
    setText($('#duration'),when(end));
    $('#parts').classList.toggle('hardware',device);
    $$('#parts button').forEach((btn,i)=>{
      const p=parts[i];
      setText(btn.querySelector('small'),pad(i+1));
      setText(btn.querySelector('b'),p.title);
      setText(btn.querySelector('span'),device?p.slot+' · '+p.bars+' BARS':when(8*p.start));
    });
  }
  function buildMap(){
    $('#parts').replaceChildren();
    for(const [i,p] of parts.entries()){
    const btn=document.createElement('button');
    btn.innerHTML='<small></small><b></b><span></span>';
    btn.title=i18n('Battute ')+(p.start+1)+'–'+(p.start+p.bars);
    btn.onclick=()=>choosePart(i);
    $('#parts').appendChild(btn);
    }
  }
  buildMap();
  function paintPair(){
    const node=$('#piano'),k=follow();
    node.classList.toggle('wide',sixteenths(k,pair)||sixteenths(k,pair+1));
    setText($('#phraseTitle'),'T'+(k+1)+' · '+nameAt(k,bar()));
    setText($('#legendText'),k===1?(high(bar())?i18n('FM PLUCK · OCT +1. I due gruppi sono 10 10 12 10 e 9 9 10 9. La linea indica una nota tenuta.'):
      i18n('FM PLUCK · OCT 0. Suona in sedicesimi. Ogni battuta occupa una pagina di 16 passi. Il punto indica una pausa.')):
      k===3?i18n('I numeri indicano i suoni da sovrapporre. Inserisci un suono alla volta con SEQ. Un punto indica un passo vuoto.'):
      k===0?i18n('Con FM BASS usa OCT 0 per La, Fa e Sol. Per Re e Mi premi OCT− una volta, poi OCT+ per tornare a 0. La linea indica una nota tenuta.'):
      i18n('FAT LEAD · OCT −1. Suona otto note per battuta. Rilascia il tasto fra due note uguali. Tocca una casella per ripartire da lì.'));
    node.replaceChildren();
    for(let b=pair;b<pair+2;b++){
      const row=document.createElement('div'),data=score()[b];
      const progression=data.voice==='drums'?i18n('Ritmo'):[...new Set([0,3,4,6].map(i=>harmony(data,i)))].join(' · ');
      row.innerHTML=i18n('<div class="barHead"><strong>Battuta ')+(b+1)+'</strong><span>'+progression+' · DIV '+(sixteenths(k,b)?'1/16':'1/8')+'</span></div>';
      const line=document.createElement('div'),six=sixteenths(k,b);
      line.className='row'+(six?' six':'');
      for(let j=0;j<(six?16:8);j++){
        const i=six?j/2:j,s=b*8+i,act=action(k,b,i),btn=document.createElement('button');
        btn.className=act.hold?'tie':act.keys.length?'note':'rest';
        btn.dataset.step=s;
        const label=act.hold?'—':act.keys.length?act.keys.join('+'):'·';
        btn.innerHTML='<small>'+(j+1)+'</small><b>'+label+'</b><span>'+act.text+'</span>';
        if(act.oct!=null){
          const tag=document.createElement('small');
          tag.className=act.oct?'oct lowered':'oct';
          tag.textContent=octLabel(act);
          btn.appendChild(tag);
        }
        btn.setAttribute('aria-label',i18n('Battuta ')+(b+1)+i18n(', passo ')+(j+1)+', '+act.text+' '+label+(act.oct!=null?', '+octLabel(act):''));
        btn.onclick=()=>seek(s,true);
        line.appendChild(btn);
      }
      row.appendChild(line);node.appendChild(row);
    }
    setText($('#pair'),(pair+1)+'–'+(pair+2));
    $('#backBar').disabled=pair===0;$('#nextBar').disabled=pair+2===full.length;
  }
  function lcdView(i,act){
    const b=bar(),line=score()[b];
    if(device&&atlas.naturalWidth){
      screen.drawImage(atlas,i%5*240,Math.floor(i/5)*240,240,240,0,0,240,240);return;
    }
    // A teaching view, separate from the captured SONG pages.
    screen.fillStyle='#090a0d';screen.fillRect(0,0,240,240);
    const label=(str,x,y,size,color)=>{
      screen.fillStyle=color;screen.font='bold '+size+'px monospace';screen.fillText(str,x,y);
    };
    label('T'+(displayTrack+1)+'   '+bpm+' BPM',9,23,17,'white');
    label((b+1)+'/165',159,23,15,'#bbb');
    label(i18n('ACCORDO'),10,55,14,'#5de3a1');label(i18n('TASTO'),124,55,14,'#ffcb36');
    label(line.voice==='drums'?'·':harmony(line,step&7),8,97,32,'#5de3a1');
    label(act.keys.join('+')||'·',123,97,act.keys.length>1?23:32,'#ffcb36');
    for(let k=0;k<8;k++){
      const x=8+28*k,t=action(displayTrack,b,k).keys[0];
      screen.fillStyle=k===(step&7)?'#ff742f':t?'#efc547':'#38393c';
      screen.fillRect(x,121,24,57);
      if(t)label(String(t),x+2,155,16,'#111');
      label(String(k+1),x+6,200,14,'#eee');
    }
    if(act.oct!=null)label(nameAt(displayTrack,b).toUpperCase()+'  '+act.text+'  '+octLabel(act),9,229,15,'#90cbff');
    else label(i18n('GUIDA · ')+parts[i].title.toUpperCase(),9,229,parts[i].title.length>16?12:14,'#aaa');
  }
  function paint(){
    const i=partIndex(),p=parts[i],b=bar(),j=step&7;
    if(i!==previousPart){
      previousPart=i;
      setText($('#partTitle'),titleAt(i));
      setText($('#where'),i18n('PARTE ')+pad(i+1)+' / '+parts.length);
      if(mask)setText($('#guide'),guideText());
      $('#previous').disabled=i===0;$('#forward').disabled=i===parts.length-1;
      $$('#parts button').forEach((btn,k)=>btn.setAttribute('aria-current',i===k?'step':'false'));
    }
    if(displayTrack!==follow()||(displayTrack===1&&previousBar>=0&&high(b)!==high(previousBar))){
      displayTrack=follow();pair=previousBar=-1;
    }
    if(b!==previousBar){
      previousBar=b;
      refreshTrack();
      setText($('#bar'),i18n('Battuta ')+(b+1)+' / 165');
      if(pair<0||b<pair||b>=pair+2){
        pair=study>=0?study:Math.min(b,full.length-2);
        paintPair();
      }
    }
    slider.value=step;slider.style.setProperty('--ratio',100*step/(end-1)+'%');
    slider.setAttribute('aria-valuetext',i18n('Battuta ')+(b+1)+i18n(', passo ')+(j+1));
    setText($('#elapsed'),when(done?end:step));
    const frac=sixteenths(displayTrack,b)?half:0;
    $$('#piano button').forEach(btn=>btn.classList.toggle('now',Number(btn.dataset.step)===step+frac));
    const act=done?{keys:[]}:action(displayTrack,b,j+frac);
    lcdView(i,act);
    const display={frame:()=>({id:device?'song'+(i+1):'guide'+(b+1),offset:0,p:1,track:displayTrack+1,bpm}),
      draw:(ctx,id,x,y,size)=>ctx.drawImage(lcd,x,y,size,size)};
    const cue={keys:act.keys,simultaneous:true};
    panel.draw({cues:[cue],display},1,-1,0,1);
    setText($('#following'),done?i18n('Fine del brano'):act.oct!=null?
      (act.hold?i18n('Tieni '):i18n('Tasto '))+act.keys[0]+(act.hold?'':' · '+act.text)+' · '+octLabel(act):'T'+(displayTrack+1)+' · '+(act.keys.length?
      (act.hold?i18n('Tieni '):act.keys.length>1?i18n('Tasti '):i18n('Tasto '))+act.keys.join(' + '):i18n('Pausa')));
    setText($('#caption'),device?i18n('Schermata SONG del simulatore, riga ')+(i+1)+i18n(' a 120 BPM. La riga evidenziata segue la scaletta.'):
      i18n('Vista didattica. Il riquadro arancione indica l’ottavo in corso. Per vedere la pagina SONG scegli «Su FM-1».'));
  }
  function open(id,heading){
    $$('#details section').forEach(node=>node.hidden=node.id!==id);
    setText($('#modalHeading'),heading);modal.showModal();modal.scrollTop=0;
  }
  $('#screens').onclick=()=>open('readout',device?'SONG · SLOOP':i18n('Accordo e tasti'));
  $('#credits').onclick=()=>open('about',i18n('Suoni e fonti'));
  $('#getSong').onclick=$('#fileGuide').onclick=()=>open('export',i18n('Su un solo FM-1'));
  $('#helpBtn').onclick=()=>$('#downloads').scrollIntoView({block:'center'});
  $('#close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  function zoom(){
    const big=document.body.classList.toggle('enlarged');
    button($('#zoom'),big?i18n('Chiudi ingrandimento'):i18n('Ingrandisci il pannello'),big?'close':'expand');
    for(const node of $$('header,#entries,.lesson,.console,footer'))node.inert=big;
  }
  $('#zoom').onclick=zoom;
  $('#panel').onclick=e=>{
    const id=panel.hit(e,[]);
    if(id==='LCD')$('#screens').click();
    if(id==='PLAY')toggle();
  };
  window.addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&document.body.classList.contains('enlarged'))zoom();
    if(['INPUT','SELECT'].includes(e.target.tagName))return;
    if(e.code==='Space'&&e.target===document.body){e.preventDefault();toggle()}
    if(e.key==='ArrowRight')$('#nextBar').click();
    if(e.key==='ArrowLeft')$('#backBar').click();
  });
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  atlas.onload=paint;atlas.src=touchSong.lcd;
  document.fonts.ready.then(()=>{panel.background();paint()});
  function openCue(cue,play,solo=false){
    mask=solo?1<<cue.track:15;
    sectionLoop=false;study=pair=previousPart=previousBar=-1;
    $('#follow').value=solo?String(cue.track):'auto';
    seek(cue.start*8,play);updateMixer();
  }
  $$('#entries button').forEach((btn,i)=>btn.onclick=()=>openCue(cues[i],true));
  function route(){
    const cue=cues.find(c=>'#'+c.id===location.hash);
    if(cue)return openCue(cue,false,cue.id==='basso');
    const match=location.hash.match(/^#parte-(\d+)$/);
    if(match){switchVersion(false);choosePart(Number(match[1])-1)}
    else if(['#fm1','#brano'].includes(location.hash))switchVersion(location.hash==='#fm1');
    controls();updateMixer();paint();
  }
  window.addEventListener('hashchange',route);
  route();
})();
