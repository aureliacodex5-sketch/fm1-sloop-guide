// Verify the live intro against the hardware arrangement, including the second request for B.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(require('node:path').join(__dirname,'..'));
for(const f of ['js/lab-audio','data/lab-engine','data/night-data','data/song-data','js/song-audio']){
  vm.runInThisContext(fs.readFileSync('src/'+f+'.js','utf8'),{filename:f+'.js'});
}
const module2=new WebAssembly.Module(Buffer.from(previewBytes,'base64'));
const full=[],ranges={};
for(const [id,bars] of Object.entries(touchSong.slots)){
  const from=full.length*8;
  full.push(...bars);ranges[id]={from,to:full.length*8};
}
const actual=[],wanted=[];
for(const {slot,bars} of touchSong.order.slice(0,5)){
  const r=ranges[slot];
  for(let i=0;i<bars*8;i++)wanted.push(r.from+i%(r.to-r.from));
}
const engine=songDSP({module:module2,tracks:night.tracks,globals:night.globals,full},n=>{
  if(Number.isInteger(n))actual.push(n);
});
const l=new Float32Array(512),r=new Float32Array(512);
engine.set({run:true,seek:0,...ranges.A,loop:true,mask:15,bpm:120});
const entries={6:'B',10:'B',18:'C',26:'D'};
let last=-1;
for(let i=0;i<44100*69&&actual.length<wanted.length;i+=l.length){
  engine.render(l,r);
  const pos=actual.length-1,bar=1+(pos>>3);
  if(last!==pos&&pos%8===3&&entries[bar])engine.set({queue:ranges[entries[bar]]});
  last=pos;
}
assert.deepEqual(actual,wanted);
console.log('Live A B B C D matched all',wanted.length,'eighth notes of the first 34 bars.');
