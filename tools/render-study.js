// Render the home preview from the same score and engine used by the lesson.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const f of ['js/lab-audio','data/lab-engine','data/'+process.argv[2]+'-data'])
  vm.runInThisContext(fs.readFileSync('src/'+f+'.js','utf8'));
const synth=new WebAssembly.Module(Buffer.from(previewBytes,'base64'));
function render(bpm,mask,freeMix=false){
  const globals=study.globals.slice();globals[0]=bpm;
  const seen=new Set(),frames=128;
  const dsp=leadDSP({...study,globals,module:synth,ids:[]},step=>seen.add(step));
  dsp.set({run:true,mask,bpm,freeMix,values:[]});
  const channels=[new Float32Array(frames),new Float32Array(frames)];
  const end=Math.round(study.bars*240/bpm*44100);
  const pcm=Buffer.alloc(end*4);
  const peaks=Array(study.patterns?.length||1).fill(0);
  let peak=0,energy=0,entry=-1;
  for(let offset=0;offset<end;offset+=frames){
    dsp.render(...channels);
    for(let i=0;i<frames&&offset+i<end;i++)for(let ch=0;ch<2;ch++){
      const v=channels[ch][i];
      if(entry<0 && Math.abs(v)>.0005)entry=offset+i;
      if(freeMix){
        const phrase=Math.floor((offset+i)*peaks.length/end);
        peaks[phrase]=Math.max(peaks[phrase],Math.abs(v));
      }
      peak=Math.max(peak,Math.abs(v));energy+=v*v;
      const fade=Math.min(1,(end-offset-i)/10584);
      pcm.writeInt16LE(Math.round(v*26700*fade),4*(offset+i)+ch*2);
    }
  }
  const rms=Math.sqrt(energy/(end*2));
  console.log(study.slug,bpm,mask,'rms',rms.toFixed(3),'peak',peak.toFixed(3),
    freeMix?'live peaks '+peaks.map(p=>p.toFixed(3)).join(' '):'');
  assert(peak<=1 && rms>.002);
  // Check the mixer's actual output, including the silent opening on T2/T4.
  if(study.backing){
    if(freeMix)assert(peaks.every(p=>p>.015),'A live part is missing from a phrase');
    const beats=freeMix||mask&1?0:mask&8?7:14;
    const start=44100*beats*60/bpm;
    assert(Math.abs(entry-start)<100, 'Unexpected seven-beat entrance');
  }
  const steps=study.patterns?study.patterns.flat().length:study.bars*8;
  for(let i=0;i<steps;i++)assert(seen.has(i));
  return pcm;
}
for(const [i,t] of study.tracks.entries()){
  if(t.pattern.some(step=>step[4]||step[0]))render(study.bpm,1<<i);
}
if(study.early){
  for(const bpm of [study.bpm,90])for(const mask of [1,2,8])render(bpm,mask,true);
}
render(90,15);
fs.writeFileSync(process.argv[3],render(study.bpm,15));
