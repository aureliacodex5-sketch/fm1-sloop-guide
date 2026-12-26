"""Measure the signal in Chrome, including mute, loops and interrupted notes."""
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv)>1 else (root/'src/base.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--disable-gpu','--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width':1366,'height':768})
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response', lambda res: errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
    # Tee the final gain through a meter. Source start events alone do not prove audibility.
    page.add_init_script('''{
        const connect=AudioNode.prototype.connect;
        window.events=[];
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(at){
          events.push([this.buffer.duration,at,this.loop]);
          return start.call(this,at);
        };
        AudioNode.prototype.connect=function(node,...args){
          if(node instanceof AudioDestinationNode) {
            const meter=this.context.createAnalyser();
            meter.fftSize=4096;
            connect.call(this,meter);
            const samples=new Float32Array(meter.fftSize);
            window.peak=()=>{
              meter.getFloatTimeDomainData(samples);
              return Math.max(...samples.map(Math.abs));
            };
          }
          return connect.call(this,node,...args);
        };
    }''')
    page.goto(url)
    assert page.evaluate('events.length')==0
    def audible():
        page.wait_for_function('window.peak && peak()>.01',timeout=8000)
    def silent():
        page.wait_for_timeout(175)
        assert page.evaluate('peak()') < .0001
    page.click('#fullLoop')
    audible()
    assert page.evaluate('events.at(-1)[0]===2 && events.at(-1)[2]')
    page.wait_for_timeout(2150)
    audible()
    assert page.locator('#grid .cell.now').count()==3
    page.click('#fullLoop')
    silent()
    assert page.locator('#grid .cell.now').count()==0
    page.click('#grid .cell button')
    page.wait_for_function('events.length===5')
    starts=page.evaluate('events.slice(1).map(e=>e[1])')
    assert all(abs(b-a-.92)<.001 for a,b in zip(starts,starts[1:]))
    audible()
    page.click('#sound')
    silent()
    page.wait_for_timeout(1020)
    silent()
    page.click('#again')
    page.wait_for_timeout(1010)
    silent()
    page.reload()
    assert page.locator('#sound').get_attribute('aria-pressed')=='false'
    page.click('#prev')
    page.click('#sound')
    audible()
    for i in [2,3,4,6,7,9,10,11]:
        page.click(f'#segments [data-go="{i}"]')
        audible()
        page.click('#next')
        if i!=11:
            page.click('#here')
            page.wait_for_function("document.querySelector('.stepNumber.now')")
            audible()
            assert page.locator('.cell button.later').count()>0
            page.click('#here')
        else: assert not page.locator('#here').is_visible()
        silent()
    page.click('#next')
    audible()
    page.click('#next')
    silent()
    page.set_viewport_size(dict(width=390,height=844))
    def press_at(x,y):
        box=page.locator('#panel').bounding_box()
        page.mouse.click(box['x']+(x+20)*box['width']/940,box['y']+(y+21)*box['height']/585)
    press_at(750,236)
    audible()
    press_at(750,236)
    silent()
    page.click('#segments [data-go="2"]')
    page.wait_for_timeout(1100)
    silent()
    press_at(67.5,445)
    audible()
    assert not errors,errors
    assert not page.locator('#audioError').is_visible()
    print('OK · uscita Web Audio, 8 suoni, 8 mix, loop oltre il primo giro, mute persistente, interruzione, PLAY/STOP e tasti sul pannello')
    browser.close()
