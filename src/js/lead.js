'use strict';
(()=>{
  const advanced=window.lead2;
  const track=lab.track??2;
  const topics=advanced?.topics||[
    [i18n('Detune'),i18n('Dai corpo al lead'),i18n('Un piccolo scarto di intonazione tra le due voci rende il suono più pieno. Se sembra stonato, riduci DTN.'),
      'OSC 1/5',tap(i18n('Tocca [EDIT]. Se serve, gira [SELECT] fino a **OSC 1/5**.'),'EDIT')],
    [i18n('Filtro'),i18n('Apri il filtro'),i18n('Alza CUT per far risaltare la melodia sopra i pad. Se gli acuti pungono, torna un po’ indietro.'),
      'FLT 2/5',turn(i18n('Da **EDIT · OSC** gira [SELECT] di uno scatto fino a **FLT 2/5**.'),'SELECT')],
    [i18n('Rilascio'),i18n('Regola la coda'),i18n('REL regola la coda della nota. Allungala un po’ e ascolta i due Fa♯ prima del Re. Devono restare distinti.'),
      'ENV 1/2',tap(i18n('Tocca [ENV]. Se serve, gira [SELECT] fino a **ENV 1/2**.'),'ENV')],
    [i18n('Chorus'),i18n('Allarga il suono'),i18n('Il chorus allarga il suono. Su FX 1/7 regoli quanto effetto dare alla sola T3. Prova in cuffia.'),
      'FX 1/7',tap(i18n('Tocca [FX]. Se serve, gira [SELECT] fino a **FX 1/7**.'),'FX')],
    [i18n('Delay'),i18n('Aggiungi un’eco'),i18n('Porta DLY al 50% per sentire le ripetizioni nelle pause. Poi scendi al 27% per lasciare spazio alle note.'),
      'FX 1/7',null],
    [i18n('Riverbero'),i18n('Dai spazio al lead'),i18n('Il riverbero simula il suono di una stanza. Attiva «Con base» e riduci REV se la melodia si perde nei pad.'),
      'FX 1/7',null]
  ];
  const controls=lab.controls, initial=controls.map(c=>c.base), example=controls.map(c=>c.target);
  const pretty=(i,v)=>advanced?controls[i].labels[v]:controls[i].labels[v].replace(/([0-9])([a-z])/i,'$1 $2').replace('.',',');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0, edited=advanced?.restore()||example.slice(), compareB=true, running=false;
  const audible=()=>compareB?edited:initial;
  const range=$('#slider'), clock=$('#clock'), modal=$('#details');
  const clockCells=Array.from({length:lab.tracks[track].pattern.length},()=>clock.appendChild(document.createElement('span')));
  advanced?.initClock(clockCells);
  function position(step){
    clock.dataset.step=step;
    clockCells.forEach((s,i)=>s.className=i===step?'beat':i<step?'past':'');
  }
  const audio=leadAudio(position,()=>{
    $('#error').hidden=false;
    play(false);
  });
  function sync(){
    audio({run:running,values:audible(),mix:$('#mix').checked});
  }
  function play(run){
    running=run;
    if(run)$('#error').hidden=true;
    $('#play').innerHTML=run?icon('stop')+i18n('Ferma'):icon('play')+i18n('Suona');
    $('#play').setAttribute('aria-pressed',run);
    if(!run)position(-1);
    sync();
  }
  $('#play').onclick=()=>play(!running);
  $('#mix').onchange=sync;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)});
  window.addEventListener('pagehide',()=>play(false));

  // Compose real 240 px LCD tiles. CHO, DLY and REV share one FX screen.
  const sheet=new Image(), lcd=$('#large'), pixels=lcd.getContext('2d');
  let frame=0, page=-1, previous=-1, shown=0, progress=1, actions=[];
  const knob=i=>'KNOB '+controls[i].knob;
  const samePage=(a,b)=>advanced?controls[a].page===controls[b].page:a===b||(a>=3&&b>=3);
  const onPage=()=>controls.map((_,n)=>n).filter(n=>samePage(n,page));
  const maximum=i=>controls[i].labels.length-1;
  function paintLCD(){
    if(!sheet.naturalWidth)return;
    pixels.drawImage(sheet,240*(page<0?0:controls[page].tile??page+1),0,240,240,0,0,240,240);
    const indices=page<0?[]:onPage();
    for(const i of indices){
      const {x,y,w,h,top,cols=16}=controls[i].box;
      const v=i===active?shown:audible()[i];
      pixels.drawImage(sheet,v%cols*w,top+Math.floor(v/cols)*h,w,h,x,y,w,h);
    }
  }
  const display={
    frame:()=>({id:page<0?'TRACKS':controls[page].name,p:progress,track:track+1,bpm:lab.bpm||139,offset:0}),
    draw(ctx,id,x,y,size){
      paintLCD();
      ctx.drawImage(lcd,x,y,size,size);
    },
    angle(id,angle){
      if(page<0)return angle;
      const index=onPage().find(i=>knob(i)===id);
      if(index==null)return angle;
      return -2.35+(index===active?shown:audible()[index])*4.7/maximum(index);
    }
  };
  function render(gesture,elapsed){
    panel.draw({cues:actions,display},1,-1,gesture,elapsed);
    $$('#actions button').forEach((el,i)=>{
      el.classList.toggle('active',i===gesture);
      el.querySelector('kbd')?.classList.toggle('lit',i===gesture);
    });
  }
  function finish(){
    cancelAnimationFrame(frame);
    page=active;shown=audible()[active];progress=1;
    render(actions.length-1,1);
  }
  function animate(start=0){
    cancelAnimationFrame(frame);
    if(reduced.matches||!sheet.naturalWidth)return finish();
    const begin=performance.now();
    function draw(now){
      const t=Math.max(0,now-begin)/1000;
      const opening=actions.length>1&&start===0&&t<1.12;
      const elapsed=t-(start===0&&actions.length>1&&!opening?1.12:0);
      progress=Math.min(1,elapsed/(opening?1.12:1.55));
      page=opening&&elapsed<.5?(advanced?previous:active===1?0:-1):active;
      const from=initial[active], to=audible()[active];
      shown=opening?from:Math.round(from+(to-from)*Math.min(1,progress*1.25));
      render(opening?0:actions.length-1,elapsed);
      if(progress<1)frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  sheet.onload=()=>animate();
  sheet.src=lab.src;
  document.fonts.ready.then(()=>{panel.background();if(actions.length)animate()});

  $('#settings').innerHTML=controls.map((c,i)=>
    '<button><span>'+pad(i+1)+' · '+c.name+'</span><strong>'+topics[i][0]+'</strong><b></b></button>'
  ).join('');
  $('#defaults').innerHTML=controls.map((c,i)=>
    '<div>'+c.name+' <b>'+pretty(i,c.base)+'</b></div>'
  ).join('');
  function update(){
    const i=active,c=controls[i],v=audible()[i];
    $('#before').setAttribute('aria-pressed',!compareB);
    $('#after').setAttribute('aria-pressed',compareB);
    $('#parameter').textContent=(compareB?'B':'A')+' · '+topics[i][0]+' / '+c.name;
    range.max=maximum(i);range.value=v;
    range.setAttribute('aria-valuetext',pretty(i,v));
    range.style.setProperty('--pos',(v/maximum(i)*100)+'%');
    $('#value').textContent=pretty(i,v);
    $('#initial').innerHTML=i18n('Iniziale <b>')+pretty(i,c.base)+'</b>';
    $('#target').innerHTML=i18n('Prova <b>')+pretty(i,c.target)+'</b>';
    $('#initial').setAttribute('aria-pressed',compareB&&v===c.base);
    $('#target').setAttribute('aria-pressed',compareB&&v===c.target);
    $$('#settings button').forEach((el,n)=>{
      el.setAttribute('aria-current',n===i?'step':'false');
      el.querySelector('b').textContent=pretty(n,edited[n]);
    });
    const identical=edited.every((value,n)=>value===initial[n]);
    $('#tip').textContent=identical?
      i18n('A e B ora suonano uguali. Muovi il cursore per provare un solo parametro o scegli «Esempio completo».'):
      compareB?i18n('Premi Suona e alterna A e B. Scegli un parametro per vedere il gesto e regolarlo mentre il giro suona.'):
      i18n('Stai ascoltando il preset A. Il cursore e i pulsanti sotto di esso modificano B e riattivano il tuo lead.');
    advanced?.update(i,edited,compareB);
    sync();
  }
  function select(i,scroll=false){
    previous=actions.length?active:-1;
    active=i;
    const c=controls[i],[name,title,hint,where]=topics[i];
    const opening=advanced?advanced.opening(previous,i):topics[i][4];
    $('#category').textContent=(advanced?(c.global?i18n('GLOBALE'):'T2'):(i<3?'SYNTH':i18n('EFFETTI')))+' · '+name.toUpperCase();
    $('#count').textContent=i18n('PASSO ')+(i+1)+' / '+controls.length;
    $('#title').textContent=title;
    $('#hint').textContent=hint;
    const text=(opening?'':i18n('Resta su **')+where+'**. ')+i18n('Gira [')+knob(i)+i18n('] fino a **')+c.name+' '+pretty(i,c.target)+'**.';
    actions=[opening,turn(text,knob(i),advanced&&c.target<c.base?-1:1)].filter(Boolean);
    $('#actions').innerHTML=actions.map((a,j)=>'<li><button><span class="num">'+(j+1)+'</span><span>'+markup(a.text)+'</span></button></li>').join('');
    $$('#actions button').forEach((el,j)=>el.onclick=()=>{if(reduced.matches){finish();render(j,1)}else animate(j)});
    $('#next').innerHTML=i===controls.length-1?i18n('Rivedi dal primo')+icon('replay'):i18n('Avanti')+icon('right');
    $('#prev').disabled=i===0;
    update();animate();
    if(scroll&&!document.body.classList.contains('enlarged')&&$('#demo').getBoundingClientRect().top<0)
      $('.stage').scrollIntoView({block:'start'});
  }
  function change(values,b=true){
    edited=values;compareB=b;
    update();finish();
  }
  function adjust(v){
    const patch=edited.slice();
    patch[active]=v;
    change(patch);
  }
  range.oninput=()=>adjust(+range.value);
  $('#initial').onclick=()=>adjust(initial[active]);
  $('#target').onclick=()=>adjust(example[active]);
  $('#example').onclick=()=>change(example.slice());
  $('#reset').onclick=()=>change(initial.slice());
  $('#before').onclick=()=>change(edited,false);
  $('#after').onclick=()=>change(edited,true);
  $('#again').onclick=()=>animate();
  $('#next').onclick=()=>select((active+1)%controls.length,true);
  $('#prev').onclick=()=>select(Math.max(0,active-1),true);
  $$('#settings button').forEach((el,i)=>el.onclick=()=>select(i,true));
  if(!advanced){
    $('#liveMode').onclick=()=>location.href='intermedio.html#live';
    $('#buildMode').onclick=()=>location.href='intermedio.html#passo-1';
  }
  $('#synthMode').onclick=()=>select(0,true);
  function open(id,title){
    $$('#details section').forEach(s=>s.hidden=s.id!==id);
    $('#dialogTitle').textContent=title;
    if(id==='readout'){
      finish();
      const c=controls[active];
      $('#readHint').innerHTML=markup(i18n('Su **')+topics[active][3]+'**, ['+knob(active)+i18n('] regola **')+c.name+i18n('**. Valore attuale **')+pretty(active,audible()[active])+'**.');
    }
    modal.showModal();modal.scrollTop=0;
  }
  $('#setup').onclick=()=>open('start',advanced?i18n('Prepara il Lead 2'):i18n('Parti da FAT LEAD'));
  $('#screens').onclick=()=>open('readout',(controls[active].global?i18n('Globale'):'T'+(track+1))+' · '+topics[active][3]);
  $('#helpBtn').onclick=()=>open('rescue',i18n('Torna al suono iniziale'));
  $('#saveHelp').onclick=()=>open('save',advanced?i18n('Porta B sull’FM-1'):i18n('Salva il giro sull’FM-1'));
  $('#credits').onclick=()=>open('about',i18n('Suoni e fonti'));
  $('#close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  function zoom(){
    const big=document.body.classList.toggle('enlarged');
    button($('#zoom'),big?i18n('Chiudi ingrandimento'):i18n('Ingrandisci il pannello'),big?'close':'expand');
    for(const node of $$('header,.lesson,.console,footer'))node.inert=big;
    $('#zoom').focus({preventScroll:true});
  }
  $('#zoom').onclick=zoom;
  function hit(e){
    const key=panel.hit(e,['SELECT','KNOB 1','KNOB 2','KNOB 3','KNOB 4']);
    const destination={PLAY:$('#play'),LCD:$('#screens'),HOME:$('#setup'),SAVE:$('#saveHelp')};
    if(destination[key])return ()=>destination[key].click();
    if(advanced){
      if(key==='FX'||key==='SELECT')return ()=>select(advanced.next(active,key));
      const i=controls.findIndex((c,n)=>samePage(n,active)&&knob(n)===key);
      if(i<0)return;
      if(i!==active)return ()=>select(i);
      return ()=>adjust(edited[i]===example[i]&&compareB?initial[i]:example[i]);
    }
    if(key==='EDIT')return ()=>select(0);
    if(key==='ENV')return ()=>select(2);
    if(key==='FX')return ()=>select(3);
    if(key==='SELECT'&&active<=1)return ()=>select(1-active);
    if(active>=3&&['KNOB 2','KNOB 3','KNOB 4'].includes(key)){
      const i=Number(key.slice(-1))+1;
      if(active!==i)return ()=>select(i);
    }
    if(key===knob(active))return ()=>adjust(edited[active]===example[active]&&compareB?initial[active]:example[active]);
  }
  $('#panel').onpointermove=e=>e.currentTarget.style.cursor=hit(e)?'pointer':'';
  $('#panel').onclick=e=>hit(e)?.();
  window.addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey||e.target===range)return;
    if(e.key==='Escape'&&document.body.classList.contains('enlarged'))zoom();
    if(e.key==='ArrowRight')$('#next').click();
    if(e.key==='ArrowLeft')$('#prev').click();
    if(e.key===' '&&e.target===document.body){e.preventDefault();play(!running)}
  });
  advanced?.bind({select,change,getValues:()=>edited.slice(),save:()=>$('#saveHelp').click()});
  position(-1);select(0);
})();
