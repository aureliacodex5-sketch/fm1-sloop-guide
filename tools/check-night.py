"""Verify the exercise in Chrome using the actual Web Audio transport."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else (root/'src/night-intro.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("google-chrome"),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    page.add_init_script('''{
      window.starts=[]; window.gains=[]; window.clicks=0;
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(at){
        const buf=this.buffer;
        if(buf.duration>2){
          starts.push([at,buf.duration,buf.getChannelData(0).reduce((p,v)=>Math.max(p,Math.abs(v)),0)]);
          window.context=this.context;
        }
        return start.call(this,at);
      };
      const tick=OscillatorNode.prototype.start;
      OscillatorNode.prototype.start=function(t){clicks++;return tick.call(this,t)};
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(node,...args){
        if(this instanceof AudioBufferSourceNode && this.buffer.duration>2)gains.push(node.gain);
        if(node instanceof AudioDestinationNode){
          const meter=this.context.createAnalyser();
          meter.fftSize=8192;
          connect.call(this,meter);
          const data=new Float32Array(meter.fftSize);
          window.peak=()=>{meter.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs))};
        }
        return connect.call(this,node,...args);
      };
      window.mix=()=>gains.slice(-4).reduce((m,v,i)=>m+(v.value>.5?1<<i:0),0);
      window.step=()=>Number(document.querySelector('#bars').dataset.step);
    }''')
    page.goto(url)
    until=page.wait_for_function
    until("document.querySelector('#panel').dataset.screen==='complete'")
    assert page.locator('#bars button').count()==8
    page.click('#play')
    until('step()>=1 && window.peak && peak()>.02')
    assert page.evaluate('starts.length===4 && starts.every(([t,d,p])=> t===starts[0][0] && Math.abs(480/d-120)<.01 && p>.1 && p<1)')
    print('Tracce al picco',page.evaluate('starts.map(s=>s[2].toFixed(2))'),flush=True)
    for i,expected in [(2,11),(0,10),(1,8),(3,0)]:
        page.locator('.mute').nth(i).click()
        until('mix()==='+str(expected))
    until('peak()===0')
    page.click('#all')
    until('mix()===15 && peak()>.02')
    page.locator('.single').nth(2).click()
    until('mix()===4')
    page.locator('.single').nth(3).click()
    until('mix()===12')
    page.click('#all')
    page.click('#listenCard [data-bpm="90"]')
    until('starts.length===8 && Math.abs(480/starts[7][1]-90)<.01 && step()>=1')
    page.click('#buildStart')
    n=page.evaluate('night.steps.length')
    assert n==98
    assert page.evaluate("night.tracks[2].params[32]===70 && night.tracks[1].params[32]===64 && night.steps[60].title.includes('55%')")
    bass=[33,45,33,45,29,41,29,41,26,38,26,38,31,43,31,43]
    assert page.evaluate('night.tracks[0].pattern.map(s=>s[0])')==bass
    assert page.evaluate('night.steps.findIndex(s=>s.fork)')==83
    until('peak()===0')
    page.set_viewport_size(dict(width=375,height=790))
    for i in range(n):
        assert page.evaluate('''i=>{
          const s=night.steps[i],id=document.querySelector('#panel').dataset.screen;
          const name=s.screen+(s.hold==='SEQ' && s.pitches?s.keys.length:0);
          return id===name && night.tiles[id]!=null && document.documentElement.scrollWidth<=innerWidth &&
          document.querySelector('#part').value===s.chapter &&
          document.querySelector('#instruction').querySelectorAll('kbd').length>0
        }''',i),i
        if i in (4,16,29,43):
            page.click('#hit')
            until('peak()>.01')
        if i==12:
            page.click('#hear')
            until('mix()===1 && peak()>.02')
        if i==30:
            page.click('#screens')
            assert page.is_visible('#bigScreen')
            page.keyboard.press('Escape')
            page.click('#prev')
            page.keyboard.press('ArrowRight')
        page.click('#next')
    print(n,'gesti, 4 tracce e LCD verificati',flush=True)
    assert page.is_visible('#tryCard')
    page.click('#howRec')
    assert page.is_visible('#ready')
    page.click('#close')
    page.click('#record')
    until("step()<0 && clicks===4 && mix()===13")
    # Play the eight attacks from the UI, alternating keyboard and pointer.
    page.evaluate('''() => new Promise(resolve=>{
      const at=starts.at(-1)[0],unit=starts.at(-1)[1]/16;
      const events=[[0,10],[1,10],[2,12],[3,10],[10,9],[11,9],[12,10],[13,9]];
      function press(){
        while(events.length && context.currentTime>at+unit*events[0][0]+.02){
          const [i,k]=events.shift();
          if(i%2)document.querySelector('[data-pad="'+k+'"]').click();
          else window.dispatchEvent(new KeyboardEvent('keydown',{code:({9:'KeyA',10:'KeyS',12:'KeyD'})[k]}));
        }
        if(events.length)requestAnimationFrame(press);else resolve();
      }
      press();
    })''')
    until("document.querySelector('#report').textContent.includes('8/8')")
    assert page.locator('.slot.right').count()==8 and page.locator('.slot.wrong').count()==0
    page.click('#review')
    until('mix()===15 && peak()>.02 && step()>=1')
    page.click('#clear')
    assert page.is_disabled('#review')
    page.click('#tryCard [data-bpm="120"]')
    page.click('#record')
    until('clicks===8')
    page.click('#record')
    assert page.is_disabled('#review')
    page.click('#helpBtn')
    page.click('#close')
    page.click('#howRec')
    page.click('#jumpFork')
    assert page.is_visible('#context')
    page.click('#context')
    assert page.is_visible('#tryCard')
    print('Registrazione · 8/8, riascolto, cancellazione e annullamento',flush=True)
    for mode in ('try','listen','build'):
        page.click('nav [data-mode="'+mode+'"]')
        for w in [320,360,375,390,500,780,781,935,936,1041,1181,1201,1366]:
            page.set_viewport_size(dict(width=w,height=810))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(mode,w)
    page.emulate_media(reduced_motion='no-preference')
    page.goto(url+'#passo-6')
    until("document.querySelector('#panel').dataset.screen==='step5-0'")
    until("document.querySelector('#panel').dataset.screen==='step5-4'")
    with page.expect_download() as downloaded:
        page.click('.footline a')
    assert Path(downloaded.value.path()).read_bytes()==(root/'src/assets/fm1-touch-in-the-night.mid').read_bytes()
    assert not errors,errors
    print('OK · mixer, 90/120 BPM, 13 larghezze, animazione e download MIDI')
    browser.close()
