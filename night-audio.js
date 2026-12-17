// SPDX-License-Identifier: GPL-3.0-only
// SLOOP renders both tempos from the same steps. No pitch shifting.
function nightPlayer(onError){
  const rate=44100,cache=new Map(),voices=new Set();
  let context,module,master,origin,period,channels=[];
  function prepare(){
    if(!context){
      context=new AudioContext({latencyHint:'interactive'});
      master=context.createGain();
      master.gain.value=.52;
      master.connect(context.destination);
    }
    if(context.state!=='running')context.resume().catch(onError);
    if(!module){
      const bytes=Uint8Array.from(atob(previewBytes),c=>c.charCodeAt(0));
      module=new WebAssembly.Module(bytes);
    }
  }
  function render(track,bpm,notes=null,take=null,pluck=false){
    const key=[track,bpm,notes,pluck].join('/');
    if(!take&&cache.has(key))return cache.get(key);
    const globals=night.globals.slice(),tracks=night.tracks.slice();
    globals[0]=bpm;
    if(pluck&&track===1){
      const params=tracks[1].params.slice();params[29]=32;params[30]=2;
      const pattern=night.pluck.map(n=>[n,0,0,0,n?1:0,n?0:2,0,100,0,0]);
      tracks[1]={...tracks[1],params,pattern};
    }
    if(take){
      const template=tracks[1].pattern;
      const pattern=take.map((note,i)=>{
        if(note)return [note,...template[0].slice(1)];
        if((i===4||i===14)&&take[i-1])return template[4];
        return template[5];
      });
      tracks[1]={...tracks[1],pattern};
    }
    const {w,samples,frames}=loadPreview({module,globals,tracks});
    w.preview_select(track,1<<track);
    if(notes)notes.forEach(n=>w.preview_note(track,n,1));
    else w.preview_play(1);
    const length=notes?Math.round(rate*.65):Math.round(rate*480/bpm);
    const offset=notes?0:length;
    const fade=notes?1400:160;
    const buffer=context.createBuffer(2,length,rate);
    const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
    // Warm up envelopes and echoes for a full cycle. At the end blend to
    // the samples immediately preceding the start for a click-free loop.
    for(let i=0;i<length+offset;i+=frames){
      if(notes&&i===6720)notes.forEach(n=>w.preview_note(track,n,0));
      w.preview_render();
      if(i+frames<=offset-fade)continue;
      for(let j=0;j<frames&&i+j<length+offset;j++){
        const pos=i+j-offset;
        if(pos<-fade)continue;
        const dest=pos<0?length+pos:pos;
        const a=Math.min(1,(length-1-dest)/fade);
        if(pos<0){
          left[dest]=samples[j*2]*(1-a);
          right[dest]=samples[j*2+1]*(1-a);
        }else{
          left[dest]+=samples[j*2]*a;
          right[dest]+=samples[j*2+1]*a;
        }
      }
    }
    if(!take)cache.set(key,buffer);
    return buffer;
  }
  function route(src,at,level){
    const gain=context.createGain();
    gain.gain.value=level;
    src.connect(gain).connect(master);
    voices.add(src);
    src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect()};
    src.start(at);
    return gain;
  }
  function click(at,n){
    const osc=context.createOscillator();
    osc.frequency.value=n===0?1320:880;
    const gain=route(osc,at,.16);
    gain.gain.setValueAtTime(.16,at);
    gain.gain.exponentialRampToValueAtTime(.0001,at+.061);
    osc.stop(at+.071);
  }
  function stop(){
    channels=[];
    for(const src of voices){src.stop();src.disconnect()}
    voices.clear();
  }
  function start(bpm,mask,count=false,take=null,pluck=false){
    stop();prepare();
    const buffers=[0,1,2,3].map(k=>render(k,bpm,null,k===1?take:null,pluck));
    if(count)for(const n of [79,81,84])render(1,bpm,[n]);
    period=buffers[0].duration/16;
    const now=context.currentTime+.055;
    origin=now+(count?8*period:0);
    if(count)for(let i=0;i<4;i++)click(now+2*period*i,i);
    channels=buffers.map((buffer,k)=>{
      const source=context.createBufferSource();
      source.buffer=buffer;
      source.loop=!count;
      return route(source,origin,(mask>>k)&1);
    });
  }
  function mix(mask){
    channels.forEach((g,k)=>g.gain.setTargetAtTime((mask>>k)&1,context.currentTime,.004));
  }
  function hit(track,pitches){
    prepare();
    const source=context.createBufferSource();
    source.buffer=render(track,120,pitches);
    route(source,context.currentTime,.95);
  }
  return {start,mix,stop,hit,position:()=>context?(context.currentTime-origin)/period:0};
}
