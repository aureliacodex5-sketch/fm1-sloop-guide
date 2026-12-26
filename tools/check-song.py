"""Regression tests for the full song, on disk or at the published URL."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else (root/'src/night.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("google-chrome"),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(locale='it-IT',viewport={'width':1366,'height':768},reduced_motion='reduce')
    page.set_default_timeout(15000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    page.add_init_script('''{
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(node,...args){
        if(node instanceof AudioDestinationNode){
          const meter=this.context.createAnalyser();
          meter.fftSize=8192;
          connect.call(this,meter);
          const data=new Float32Array(meter.fftSize);
          window.peak=()=>{meter.getFloatTimeDomainData(data);return data.reduce((a,b)=>Math.max(a,Math.abs(b)),0)};
        }
        if(this instanceof AudioWorkletNode)window.worklet=true;
        return connect.call(this,node,...args);
      };
      window.current=()=>Number(document.querySelector('#seek').value);
      window.jump=n=>{const el=document.querySelector('#seek');el.value=n;el.dispatchEvent(new Event('input'))}
    }''')
    page.goto(url)
    until,ev,click,txt=page.wait_for_function,page.evaluate,page.click,page.inner_text
    until("document.querySelector('#panel').dataset.screen==='guide1'")
    assert page.locator('#parts button').count()==17 and txt('#duration')=='5:30'
    assert txt('#phraseTitle').startswith('T4') and page.locator('#piano button').count()==32
    # Cover all notes, chord and percussion combinations, including the black key.
    for version in ('#whole','#device'):
        click(version)
        for track in range(4):
            page.select_option('#follow',str(track))
            bad=ev('''()=>{let bad=[];for(let i=0;i<165;i++){
                jump(i*8);
                if(!document.querySelector('#bar').textContent.startsWith('Battuta '+(i+1)+' /'))bad.push(i);
                for(const btn of document.querySelectorAll('#piano button b')){
                  if(!btn.textContent.split('+').every(x=>['·','—','N2'].includes(x)||(+x>=1&&+x<=16)))bad.push(i);
                }
            }return bad}''')
            assert not bad,(version,track,bad[:5])
    assert not errors,errors[:5]
    print('Verificate le 165 battute sulle quattro tracce in entrambe le versioni')
    click('#whole')
    page.select_option('#follow','auto')
    click('#stop')
    click('#play')
    until('current()>=2 && window.peak && peak()>.01')
    print('AudioWorklet' if ev('window.worklet') else 'ScriptProcessor')
    for button in page.locator('#stems button').all():button.click()
    until('peak()<.0001')
    for button in page.locator('#stems button').all():button.click()
    until('peak()>.01')
    for i,(name,offset,track,keys) in enumerate([
        ('pizzicato',48,'T2',['10','·','10','10','·','10','9','·','8','8','8','8','8','·','8','7']),
        ('basso',112,'T1',['3','10','3','10','1','8','1','8']),
        ('lead-1',144,'T3',['10','10','12','10','8','8','10','8','6','6','8','6','9','9','11','9']),
        ('lead-2',208,'T2',['10','10','12','10','—','·','·','·','·','·','9','9','10','9','—','·'])
    ]):
        click('[data-jump="'+name+'"]')
        assert offset<=ev('current()')<offset+5
        assert txt('#phraseTitle').startswith(track)
        assert page.locator('#piano button b').all_text_contents()[:len(keys)]==keys
        click('#solo')
        assert page.locator('#stems [aria-pressed=true]').count()==1
        assert page.locator('#stems [aria-pressed=true]').inner_text().startswith(track)
        until('peak()>.01')
        click('#solo')
        assert page.locator('#stems [aria-pressed=true]').count()==4
    ev('jump(143)')
    until("current()>=144 && document.querySelector('#phraseTitle').textContent.startsWith('T3')")
    page.locator('#parts button').nth(3).click()
    until('current()>144 && peak()>.01')
    click('#play')
    pos=ev('current()')
    page.wait_for_timeout(330)
    assert pos==ev('current()') and ev('peak()')<.0001
    assert txt('#partTitle')=='Lead 1'
    click('#backing')
    assert page.locator('#stems button').nth(2).get_attribute('aria-pressed')=='false'
    until('peak()>.01')
    click('#backing')
    click('#study')
    ev('jump(159)')
    until('current()<151')
    assert page.locator('#study').get_attribute('aria-pressed')=='true'
    click('#study')
    click('#settings label')
    ev('jump(207)')
    until('current()<152')
    click('#settings label')
    click('[data-bpm="90"]')
    assert txt('#duration')=='7:20'
    click('#device')
    until('current()>=146 && peak()>.01')
    click('#play')
    assert page.locator('#panel').get_attribute('data-screen')=='song4'
    click('#screens')
    assert page.is_visible('#readout')
    click('#close')
    click('#previous')
    assert txt('#partTitle').startswith('B')
    click('#forward')
    assert txt('#partTitle').startswith('C')
    click('#whole')
    click('[data-bpm="120"]')
    ev('jump(1316)')
    click('#play')
    until("document.querySelector('#play').textContent.includes('Riascolta')")
    assert txt('#elapsed')=='5:30' and txt('#bar')=='Battuta 165 / 165'
    assert not page.is_visible('#error')
    print('Audio, mixer, ripetizioni, velocità, scaletta, display e fine automatica verificati')
    click('#stop')
    for width in [320,360,390,490,561,781,800,936,1030,1366]:
        page.set_viewport_size({'width':width,'height':845})
        for version in ('#device','#whole'):
            click(version)
            assert ev('document.documentElement.scrollWidth')<=width,(width,version)
    for selector,filename in [('.files a[href*=".mp3"]','touch-in-the-night.mp3'),
                              ('.files a[href*=".mid"]','fm1-touch-completo.mid'),
                              ('#export .download','touch-in-the-night.sloopsong')]:
        print('Download',filename)
        if filename.endswith('sloopsong'):click('#getSong')
        if url.startswith('file:') and not filename.endswith('.mid'):
            # Chrome opens locally accessible media directly on file://.
            assert page.locator(selector).evaluate("a=>a.href")== (root/'src/assets'/filename).as_uri()
            continue
        with page.expect_download() as downloaded:click(selector)
        assert Path(downloaded.value.path()).read_bytes()==(root/'src/assets'/filename).read_bytes(),filename
    click('#close')
    page.goto(url+'#parte-4')
    until('current()===144')
    page.goto(url+'#basso')
    until('current()===112')
    assert page.locator('#stems [aria-pressed=true]').count()==1
    assert txt('#solo')=='Riattiva tutte' and txt('#phraseTitle')=='T1 · Basso'
    keys=['3','10','3','10','1','8','1','8','6','13','6','13','2','9','2','9']
    assert page.locator('#piano button b').all_text_contents()==keys
    assert page.locator('#piano .oct').all_text_contents()==['OCT 0']*8+['OCT −1']*4+['OCT 0']*4
    click('#play')
    until('current()>=113 && peak()>.02')
    until('current()>=120')
    assert 'OCT −1' in txt('#following')
    click('#solo')
    assert page.locator('#stems [aria-pressed=true]').count()==4
    click('#stop')
    page.select_option('#follow','0')
    click('#solo')
    until('current()>=113 && peak()>.02')
    assert page.locator('#lessonLink').get_attribute('href')=='night-intro.html#passo-13'
    click('#stop')
    print('Basso in ottave, tasti, cambio OCT e ritorno alle quattro tracce verificati')
    click('#intro')
    until("location.pathname.endsWith('night-intro.html') && document.querySelector('#panel').dataset.screen==='complete'")
    assert not errors,errors[:5]
    print('OK · 10 larghezze, MP3, MIDI, file SLOOP e intro guidata')
    browser.close()
