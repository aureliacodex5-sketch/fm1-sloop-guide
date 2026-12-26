// The files are generated locally from SLOOP. Loading them as scripts also
// lets the guide work directly from disk, with no server or fetch on file://.
const sloopAudio = (() => {
  const clips = new Map(), files = new Map();
  const lead=new URLSearchParams(location.search).get('lead');
  const useTheme=lead!=='arpeggio', introPage=lead==='intro', editPage=lead==='modifica';
  const keyName=(introPage||editPage)?'intro-key':useTheme?'theme-key':'touch';
  const keyFile=useTheme?keyName+'s':'touch';
  const tracks=['dance1','dance2','theme3','dance4','intro3','dance3'];
  const filesForMix=['dance','intro','theme','arpeggio'];
  let context, output, active, serial=0, enabled=true;
  const preference='fm1.sloop.sound';
  try { enabled=localStorage.getItem(preference)!=='off' } catch {}

  function sample(name,data){ clips.set(name,data) }

  function load(file){
    if(!files.has(file)){
      const script=document.createElement('script');
      const pending=new Promise((resolve,reject)=>{
        script.src='assets/audio/'+file+'.js';
        script.onload=()=>{script.remove();resolve()};
        script.onerror=()=>{
          files.delete(file);
          script.remove();
          reject(new Error('File audio non disponibile'));
        };
      });
      files.set(file,pending);
      document.head.append(script);
    }
    return files.get(file);
  }

  function hydrate(name){
    const value=clips.get(name);
    if(!value)throw new Error('Campione non disponibile');
    if(typeof value!=='string')return value;
    const bytes=Uint8Array.from(atob(value),v=>v.charCodeAt(0));
    const pcm=new DataView(bytes.buffer);
    const buffer=context.createBuffer(2,bytes.length/4,44100);
    for(let i=0;i<2;++i){
      const samples=buffer.getChannelData(i);
      for(let j=0;j<samples.length;++j)samples[j]=pcm.getInt16(j*4+i*2,true)/32768;
    }
    clips.set(name,buffer);
    return buffer;
  }

  function stop(){
    ++serial;
    if(!active)return;
    const {gain,sources,notify}=active;
    active=null;
    if(gain){
      const now=context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0,now,.003);
      for(const src of sources)src.stop(now+.018);
    }
    notify?.(null);
  }

  // Call from the actual click/key handler so mobile browsers can start audio.
  async function play(name, times, loop, notify){
    stop();
    if(!enabled)return;
    const id=serial;
    active={sources:[],notify};
    try {
      if(!context){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)throw new Error('Web Audio non supportato');
        context=new Audio();
        output=context.createGain();
        output.gain.value=.78;
        output.connect(context.destination);
      }
      const multi=name==='dance';
      const filesNeeded=multi?filesForMix:[name.startsWith('pad-')?'pads':name.startsWith(keyName)?keyFile:name];
      const resume=context.state==='running'?Promise.resolve():context.resume();
      await Promise.all([resume,...filesNeeded.map(load)]);
      if(id!==serial)return;
      const buffers=multi?tracks.map(hydrate):[hydrate(name)];
      document.querySelector('#audioError').hidden=true;
      const gain=context.createGain();
      active.gain=gain;
      gain.connect(output);
      const start=context.currentTime+.018;
      active.start=start;
      if(multi)active.channels=[];
      let lastSource;
      for(const buffer of buffers){
        let destination=gain;
        if(multi){
          destination=context.createGain();
          destination.gain.value=0;
          destination.connect(gain);
          active.channels.push(destination);
        }
        for(const delay of times){
          const src=context.createBufferSource();
          src.buffer=buffer;
          src.loop=loop;
          src.connect(destination);
          active.sources.push(src);
          lastSource=src;
          src.onended=()=>{
            src.disconnect();
            if(src===lastSource){
              gain.disconnect();
              if(id===serial){active=null;notify?.(null)}
            }
          };
          src.start(start+delay);
        }
      }
      if(multi)mix(liveMask,changes);
      notify?.(()=>Math.max(0,context.currentTime-start));
    } catch (e) {
      if(id!==serial)return;
      stop();
      document.querySelector('#audioError').hidden=false;
      console.warn('SLOOP',e.message);
    }
  }

  // All three takes of T3 run on the same clock as the other stems. Only the gains
  // change, so muting never rewinds the sequencer. Cue automatic entrances
  // against the Web Audio clock, even when animation timers are throttled.
  let liveMask=4,changes=[];
  function mix(mask,queue=[]){
    liveMask=mask;
    changes=queue;
    if(!active?.channels)return;
    const now=context.currentTime;
    active.channels.forEach((node,i)=>{
      const level=m=>(m&(1<<i)) ? .92 : 0;
      const g=node.gain;
      g.cancelScheduledValues(now);
      g.setTargetAtTime(level(mask),now,.005);
      for(const [seconds,m] of queue){
        const at=active.start+seconds;
        if(at>now)g.setTargetAtTime(level(m),at,.005);
      }
    });
  }
  function setEnabled(on){
    enabled=on;
    if(!on)stop();
    try { localStorage.setItem(preference,on?'on':'off') } catch {}
  }
  // Prefetch only the common sounds, keeping intermediate bars on demand.
  function preload(){
    if(enabled)for(const file of ['pads','mix-8'])load(file).catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
  return {
    sample, preload, setEnabled, stop, mix,
    prepareDance:()=>{if(enabled)for(const file of filesForMix)load(file).catch(()=>{})},
    useTheme,introPage,editPage,
    practice:(simple,part,notify)=>play((simple?'intro-':'theme-')+part,[0],false,notify),
    dance:notify=>play('dance',[0],true,notify),
    touch:(n,times)=>play(keyName+n,times,false),
    get enabled(){return enabled},
    note:(stage,times)=>play('pad-'+stage,times,false),
    loop:(stage,notify)=>play('mix-'+stage,[0],true,notify)
  };
})();
