// SPDX-License-Identifier: GPL-3.0-only
// The same adapter runs in an AudioWorklet or in the legacy Web Audio callback.
function loadPreview({module,globals,tracks}){
  const w=new WebAssembly.Instance(module).exports;
  w.preview_init();
  const transfer=new Uint8Array(w.memory.buffer,w.preview_buffer(),12);
  const frames=w.preview_frames();
  function writePattern(k,row){
    row.forEach((step,i)=>{
      transfer.fill(0);transfer.set(step);w.preview_step(k,i);
    });
  }
  globals.forEach((v,i)=>w.preview_global(i,v));
  tracks.forEach((t,k)=>{
    if(k<3)w.preview_track(k,t.engine,t.preset);
    t.params.forEach((v,i)=>w.preview_param(k,i,v));
    writePattern(k,t.pattern);
  });
  const samples=new Float32Array(w.memory.buffer,w.preview_render(),2*frames);
  return {w,samples,frames,writePattern};
}
function leadDSP(options,position){
  const {w,samples,frames,writePattern}=loadPreview(options);
  const {ids,track=2,shared=[],patterns,backing={}}=options;
  // A 7/4 phrase fits on the device. Queue the next row during the last
  // sixteenth so the firmware clock, LFO and effect tails stay continuous.
  let phrase=0,queued=-1,soloPhrase=null,countIn=0;
  const length=patterns?.[0].length;
  const parts=Object.entries(backing);
  const rests=patterns?.[0].map(()=>[0,0,0,0,0,2]);
  let manual=false,manualMix=false,transport=false,tail=0;
  function queuePhrase(index){
    // A one-phrase count-in uses the same synth clock. Load only the
    // requested backing parts until the first full phrase is queued.
    const intro=index<0;
    if(intro)index=0;
    // Leave the synth clock running for the guide even when the player
    // takes over its notes. No transport restart on a key or knob change.
    writePattern(track,manual||intro?rests:patterns[index]);
    // The mixer is independent of who plays the lead. In manual mode
    // fill the opening rests so any part can enter on the next hit.
    for(const [k,rows] of parts){
      const early=manualMix&&(!intro||(countIn&(1<<k)))?options.early?.[k]?.[index]:null;
      writePattern(+k,early??rows[index]);
    }
  }
  function advance(){
    const step=w.preview_position(track);
    if(step===length-1&&queued<0){
      queued=soloPhrase??(phrase+1)%patterns.length;
      queuePhrase(queued);
    }else if(step===0&&queued>=0){
      phrase=queued;queued=-1;
    }
  }
  let cursor=frames,playing=false,previous=-1,silent=false,held=0,heldTrack=track;
  // Switch intro sections in the audio thread, even with a hidden tab.
  // The FM-1 renders at 44.1 kHz. At both lesson tempos a four-bar
  // section contains an integral number of the engine's 32-frame blocks.
  let sequence,scene,blockCount,blocksLeft;
  function set({values,mix,run,mask,bpm,arrangement,note=0,noteTrack=track,repeat=null,live=false,freeMix=false,countInMask=0,release=false}){
    if(release&&playing&&!transport&&held&&parts.length){
      w.preview_note(heldTrack,held,0);
      held=0;tail=44100*2;
      return;
    }
    const clock=run&&(live||!note);
    tail=0;
    if(playing&&(!run||transport!==clock)){
      w.preview_panic();
      w.preview_render();
      playing=false;held=0;previous=-1;
    }
    soloPhrase=repeat;
    transport=clock;
    if(patterns&&run&&(!playing||manual!==live||manualMix!==freeMix||countInMask!==countIn)){
      manual=live;manualMix=freeMix;
      countIn=countInMask;
      if(!playing){phrase=countIn?-1:(soloPhrase??0);queued=-1}
      else if(phrase<0&&!countIn){
        phrase=0;
        if(queued>=0)queued=soloPhrase??1;
      }
      queuePhrase(queued>=0?queued:phrase);
    }
    sequence=arrangement;
    if(sequence&&!playing){
      scene=0;
      blockCount=blocksLeft=Math.round(44100*240*sequence.bars/bpm/frames);
    }
    if(run){
      ids.forEach((id,i)=>shared[i]?w.preview_global(id,values[i]):w.preview_param(track,id,values[i]));
      if(bpm)w.preview_global(0,bpm);
      silent=mask===0;
      w.preview_select(track,sequence?sequence.masks[scene]:mask??(mix?0:1<<track));
      if(!playing&&transport)w.preview_play(1);
      if(held!==note||heldTrack!==noteTrack){
        if(note)w.preview_note(noteTrack,note,1);
        if(held)w.preview_note(heldTrack,held,0);
        heldTrack=noteTrack;
      }
    }
    if(run!==playing)cursor=frames;
    held=run?note:0;
    playing=run;
  }
  function render(left,right){
    if(!playing){left.fill(0);right.fill(0);return}
    for(let i=0;i<left.length;i++){
      if(cursor===frames){
        if(sequence){
          if(!blocksLeft){
            if(++scene===sequence.masks.length){
              set({run:false});
              left.fill(0,i);right.fill(0,i);
              position({end:true});
              return;
            }
            w.preview_select(track,sequence.masks[scene]);
            blocksLeft=blockCount;
          }
          blocksLeft--;
        }
        w.preview_render();cursor=0;
        if(patterns&&transport)advance();
      }
      const gain=silent?0:tail?Math.min(1,tail/1764):sequence&&scene===sequence.masks.length-1
        ?Math.min(1,((blocksLeft+1)*frames-cursor)/1764):1;
      left[i]=gain*samples[2*cursor];
      right[i]=gain*samples[2*cursor+1];
      cursor++;
      if(tail&&!--tail){
        set({run:false});
        left.fill(0,i+1);right.fill(0,i+1);
        return;
      }
    }
    const step=w.preview_position(track);
    const now=patterns&&step>=0?phrase*length+step:step;
    if(now!==previous){
      position(sequence?{scene,step:now}:phrase<0?{countIn:step}:now);
      previous=now;
    }
  }
  return {set,render};
}
function registerLead(){
  class LeadProcessor extends AudioWorkletProcessor{
    constructor(options){
      super();
      this.voice=leadDSP(options.processorOptions,p=>this.port.postMessage(p));
      this.port.onmessage=e=>this.voice.set(e.data);
    }
    process(inputs,outputs){
      this.voice.render(outputs[0][0],outputs[0][1]);
      return true;
    }
  }
  registerProcessor('sloop-lead',LeadProcessor);
}
function leadAudio(position,onError,score=lab){
  let context,ready,node,send,desired={run:false};
  async function connect(){
    const bytes=Uint8Array.from(atob(previewBytes),c=>c.charCodeAt(0));
    const module=await WebAssembly.compile(bytes);
    const {globals,tracks,track=2,controls=[],patterns,backing,early}=score;
    const options={module,globals,tracks,track,patterns,backing,early,ids:controls.map(c=>c.id),shared:controls.map(c=>!!c.global)};
    if(context.audioWorklet){
      const blob=new Blob([loadPreview.toString(),'\n',leadDSP.toString(),'\n(',registerLead.toString(),')();'],{type:'text/javascript'});
      const url=URL.createObjectURL(blob);
      try{
        await context.audioWorklet.addModule(url);
        node=new AudioWorkletNode(context,'sloop-lead',{
          numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:options
        });
        node.port.onmessage=e=>{if(desired.run)position(e.data)};
        node.onprocessorerror=onError;
        send=message=>node.port.postMessage(message);
      }catch(err){
        if(!context.createScriptProcessor)throw err;
      }finally{URL.revokeObjectURL(url)}
    }
    if(!send){
      const voice=leadDSP(options,position);
      node=context.createScriptProcessor(1024,0,2);
      node.onaudioprocess=({outputBuffer:b})=>voice.render(b.getChannelData(0),b.getChannelData(1));
      send=voice.set;
    }
    const gain=context.createGain();
    gain.gain.value=.72;
    node.connect(gain).connect(context.destination);
  }
  return async function change(message){
    desired=message;
    if(send){send(message);return}
    if(!message.run||ready)return;
    try{
      context=new AudioContext({sampleRate:44100,latencyHint:'interactive'});
      ready=Promise.all([context.resume(),connect()]);
      await ready;
      send(desired);
    }catch(err){
      context?.close();
      ready=null;send=null;onError(err);
    }
  };
}
