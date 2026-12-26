"use strict";
// Shared by the two synth lessons. Each entry in sequence points to
// the key to light and the pulse within that key, including tied steps.
function patchLesson({copy,groups,controls,sequence,pitches,division,preset,topics,renderBeat,makeLive}){
  const {steps,bpm,track=2}=study;
  const first=$('#firstOnly');
  const last=steps.length-1, motion=matchMedia('(prefers-reduced-motion: reduce)');
  const sheet=new Image(),zoom=$('#zoomLCD'),big=$('#bigScreen').getContext('2d');
  const chapter=$('#chapter'),scrub=$('#scrub'),canvas=$('#panel');
  let current=0,tone='after',running=false,slow=false,held=-1,beat=-1,frame=0,screen=0;
  const edits=new Map();
  let live=false;
  const audio=leadAudio(message=>{
    const intro=typeof message==='object';
    studio?.intro(intro);
    position(intro?message.countIn:message);
  },()=>{
    $('#audioError').hidden=false;
    stop();
  },{...study,controls});
  const tempo=()=>slow?90:bpm;
  const follow=()=>!live&&!studio?.leadMuted()&&(current===0||current===last);
  function sync(releaseNote=false){
    const values=controls.map(c=>edits.get(c.id)??(tone==='after'||(tone==='step'&&current>=c.step)?c.target:c.base));
    const {mask,freeMix,countInMask,gridDivision}=studio?.refresh(values,running,live,beat)??{mask:1<<track};
    audio({run:running||held>=0,note:groups[held]?.note,values,mask:running?mask:mask&(1<<track),freeMix,countInMask:running?countInMask:0,
           bpm:tempo(),firstOnly:first?.checked,live:live&&running,release:releaseNote});
    const play=$('#play');
    play.innerHTML=running?icon('stop')+i18n('Ferma'):icon('play')+i18n('Ascolta');
    play.setAttribute('aria-pressed',running);
    $('#tempo').innerHTML=icon('tempo')+(slow?bpm:90)+' BPM';
    $('#tempo').setAttribute('aria-pressed',slow);
    $('#meter').textContent=tempo()+' BPM · 1/'+(gridDivision??division);
    for(const btn of $$('[data-tone]')){
      const selected=!edits.size&&tone===btn.dataset.tone;
      btn.setAttribute('aria-pressed',selected);
      btn.classList.toggle('playing',selected&&(running||held>=0));
    }
  }
  function stop(){
    studio?.clear();running=false;held=-1;position(-1);sync();animate();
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
    held=i;
    if(studio&&running)live=true;
    else running=false;
    position(running?beat:-1);sync();
    cancelAnimationFrame(frame);
    lightKey(groups[i].key);
  }
  function release(){
    if(held<0)return;
    held=-1;
    position(running?beat:-1);sync(!running);animate();
  }
  function tile(ctx,id,x,y,size){
    if(sheet.naturalWidth)ctx.drawImage(sheet,id%5*240,Math.floor(id/5)*240,240,240,x,y,size,size);
  }
  function draw(cue,t=1,p=1){
    screen=cue.screen;
    const display={frame:()=>({id:screen,p,offset:0,track:cue.track??(screen<2?1:track+1),bpm:screen<steps[0].at(-1).screen?90:bpm}),draw:tile};
    panel.draw({cues:[cue],display},current,-1,0,t);
    if(zoom.open)tile(big,screen,0,0,240);
    const target=cue.knob||cue.keys[0]||cue.hold;
    canvas.dataset.key=target??'';
    // A key can select a pitch and later write a step in the same instruction.
    const labels=$$('#instruction kbd, #tip kbd');
    const matches=labels.filter(k=>k.textContent===String(target));
    const actions=steps[current].filter(c=>(c.knob||c.keys[0])===target);
    const key=matches.length===actions.length?matches[actions.indexOf(cue)]:matches[0];
    const heldKey=cue.hold&&labels.find(k=>k.textContent===String(cue.hold));
    for(const k of labels)k.classList.toggle('lit',k===key||k===heldKey);
  }
  function lightKey(key){
    const home=live||current===0||held>=0&&(!study.patterns||steps[current].at(-1).track>1);
    draw({keys:[],hold:key,screen:steps[home?last:current].at(-1).screen});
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
          const n=Math.floor((now-previewStart)*tempo()*division/240000);
          if(n>=(first?.checked?study.patterns[0].length:sequence.length)){position(-1);draw(cues.at(-1));return}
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
    studio?.pulse(step,live);
    const group=live||studio?.leadMuted()?undefined:sequence[step];
    if(renderBeat)renderBeat(step,current);
    pads.forEach((pad,i)=>{
      const active=held>=0?held===i:i===group?.i;
      pad.classList.toggle('active',active);
      pad.querySelectorAll('i').forEach((el,j)=>el.classList.toggle('now',active&&j===group?.pulse));
    });
    if(running&&follow()&&group){
      cancelAnimationFrame(frame);
      lightKey(groups[group.i].key);
    }
  }
  let pointer=null;
  const pads=groups.map(({note,count,key},i)=>{
    const pad=document.createElement('button');
    pad.innerHTML='<b>'+pitches[note]+'</b><span><kbd>'+key+'</kbd></span>';
    if(count){
      pad.querySelector('span').append(' × '+count);
      pad.insertAdjacentHTML('beforeend','<div>'+'<i></i>'.repeat(count)+'</div>');
    }
    pad.onpointerdown=e=>{
      if(pointer!==null||(!studio&&!e.isPrimary)||e.button!==0)return;
      pointer=e.pointerId;
      pad.setPointerCapture(pointer);hold(i);
    };
    pad.onpointermove=e=>{
      if(!pad.hasPointerCapture(e.pointerId))return;
      const j=pads.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('button'));
      if(j>=0)hold(j);
    };
    pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{
      if(pointer!==e.pointerId)return;
      pointer=null;release();
    };
    pad.oncontextmenu=e=>e.preventDefault();
    pad.onkeydown=e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)hold(i)}
    };
    pad.onkeyup=e=>{if(e.key===' '||e.key==='Enter')release()};
    // Moving focus to a slider must not release a note still held by touch.
    pad.onblur=()=>{if(pointer===null&&held===i)release()};
    $('#pads').append(pad);
    return pad;
  });
  const studio=makeLive?.({
    pads,controls,hold,release,toggle,
    restart(){
      stop();
      live=false;
      first.checked=false;
      listen('after');
    },
    setMode(manual){
      if(!manual&&held>=0)release();
      live=manual;
      if(!running)listen(tone);
      else {position(beat);sync();animate()}
    },
    change(id,value){edits.set(id,value);sync()},
    reset(){tone='after';edits.clear();sync()},
    refresh(){
      const wasMuted=studio.leadMuted();
      sync();
      position(beat);
      if(wasMuted!==studio.leadMuted()){
        if(held<0&&(current===0||current===last))animate();
      }
    }
  });
  function show(){
    studio?.clear();
    if(held>=0)release();
    edits.clear();
    if(!running)position(-1);
    current=Math.min(last,Math.max(0,Number(location.hash.match(/^#passo-(\d+)$/)?.[1]||1)-1));
    tone=current===0||current===last?'after':'step';
    const [,title,body,hint]=copy[current];
    document.body.classList.toggle('perform',current===last);
    chapter.selectedIndex=current;scrub.value=current+1;
    scrub.style.setProperty('--played',(current/last*100)+'%');
    $('#counter').textContent=i18n('Passo')+' '+(current+1)+' / '+steps.length;
    $('#topic').textContent=current===0?bpm+' BPM · 1/'+division:topics?.[current]??('T'+(track+1)+' · '+preset);
    $('#stepName').textContent=title;
    $('#instruction').innerHTML=markup(body);
    $('#tip').innerHTML=markup(hint);
    $('#resetHelp').hidden=current!==0;
    $('#prev').disabled=current===0;
    $('#next').innerHTML=current===last?i18n('Torna all’inizio')+icon('replay'):i18n('Avanti')+icon('right');
    if(renderBeat)renderBeat(beat,current);
    sync();animate();
  }
  if(first)first.onchange=()=>{
    if(running){stop();listen(tone)}
    else {position(-1);sync()}
  };
  function go(n){
    history.replaceState(null,'','#passo-'+(n+1));
    show();
  }
  copy.forEach(([name],i)=>chapter.add(new Option(pad(i+1)+' · '+name,i)));
  chapter.onchange=()=>go(chapter.selectedIndex);
  scrub.max=steps.length;scrub.oninput=()=>go(+scrub.value-1);
  $('#play').onclick=toggle;
  $('#tempo').onclick=()=>{slow=!slow;sync()};
  for(const btn of $$('[data-tone]'))btn.onclick=()=>{
    live=false;edits.clear();listen(btn.dataset.tone);
  };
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
  window.addEventListener('blur',()=>{pointer=null;studio?.clear();release()});
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('hashchange',show);
  sheet.onload=()=>animate();
  sheet.src=$('#atlas').href;
  document.fonts.ready.then(()=>{panel.background();animate()});
  show();
}
