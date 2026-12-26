"""Check the real SLOOP preview, the front panel and the A/B lesson."""
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
import shutil
import sys

root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else (root/'src/lead.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("google-chrome"),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1366,'height':768})
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response', lambda res: errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
    page.add_init_script('''{
      const connect=AudioNode.prototype.connect;
      window.worklet=false;
      window.streams=0;
      AudioNode.prototype.connect=function(node,...args){
        if(this instanceof AudioWorkletNode)worklet=true;
        if(node instanceof AudioDestinationNode){
          streams++;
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
      window.step=()=>Number(document.querySelector('#clock').dataset.step);
      window.values=()=>[...document.querySelectorAll('#settings b')].map(n=>n.textContent);
      window.setValue=v=>{
        const el=document.querySelector('#slider');
        el.value=v;el.dispatchEvent(new Event('input'));
      };
    }''')
    page.goto(url)
    until=page.wait_for_function
    until("document.querySelector('#panel').dataset.screen==='DTN'")
    assert page.inner_text('#value')=='15 ct'
    page.click('#again')
    until("document.querySelector('#panel').dataset.screen==='TRACKS'")
    until("document.querySelector('#panel').dataset.screen==='DTN'")
    page.click('#play')
    until('window.peak && peak()>.02 && step()>=3')
    if not url.startswith('file:'):
        assert page.evaluate('worklet')
    print('Playback', page.evaluate('[worklet,peak(),step()]'),flush=True)
    page.click('#before')
    assert page.inner_text('#value')=='8 ct'
    assert page.evaluate('step()>=3')
    page.click('#after')
    page.locator('.auto').click()
    assert page.is_checked('#mix')
    until('step()>=5 && peak()>.015')
    assert page.evaluate('streams===1')
    page.click('#play')
    until('step()===-1 && peak()===0')
    # Render the same two cycles through the shipped engine. The separation
    # before the repeated F# is measured in the second, once the FX have tails.
    result=page.evaluate('''async () => {
      const module=await WebAssembly.compile(Uint8Array.from(atob(previewBytes),c=>c.charCodeAt(0)));
      const opts={module,globals:lab.globals,tracks:lab.tracks,ids:lab.controls.map(c=>c.id)};
      const base=lab.controls.map(c=>c.base),rich=lab.controls.map(c=>c.target);
      const step=44100*30/139;
      function render(values,mix=false){
        const voice=leadDSP(opts,()=>{});
        voice.set({values,mix,run:true});
        const data=new Float32Array(Math.ceil(64*step));
        voice.render(data,new Float32Array(data.length));
        return data;
      }
      const original=render(base),edited=render(rich);
      function changes(a,b){
        return a.reduce((s,v,i)=>s+(v-b[i])**2,0)/a.length>1e-6;
      }
      const time=38*step;
      function power(a,b){
        const block=edited.slice(Math.round(time+a*44100),Math.round(time+b*44100));
        return block.reduce((s,v)=>s+v*v,0)/block.length;
      }
      return {
        allSix:base.every((_,j)=>changes(original,render(base.map((v,i)=>i===j?rich[i]:v)))),
        mix:changes(edited,render(rich,true)),
        gap:10*Math.log10(power(.007,.050)/power(-.032,-.004))
      };
    }''')
    assert result['allSix'] and result['mix'] and result['gap']>10,result
    print('Stacco Fa♯ con gli effetti', round(result['gap'],1),'dB',flush=True)
    page.emulate_media(reduced_motion='reduce')
    targets=['15 ct','1,9 kHz','20 ms','30%','27%','25%']
    original=['8 ct','955 Hz','8,8 ms','0%','20%','16%']
    names=['DTN','CUT','REL','CHO','DLY','REV']
    assert page.evaluate('values()')==targets
    for i,name in enumerate(names):
        assert page.locator('#panel').get_attribute('data-screen')==name
        assert page.inner_text('#value')==targets[i]
        page.click('#initial')
        assert page.inner_text('#value')==original[i]
        page.click('#target')
        assert page.inner_text('#value')==targets[i]
        for v in [0,127,67]:
            page.evaluate("v=>setValue(v)",v)
            assert page.evaluate("values()")[i]==page.inner_text('#value')
            assert page.input_value('#slider')==str(v)
        page.click('#before')
        assert page.inner_text('#value')==original[i]
        page.click('#after')
        assert page.input_value('#slider')=='67'
        page.click('#target')
        page.click('#screens')
        assert name in page.inner_text('#readHint')
        assert page.evaluate('''() => {
          const ctx=document.querySelector('#large').getContext('2d');
          return ctx.getImageData(0,0,240,240).data.some((v,i)=>i%4!==3 && v>0);
        }''')
        page.keyboard.press('Escape')
        page.click('#next')
    assert page.locator('#prev').is_disabled()
    for button,section in [('setup','start'),('helpBtn','rescue'),('saveHelp','save'),('credits','about')]:
        page.click('#'+button)
        assert page.is_visible('#'+section)
        page.click('#close')
    page.click('#reset')
    assert page.evaluate('values()')==original
    page.click('#example')
    assert page.evaluate('values()')==targets
    page.click('#settings button:nth-child(4)')
    page.click('#prev')
    assert page.inner_text('#value')=='20 ms'
    page.locator('#slider').focus()
    page.keyboard.press('ArrowRight')
    assert page.input_value('#slider')=='42'
    page.click('#zoom')
    assert page.evaluate("document.body.classList.contains('enlarged')")
    page.keyboard.press('Escape')
    assert not page.evaluate("document.body.classList.contains('enlarged')")
    page.click('#play')
    until('peak()>.01 && step()>=1')
    page.click('#play')
    until('peak()===0 && step()===-1')
    for w in [320,375,390,500,780,781,935,936,1041,1181,1221,1366]:
        page.set_viewport_size(dict(width=w,height=800))
        for idx in (1,2,6):
            page.locator('#settings button').nth(idx-1).click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
            assert page.evaluate("document.querySelector('nav').scrollWidth<=document.querySelector('nav').clientWidth"),w
    page.click('#liveMode')
    page.wait_for_url(urljoin(url,'intermedio.html#live'))
    page.wait_for_selector('#liveCard')
    for w in [320,390,936,1041,1181,1221,1366]:
        page.set_viewport_size(dict(width=w,height=800))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),('intermedio',w)
    page.click('#synthMode')
    page.wait_for_selector('#slider')
    page.click('#buildMode')
    page.wait_for_selector('#buildCard')
    assert not errors,errors
    print('OK · audio, confronto A/B, base, 6 controlli, LCD, zoom, ripristino, navigazione e 12 larghezze.')
    browser.close()
