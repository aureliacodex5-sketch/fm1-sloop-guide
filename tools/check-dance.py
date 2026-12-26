"""FM-1 intermediate guide, including a complete real-time five-stage performance."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv)>1 else (root/'src/intermedio.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("google-chrome"),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(locale='it-IT',viewport={'width':1366,'height':768},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response', lambda res: errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
    page.add_init_script('''{
        window.starts=[]; window.volumes=[]; window.gaps=[];
        // Compare the level just before the second F# with its attack.
        // Measure the actual Web Audio buffers for the lead and its slow bar.
        function gapDb(buffer,seconds){
          const power=(a,b)=>{
            const data=buffer.getChannelData(0);
            const first=Math.round((seconds+a)*buffer.sampleRate);
            const last=Math.round((seconds+b)*buffer.sampleRate);
            let sum=0;
            for(let i=first;i<last;i++)sum+=data[i]*data[i];
            return sum/(last-first);
          };
          return 10*Math.log10(power(.007,.050)/power(-.032,-.004));
        }
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(at){
          starts.push([at,this.buffer.length,this.loop]);
          if(this.loop && [3,5].includes(starts.length))
            gaps.push(gapDb(this.buffer,6*this.buffer.duration/32));
          if(!this.loop && this.buffer.length===8*14700)
            gaps.push(gapDb(this.buffer,2));
          return start.call(this,at);
        };
        const connect=AudioNode.prototype.connect;
        AudioNode.prototype.connect=function(node,...args){
          if(this instanceof AudioBufferSourceNode && this.loop)volumes.push(node.gain);
          if(node instanceof AudioDestinationNode){
            const meter=this.context.createAnalyser();
            meter.fftSize=8192;
            connect.call(this,meter);
            const samples=new Float32Array(meter.fftSize);
            window.peak=()=>{
              meter.getFloatTimeDomainData(samples);
              return Math.max(...samples.map(Math.abs));
            };
          }
          return connect.call(this,node,...args);
        };
        window.trackBits=()=>volumes.slice(-6).reduce((m,v,i)=>m+(v.value>.5?1<<i:0),0);
        window.mixState=()=>(trackBits()&15)|(trackBits()&48?4:0);
    }''')
    page.goto(url)
    page.evaluate('lcdImage.decode()')
    until=page.wait_for_function
    assert page.evaluate('live()===4&&!playing&&starts.length===0')
    page.click('#setupSong')
    assert page.is_visible('#songGuide')
    page.click('#close')
    assert page.evaluate("action.hold==='SAVE' && action.keys[0]===4 && lastFrame==='section4'")
    page.click('#perform')
    until('starts.length===6 && peak()>.01',timeout=20000)
    starts=page.evaluate('starts')
    assert all(v==starts[0] for v in starts) and starts[0][1:]==[304576,True],starts
    assert page.evaluate('gaps.length===2 && gaps.every(db=>db>10)'),page.evaluate('gaps')
    print('Stacco al passo 7 in dB',page.evaluate('gaps'),flush=True)
    for i,expected in enumerate([4,4,12,13,15]):
        until(f'level==={i}&&mixState()==={expected}&&peak()>.01',timeout=10000)
        assert page.evaluate('live()')==expected
        assert page.evaluate('trackBits()')==[32,16,12,13,15][i]
        assert page.locator('#roll .hit').count()==[28,18,19,19,19][i]
        assert page.evaluate('cells[26][0]===cells[27][0]')==(i==1)
        if i==0:
            assert page.evaluate("scoreSource===danceData && document.querySelector('#startRow').hidden")
            until("beat>=12 && action.hold==='SAVE' && action.keys[0]===2")
        if i==1:
            until('gridStep===27 && cells[27][0].textContent==="Si411"')
            assert page.evaluate("action.hold==='SAVE' && action.keys[0]===3")
        if i==2: until('gridStep===27 && cells[27][0].textContent==="La410"')
        print('Entrata',i+1,expected,round(page.evaluate('timeNow()'),2),flush=True)
    page.click('#back')
    assert page.evaluate('action.keys')==[2]
    page.click('#advance')
    page.click('button[data-key="7"]')
    until('mixState()===4')
    page.keyboard.press('6')
    until('mixState()===6')
    page.click('#resetMix')
    until('mixState()===15')
    rect=page.locator('#panel').bounding_box()
    for k,target in [(1,14),(2,12),(4,4),(3,0)]:
        page.mouse.click(rect['x']+(87.5+51*(k-1))*rect['width']/940,rect['y']+466*rect['height']/585)
        until(f'mixState()==={target}')
        assert page.evaluate('live()')==target
    until('peak()<.0001')
    page.click('#resetMix')
    until('peak()>.01')
    assert page.evaluate('starts.length===6 && !document.querySelector("#auto").checked')
    page.click('#screens')
    page.keyboard.press('Escape')
    page.click('#helpBtn')
    page.click('#openReset')
    assert page.is_visible('#freshLoop')
    page.click('#close')
    page.click('#buildMode')
    page.click('#startHelp')
    assert page.is_visible('#freshLoop')
    page.click('#close')
    until('peak()<.0001')
    page.select_option('#part','Pad')
    assert page.evaluate('steps[cursor].chapter==="Pad"')
    index=page.evaluate("steps.findIndex(s=>s.simultaneous&&s.keys[0]==='N4')")
    assert index>0
    page.goto(url+f'#passo-{index}')
    until(f'cursor==={index-1}')
    page.click('#next')
    until('peak()>.003')
    assert page.evaluate('action.keys')==['N4','N6','N8']
    page.click('#next')
    assert page.evaluate('lastFrame')==f'step{index+1}-1'
    page.click('#sound')
    page.click('#hearPart')
    until('mixState()===2 && peak()>.004')
    page.click('#hearPart')
    page.click('#sound')
    assert not page.evaluate('sloopAudio.enabled')
    for w,h in [(320,640),(360,710),(390,844),(768,1024),(781,900),(936,720),(1366,768)]:
        page.set_viewport_size(dict(width=w,height=h))
        bad=page.evaluate('''() => {
          const bad=[];
          for(let n=0;n<steps.length;n++){
            mode(n,false);
            const els=[document.documentElement,...document.querySelectorAll('.head,.lesson,.channel,#instruction,.transport,.console,.navigate,.stage,.hit,.measure,.versions,.scoreActions')];
            if(els.some(el=>el.scrollWidth>el.clientWidth+1))bad.push(n);
            for(let t=0;t<10;t+=.1){
              const {id}=display.frame(0,0,0,t);
              if(!(id in tiles))bad.push(id);
            }
          }
          return bad;
        }''')
        assert not bad,(w,bad[:10])
    page.evaluate('mode(last-1,false)')
    assert page.evaluate("action.hold==='GLO' && action.keys.join()==='1,2' && mask===12")
    page.click('#next')
    assert page.evaluate("action.hold==='SAVE' && action.keys.join()==='7' && lastFrame==='step'+last+'-1'")
    page.click('#next')
    assert page.evaluate('!build&&live()===4')
    page.click('#perform')
    until('playing && timeNow()>.3 && trackBits()===32')
    page.click('#advance')
    until('playing && timeNow()>.2 && trackBits()===16')
    assert page.evaluate("level===1 && plan.length===3 && document.querySelector('#auto').checked")
    page.click('#perform')
    page.click('#back')
    assert page.evaluate('level===0 && leadTake===danceData')
    page.click('#zoom')
    page.keyboard.press('Escape')
    for name,notes,pauses,gestures in [('tema',19,6,76),('intro',18,6,78),('arpeggio',28,4,69)]:
        print("Verifico",name,flush=True)
        if name=='intro':
            page.click('#introLink')
            page.wait_for_selector('#introLink[aria-current]')
            until('introPage && cells.length===32')
        if name=='arpeggio':
            page.click('#arpLink')
            page.wait_for_selector('#arpLink[aria-current]')
            until('!mainTheme && cells.length===32')
        assert page.evaluate('steps.length')==gestures
        assert page.evaluate('steps.at(-1).keys[0]')=={'tema':7,'intro':6,'arpeggio':8}[name]
        assert page.evaluate('steps.at(-1).mix')==(12 if name=='tema' else 4)
        assert page.locator('#roll .pos').count()==32
        assert page.locator('#roll .hit').count()==notes
        assert page.locator('#roll .rest').count()==pauses
        assert page.locator('#midi').get_attribute('href').split('?')[0]==f'assets/fm1-{name}.mid'
        if name!='arpeggio':
            assert page.evaluate('cells[4][0]===cells[5][0] && cells[5][0]!==cells[6][0]')
            page.click('#slowStart')
            until('practicing==="start" && gridStep===4 && peak()>.001')
            until('gridStep===6 && peak()>.001')
            assert page.locator('.hit.current strong').text_content()=='Fa♯4'
            assert page.evaluate('gaps.at(-1)>10'),page.evaluate('gaps')
            until('gridStep===7')
            assert page.locator('.hit.current strong').text_content()=='Re5'
            until('!practicing && gridStep===-1')
            page.click('#gateHelp')
            until('build && action.chapter==="Stacco lead"')
            page.click('#next')
            assert page.evaluate("action.track===3 && action.knob==='KNOB 4' && action.text.includes('30%')")
            page.click('#next')
            assert page.evaluate("action.keys[0]==='HOME'")
            page.click('#liveMode')
            page.click('#changeLead')
            page.wait_for_selector('#leadEdit')
            page.click('#close')
            page.click('#slowEnding')
            until('practicing && gridStep===20 && peak()>.001')
            until('gridStep===27 && peak()>.001')
            assert page.locator('.hit.current strong').text_content()==('La4' if name=='tema' else 'Si4')
            until('gridStep===0 && peak()>.001')
            until('!practicing && gridStep===-1')
        page.click('#previewLead')
        until('playing && mixState()===4 && peak()>.001 && gridStep>0')
        assert page.locator('.pos.current').count()==1
        assert page.evaluate('trackBits()')=={'tema':4,'intro':16,'arpeggio':32}[name]
        page.click('#previewLead')
        until('!playing && gridStep===-1')
        page.locator('.hit').first.click()
        until('build && cursor===score[0].gesture && peak()>.001')
        assert page.evaluate('action.keys.includes(score[0].key)')
    print('Verifico gli 11 gesti di modifica',flush=True)
    page.goto(url+'#variante')
    page.click('#editDemo')
    page.wait_for_selector('#buildCard:not([hidden])')
    until('editPage && steps.length===11 && cursor===0')
    for n in range(1,11):
        page.click('#next')
        until(f'cursor==={n}')
        assert page.evaluate('lastFrame in tiles')
        if n==7:
            assert page.evaluate("action.keys.join()==='10'")
            until('peak()>.001')
        if n==8:
            assert page.evaluate("action.hold==='SEQ' && action.keys.join()==='12'")
            until('peak()>.001')
    assert page.evaluate("action.hold==='SAVE' && action.keys.join()==='7'")
    page.click('#prev')
    assert page.evaluate('cursor===9 && action.keys[0]===4')
    page.goto(url+'#nuovo')
    page.wait_for_selector('#freshLoop')
    page.click('.resetDemo')
    page.wait_for_selector('body.fix #actions .active')
    until('fix===3 && gesture===0 && position(step,returnGesture)===28')
    for g in range(1,4):
        page.click('#next')
        until(f'fix===3 && gesture==={g}')
    page.click('#hint a')
    page.wait_for_selector('#startHelp')
    assert not errors,errors
    print('OK · audio, mixer, tastiera, pannello, 76, 78, 69 e 11 gesti, stacco del Fa♯, inizio e finale a 90 BPM, 7 misure, note e nuovo loop')
    browser.close()
