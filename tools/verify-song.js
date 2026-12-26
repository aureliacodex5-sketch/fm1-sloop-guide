// Use the same song-file validator as SLOOP's editor, without opening MIDI.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]+'/web/editor.html','utf8');
const item=JSON.parse(fs.readFileSync(process.argv[3]||'src/assets/touch-in-the-night.sloopsong'));
const chunk=(start,finish)=>html.slice(html.indexOf(start),html.indexOf(finish,html.indexOf(start)));
const code=[chunk('const CRC_TABLE =','const IMA_STEP ='),chunk('const B64 =','function b64enc('),
 chunk('function b64dec(s)','/* object ids'),chunk('const SONGF =','const songOrderOk'),
 chunk('function songObjects(file)','/* onto the FM-1')].join('\n');
const parsed=vm.runInNewContext(code+'\nsongObjects(item);',{item});
assert.equal(parsed.objects.size,5);
assert.equal(parsed.order.length,36);
assert.equal(parsed.order[0],Number(process.argv[4]||16));
assert.equal(parsed.order[1],0);
console.log('SLOOP editor validated working loop, A-D and',parsed.order[0],'song entries');
