// Verify the lesson's signal path, song preview and file against the original firmware.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
for(const f of ['js/lab-audio','data/lab-engine','data/advanced-data','data/fx-values','js/fx-patch','data/night-data','data/song-data','js/song-audio']){
  vm.runInThisContext(fs.readFileSync('src/'+f+'.js','utf8'),{filename:f+'.js'});
}
const mod=new WebAssembly.Module(Buffer.from(previewBytes,'base64'));
const {controls,track}=lab;
const base=controls.map(c=>c.base),target=controls.map(c=>c.target),local=controls.map(c=>c.global?c.base:c.target);
function render(values,mix=false){
  const voice=leadDSP({module:mod,globals:lab.globals,tracks:lab.tracks,track,
    ids:controls.map(c=>c.id),shared:controls.map(c=>c.global)},()=>{});
  voice.set({values,mix,run:true});
  const l=new Float32Array(44100*4);
  voice.render(l,new Float32Array(l.length));
  return l;
}
function diff(a,b){
  return Math.sqrt(a.reduce((sum,v,i)=>sum+(v-b[i])**2,0)/a.length);
}
const original=render(base),after=render(target);
assert(diff(original,after)>.001 && diff(after,render(target,true))>.01);
assert.equal(diff(original,render(base.with(3,target[3]))),0);
for(const [i,c] of controls.entries()){
  const delta=diff(after,render(target.with(i,c.base)));
  console.log(c.name,delta.toFixed(7));
  assert(delta>0.0000001,c.name);
}
const {full,slots,order}=touchSong;
const compact=order.flatMap(p=>Array.from({length:p.bars},(_,i)=>slots[p.slot][i%slots[p.slot].length]));
for(const hardware of [false,true]){
  function phrase(values,bar){
    const localFx=controls.flatMap((c,i)=>c.global?[]:[[c.id,values[i]]]);
    const dsp=songDSP({module:mod,tracks:night.tracks,globals:night.globals,full,compact,localFx},()=>{});
    dsp.set({run:true,seek:8*bar,bpm:120,mask:2,compact:hardware});
    const l=new Float32Array(44100*4);
    dsp.render(l,new Float32Array(l.length));
    return l;
  }
  assert.equal(diff(phrase(base,6),phrase(local,6)),0);
  assert(diff(phrase(base,26),phrase(local,26))>.001);
}
assert.deepEqual(lead2Patch.read(lead2Patch.query(target)),target);
for(const raw of ['','?fx=12','?fx=9.9.9.9.9.9.9.9.9.9','?fx=0.0.0.0.9.0.0.0.0.0']){
  assert.equal(lead2Patch.read(raw),null);
}
const source=path.resolve(process.argv[2]);
const tmp=fs.mkdtempSync(path.join(process.cwd(),'.check-fx-'));
const actual=JSON.parse(fs.readFileSync('src/assets/touch-in-the-night.sloopsong'));
assert.deepEqual(lab.song,actual);
try{
  execFileSync('cc',['-O2','-fwrapv','-fno-strict-aliasing','-w','-Ibuild/gen','-Ifirmware/src','-Itests',
    path.resolve('tools/check-effects.c'),'-lm','-o',tmp+'/test'],{cwd:source});
  for(const values of [base,local,target,controls.map(c=>c.labels.length-1)]){
    const output=lead2Patch.makeSong(lab.song,values);
    if(process.argv[3]&&values===target){
      const download=JSON.parse(fs.readFileSync(process.argv[3]));
      assert.deepEqual(download,{...output,date:download.date});
    }
    assert.equal(output.order,actual.order);
    const bytes=[Buffer.from(values)];
    for(const [i,o] of actual.objects.entries()){
      bytes.push(Buffer.from(o.data,'base64'),Buffer.from(output.objects[i].data,'base64'));
    }
    execFileSync(tmp+'/test',{input:Buffer.concat(bytes),stdio:['pipe','inherit','inherit']});
    fs.writeFileSync(tmp+'/out.sloopsong',JSON.stringify(output));
    execFileSync(process.execPath,['tools/verify-song.js',source,tmp+'/out.sloopsong'],{stdio:'inherit'});
  }
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
