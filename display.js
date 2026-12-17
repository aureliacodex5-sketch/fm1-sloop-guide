// The keys, sound and LCD use the same timing. Each tile comes from the
// simulator after the corresponding button, key or encoder event.
const lcd=(()=>{
  const image=new Image();
  image.src=lcdFrames.src;
  const ready=image.decode();
  const rows=lessons.filter(s=>s.steps);
  const clip=(v,max)=>Math.max(0,Math.min(v,max));
  function frame(index,fix,gesture,elapsed=Infinity,beat=-1){
    const scene=fix<0?lessons[index]:fixes[fix];
    const cue=scene.cues[gesture],{keys,hold,knob}=cue;
    const duration=hold==='REC'?2.55:knob?1.8:Math.max(1.05,keys.length*keyMotion.period)+(hold?keyMotion.hold:0);
    const p=clip(elapsed/duration,1);
    const offset=hold?keyMotion.hold:0;
    const played=clip(1+Math.floor((elapsed-offset-keyMotion.press)/keyMotion.period),keys.length);
    const travel=clip(p*1.35,1);
    const bpm=fix===3&&gesture===3||fix<0&&index===0&&!gesture?90:
      fix<0&&index===0?90+Math.round(30*travel):120;
    let track=scene.track;
    if(knob==='ALGORITHM'){
      const prev=fix>=0?3:index===5?4:1;
      track=prev+Math.round((track-prev)*clip(p*1.25,1));
    }
    function tile(){
      if(fix===0)return !played?'edit-hold':gesture?'redo':'undo';
      if(fix===1){
        if(!gesture)return track===3?'ready':'correct';
        if(gesture===1)return 'kick';
        return played?'remove':'before-remove';
      }
      if(fix===2){
        if(!gesture)return track===3?'ready':'correct';
        return elapsed>=2.06?'cleared':'ring'+clip(Math.floor(elapsed*12.5),24);
      }
      if(fix===3){
        if(!gesture)return ['ready','reset-env','reset0'][played];
        if(gesture===1)return 'reset'+Math.round(3*travel);
        if(gesture===2)return p<.35?'reset3':p<.72?'new-warn':'new-loop';
        return played?'empty':'new-loop';
      }
      if(index===0)return bpm===90?'start':'tempo'+(bpm-90);
      if(index===1)return gesture?'kit':track===1?'tempo30':'kit-track'+track;
      if(index===5){
        if(!gesture)return track===4?'after-row3':'bass-track'+track;
        return p===1?'bass':'bass'+Math.max(1,Math.ceil(travel*8));
      }
      if(index===8){
        if(!gesture)return track===1?'after-row5':'lead-track'+track;
        return p===1?'lead':'lead'+Math.max(1,Math.ceil(travel*2));
      }
      if(index===12)return beat<0?'ready':'beat'+beat;
      if(index===13)return gesture?'saved':played?'stored':'store';
      const row=rows.indexOf(scene)+1;
      return gesture?'row'+row+'-'+played:'pad'+row;
    }
    return {id:tile(),p,track,bpm,offset};
  }
  function draw(context,id,x,y,size){
    const n=lcdFrames.ids[id], cols=lcdFrames.columns;
    if(n===undefined)throw new Error('Schermata sconosciuta '+id);
    if(image.naturalWidth)context.drawImage(image,n%cols*240,Math.floor(n/cols)*240,240,240,x,y,size,size);
  }
  return {frame,draw,ready};
})();
