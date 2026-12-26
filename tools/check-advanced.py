"""Check the Lead 2 lesson, presets, download and full-song navigation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
import sys

root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else (root/'src/avanzato.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("google-chrome"),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(locale='it-IT',viewport={'width':1366,'height':768})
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
    ev,click,txt=page.evaluate,page.click,page.inner_text
    until("document.querySelector('#panel').dataset.screen==='CHO'")
    original=['8%','22%','24%','100%','OFF','1/8','50%','55%','71%','47%']
    targets=['30%','44%','34%','18%','PHASR','1/8D','40%','40%','79%','60%']
    assert ev('values()')==targets and '375 ms' in txt('#echoTime')
    click('#again')
    until("document.querySelector('#panel').dataset.screen==='TRACKS'")
    until("document.querySelector('#panel').dataset.screen==='CHO'")
    click('#play')
    until('window.peak && peak()>.02 && step()>=2')
    print('Playback',ev('[worklet,peak(),step()]'))
    if url.startswith('https:'):assert ev('worklet')
    click('#before')
    assert txt('#value')=='8%' and '250 ms' in txt('#echoTime')
    click('#after')
    page.locator('.auto').click()
    until('peak()>.02 && step()>=6')
    assert page.is_checked('#mix') and ev('streams===1')
    click('#play')
    until('step()===-1 && peak()===0')
    page.emulate_media(reduced_motion='reduce')
    click('#reset')
    assert ev('values()')==original
    for i,name in enumerate('CHO DLY REV MIX INSRT TIME FDBK COLR SIZE DAMP'.split()):
        assert txt('#value')==original[i],name
        assert name in txt('#actions')
        assert ('GLOBALE' in txt('#category'))==(i>=5)
        if i==3:assert '4 scatti a destra' in txt('#actions')
        if i==4:assert 'uno scatto a sinistra' in txt('#actions')
        click('#target')
        assert txt('#value')==targets[i] and ev('values()')==targets[:i+1]+original[i+1:]
        click('#screens')
        assert name in txt('#readHint') and targets[i] in txt('#readHint')
        assert ev("$('#large').getContext('2d').getImageData(0,0,240,240).data.some((v,i)=>i%4!==3 && v>0)")
        page.keyboard.press('Escape')
        click('#next')
    assert page.locator('#prev').is_disabled()
    for button,section in [('setup','start'),('helpBtn','rescue'),('saveHelp','save'),('credits','about')]:
        click('#'+button)
        assert page.is_visible('#'+section)
        click('#close')
    click('#localOnly')
    assert ev('values()')==targets[:5]+original[5:]
    click('#example')
    click('#before')
    click('#export')
    with page.expect_download() as downloading:click('#download')
    file=downloading.value
    assert file.suggested_filename=='touch-in-the-night-fx.sloopsong'
    if len(sys.argv)>2:file.save_as(sys.argv[2])
    assert Path(file.path()).stat().st_size>25000
    click('#close')
    click('#after')
    click('#zoom')
    assert ev("document.body.classList.contains('enlarged')")
    page.keyboard.press('Escape')
    for w in [320,360,375,390,500,660,780,781,935,936,1041,1181,1221,1366]:
        page.set_viewport_size(dict(width=w,height=800))
        issues=ev('''()=>{const bad=[];for(const el of $$('#settings button')){
          el.click();
          if(document.documentElement.scrollWidth>innerWidth)bad.push($('#title').textContent);
          for(const node of $$('nav,.head,.lesson,.control,#settings button')){
            if(node.scrollWidth>node.clientWidth+1)bad.push(node.innerText);
          }
        }return bad}''')
        assert not issues,(w,issues[:3])
    print('10 controls, LCD, audio A/B, local only, export and 14 viewport widths passed')
    page.locator('#settings button').nth(5).click()
    click('#prev')
    assert '2 scatti a sinistra' in txt('#actions')
    click('#next')
    ev('setValue(0)')
    assert '500 ms' in txt('#echoTime')
    click('#initial')
    assert '250 ms' in txt('#echoTime')
    click('#target')
    page.locator('#settings button').first.click()
    ev('setValue(0)')
    assert ev('values()[0]')=='0%'
    click('#listen')
    until("location.pathname.endsWith('night.html') && document.querySelector('#seek').value==='208'")
    assert page.is_visible('#fxNotice') and 'Lead 2' in txt('#phraseTitle')
    click('#play')
    until('window.peak && peak()>.02 && +document.querySelector("#seek").value>209')
    click('#stop')
    click('.nextSong')
    until("location.pathname.endsWith('avanzato.html') && values()[0]==='0%'")
    assert ev('values()')==['0%']+targets[1:]
    assert not errors,errors[:3]
    print('Round trip via the full song at 0:52 passed')
    browser.close()
