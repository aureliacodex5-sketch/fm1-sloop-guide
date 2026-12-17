'use strict';
(()=>{
  const {steps,tiles,cols}=night, modal=$('#details'),panelEl=$('#panel');
  i18n.fields(steps);
  const chapters=[...new Set(steps.map(s=>s.chapter))];
  const fork=steps.findIndex(s=>s.fork);
  const tracks=[
    [i18n('Basso'),'FM BASS','wave','#297bc7'],
    [i18n('Lead 2'),'FM PLUCK','layers','#159a67'],
    [i18n('Lead 1'),'FAT LEAD','keys','#e5ab12'],
    [i18n('Batteria'),'80S','drum','#eb6325']
  ];
  const pitches={9:79,10:81,12:84}, names={79:i18n('Sol'),81:i18n('La'),84:i18n('Do')};
  const keyOf=n=>({79:9,81:10,84:12})[n];
  const score=night.tracks[1].pattern.map(s=>s[4]?s[0]:s[5]===1?-1:0);
  const tempo={listen:120,try:90,build:120};
  const sheet=new Image(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let mode='listen',index=0,mask=15,solo=0,mixerKey=0,now=-1,run='',lcdId;
  let animation,clock,pulse,pressed=0,trial=null,draft=null;
  const audio=nightPlayer(fail);
  const bit=()=>1<<(steps[index].track-1);
  const mix=()=>mask&(solo||15);
  const bpm=()=>tempo[mode];
  const strip=$('#bars');
  const text=(node,label)=>{if(node.textContent!==label)node.textContent=label};
  function fail(){
    stop();$('#audioError').hidden=false;
  }
  function sound(k,notes){
    try{audio.hit(k,notes)}catch(e){fail()}
  }
  function tile(ctx,id,x,y,size){
    if(!sheet.naturalWidth)return;
    const i=tiles[id];
    if(i===undefined)throw Error(i18n('Display mancante ')+id);
    ctx.drawImage(sheet,i%cols*240,Math.floor(i/cols)*240,240,240,x,y,size,size);
    if(id.includes('mix')&&solo){
      const n=tiles['solo'+solo];
      ctx.drawImage(sheet,n%cols*240,Math.floor(n/cols)*240+78,240,35,x,y+78*size/240,size,35*size/240);
    }
  }
  function draw(cue,id,elapsed=1,p=1){
    const speed=bpm()===90&&tiles['slow-'+id]!=null?'slow-':'';
    lcdId=speed+id;
    const display={
      frame:()=>({id:lcdId,offset:cue.hold?keyMotion.hold:0,p,track:cue.track||2,
        bpm:mode==='build'&&index===0?90:bpm()}),
      draw:tile
    };
    const res=panel.draw({cues:[cue],display},1,-1,0,elapsed);
    if(modal.open&&!$('#readout').hidden)enlarge();
    return res;
  }
  function scene(){
    if(mode==='build')return;
    const count=run==='record'&&now<0,assist=mode!=='try'||$('#lights').checked;
    const line=run==='review'?trial:score;
    const held=score[now]===-1&&line[now]<=0&&line[now-1]>0;
    const note=now<0?0:line[held?now-1:now];
    const key=pressed||(assist&&note>0&&(mode==='try'||(mix()&2))?keyOf(note):0);
    const showMixer=mode==='listen'&&mixerKey;
    let id='complete';
    if(count)id='click'+Math.min(4,Math.ceil(-now/2));
    else if(run==='record')id='recording';
    else if(now>=0)id='play'+now;
    else if(mode==='try')id='count';
    if(showMixer)id='mix'+(15^mask);
    draw(showMixer?{keys:[mixerKey],hold:'GLO'}:{keys:key?[key]:[],simultaneous:true},id);
    $$('#takeKeys button').forEach(el=>el.classList.toggle('on',+el.dataset.pad===key));
    const msg=showMixer?'GLO + '+mixerKey+' · '+(mixerKey>4?i18n('Solo'):'Mute'):
      count?i18n('Pronti · ')+Math.min(4,Math.ceil(-now/2)):
      pressed?i18n('Tasto ')+pressed+' · '+names[pitches[pressed]]:
      assist&&key?(held?i18n('Tieni '):i18n('Tasto '))+key+' · '+names[note]+' · OCT +1':
      !run?'T2 · FM PLUCK':now<0?i18n('Pronti'):i18n('Battuta ')+(1+(now>>3))+' · '+((now%8)+1)+'/8';
    text($('#following'),msg);
  }
  function animate(force=false){
    cancelAnimationFrame(animation);
    if(mode!=='build')return scene();
    const s=steps[index],start=performance.now(),offset=s.hold?keyMotion.hold:0;
    const duration=s.knob?1.8:offset+Math.max(1.05,(s.simultaneous?1:s.keys.length)*keyMotion.period);
    function tick(time){
      const t=reduced.matches&&!force?duration:Math.max(0,(time-start)/1000);
      const n=Math.min(s.keys.length,Math.max(0,Math.floor((t-offset-keyMotion.press)/keyMotion.period)+1));
      const id=s.finish&&now>=0?'play'+now:s.screen+(tiles[s.screen+'1']!=null?n:0);
      const result=draw(s,id,t,Math.min(1,t/duration));
      $$('#instruction kbd').forEach(k=>k.classList.toggle('now',!result.finished&&k.textContent===String(result.target)));
      if(!result.finished)animation=requestAnimationFrame(tick);
    }
    tick(start);
  }
  function enlarge(){
    tile($('#bigScreen').getContext('2d'),lcdId,0,0,240);
    text($('#caption'),mode==='build'?steps[index].title:$('#following').textContent);
  }
  function open(id,heading){
    $$('#details section').forEach(s=>s.hidden=s.id!==id);
    text($('#modalHeading'),heading);
    if(id==='readout')enlarge();
    if(id==='hardware')tile($('#ready').getContext('2d'),bpm()===90?'slow-count':'count',0,0,240);
    modal.showModal();modal.scrollTop=0;
  }
  $('#songs').onclick=()=>open('catalog',i18n('Brani ed esercizi'));
  $('#helpBtn').onclick=()=>open('rescue',i18n('Correggi una prova'));
  $('#screens').onclick=()=>open('readout',i18n('Display FM-1'));
  $('#saveHelp').onclick=()=>open('safe',i18n('Un giro nuovo'));
  $('#credits').onclick=()=>open('about',i18n('Suoni e fonti'));
  $('#howRec').onclick=()=>open('hardware',i18n('Registra sulla T2'));
  $('#jumpFork').onclick=()=>{modal.close();go('build',fork)};
  $('#close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  function zoom(){
    const big=document.body.classList.toggle('enlarged');
    button($('#zoom'),big?i18n('Chiudi ingrandimento'):i18n('Ingrandisci il pannello'),big?'close':'expand');
    for(const node of $$('header,.lesson,.console,footer'))node.inert=big;
    $('#zoom').focus({preventScroll:true});
  }
  $('#zoom').onclick=zoom;
  $('#again').onclick=()=>animate(true);
  function showStep(){
    const s=steps[index];
    $('#part').value=s.chapter;
    $('#buildProgress span').style.width=100*(index+1)/steps.length+'%';
    text($('#progress'),i18n('PASSO ')+pad(index+1)+' / '+steps.length+' · '+(index<2?i18n('INIZIO'):'T'+s.track));
    text($('#title'),s.title[0].toUpperCase()+s.title.slice(1));
    text($('#hint'),s.hint);
    $('#instruction').innerHTML=markup(s.text);
    $$('#instruction kbd').forEach(k=>{
      if(k.textContent===s.hold)k.className='hold';
      else if(k.textContent===s.knob||s.keys.map(String).includes(k.textContent))k.className='lit';
    });
    const ctx=$('#context');
    ctx.hidden=!(index===0||s.finish||s.fork||s.savePoint);
    text(ctx,s.fork?i18n('Preferisco registrare il lead'):s.finish||s.savePoint?i18n('Salva il giro'):i18n('Ho già un brano. Come riparto?'));
    ctx.onclick=()=>s.fork?go('try'):$('#saveHelp').click();
    $('#prev').disabled=!index;
    $('#next').innerHTML=(s.finish?i18n('Suona tu'):i18n('Avanti'))+icon('right');
    $('#hit').hidden=!s.pitches;
    $('#hit').innerHTML=icon('sound')+(s.simultaneous||s.pitches?.length>1?i18n('Accordo'):s.track===4?i18n('Colpo'):i18n('Nota'));
    controls();animate();
  }
  $('#part').innerHTML=chapters.map(c=>'<option>'+c+'</option>').join('');
  $('#part').onchange=e=>go('build',steps.findIndex(s=>s.chapter===e.target.value));
  $('#prev').onclick=()=>go('build',Math.max(0,index-1));
  $('#next').onclick=()=>index===steps.length-1?go('try'):go('build',index+1);
  $('#hit').onclick=()=>{const s=steps[index];if(s.pitches)sound(s.track-1,s.pitches)};
  $('#buildStart').onclick=()=>go('build',0);
  $('#mixRows').innerHTML=tracks.map(([name,preset,glyph,tone],i)=>
    '<div class="stem" style="--tone:'+tone+i18n('"><button class="mute" aria-label="Traccia ')+(i+1)+' · '+name+'">'+
    '<span>'+icon(glyph)+'</span><strong>T'+(i+1)+' · '+name+'</strong><small>'+preset+'</small><i></i></button>'+
    '<button class="single" aria-label="Solo '+name+'">Solo</button></div>').join('');
  $$('.stem').forEach((row,i)=>{
    row.querySelector('.mute').onclick=()=>channel(i,false);
    row.querySelector('.single').onclick=()=>channel(i,true);
  });
  function channel(i,isSolo){
    const flag=1<<i;
    if(isSolo)solo^=flag;
    else mask^=flag;
    mixerKey=i+(isSolo?5:1);
    updateMixer();scene();
    clearTimeout(pulse);pulse=setTimeout(()=>{mixerKey=0;scene()},1300);
  }
  function updateMixer(){
    if(run==='play')audio.mix(mix());
    $$('.stem').forEach((row,i)=>{
      const heard=!!(mix()&(1<<i));
      row.classList.toggle('muted',!heard);
      row.querySelector('.mute').setAttribute('aria-pressed',!!(mask&(1<<i)));
      row.querySelector('.single').setAttribute('aria-pressed',!!(solo&(1<<i)));
      row.querySelector('.mute').title='GLO + '+(i+1)+' · '+(mask&(1<<i)?i18n('Spegni '):i18n('Accendi '))+tracks[i][0];
      row.querySelector('.single').title='GLO + '+(i+5)+i18n(' · Solo ')+tracks[i][0];
      row.querySelector('i').innerHTML=icon(heard?'sound':'mute');
    });
    $('#all').disabled=mask===15&&!solo;
    text($('#mixHelp'),!mix()?i18n('Tutte le parti sono silenziose. Premi «Riattiva tutte».'):solo?i18n('Puoi sommare più Solo. Le tracce spente restano mute.'):i18n('Tocca una traccia per spegnerla. Con Solo la ascolti da sola.'));
  }
  $('#all').onclick=()=>{mask=15;solo=0;mixerKey=0;updateMixer();scene()};
  for(const el of $$('.rates')){
    for(const speed of [90,120]){
      const btn=document.createElement('button');
      btn.dataset.bpm=speed;
      btn.textContent=speed+' BPM';
      btn.onclick=()=>{
        if(run==='record'||speed===bpm())return;
        const playing=run;
        stop();tempo[mode]=speed;
        controls();position(-1);
        if(playing)start(playing);
      };
      el.appendChild(btn);
    }
  }
  const slots=[];
  for(let bar=0;bar<2;bar++){
    const box=document.createElement('div');
    box.className='bar';
    box.innerHTML=i18n('<div class="barHead"><strong>Battuta ')+(bar+1)+'</strong><span>'+
      (bar?i18n('Rem · Sol'):i18n('Lam · Fa'))+'</span></div><div class="keysRow"></div>';
    strip.appendChild(box);
    for(let i=8*bar;i<8*(bar+1);i++){
      const n=score[i],node=document.createElement(n>0?'button':'div');
      node.className='slot '+(n>0?'note':n<0?'tie':'rest');
      node.innerHTML='<small>'+pad(i+1)+'</small><strong>'+(keyOf(n)|| (n<0?'—':'·'))+'</strong><span>'+
        (names[n]||(n<0?i18n('tieni'):''))+'</span>';
      if(n>0){
        node.setAttribute('aria-label',i18n('Passo ')+(i+1)+' · '+names[n]+i18n(' · tasto ')+keyOf(n));
        node.onclick=()=>tapPad(keyOf(n));
      }
      box.querySelector('.keysRow').appendChild(node);slots.push(node);
    }
  }
  function position(step){
    now=step;
    strip.dataset.step=step;
    slots.forEach((s,i)=>s.classList.toggle('current',step===i));
    text($('#counter'),step<0?(run==='record'?i18n('CONTO · ')+Math.min(4,Math.ceil(-step/2)):bpm()+' BPM · 1/8'):
      i18n('BATTUTA ')+(step<8?1:2)+' · '+pad(step+1)+'/16');
    if(mode==='build'){
      if(steps[index].finish&&step>=0)draw(steps[index],'play'+step);
    }else scene();
  }
  function marks(take){
    slots.forEach((node,i)=>{
      node.classList.toggle('right',!!take&&score[i]>0&&take[i]===score[i]);
      node.classList.toggle('wrong',!!take&&(score[i]>0||take[i]>0)&&take[i]!==score[i]);
      const old=node.querySelector('em');if(old)old.remove();
      if(take&&(score[i]>0||take[i])){
        const label=document.createElement('em');
        label.textContent=take[i]===score[i]?'✓':keyOf(take[i])||'–';
        node.appendChild(label);
      }
    });
    text($('#explain'),take?i18n('Sotto ogni passo vedi la tua prova. Il segno ✓ indica il tasto giusto. In rosso trovi il tasto premuto o un trattino se manca.'):
      i18n('Tocca una nota per sentirla. La linea indica una nota da tenere, il punto una pausa.'));
  }
  function report(){
    let msg=i18n('Sul computer usa A, S e D. Sul telefono tocca i tasti qui sopra.');
    if(trial){
      const hits=trial.filter((note,i)=>note&&note===score[i]).length;
      const extra=trial.filter((note,i)=>note&&score[i]<=0).length;
      msg=hits+i18n('/8 attacchi corretti')+(extra?' · '+extra+i18n(' fuori posto'):'')+'. '+
        (hits===8&&!extra?i18n('Prova senza aiuto LED o a 120 BPM.'):i18n('Controlla i passi in rosso sotto il giro.'));
    }
    text($('#report'),msg);
    marks(mode==='try'?trial:null);
  }
  function controls(){
    for(const btn of $$('.rates button')){
      btn.setAttribute('aria-pressed',+btn.dataset.bpm===bpm());
      btn.disabled=run==='record';
    }
    for(const [id,type,label] of [['play','play',i18n('Suona')],['hear','part',index<2||steps[index].finish?i18n('Senti il giro'):i18n('Senti T')+steps[index].track],
      ['model','model',i18n('Ascolta il giro')],['review','review',i18n('Riascoltati')],['record','record',i18n('Registra')]]){
      const on=run===type,btn=$('#'+id);
      btn.innerHTML=icon(on?'stop':type==='record'?'sound':'play')+(on?(type==='record'?i18n('Annulla'):i18n('Ferma')):label);
      btn.setAttribute('aria-pressed',on);
    }
    $('#clear').disabled=$('#review').disabled=!trial||run==='record';
    $('#model').disabled=run==='record';
    $('#tryCard').classList.toggle('taking',run==='record');
    for(const s of slots)if(s.tagName==='BUTTON')s.disabled=run==='record';
  }
  function stop(){
    cancelAnimationFrame(clock);
    audio.stop();
    draft=null;pressed=0;run='';
    controls();position(-1);report();
    if(mode==='build'&&steps[index].finish)animate();
  }
  function tick(){
    const elapsed=audio.position();
    if(run==='record'&&elapsed>=16){
      trial=draft;stop();return;
    }
    const step=elapsed<0?Math.max(-8,Math.floor(elapsed)):Math.floor(elapsed)%16;
    if(now!==step){
      position(step);
      if(run==='record'){
        text($('#report'),step<0?i18n('Aspetta · ')+Math.ceil(-step/2):
          !$('#lights').checked?i18n('Suona · Battuta ')+(step<8?1:2):
          score[step]>0?i18n('Tasto ')+keyOf(score[step])+' · '+names[score[step]]:
          score[step]===-1?i18n('Tieni la nota'):i18n('Pausa'));
      }
    }
    clock=requestAnimationFrame(tick);
  }
  function start(type){
    const was=run;stop();
    if(was===type)return;
    $('#audioError').hidden=true;
    const count=type==='record';
    const bits=count?13:type==='play'?mix():type==='part'&&index>=2&&!steps[index].finish?bit():15;
    try{audio.start(bpm(),bits,count,type==='review'?trial:null,type==='part'&&!!steps[index].pluck)}
    catch(e){fail();return}
    run=type;
    if(count){draft=Array(16).fill(0);marks(null)}
    controls();tick();
  }
  for(const [id,type] of Object.entries({play:'play',hear:'part',record:'record',review:'review',model:'model'}))
    $('#'+id).onclick=()=>start(type);
  $('#clear').onclick=()=>{trial=null;stop()};
  $('#lights').onchange=scene;
  let glow;
  function tapPad(key){
    const n=pitches[key];
    if(!n)return;
    if(run==='record'){
      const time=audio.position(),step=Math.round(time);
      if(time>=0&&step<16)draft[step]=n;
    }
    sound(1,[n]);
    if(mode==='build')return;
    pressed=key;scene();
    clearTimeout(glow);glow=setTimeout(()=>{pressed=0;scene()},144);
  }
  for(const [k,letter] of [[9,'A'],[10,'S'],[12,'D']]){
    const btn=document.createElement('button');
    btn.dataset.pad=k;
    btn.innerHTML='<b>'+k+'</b>'+names[pitches[k]]+'<kbd>'+letter+'</kbd>';
    btn.onpointerdown=e=>{if(e.button===0)tapPad(k)};
    btn.onclick=e=>{if(e.detail===0)tapPad(k)};
    $('#takeKeys').appendChild(btn);
  }
  const target=e=>panel.hit(e,mode==='build'?steps[index].keys:[9,10,12]);
  panelEl.onpointermove=e=>{panelEl.style.cursor=['LCD','PLAY','REC',9,10,12].includes(target(e))||mode==='build'?'pointer':''};
  panelEl.onpointerdown=e=>{
    const id=target(e);
    if(id==='LCD')return $('#screens').click();
    if(id==='PLAY')return start(mode==='listen'?'play':mode==='build'?'part':run==='record'?'record':'model');
    if(mode==='build'){animate(true);if(steps[index].pitches)$('#hit').click();return}
    if(id==='REC')return mode==='try'?start('record'):go('try');
    if(typeof id==='number')tapPad(id);
  };
  function go(to,idx=index,push=true){
    if(document.body.classList.contains('enlarged'))zoom();
    stop();clearTimeout(pulse);mixerKey=0;cancelAnimationFrame(animation);
    mode=to;index=idx;
    for(const btn of $$('nav button')){
      const on=btn.dataset.mode===mode;
      btn.setAttribute('aria-current',on?'page':'false');
      $('#'+btn.dataset.mode+'Card').hidden=!on;
    }
    $('#legend').hidden=$('#again').hidden=mode!=='build';
    $('#following').hidden=mode==='build';
    document.body.dataset.mode=mode;
    if(mode==='build')showStep();
    else{updateMixer();scene()}
    controls();position(-1);report();
    const hash=mode==='build'?'#passo-'+(index+1):mode==='try'?'#prova':'#ascolta';
    if(push&&location.hash!==hash)history.replaceState(null,'',hash);
    if(push&&$('#demo').getBoundingClientRect().top<0)$('.stage').scrollIntoView();
  }
  function route(){
    const match=location.hash.match(/^#passo-(\d+)$/);
    if(match)go('build',Math.max(0,Math.min(steps.length-1,+match[1]-1)),false);
    else go(location.hash==='#prova'?'try':'listen',index,false);
  }
  $$('nav button').forEach(btn=>btn.onclick=()=>go(btn.dataset.mode));
  window.addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
    if(e.key==='Escape'&&document.body.classList.contains('enlarged'))return zoom();
    if(mode==='build'){
      if(e.key==='ArrowRight')$('#next').click();
      if(e.key==='ArrowLeft')$('#prev').click();
    }else if(!e.repeat){
      const key={KeyA:9,KeyS:10,KeyD:12}[e.code];
      if(key)tapPad(key);
    }
    if(e.code==='Space'&&e.target===document.body){
      e.preventDefault();
      if(!e.repeat)start(mode==='build'?'part':mode==='try'?'record':'play');
    }
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  sheet.onload=()=>{animate();if(modal.open&&!$('#hardware').hidden)tile($('#ready').getContext('2d'),'count',0,0,240)};
  sheet.src=night.src;
  route();
  document.fonts.ready.then(()=>{panel.background();animate()});
})();
