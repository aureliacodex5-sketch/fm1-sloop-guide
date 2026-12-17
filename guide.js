let step=0,fix=-1,gesture=0,returnGesture=0,scene,request;
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const total=lessons.reduce((n,s)=>n+s.cues.length,0);
$('#sections').innerHTML=sections.map(([title,img,start])=>'<button data-go="'+start+'">'+icon(img)+title+'</button>').join('');
$('#options').innerHTML=fixes.map((f,i)=>'<button data-fix="'+i+'">'+icon(f.icon)+f.title+'</button>').join('');
function showMenu(open){
  $('#helpPanel').hidden=!open;
  $('#helpBtn').setAttribute('aria-expanded',open);
}
$('#helpBtn').onclick=()=>showMenu($('#helpPanel').hidden);
document.addEventListener('click',ev=>{
  if(!ev.target.closest('#help'))showMenu(false);
  const el=ev.target.closest('button');
  if(!el)return;
  if(el.dataset.go!==undefined)go(+el.dataset.go,el.closest('.cell')?1:0);
  if(el.dataset.fix!==undefined){
    if(fix<0)returnGesture=gesture;
    go(step,0,+el.dataset.fix);
  }
  if(el.dataset.cue!==undefined)go(step,+el.dataset.cue,fix);
  if(el.dataset.exit!==undefined)go(step,returnGesture);
});
function currentChapter(){return sections.filter(x=>x[2]<=step).length-1}
function position(i,g){return lessons.slice(0,i).reduce((n,s)=>n+s.cues.length,0)+g+1}
function go(next,g=0,correction=-1,remember=true){
  if(remember){
    const target='#passo-'+position(next,correction<0?g:returnGesture)+(correction<0?'':'-aiuto-'+(correction+1)+'-'+(g+1));
    if(location.hash!==target)history.pushState(null,'',target);
  }
  showMenu(false);
  sloopAudio.stop();
  step=next;gesture=g;fix=correction;scene=fix<0?lessons[step]:fixes[fix];
  const cue=scene.cues[gesture];
  const at=position(step,fix<0?gesture:returnGesture);
  const last=gesture===scene.cues.length-1;
  document.body.classList.toggle('fix',fix>=0);
  $$('#sections button').forEach((el,i)=>{
    if(i===currentChapter()&&fix<0)el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current');
  });
  $('#title').textContent=scene.title;
  $('#title').classList.toggle('long',scene.title.length>19);
  $('#hint').innerHTML=fix===3&&last?
    i18n('A–D restano salvate. Per il nuovo giro usa <b>SAVE + 6</b> a musica ferma se B è libera. <a class="inline" href="intermedio.html#passo-1">Inizia il livello intermedio</a>'):scene.hint;
  $('#progress').innerHTML=fix<0?i18n('PASSO ')+pad(at)+' <b>/ '+pad(total)+'</b>':i18n('AIUTO ')+pad(gesture+1)+' <b>/ '+pad(scene.cues.length)+'</b>';
  $('#segments').innerHTML=fix<0?lessons.map((s,i)=>'<button data-go="'+i+'" title="'+s.title+'" aria-label="'+s.title+'" class="'+(i<=step?'done':'')+'"></button>').join(''):i18n('<button class="inline exit" data-exit>Chiudi aiuto ×</button>');
  $('#actions').innerHTML=scene.cues.map((a,i)=>'<li><button data-cue="'+i+'" '+(i===gesture?'class="active" aria-current="step"':'')+'><span class="num">'+(i+1)+'</span><span>'+markup(a.text)+'</span></button></li>').join('');
  $$('#actions .active kbd').forEach(k=>{
    const v=k.textContent.split('/')[0];
    k.classList.toggle('hold',cue.hold===v);
    k.classList.toggle('lit',cue.knob===v||cue.keys.map(String).includes(v));
  });
  $$('#grid .cell button').forEach(el=>el.classList.toggle('selected',fix<0&&Number(el.dataset.go)===step));
  $('#announce').textContent=scene.title+'. '+$('#actions .active span:last-child').textContent;
  $('#prev').disabled=fix<0 && at===1;
  $('#next').innerHTML=fix===3&&last?i18n('Vai all’inizio'):fix>=0&&last?i18n('Torna alla guida'):fix<0&&at===total?icon('replay')+i18n('Ricomincia'):i18n('Avanti ')+icon('right');
  if(remember && window.scrollY>0 && !document.body.classList.contains('enlarged'))window.scrollTo(0,0);
  updateButtons();
  animate();
  if(remember)hear();
}
function route(){
  if($('#viewer').open)$('#viewer').close();
  const m=location.hash.match(/^#passo-(\d+)(?:-aiuto-(\d+)-(\d+))?$/);
  let i=0,g=m&&+m[1]<=total?Math.max(0,+m[1]-1):0;
  while(g>=lessons[i].cues.length){g-=lessons[i].cues.length;i++}
  returnGesture=g;
  if(m&&fixes[m[2]-1]?.cues[m[3]-1])go(i,m[3]-1,m[2]-1,false);
  else go(i,g,-1,false);
}
window.addEventListener('hashchange',route);
let lastElapsed=0;
function paint(elapsed){
  lastElapsed=elapsed;
  const result=panel.draw(scene,step,fix,gesture,elapsed,lastColumn);
  $$('#actions .active kbd').forEach(k=>k.classList.toggle('now',!result.finished&&k.textContent===String(result.target)));
  return result.finished;
}
function animate(force=false){
  clearTimeout(request);
  if(lowMotion&&!force){paint(Infinity);return}
  const start=performance.now();
  function tick(){
    if(!paint((performance.now()-start)/1000))request=setTimeout(tick,34);
  }
  tick();
}
function advance(direction){
  const g=gesture+direction;
  if(g>=0&&g<scene.cues.length)return go(step,g,fix);
  if(fix===3&&direction>0)return go(0);
  if(fix>=0)return go(step,returnGesture);
  if(direction>0)return go((step+1)%lessons.length);
  if(step>0)go(step-1,lessons[step-1].cues.length-1);
}
$('#next').onclick=()=>advance(1);
$('#prev').onclick=()=>advance(-1);
function zoom(){
  const big=document.body.classList.toggle('enlarged');
  button($('#zoom'),big?i18n('Chiudi ingrandimento'):i18n('Ingrandisci il pannello'),big?'close':'expand');
  for(const node of $$('header,.lesson,.player,footer'))node.inert=big;
  $('#zoom').focus({preventScroll:true});
}
$('#zoom').onclick=zoom;
document.addEventListener('keydown',e=>{
  if($('#viewer').open||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'){
    if(document.body.classList.contains('enlarged'))zoom();
    else if(!$('#helpPanel').hidden){showMenu(false);$('#helpBtn').focus()}
    else if(fix>=0)go(step,returnGesture);
    return;
  }
  if(!$('#helpPanel').hidden)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();advance(e.key==='ArrowRight'?1:-1);
  }
});
function makeGrid(){
  const name={KICK:i18n('cassa'),CLAP:i18n('clap'),HAT:i18n('charleston')};
  const grid=$('#grid');
  grid.innerHTML='<span></span>'+Array.from({length:16},(_,i)=>'<span class="stepNumber">'+(i+1)+'</span>').join('');
  for(const {track,values} of patterns){
    const color=track===4?'var(--orange)':track===1?'var(--blue)':'var(--yellow)';
    const index=sections.findIndex(([title])=>title===voiceNames[track]);
    const [,glyph,start]=sections[index];
    grid.insertAdjacentHTML('beforeend','<button class="voice" data-go="'+start+i18n('" title="Vai a ')+voiceNames[track]+'">'+icon(glyph)+voiceNames[track]+'</button>'+values.map((v,i)=>{
      return '<div class="cell '+(i%4===0?'beat':'')+'" style="--tone:'+color+'">'+v.map(sound=>{
        const target=lessons.findIndex(s=>s.track===track&&s.sound===sound);
        const title=voiceNames[track]+i18n(', passo ')+(i+1)+' · '+(name[sound]||sound)+i18n(' · tasto ')+lessons[target].key;
        return '<button data-go="'+target+'" title="'+title+'" aria-label="'+title+'"></button>';
      }).join('')+'</div>';
    }).join(''));
  }
}
makeGrid();
const rows=lessons.filter(s=>s.steps);
const bars=rows.length;
let loopStage=0, playhead, lastColumn=-1;
const cells=$$('#grid .cell');
const numbers=$$('#grid .stepNumber');
const hits=$$('#grid .cell button');
function through(){
  return lessons.slice(0,step+(gesture?1:0)).filter(s=>s.steps).length;
}
function drawBeat(n){
  if(n===lastColumn)return;
  lastColumn=n;
  if(step===12&&fix<0)paint(Infinity);
  cells.forEach((cell,j)=>cell.classList.toggle('now',j%16===n));
  numbers.forEach((num,j)=>num.classList.toggle('now',j===n));
}
function updateButtons(){
  const sound=$('#sound');
  sound.innerHTML=icon(sloopAudio.enabled?'sound':'mute')+i18n('<span>Suoni</span>');
  sound.setAttribute('aria-pressed',String(sloopAudio.enabled));
  sound.title=sloopAudio.enabled?i18n('Disattiva i suoni'):i18n('Attiva i suoni');
  const limit=through();
  $('#here').hidden=fix>=0 || limit<1 || limit>=bars;
  for(const [id,n,label] of [['#fullLoop',bars,i18n('Loop completo')],['#here',limit,i18n('Fin qui')]]){
    const el=$(id),playing=n>0&&n===loopStage;
    el.setAttribute('aria-pressed',String(playing));
    el.title=playing?i18n('Ferma il loop'):id==='#here'?i18n('Ascolta solo i passi già inseriti'):i18n('Ascolta il loop completo');
    el.innerHTML=icon(playing?'stop':'play')+(playing?i18n('Ferma'):label);
  }
  hits.forEach(el=>el.classList.toggle('later',loopStage>0&&+el.dataset.go>lessons.indexOf(rows[loopStage-1])));
}
function toggleLoop(stage){
  const wasPlaying=loopStage===stage;
  sloopAudio.stop();
  if(wasPlaying || !stage)return;
  $('#audioError').hidden=true;
  if(!sloopAudio.enabled)sloopAudio.setEnabled(true);
  loopStage=stage;
  updateButtons();
  sloopAudio.loop(stage,clock=>{
    if(!clock){
      clearTimeout(playhead);
      loopStage=0;
      drawBeat(-1);
      updateButtons();
      return;
    }
    function tick(){
      // One sixteenth at 120 BPM takes 125 ms.
      // Embedded browsers may throttle animation frames to one per second.
      // Schedule each boundary from the audio clock to avoid cumulative drift.
      const ms=clock()*1000;
      drawBeat(Math.floor(ms/125)%16);
      playhead=setTimeout(tick,128-ms%125);
    }
    tick();
  });
}
function hear(){
  sloopAudio.stop();
  if(!sloopAudio.enabled||fix>=0)return;
  const cue=scene.cues[gesture];
  if(cue.keys[0]==='PLAY'){
    if(gesture===0)toggleLoop(bars);
    return;
  }
  if(scene.sound){
    // Use the selected instrument, not the pitch of each SEQ position.
    const times=cue.hold==='SEQ'
      ?cue.keys.map((_,i)=>keyMotion.hold+i*keyMotion.period+keyMotion.press)
      :[.045];
    sloopAudio.note(rows.indexOf(scene)+1,times);
  }else if(cue.knob==='PRESETS'){
    sloopAudio.note(rows.findIndex(row=>row.track===scene.track)+1,[.65]);
  }
}
// The diagram is also a shortcut to hear the selected pad or the loop.
function panelTarget(e){
  const keys=scene.sound&&fix<0 ? scene.cues[gesture].keys : [];
  return panel.hit(e,keys);
}
$('#panel').onpointermove=e=>{
  const id=panelTarget(e);
  e.currentTarget.style.cursor=id?'pointer':'';
  e.currentTarget.title=id==='PLAY'?i18n('Avvia o ferma il loop'):typeof id==='number'?i18n('Ascolta ')+scene.sound:
    id==='LCD'?i18n('Ingrandisci il display'):id?i18n('Apri le schermate di ')+id:'';
};
$('#panel').onclick=e=>{
  const id=panelTarget(e);
  if(id==='PLAY'){
    if(loopStage)sloopAudio.stop();
    else toggleLoop(bars);
  }else if(typeof id==='string'){
    fmScreens.open(id);
  }else if(id){
    if(!sloopAudio.enabled){sloopAudio.setEnabled(true);updateButtons()}
    sloopAudio.note(rows.indexOf(scene)+1,[0]);
  }
};
$('#sound').onclick=()=>{
  sloopAudio.setEnabled(!sloopAudio.enabled);
  updateButtons();
  if(sloopAudio.enabled){sloopAudio.preload();hear()}
};
$('#fullLoop').onclick=()=>toggleLoop(bars);
$('#here').onclick=()=>toggleLoop(through());
$('#again').onclick=()=>{animate(true);hear()};
route();
lcd.ready.then(()=>paint(lastElapsed),()=>{$('#screens').title=i18n('Display non disponibile. Ricarica la pagina.')});
sloopAudio.preload();
document.fonts.ready.then(()=>{panel.background();animate()});
