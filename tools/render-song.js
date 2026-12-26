// Offline test and optional stereo PCM16 render of the web score.
const fs=require('node:fs'),vm=require('node:vm');
const assert=require('node:assert/strict');
for(const file of ['js/lab-audio','data/lab-engine','data/night-data','data/song-data','js/song-audio'])
  vm.runInThisContext(fs.readFileSync('src/'+file+'.js','utf8'));
const module2=new WebAssembly.Module(Buffer.from(previewBytes,'base64'));
const {order,slots,full}=touchSong;
const compact=order.flatMap(p=>Array.from({length:p.bars},(_,i)=>slots[p.slot][i%slots[p.slot].length]));
function verify(hardware,bpm,path){
  const positions=[],halves=[],rate=44100;
  const dsp=songDSP({module:module2,tracks:night.tracks,globals:night.globals,full,compact},n=>{if(Number.isInteger(n))positions.push(n);else halves.push(n)});
  const l=new Float32Array(4096),r=new Float32Array(l.length);
  const bytes=Buffer.alloc(l.length*4);
  const fd=path&&fs.openSync(path,'w');
  const end=rate*240*full.length/bpm;
  let max=0,energy=0,total=0;
  dsp.set({run:true,seek:0,bpm,mask:15,compact:hardware});
  while(positions.at(-1)!==-1&&total<end+rate){
    dsp.render(l,r);
    for(let i=0;i<l.length;i++){
      max=Math.max(max,Math.abs(l[i]),Math.abs(r[i]));
      energy+=l[i]**2+r[i]**2;
      if(fd){
        const scale=29000*Math.min(1,Math.max(0,(end-i-total)/(rate*.35)));
        bytes.writeInt16LE(Math.round(l[i]*scale),4*i);
        bytes.writeInt16LE(Math.round(r[i]*scale),4*i+2);
      }
    }
    if(fd)fs.writeSync(fd,bytes,0,4*Math.max(0,Math.min(l.length,Math.round(end)-total)));
    total+=l.length;
  }
  if(fd)fs.closeSync(fd);
  assert.deepEqual(positions,[...Array.from({length:full.length*8},(_,i)=>i),-1]);
  assert.deepEqual(halves,Array.from({length:full.length*8},(_,i)=>i+.5));
  assert(Math.abs(total-end)<l.length+64 && energy/total>.002);
  console.log(hardware?'A-D':'full',bpm,Math.round(total/rate*100)/100,'s',positions.length-1,'steps',max.toFixed(3));
  positions.length=0;
  dsp.set({run:true,seek:256,from:256,to:272,loop:true});
  for(let i=0;positions.length<35&&i<250;i++)dsp.render(l,r);
  assert.deepEqual(positions.slice(0,35),Array.from({length:35},(_,i)=>256+i%16));
  positions.length=0;halves.length=0;
  dsp.set({run:true,seek:1.5});dsp.render(l,r);
  assert.equal(halves[0],1.5);assert(!positions.length);
  dsp.set({run:false});dsp.render(l,r);assert(!l.some(Boolean));
  dsp.set({run:true,mask:0});dsp.render(l,r);assert(!r.some(Boolean));
}
verify(false,120,process.argv[2]);
verify(true,120);
verify(false,90);
