// Render the home preview from the same score and engine used by the lesson.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const f of ['lab-audio','lab-engine',process.argv[2]+'-data'])
  vm.runInThisContext(fs.readFileSync(f+'.js','utf8'));
const synth=new WebAssembly.Module(Buffer.from(previewBytes,'base64'));
function render(bpm,mask){
  const globals=study.globals.slice();globals[0]=bpm;
  const {w,samples,frames}=loadPreview({globals,tracks:study.tracks,module:synth});
  w.preview_select(2,mask);
  w.preview_play(1);
  const end=Math.round(study.bars*240/bpm*44100);
  const pcm=Buffer.alloc(end*4);
  let peak=0,energy=0;
  const seen=new Set();
  for(let offset=0;offset<end;offset+=frames){
    w.preview_render();
    seen.add(w.preview_position(2));
    for(let i=0;i<frames&&offset+i<end;i++)for(let ch=0;ch<2;ch++){
      const v=samples[i*2+ch];
      peak=Math.max(peak,Math.abs(v));energy+=v*v;
      const fade=Math.min(1,(end-offset-i)/10584);
      pcm.writeInt16LE(Math.round(v*26700*fade),4*(offset+i)+ch*2);
    }
  }
  const rms=Math.sqrt(energy/(end*2));
  console.log(study.slug,bpm,mask,'rms',rms.toFixed(3),'peak',peak.toFixed(3));
  assert(peak<=1 && rms>.002);
  for(let i=0;i<study.bars*8;i++)assert(seen.has(i));
  return pcm;
}
for(const [i,t] of study.tracks.entries()){
  if(t.pattern.some(step=>step[4]||step[0]))render(study.bpm,1<<i);
}
render(90,15);
fs.writeFileSync(process.argv[3],render(study.bpm,15));
