for(const source of [danceData,introData,themeData]){
  i18n.fields(source.steps);
  i18n.fields(source.edits);
  i18n.fields(source.score);
}
const mainTheme=sloopAudio.useTheme;
const {introPage,editPage}=sloopAudio;
const data=introPage?introData:mainTheme?themeData:danceData;
let leadTake=danceData, scoreSource, practicing=false;
const {score}=data;
const atlas=editPage?introData:data;
const {frames:tiles,cols}=atlas;
const steps=editPage?atlas.edits:data.steps;
const stepOffset=editPage?atlas.steps.length:0;
const tracks=[
  [i18n('Basso'),'FM BASS','wave','#4392eb'],
  [i18n('Pad'),'WARM PAD','layers','#23b77d'],
  [i18n('Lead'),'FAT LEAD','keys','#eeb921'],
  [i18n('Batteria'),'909','drum','#ff722c']
];
const stages=[
  {mask:4, take:danceData, label:i18n('Intro'), title:i18n('Intro · Arpeggio'), hold:'SAVE', keys:[4],
    text:i18n('A musica ferma, tieni [SAVE] e tocca [4] per D. Lascia [SAVE] e premi [PLAY/STOP].')},
  {mask:4, take:introData, label:i18n('Lead'), title:i18n('Tema semplice'), hold:'SAVE', keys:[2],
    text:i18n('Nella quarta battuta dell’intro tieni [SAVE] e tocca [2]. Al giro successivo entra B, con il tema semplice.')},
  {mask:12, take:themeData, label:i18n('+ Drums'), title:i18n('Tema completo e batteria'), hold:'SAVE', keys:[3],
    text:i18n('Nella quarta battuta di B tieni [SAVE] e tocca [3]. In C entra la 909 insieme al lead completo.')},
  {mask:13, take:themeData, label:i18n('+ Basso'), title:i18n('Entra il basso'), hold:'GLO', keys:[1],
    text:i18n('Tieni [GLO] e tocca [1]. Il basso entra in levare, tra un colpo di cassa e il successivo.')},
  {mask:15, take:themeData, label:i18n('+ Pad'), title:i18n('Entra il pad'), hold:'GLO', keys:[2],
    text:i18n('Tieni [GLO] e tocca [2]. Il pad completa il giro con un accordo per battuta.')}
];
const finalStage=stages.length-1;
const lcdImage=new Image();
lcdImage.src=atlas.src;
const cycle=304576/44100;
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let level=0, mask=4, solo=0, build=false, cursor=0, current, action, lastTime=0;
let animation,clockTimer,clock,playing=false,beat=0,plan=[],lastFrame,gridStep=-1;
const live=()=>mask&(solo||15);
const last=steps.length-1;
const chapters=[...new Set(steps.map(s=>s.chapter))];
const chapterStart=name=>steps.findIndex(s=>s.chapter===name);
const currentBit=()=>1<<(steps[cursor].track-1);
const timeNow=()=>clock?.()||0;
function markupKeys(text,cue){
  const node=document.createElement('span');
  node.innerHTML=markup(text);
  node.querySelectorAll('kbd').forEach(k=>{
    if(k.textContent===cue.hold)k.className='hold';
    else if(cue.knob===k.textContent||cue.keys.map(String).includes(k.textContent))k.className='lit';
  });
  return node.innerHTML;
}
function drawTile(c,id,x,y,size,top=0,height=240){
  if(!lcdImage.naturalWidth)return;
  const n=tiles[id];
  if(n===undefined)throw new Error(i18n('Display mancante ')+id);
  c.drawImage(lcdImage,n%cols*240,Math.floor(n/cols)*240+top,240,height,x,y+top*size/240,size,height*size/240);
}
const display={
  frame(index,fix,gesture,t){
    const c=action;
    const many=c.alternatives||c.simultaneous;
    const offset=c.hold?keyMotion.hold:0;
    const p=Math.min(1,t/(c.knob?1.8:offset+Math.max(1.05,(many?1:c.keys.length)*keyMotion.period)));
    const moved=Math.max(0,Math.min(c.keys.length,Math.floor((t-offset-keyMotion.press)/keyMotion.period)+1));
    let id=c.hold==='SAVE'?'section'+c.keys[0]:'mix'+(15^mask);
    if(build){
      const base='step'+(stepOffset+cursor)+'-';
      id=base+(tiles[base+'1']!==undefined?moved:0);
    }
    lastFrame=id;
    return {id,p,offset,bpm:cursor===0&&build&&!editPage?90:139,track:c.track};
  },
  draw(c,id,x,y,size){
    drawTile(c,id,x,y,size);
    // Mute and solo occupy separate rows in the native 240px mixer.
    if(id.startsWith('mix')&&solo)drawTile(c,'solo'+solo,x,y,size,78,35);
  }
};
function paint(t){
  lastTime=t;
  const result=panel.draw(current,1,-1,0,t);
  const target=result.target;
  $$('#instruction kbd,#direction kbd').forEach(k=>{
    k.classList.toggle('now',!result.finished&&k.textContent===String(target));
  });
  if($('#details').open&&!$('#readout').hidden)enlargeReadout();
  return result.finished;
}
function animate(force=false){
  clearTimeout(animation);
  current={cues:[action],display};
  if(lowMotion&&!force){paint(Infinity);return}
  const start=performance.now();
  function tick(){
    if(!paint((performance.now()-start)/1000))animation=setTimeout(tick,34);
  }
  tick();
}
function enlargeReadout(){
  display.draw($('#bigScreen').getContext('2d'),lastFrame,0,0,240);
  $('#readoutCaption').textContent=build?steps[cursor].title:action.hold==='SAVE'?i18n('Sezioni · 1 per A, 2 per B, 3 per C, 4 per D.'):i18n('Prima riga · Mute 1–4. Seconda riga · Solo 5–8.');
}
function openInfo(id){
  $$('#details section').forEach(s=>s.hidden=s.id!==id);
  if(!$('#details').open)$('#details').showModal();
  $('#details').scrollTop=0;
  $('#close').focus({preventScroll:true});
  if(id==='readout')enlargeReadout();
}
$('#helpBtn').onclick=()=>openInfo('rescue');
$('#openReset').onclick=$('#startHelp').onclick=()=>openInfo('freshLoop');
$('#changeLead').onclick=()=>openInfo('leadEdit');
$('#setupSong').onclick=()=>openInfo('songGuide');
$('#credits').onclick=()=>openInfo('aboutDance');
$('#screens').onclick=()=>openInfo('readout');
$('#close').onclick=()=>$('#details').close();
$('#details').onclick=e=>{if(e.target===$('#details'))$('#details').close()};
function zoom(){
  const big=document.body.classList.toggle('enlarged');
  button($('#zoom'),big?i18n('Chiudi ingrandimento'):i18n('Ingrandisci il pannello'),big?'close':'expand');
  for(const node of $$('header,.lesson,.console,footer'))node.inert=big;
  $('#zoom').focus({preventScroll:true});
}
$('#zoom').onclick=zoom;
$('#sound').onclick=()=>{
  sloopAudio.setEnabled(!sloopAudio.enabled);
  updateAudioButtons();
  if(sloopAudio.enabled){
    if(build)preview();
    else sloopAudio.prepareDance();
  }
};

$('#entrances').innerHTML=stages.map(({label},i)=>
  '<button data-level="'+i+'"><b>'+pad(i+1)+'</b>'+label+'</button>').join('');
$('#clock').innerHTML='<span></span>'.repeat(16);
$('#strips').innerHTML=tracks.map(([name,preset,glyph,tone],i)=>
  '<div class="strip" style="--tone:'+tone+'">'+
  '<button class="channel" data-key="'+(i+1)+i18n('" aria-label="Traccia ')+(i+1)+' · '+name+'">'+
  '<span class="stripIcon">'+icon(glyph)+'</span><span class="channelName">'+name+'<small>'+preset+'</small></span>'+
  '<span class="state"></span></button>'+
  '<div class="stripFoot"><span><kbd>'+(i+1)+'</kbd> On/off</span><button data-key="'+(i+5)+'" class="solo" aria-label="Solo '+name+'"><kbd>'+(i+5)+'</kbd> Solo</button></div></div>').join('');
for(const chapter of chapters)$('#part').add(new Option(chapter,chapter));
function updateAudioButtons(){
  const enabled=sloopAudio.enabled;
  $('#sound').innerHTML=icon(enabled?'sound':'mute')+i18n('<span>Suoni</span>');
  $('#sound').setAttribute('aria-pressed',String(enabled));
  $('#sound').title=enabled?i18n('Disattiva i suoni'):i18n('Attiva i suoni');
  $('#perform').innerHTML=playing?icon('stop')+i18n('Ferma'):icon('play')+i18n('Suona');
  $('#perform').setAttribute('aria-pressed',String(playing));
  $('#previewLead').innerHTML=playing&&live()===4?icon('stop')+i18n('Ferma'):icon('play')+i18n('Solo lead');
  for(const [id,part,title] of [['#slowStart','start',i18n('Inizio')],['#slowEnding','ending',i18n('Finale')]]){
    const running=practicing===part;
    $(id).innerHTML=running?icon('stop')+i18n('Ferma'):icon('play')+title+' · 90 BPM';
    $(id).setAttribute('aria-pressed',String(running));
  }
  $('#leadName').textContent=leadTake===danceData?i18n('Arpeggio'):leadTake===introData?i18n('Lead semplice'):i18n('Lead completo');
  if(!practicing)showScore(playing && !build ? leadTake : data);
  $('#hearPart').innerHTML=playing?icon('stop')+i18n('Ferma'):icon('play')+i18n('Ascolta');
}
function drawStates(){
  $$('.strip').forEach((el,i)=>{
    const bit=1<<i, on=!!(mask&bit), heard=!!(live()&bit);
    const channel=el.querySelector('.channel'), s=el.querySelector('.solo');
    el.classList.toggle('heard',heard);
    el.classList.toggle('excluded',on&&!heard);
    channel.setAttribute('aria-pressed',String(on));
    channel.title=(on?i18n('Spegni '):i18n('Accendi '))+tracks[i][0]+' · GLO + '+(i+1);
    el.querySelector('.state').textContent=on?(heard?'ON':'—'):'OFF';
    s.setAttribute('aria-pressed',String(!!(solo&bit)));
    s.title=i18n('Solo ')+tracks[i][0]+' · GLO + '+(i+5);
  });
  $('#resetMix').disabled=mask===15&&!solo;
  updateAudioButtons();
  const msg=live()===0?i18n('Nessuna traccia udibile. Premi “Tutte attive” per ripristinare il mix.'):
    solo?i18n('Solo attivo. I solo si sommano. Una traccia su OFF resta muta finché non la riaccendi.'):
    $('#auto').checked?i18n('D · Arpeggio → B · Tema semplice → C · Tema completo con batteria. Poi entrano il basso e il pad.'):
    i18n('Sull’FM-1 tieni GLO e tocca 1–4 per accendere o spegnere le tracce. Con 5–8 le ascolti in solo. Per lasciare il mixer aperto tieni GLO e tocca HOME.');
  $('#mixTip').textContent=msg;
}
function updateClock(n){
  beat=n;
  if(!playing)highlight(-1);
  $('#counter').textContent=i18n('BATTUTA ')+(Math.floor(n/4)+1)+' / 4';
  $$('#clock span').forEach((el,i)=>{
    el.classList.toggle('past',i<n&&playing);
    el.classList.toggle('beat',i===n&&playing);
  });
}
// Schedule the next change at the next complete four-bar boundary. Manual
// changes replace the plan without restarting any source or resetting time.
// Three synchronized sources share the same T3 mute and solo controls.
function audioMask(m=live(),take=leadTake){
  const voice=take===danceData?32:take===introData?16:4;
  return (m&4) ? (m&~4)|voice : m;
}
function schedule(){
  plan=[];
  if(!build&&$('#auto').checked){
    const start=Math.floor(timeNow()/cycle);
    for(let i=level+1;i<stages.length;i++)plan.push([(start+i-level)*cycle,i]);
  }
  sloopAudio.mix(audioMask(),plan.map(([at,i])=>[at,audioMask(stages[i].mask,stages[i].take)]));
}
function play(){
  sloopAudio.stop();
  if(!sloopAudio.enabled)sloopAudio.setEnabled(true);
  playing=true;
  updateAudioButtons();updateClock(0);
  schedule();
  sloopAudio.dance(timer=>{
    clearTimeout(clockTimer);
    clock=timer;
    if(!timer){
      playing=false;
      const pending=!build&&level<2&&beat>=12&&$('#auto').checked;
      updateClock(0);
      if(pending)describeLive();
      else updateAudioButtons();
      return;
    }
    function tick(){
      const seconds=clock();
      while(plan.length&&seconds>=plan[0][0]){
        const next=plan.shift()[1];
        setLevel(next,true);
      }
      const n=Math.floor(seconds/cycle*16)%16;
      if(beat!==n){
        updateClock(n);
        if(!build&&$('#auto').checked&&n===12&&level<2)cueNextSection();
      }
      highlight(live()&4?Math.floor(seconds/cycle*32)%32:-1);
      clockTimer=setTimeout(tick,34);
    }
    tick();
  });
}
function toggle(){if(playing)sloopAudio.stop();else play()}
$('#perform').onclick=$('#hearPart').onclick=toggle;
function showCue(heading,text,hold,keys){
  action={keys,hold,track:2};
  $('#direction').innerHTML='<strong>'+heading+'</strong><p>'+markupKeys(text,action)+'</p>';
  animate();
}
function cueNextSection(){
  const next=stages[level+1];
  showCue(level===0?i18n('Prepara il tema semplice'):i18n('Prepara il tema completo'),
    i18n('Ora tieni [SAVE], tocca [')+next.keys[0]+i18n('] e lascia [SAVE]. Il cambio parte alla prossima battuta.'),
    next.hold,next.keys);
}
function describeLive(customKey,transition){
  const stage=stages[level];
  const custom=customKey!==undefined;
  const manual=custom&&customKey>0;
  let {keys,hold,text,title}=stage;
  if(hold==='GLO'&&transition&&transition.join()!==keys.join()){
    keys=transition;
    text=transition.length?i18n('Tieni [GLO] e tocca ')+transition.map(k=>'['+k+']').join(' → ')+i18n('. Poi lascia [GLO].'):
      i18n('Le tracce sono già impostate per questa entrata. Continua a suonare.');
  }
  if(custom){
    title=i18n('Mix libero');
    keys=manual?[customKey]:[];
    hold='GLO';
    if(manual){
      const t=(customKey-1)%4;
      const name=tracks[t][0];
      const status=customKey>4?(solo&(1<<t)?i18n('in solo'):i18n('fuori dal solo')):(mask&(1<<t)?i18n('attiva'):i18n('spenta'));
      text='**'+name+i18n('** · Traccia ')+(t+1)+' '+status+i18n('. Tieni [GLO] e tocca [')+customKey+i18n('] per invertire la scelta.');
    }else text=i18n('Tutte le tracce sono attive. Scegli un’entrata qui sopra o prova i tasti del mixer.');
  }
  if(!custom&&level===1&&leadTake===themeData){
    title=i18n('Tema completo · Solo lead');
    hold='GLO';keys=[7];text=i18n('Con T3 attiva, tieni [GLO] e tocca [7] per ascoltare il lead da solo.');
  }
  showCue(title,text,hold,keys);
  $$('#entrances button').forEach((el,i)=>el.setAttribute('aria-pressed',String(!custom&&level===i)));
  $('#back').disabled=level===0&&!custom;
  $('#advance').innerHTML=custom?i18n('Vai all’intro ')+icon('right'):level===finalStage?i18n('Intro ')+icon('replay'):
    (level===0?i18n('Salta intro '):i18n('Avanti '))+icon('right');
  $('#advance').dataset.intro=String(custom);
  $('#mixHint').textContent=$('#auto').checked?i18n('Un cambio ogni quattro battute.'):i18n('Prova i tasti 1–8 della tastiera per cambiare il mix.');
  drawStates();
}
function setLevel(i,fromClock=false,initial=false,take=stages[i].take){
  const next=stages[i].mask;
  const transition=[];
  for(let n=0;n<4;n++)if(solo&(1<<n))transition.push(5+n);
  for(let n=0;n<4;n++)if((mask^next)&(1<<n))transition.push(1+n);
  level=i;mask=next;solo=0;leadTake=take;
  describeLive(undefined,initial?null:transition);
  if(!fromClock)schedule();
}
function manualLevel(i,take){
  $('#auto').checked=false;
  setLevel(i,false,false,take);
}
function restartAt(i){
  const resume=playing;
  sloopAudio.stop();
  $('#auto').checked=true;
  setLevel(i,false,true);
  if(resume)play();
}
function advance(delta){
  if(build){
    if(cursor===last&&delta>0)return navigate('live');
    return navigate(Math.max(0,Math.min(last,cursor+delta)));
  }
  if($('#advance').dataset.intro==='true'||(delta>0&&level===finalStage))return restartAt(0);
  if(delta>0&&level===0&&$('#auto').checked)return restartAt(1);
  manualLevel(Math.max(0,level+delta));
}
$('#advance').onclick=()=>advance(1);
$('#back').onclick=()=>advance(-1);
$('#auto').onchange=()=>{
  if($('#auto').checked&&($('#advance').dataset.intro==='true'||level===finalStage))return restartAt(0);
  if($('#auto').checked)leadTake=stages[level].take;
  describeLive();
  schedule();
};
function mixerKey(n){
  if(build)return;
  $('#auto').checked=false;
  if(!n){mask=15;solo=0;}
  else if(n<=4)mask^=1<<(n-1);
  else solo^=1<<(n-5);
  schedule();
  describeLive(n);
  $('#announce').textContent=$('#direction').innerText;
}
$('#resetMix').onclick=()=>mixerKey(0);
$('#strips').onclick=e=>{
  const el=e.target.closest('button');
  if(el)mixerKey(+el.dataset.key);
};
$('#entrances').onclick=e=>{
  const el=e.target.closest('button');
  if(el)manualLevel(+el.dataset.level);
};

function preview(){
  if(!sloopAudio.enabled||!build||playing)return;
  if(action.hold==='SEQ'&&typeof action.keys[0]==='number'){
    sloopAudio.touch(stepOffset+cursor-1,action.keys.map((_,i)=>keyMotion.hold+keyMotion.press+keyMotion.period*i));
  }else if(!action.hold&&action.keys.some(k=>typeof k==='number'||/^N\d/.test(k))){
    sloopAudio.touch(stepOffset+cursor,[.04]);
  }
}
function lesson(){
  action=steps[cursor];
  const t=action.track-1;
  mask=action.mix??(action.chapter===i18n('Inizio')?15:currentBit());
  solo=0;
  $('#part').value=action.chapter;
  $('#buildProgress span').style.width=(cursor+1)/steps.length*100+'%';
  $('#progress').textContent=i18n('PASSO ')+pad(cursor+1)+' / '+steps.length+' · '+action.chapter.toUpperCase();
  $('#title').textContent=action.title;
  $('#hint').textContent=action.hint;
  $('#startHelp').hidden=cursor!==0||editPage;
  $('#instruction').innerHTML=markupKeys(action.text,action);
  $('#prev').disabled=!cursor;
  $('#next').innerHTML=(cursor===last?i18n('Suona live'):i18n('Avanti'))+' '+icon('right');
  $('#mixTitle').textContent=mask===15?i18n('Ascolta il giro completo'):mask===12?i18n('Ascolta lead e batteria'):i18n('Ascolta la traccia · ')+tracks[mask===4?2:t][0];
  $('#mixHint').textContent=editPage?i18n('Risultato della modifica a 139 BPM.'):i18n('Esempio finale di quattro battute a 139 BPM.');
  $('#mixTip').textContent=i18n('I tasti bianchi in basso vanno da 1 a 16. In alto, conta i tasti neri da N1 a N11. Per disattivare gli esempi tocca l’altoparlante.');
  animate();
}
function mode(next,hear){
  sloopAudio.stop();
  build=next!=='live';
  if(build)cursor=next;
  document.body.classList.toggle('build',build);
  $('#liveCard').hidden=build;
  $('#buildCard').hidden=!build;
  $('#resetMix').hidden=$('#strips').hidden=build;
  $('#hearPart').hidden=!build;
  $('#liveMode').setAttribute('aria-current',build?'false':'page');
  $('#buildMode').setAttribute('aria-current',build?'page':'false');
  if(build){
    leadTake=data;
    lesson();
    if(hear)preview();
  }else{
    $('#auto').checked=true;
    $('#mixTitle').textContent=i18n('Mixer live');
    setLevel(0,false,true);
  }
  updateAudioButtons();
}
function route(hear=false){
  const match=location.hash.match(/^#passo-(\d+)$/);
  const fresh=location.hash==='#nuovo';
  const gate=location.hash==='#stacco'?chapterStart(i18n('Stacco lead')):-1;
  let next='live';
  if(match)next=Math.max(0,Math.min(last,+match[1]-1));
  else if(gate>=0)next=gate;
  else if(fresh||(editPage&&!location.hash))next=0;
  mode(next,hear);
  if(gate>=0)window.scrollTo(0,0);
  if(location.hash==='#sezioni')openInfo('songGuide');
  else if(fresh)openInfo('freshLoop');
  else if(location.hash==='#variante')openInfo('leadEdit');
  else if($('#details').open)$('#details').close();
}
function navigate(value){
  const dest=value==='live'?'#live':'#passo-'+(value+1);
  if(dest!==location.hash)history.pushState(null,'',dest);
  mode(value,true);
}
window.addEventListener('hashchange',()=>route());
$('#synthMode').onclick=()=>{location.href='lead.html'};
$('#buildMode').onclick=()=>{if(!build)navigate(cursor)};
$('#liveMode').onclick=()=>{if(build)navigate('live')};
$('#part').onchange=e=>navigate(chapterStart(e.target.value));
$('#next').onclick=()=>advance(1);
$('#prev').onclick=()=>advance(-1);
$('#again').onclick=()=>{animate(true);preview()};
function target(e){
  return panel.hit(e,build?action.keys:[1,2,3,4,5,6,7,8]);
}
$('#panel').onpointermove=e=>{
  const id=target(e);
  const labels={LCD:i18n('Ingrandisci il display'),PLAY:i18n('Suona o ferma il giro'),GLO:i18n('Apri il mixer')};
  const title=(build||action.hold==='SAVE')&&action.keys.includes(id)?i18n('Rivedi il gesto'):labels[id]||
    (typeof id==='number'?'GLO + '+id+' · '+(id>4?i18n('Solo '):'')+tracks[(id-1)%4][0]:'');
  e.currentTarget.title=title;e.currentTarget.style.cursor=title?'pointer':'';
};
$('#panel').onclick=e=>{
  const id=target(e);
  if(id==='LCD')return openInfo('readout');
  if(id==='PLAY')return toggle();
  if(id==='GLO')return build?navigate('live'):openInfo('readout');
  if((build||action.hold==='SAVE')&&action.keys.includes(id))$('#again').click();
  else if(typeof id==='number')mixerKey(id);
};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||$('#details').open||e.target.tagName==='SELECT')return;
  if(e.key==='Escape'&&document.body.classList.contains('enlarged'))zoom();
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();advance(e.key==='ArrowRight'?1:-1);
  }
  if(!build&&!e.repeat&&/^[1-8]$/.test(e.key))mixerKey(+e.key);
  if(e.code==='Space'&&!e.repeat&&e.target===document.body){e.preventDefault();toggle()}
});
// Each numbered cell represents one eighth. Long notes span their two
// cells. A click opens the matching sequence of physical button presses.
$('#seeNotes').onclick=()=>$('#note').scrollIntoView({behavior:lowMotion?'instant':'smooth'});
const cells=[];
function showScore(source){
  if(scoreSource===source)return;
  scoreSource=source;
  const isTheme=source!==danceData;
  $('#sheetLink').href=$('#sheetLink').href.split('#')[0]+'#page='+(isTheme?3:1);
  $('#scoreHelp').textContent=(isTheme?i18n('Ottava 0. Le note larghe durano due passi.'):i18n('Alza l’ottava di uno con OCT+.'))+
    i18n(' Ogni passo vale 1/8. Tocca una nota per vedere i tasti da premere.');
  $('#notation').textContent=isTheme?i18n('N6 e N9 sono il sesto e il nono tasto nero. I numeri semplici indicano la fila bianca.'):
    i18n('N4 e N6 sono il quarto e il sesto tasto nero. I numeri semplici indicano la fila bianca.');
  const simple=source===introData;
  const currentStep=gridStep;
  highlight(-1);
  cells.length=0;
  $('#roll').replaceChildren();
  $$('.versions a').forEach(el=>el.removeAttribute('aria-current'));
  $(simple?'#introLink':isTheme?'#themeLink':'#arpLink').setAttribute('aria-current','page');
  $('#midi').href=simple?'assets/fm1-intro.mid':isTheme?'assets/fm1-tema.mid':'assets/fm1-arpeggio.mid';
  $('#startRow').hidden=$('#endingRow').hidden=!isTheme;
  $('#gateHelp').href=(simple?'intermedio.html?lead=intro':'intermedio.html')+'#stacco';
  $('#endingLabel').textContent=simple?i18n('Giro semplice · 18 note'):i18n('Giro completo · 19 note');
  $('#endingHint').textContent=simple?i18n('Il Si4 dura due passi, 27 e 28. Dal 29 senti due volte Si–La.'):
    i18n('Al passo 28 entra il La4. Dal 27 al 32 senti tre volte Si–La, poi Fa♯.');
  for(let bar=0;bar<4;bar++){
    const block=document.createElement('div');
    block.className='measure';
    block.innerHTML=i18n('<div class="measureTitle">Battuta ')+(bar+1)+i18n('<span>Pagina ')+(bar<2?1:2)+'/2</span></div>';
    for(let k=0;k<8;k++){
      const number=bar*8+k+1;
      const label=document.createElement('span');
      label.className='pos';label.textContent=number;
      block.append(label);
    }
    for(let k=0;k<8;){
      const number=bar*8+k+1;
      const hit=source.score.find(note=>note.step===number);
      const cell=document.createElement(hit?'button':'span');
      cell.className=hit?'hit':'rest';
      if(hit){
        cell.style.gridColumn='span '+hit.length;
        cell.innerHTML='<strong>'+hit.title+'</strong><span>'+hit.key+'</span>';
        cell.title=hit.title+i18n(' · passo ')+number+i18n(' · tasto ')+hit.key+i18n(' · durata ')+hit.length+'/8';
        cell.setAttribute('aria-label',cell.title);
        cell.onclick=()=>{
          if(source!==data||editPage){
            const page=simple?'intermedio.html?lead=intro':isTheme?'intermedio.html':'intermedio.html?lead=arpeggio';
            location.href=page+'#passo-'+(hit.gesture+1);
            return;
          }
          navigate(hit.gesture);window.scrollTo(0,0);
        };
      }else{
        cell.textContent='–';cell.setAttribute('aria-label',i18n('Pausa'));
      }
      block.append(cell);
      for(let d=0;d<(hit?.length||1);d++)cells.push([cell,block.querySelectorAll('.pos')[k+d]]);
      k+=hit?.length||1;
    }
    $('#roll').append(block);
  }
  highlight(currentStep);
}
function highlight(n){
  if(gridStep===n)return;
  cells[gridStep]?.forEach(el=>el.classList.remove('current'));
  gridStep=n;
  cells[n]?.forEach(el=>el.classList.add('current'));
}
$('#previewLead').onclick=()=>{
  if(playing&&live()===4){sloopAudio.stop();return}
  const take=scoreSource;
  if(build)navigate('live');
  manualLevel(take===danceData?0:1,take);
  if(!playing)play();
};
// A separate 90 BPM render keeps the same pitches and synth envelopes.
// The opening is bar one. The ending starts on step 21 and resolves on 1.
function practice(part){
  const first=part==='start'?0:20;
  const count=part==='start'?8:16;
  const simple=scoreSource===introData;
  const stopOnly=practicing===part;
  sloopAudio.stop();
  if(stopOnly)return;
  if(!sloopAudio.enabled)sloopAudio.setEnabled(true);
  practicing=part;
  showScore(simple?introData:themeData);
  updateAudioButtons();
  sloopAudio.practice(simple,part,timer=>{
    clearTimeout(clockTimer);
    if(!timer){
      practicing=false;highlight(-1);updateAudioButtons();
      return;
    }
    function tick(){
      highlight((first+Math.min(count-1,Math.floor(timer()*3)))%32);
      clockTimer=setTimeout(tick,30);
    }
    tick();
  });
}
$('#slowStart').onclick=()=>practice('start');
$('#slowEnding').onclick=()=>practice('ending');

route();
lcdImage.decode().then(()=>paint(lastTime));
document.fonts.ready.then(()=>{panel.background();paint(lastTime)});
sloopAudio.prepareDance();
