// SPDX-License-Identifier: GPL-3.0-only
// Stream the entire score through SLOOP. Each track keeps a two-bar window.
// As one half starts the next half is filled, keeping delays and ties alive.
function songDSP({module,globals,tracks,full,compact,localFx=[]},notify){
  const copy=tracks.map((t,k)=>{
    const params=t.params.slice();
    if(k===1||k===3){params[29]=32;params[30]=2}
    return {...t,params};
  });
  const {w,samples,frames}=loadPreview({module,globals,tracks:copy});
  const buf=new Uint8Array(w.memory.buffer,w.preview_buffer(),12);
  let timeline=full,abs=0,from=0,to=0,loop=false,playing=false,previous=-1,half=false,mask=15,cursor=frames,reset=true;
  const length=full.length*8;
  let skip=0,gate=64,queued=null;
  function pluckGate(n){
    // The high answer uses 1/8 on the hardware. Match their gate on the 1/16 web grid.
    const value=['answer','both'].includes(timeline[n>>3]?.voice)?127:64;
    if(gate===value)return;
    gate=value;
    w.preview_param(1,32,gate);
    // T2 doubles as the intro pluck. Restore its original local effects there.
    for(const [id,v] of localFx)w.preview_param(1,id,gate===127?v:tracks[1].params[id]);
  }
  function step(k,i,n){
    buf.fill(0);
    if(k===3){buf[0]=n&255;buf[1]=n>>>8}
    else if(!n||n===-1)buf[5]=n===-1?1:2;
    else{
      buf[0]=n;buf[4]=1;
      buf[7]=100;
    }
    w.preview_step(k,i);
  }
  function fill(first,offset,upcoming=false){
    for(let i=0;i<8;i++){
      let idx=first+i;
      if(!upcoming&&loop&&idx>=to)idx=from+(idx-from)%(to-from);
      const bar=upcoming||idx<to?timeline[idx>>3]:null,part=idx&7,pos=offset+i;
      step(0,pos,bar?.b[part]);step(2,pos,bar?.l[part]);
      for(let j=0;j<2;j++){
        step(1,pos*2+j,bar?.k[part*2+j]);
        step(3,pos*2+j,bar?.d[part*2+j]);
      }
    }
  }
  function set(msg){
    if(msg.mask!=null){mask=msg.mask;w.preview_select(2,mask||15)}
    if(msg.bpm!=null)w.preview_global(0,msg.bpm);
    if(msg.seek!=null){
      queued=null;
      timeline=msg.compact?compact:full;
      skip=msg.seek%1?44100:0;abs=Math.floor(msg.seek);from=msg.from||0;to=msg.to||length;loop=!!msg.loop;
      if(abs<from||abs>=to)abs=from;
      w.preview_panic();w.preview_render();
      pluckGate(abs);fill(abs,0);fill(abs+8,8);
      previous=-1;cursor=frames;reset=true;
    }
    // Live section requests replace only the upcoming bar in the two-bar
    // window. The currently sounding pattern and its effect tails keep running.
    if(msg.queue){
      queued=msg.queue;
      fill(queued.from,previous<8?8:0,true);
      if(half&&(abs&7)===7)pluckGate(queued.from);
    }
    if(msg.run!=null){
      playing=msg.run;
      if(playing&&reset){w.preview_play(1);reset=false}
    }
  }
  function render(left,right){
    let i=0;
    while(playing&&i<left.length){
      if(cursor===frames){
        w.preview_render();cursor=0;
        const pos=w.preview_position(2);
        if(pos>=0&&pos!==previous){
          if(previous>=0&&queued&&(pos===0||pos===8)){
            from=abs=queued.from;to=queued.to;queued=null;
            pluckGate(abs);
          }else if(previous>=0)abs++;
          if(abs>=to){
            if(loop)abs=from;
            else{playing=false;notify(-1);break}
          }
          if((pos===0||pos===8)&&!queued)fill(abs+8,8-pos);
          previous=pos;half=false;
          if(!skip)notify(abs);
        }else if(!half && pos>=0 && (w.preview_position(1)&1)){
          half=true;skip=0;notify(abs+.5);
          pluckGate(queued&&(abs&7)===7?queued.from:loop&&abs+1>=to?from:abs+1);
        }
      }
      // If the user tapped an offbeat, silently prime the first sixteenth.
      if(skip>0){skip-=frames;cursor=frames;continue}
      const n=Math.min(frames-cursor,left.length-i);
      for(let j=0;j<n;j++,i++,cursor++){
        left[i]=mask?samples[2*cursor]:0;
        right[i]=mask?samples[2*cursor+1]:0;
      }
    }
    if(i<left.length){left.fill(0,i);right.fill(0,i)}
  }
  return {set,render};
}
function registerSong(){
  class Song extends AudioWorkletProcessor{
    constructor(opts){
      super();
      this.voice=songDSP(opts.processorOptions,n=>this.port.postMessage([this.seq,n]));
      this.port.onmessage=e=>{this.seq=e.data.seq;this.voice.set(e.data)};
    }
    process(_,out){this.voice.render(out[0][0],out[0][1]);return true}
  }
  registerProcessor('touch-song',Song);
}
function songAudio(options,onStep,onError){
  let ac,ready,send,node,seq=0;
  async function connect(){
    const bytes=Uint8Array.from(atob(previewBytes),c=>c.charCodeAt(0));
    const module=await WebAssembly.compile(bytes),config={...options,module};
    if(ac.audioWorklet){
      const code=[loadPreview,songDSP,registerSong].map(f=>f.toString()).join('\n')+'\nregisterSong();';
      const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      try{
        await ac.audioWorklet.addModule(url);
        node=new AudioWorkletNode(ac,'touch-song',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:config});
        node.port.onmessage=e=>{if(e.data[0]===seq)onStep(e.data[1])};
        node.onprocessorerror=onError;
        send=m=>node.port.postMessage(m);
      }catch(err){
        if(!ac.createScriptProcessor)throw err;
      }finally{URL.revokeObjectURL(url)}
    }
    if(!send){
      const dsp=songDSP(config,onStep);
      node=ac.createScriptProcessor(1024,0,2);
      node.onaudioprocess=e=>dsp.render(e.outputBuffer.getChannelData(0),e.outputBuffer.getChannelData(1));
      send=dsp.set;
    }
    const gain=ac.createGain();gain.gain.value=.8;
    node.connect(gain).connect(ac.destination);
  }
  return async msg=>{
    if(!ready&&!msg.run)return;
    if(msg.seek!=null)seq++;
    const token=seq;
    try{
      if(!ready){
        ac=new AudioContext({sampleRate:44100,latencyHint:'interactive'});
        ready=Promise.all([ac.resume(),connect()]);
      }
      if(msg.run&&ac.state==='suspended')await ac.resume();
      await ready;
      if(seq===token)send({...msg,seq:token});
    }catch(err){ready=null;send=null;ac?.close();onError(err)}
  };
}
