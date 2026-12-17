'use strict';
// Pass only encoder values between the two pages. Never accept project bytes from a URL.
const lead2Patch=(()=>{
  function read(search){
    const raw=new URLSearchParams(search).get('fx');
    if(!raw||!/^\d{1,3}(\.\d{1,3}){9}$/.test(raw))return null;
    const values=raw.split('.').map(Number);
    return values.every((v,i)=>v<=lead2Params[i].max)?values:null;
  }
  const query=values=>'?fx='+values.join('.');
  function crc32(bytes){
    let s=-1;
    for(const b of bytes){
      s^=b;
      for(let i=0;i<8;i++)s=(s>>>1)^((s&1)?0xedb88320:0);
    }
    return ~s>>>0;
  }
  function projectSum(bytes){
    let s=0x811c9dc5;
    for(const b of bytes.subarray(0,-4))s=Math.imul(s^b,16777619);
    return s>>>0;
  }
  // SLOOP 2.8.5, project.c format 6. Only patch the bundled lesson.
  // project_t starts with the header, 32 global words and four bytes. T2 is the
  // second 934-byte track, with 53 words and 8 engine words before ext.
  function makeSong(original,values){
    const song=JSON.parse(JSON.stringify(original));
    function check(ok){if(!ok)throw new Error('Dati del brano non compatibili')}
    check(read(query(values))&&song.firmware==='2.8.5'&&song.objects.map(o=>o.id).join()==='0,2,3,4,5');
    song.name='Touch in the Night - Lead 2 FX';
    song.date=new Date().toISOString();
    for(const obj of song.objects){
      const bytes=Uint8Array.from(atob(obj.data),c=>c.charCodeAt(0));
      const d=new DataView(bytes.buffer),t2=76+934;
      check(bytes.length===3816&&obj.len===bytes.length&&d.getUint32(0,true)===0x46554e36&&
        d.getUint32(4,true)===bytes.length&&d.getUint32(bytes.length-4,true)===projectSum(bytes)&&obj.crc===crc32(bytes));
      lead2Params.forEach(({globalFx,id,base},i)=>{
        // Working loop and every slot share the bus settings. Only D has the high lead.
        if(!globalFx&&obj.id!==5)return;
        if(!globalFx&&id>=53){
          const offset=t2+122+id-53;
          check(d.getUint8(offset)===base);
          d.setUint8(offset,values[i]);
        }else{
          const offset=(globalFx?8:t2)+2*id;
          check(d.getInt16(offset,true)===base);
          d.setInt16(offset,values[i],true);
        }
      });
      d.setUint32(bytes.length-4,projectSum(bytes),true);
      obj.crc=crc32(bytes);
      obj.data=btoa(String.fromCharCode(...bytes));
    }
    return song;
  }
  return {read,query,makeSong};
})();
