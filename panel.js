// Original top-view drawing. Coordinates follow the two physical rows of pads.
const panel = (() => {
  const canvas=document.querySelector('#panel');
  let c;
  const TAU=Math.PI*2, orange='#ff692a';
  const controls={}, knobNames=[], padX=n=>67.5+(n-1)*51;
  const cache=document.createElement('canvas');
  cache.width=canvas.width;cache.height=canvas.height;
  const ctx=el=>{
    const g=el.getContext('2d'); g.setTransform(el.width/940,0,0,el.height/585,el.width/940*20,el.height/585*21);
    g.lineCap='round';g.lineJoin='round';return g;
  };
  function box(x,y,w,h,r,fill,line,lw=1){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke()}
  }
  function dot(x,y,r,fill,line,lw=1){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke()}
  }
  function text(s,x,y,size,color='#fafaf7',bold=true,align='center',mono=false){
    c.font=(bold?'bold ':'')+size+'px '+(mono?'Consolas,"Liberation Mono",monospace':'Inter,Arial,sans-serif');
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
  }
  function gradient(x,y,X,Y,...cols){
    const g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
  }
  const shade=(y,h,...colors)=>gradient(0,y,0,y+h,...colors);
  function shadow(blur,offset,opacity=.55){
    c.shadowColor='rgba(0,0,0,'+opacity+')';c.shadowBlur=blur*2;c.shadowOffsetY=offset*2;
  }
  function baseKnob(id,x,y,level){
    knobNames.push(id);controls[id]={x,y,r:30,type:'knob'};
    text(id,x,y-46,16.3,'#f4f3ef',false);
    c.save();shadow(6,6,.83);dot(x,y+3,27,'#0e0e0f');c.restore();
    dot(x,y,28,'#101011','#4a4b4d',1.8);
    dot(x,y-1,24.5,'#181818','#080809',2);
    for(let i=0;i<42;i++){
      const a=i/42*TAU;
      c.beginPath();c.moveTo(x+Math.sin(a)*21,y-1+Math.cos(a)*21);
      c.lineTo(x+Math.sin(a)*24,y-1+Math.cos(a)*24);
      c.strokeStyle=i%2?'#555453':'#41413f';c.lineWidth=1.6;c.stroke();
    }
    dot(x,y-2,20.8,gradient(x-17,y-15,x+19,y+13,'#545553','#373836','#292a29'),'#0f0f0e',1.7);
    dot(x,y-2,19.5,null,'#ffffff2e');
    controls[id].angle=level;
  }
  function pointer(x,y,a){
    c.save();c.translate(x,y-2);c.rotate(a);
    box(-2.2,-19,4.4,11,1.8,'#faf9f3');
    c.restore();
  }
  function switchKey(id,x,y,w,h){
    controls[id]={x,y,w,h,type:'button'};
    box(x-w/2-3,y-h/2,w+6,h+5,9,'#0a0a0b','#41413f',.75);
    box(x-w/2,y-h/2+2,w,h,7,'#161717','#070707',1.5);
    box(x-w/2,y-h/2,w,h-2,7,shade(y-h/2,h,'#393938','#272826'),'#4b4c49',1);
    if(id==='PLAY'){
      text('PLAY',x,y-9,13.3);box(x-17,y-2,34,1,0,'#e1e2de');text('STOP',x,y+8,13.1);
    }else text(id,x,y-1,id.startsWith('OCT')?14:13.6,id==='REC'?'#ff8b79':'#fff');
  }
  function pad(n,upper,mark=''){
    const x=padX(n),y=upper?354:445,w=41,h=79;
    const noteId=upper?'N'+([1,2,3,5,6,8,9,10,12,13,15].indexOf(n-.5)+1):n;
    controls[noteId]={x,y,w,h,type:'pad'};
    box(x-w/2-3,y-h/2-1,w+6,h+6,21,'#060606','#484846',.7);
    box(x-w/2,y-h/2+2,w,h,20,'#141414');
    box(x-w/2,y-h/2,w,h-2,20,shade(y-38,77,'#393a39','#2a2b2b','#242524'),'#494a49',1.3);
    box(x-3,y-(upper?20:23),6,upper?(mark?24:40):20,3,'#faf9f4');
    if(upper)text(canvas.hasAttribute('data-notes')?noteId:mark,x,y+17,canvas.hasAttribute('data-notes')?15:10.2,'#dcdcd7',false);
    else text(String(n),x,y+14,19.5);
  }
  function texture(){
    // Fine-grain powder coat, deterministic between frames.
    const texture=document.createElement('canvas');texture.width=220;texture.height=220;
    const tc=texture.getContext('2d'),im=tc.createImageData(220,220);
    let s=2737;
    for(let i=0;i<im.data.length;i+=4){
      s=(Math.imul(s,1664525)+1013904223)>>>0;
      im.data[i]=im.data[i+1]=im.data[i+2]=s%256;im.data[i+3]=12;
    }
    tc.putImageData(im,0,0);
    box(4,4,892,520,45,c.createPattern(texture,'repeat'));
  }
  function background(){
    c=ctx(cache); c.clearRect(-20,-21,940,585);knobNames.length=0;
    box(0,2,900,533,48,shade(0,530,'#292929','#151515','#0b0b0b'),'#080909',2);
    box(1,0,898,528,47,gradient(50,-30,800,540,'#50514f','#393b3b','#2d2e2f','#262827'),'#171716',2);
    box(4,3,892,521,45,null,shade(0,525,'#ffffff38','#ffffff0f','#ffffff24'),1.7);
    texture();
    box(225,27,222,222,30,shade(27,222,'#171819','#0b0b0b','#151515'),'#5d5e5e',1.7);
    box(228,30,216,216,28,'#0d0e0e','#080808',1.4);
    box(241,43,190,190,11,'#010203','#333');
    text('M-VAVE',336,273,21,'#f0efeb',true);
    baseKnob('MASTER',70,83,-.85);baseKnob('SELECT',166,83,-1.4);
    baseKnob('PRESETS',70,183,-.67);baseKnob('ALGORITHM',166,183,-2.16);
    for(let j=0;j<4;j++)baseKnob('KNOB '+(j+1),505+j*105,83,[-2.2,1.4,-1.25,0][j]);
    box(43,226,150,48,12,'#141515','#090a0a',2);
    switchKey('OCT−',83,249,60,30);switchKey('OCT+',153,249,60,30);
    box(476,141,371,134,17,'#171817','#080809',2.4);
    box(479,144,365,128,15,'#222322','#454544',1);
    ['FX','SEL','ENV','LFO','EDIT','GLO','HOME','SAVE','ARP','SEQ','PLAY','REC'].forEach((id,j)=>switchKey(id,514+j%6*59,178+Math.floor(j/6)*58,49,47));
    box(27,302,846,198,33,'#161716','#555654',1.4);
    box(29,303,842,194,31,shade(303,194,'#1a1b1b','#222322'),'#090a0b',2.5);
    const marks=['OP1','OP2','OP3','OP4','OP5','OP6','PIT','GLO','MONO','POLY',''];
    [1,2,3,5,6,8,9,10,12,13,15].forEach((n,j)=>pad(n+.5,true,marks[j]));
    for(let i=1;i<=16;i++)pad(i,false);
    [4,7,11,14].forEach(i=>dot(padX(i+.5),399,3.8,'#0a0b0b'));
  }
  const clamp01=n=>Math.min(1,Math.max(0,n));
  function focus(target,phase,turn=false,hold=false,direction=1){
    const o=controls[target]; if(!o)return;
    const {x,y,w,h,r}=o;
    c.save();
    const wave=phase-Math.floor(phase);
    c.shadowColor=hold?'#33b8ff':'#ff5a14';c.shadowBlur=10;
    if(turn){
      dot(x,y,r+3,'#ffb67526',orange,5);
      c.shadowBlur=0;
      dot(x,y,r+6+wave*8,null,'rgba(255,136,68,'+(1-wave)*.96+')',2.7);
      const dir=direction;
      c.translate(x,y);c.scale(dir,1);
      c.beginPath();c.arc(0,0,r+4,-.79,.3);c.strokeStyle='#fff5de';c.lineWidth=4;c.stroke();
      c.beginPath();c.moveTo(24,7);c.lineTo(32,16);c.lineTo(41,9);c.stroke();
    }else{
      const R=o.type==='pad'?20:8;
      box(x-w/2,y-h/2,w,h,R,hold?'#6fd5ff':'#ff7939',hold?'#b4eaff':'#ffd2a5',2);
      c.shadowBlur=0;
      box(x-w/2-3,y-h/2-3,w+6,h+6,R+3,null,hold?'#4cbdff':orange,2);
      const off=4+wave*10;
      box(x-w/2-off,y-h/2-off,w+2*off,h+2*off,R+off,null,(hold?'rgba(75,190,255,':'rgba(255,150,67,')+(1-wave)*.9+')',3);
      if(o.type==='pad'){
        box(x-3,y-24,6,19,3,'white');
        text(target,x,y+13,String(target).length>2?15:21,'#1b140c');
      }else if(target==='PLAY'){
        text('PLAY',x,y-8,14,'#241406');text('STOP',x,y+9,14,'#241406');
      }else text(target,x,y,14,'#1d1107');
    }
    c.restore();
  }
  function hand(x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(-.27);
    c.shadowColor='#0007';c.shadowBlur=7;c.shadowOffsetY=3;
    c.beginPath();
    c.moveTo(-5,25);c.lineTo(-5,1);
    c.bezierCurveTo(-5,-6,5,-6,5,1);c.lineTo(5,16);
    c.bezierCurveTo(6,10,15,12,15,17);
    c.bezierCurveTo(17,13,24,15,24,20);
    c.bezierCurveTo(29,17,34,20,34,25);
    c.lineTo(34,37);c.bezierCurveTo(34,43,30,47,28,52);c.lineTo(2,52);
    c.bezierCurveTo(-1,46,-7,44,-12,37);c.lineTo(-19,27);
    c.bezierCurveTo(-22,21,-15,18,-11,21);c.lineTo(-5,27);
    c.closePath();c.fillStyle='white';c.fill();c.strokeStyle='#191919';c.lineWidth=2.8;c.stroke();c.restore();
  }
  // Each animation ends on a persistent diagram, never on a blank frame.
  function draw(scene,index,fix,gesture,elapsed,beat=-1){
    const cue=scene.cues[gesture], {keys,hold,knob,direction}=cue;
    const display=scene.display||lcd;
    const {id:screenId,p,track,bpm,offset}=display.frame(index,fix,gesture,elapsed,beat);
    canvas.dataset.screen=screenId;
    c=ctx(canvas);c.clearRect(-20,-21,940,585);
    c.drawImage(cache,-20,-21,940,585);
    for(const id of knobNames){
      let {x,y,angle}=controls[id];
      if(id==='SELECT')angle=-1.4+(bpm-90)*.098;
      if(id==='ALGORITHM')angle=-2.16+(track-1)*1.4;
      if(id===knob&&knob!=='ALGORITHM'&&!(knob==='SELECT'&&index===0&&fix<0)){
        angle+=fix===3&&gesture===2?(p>.35?.52:0)+(p>.72?.52:0):(direction||1)*clamp01(p*1.35)*3.1;
      }
      pointer(x,y,display.angle?display.angle(id,angle):angle);
    }
    display.draw(c,screenId,247,49,178);
    const phase=p===1?.99:elapsed*1.3;
    if(knob)focus(knob,phase,true,false,direction);
    if(hold)focus(hold,phase,false,true);
    const k=Math.floor((elapsed-offset)/keyMotion.period);
    keys.forEach((key,i)=>focus(key,p<1&&k===i?phase:.995));
    const target=cue.alternatives||cue.simultaneous?null:knob||(k<0||!keys.length?hold:keys[Math.min(keys.length-1,k)]);
    if(target && (p<1||knob||keys.length===1)){
      const {x,y,type}=controls[target];
      const tap=p===1?0:Math.max(0,Math.sin((elapsed-offset)*2*Math.PI/keyMotion.period));
      hand(x+(knob?26:9),y+(knob?14:type==='pad'?25:14)-6*tap,1.02-.14*tap);
    }
    return {finished:p===1,target};
  }
  function hit(event,keys){
    const bounds=canvas.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*940/bounds.width-20;
    const y=(event.clientY-bounds.top)*585/bounds.height-21;
    if(x>=235&&x<=437&&y>=37&&y<=239)return 'LCD';
    return ['PLAY',...keys,'FX','SEL','ENV','LFO','EDIT','GLO','HOME','SAVE','ARP','SEQ','REC'].find(id=>{
      const o=controls[id];
      if(o?.type==='knob')return Math.hypot(o.x-x,o.y-y)<=o.r+6;
      return o && Math.abs(o.x-x)<o.w/2+4 && Math.abs(o.y-y)<o.h/2+5;
    });
  }
  background();
  return {draw,background,hit};
})();
