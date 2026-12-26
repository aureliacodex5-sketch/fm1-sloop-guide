"""Live mixer, section cues, save and load, on disk or at the published URL."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else (root/'src/live.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("google-chrome"),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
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
      window.tick=()=>Number(document.querySelector("#clock").dataset.tick);
      window.mix=()=>Number(document.querySelector("#channels").dataset.mask);
    }''')
    page.goto(url)
    until,ev,click,txt=page.wait_for_function,page.evaluate,page.click,page.inner_text
    until("document.querySelector('#panel').dataset.screen==='play0'")
    assert not page.is_visible('#error')
    assert ev('night.tracks[2].params[32]')==70
    click('#play')
    until('window.peak && peak()>.02 && tick()>0')
    if url.startswith('https:'):assert ev('worklet')
    print('Playback',ev('[!!window.worklet,peak(),tick()]'))
    for i,mask in enumerate([14,12,4,12,13,15,2,15,15]):
        click('#next')
        assert ev('mix()')==mask,(i,mask)
        if i==2:assert 'GATE 55%' in txt('#quick')
    assert ev("$('#panel').dataset.screen")== 'lock'
    click('#prev')
    for n,mask in [(6,2),(2,0),(7,4),(2,6),(6,4),(7,15)]:
        click('[data-pad="'+str(n)+'"]')
        assert ev('mix()')==mask
        if not mask:until('peak()===0')
        else:until('peak()>.009')
    page.keyboard.press('2')
    assert ev('mix()')==13
    click('#guided')
    assert ev('mix()')==15
    click('#play')
    until('peak()===0')
    click('[data-go=sezioni]')
    click('#play')
    until("tick()===1 && peak()>.02")
    for n in 'BCD':
        click('#next')
        assert ev("$('#audioRow').dataset.pending")==n
        until("$('#audioRow').dataset.section==='"+n+"' && !$('#audioRow').dataset.pending && tick()===0")
        until("tick()===1 && peak()>.02")
    click('#banks button')
    until("$('#audioRow').dataset.section==='A' && tick()===0")
    click('#play')
    print('10 live steps, mute, solo, recovery and section switches A → B → C → D → A passed')
    for mode in ('salva','carica'):
        click('[data-go='+mode+']')
        for _ in range(2):click('#next')
        for k,letter in enumerate('ABCD'):
            page.locator('#slots button').nth(k).click()
            expect=k+(5 if mode=='salva' else 1)
            assert str(expect) in page.locator('#actions kbd').all_text_contents()
            assert ev("$('#panel').dataset.screen")==('saved' if mode=='salva' else 'loaded')+letter
            click('#screens')
            assert ev("$('#large').getContext('2d').getImageData(0,0,240,240).data.some((v,i)=>i%4!==3 && v>0)")
            click('#close')
            if mode=='carica':
                click('#quick button')
                assert ev("$('#panel').dataset.screen")=='empty'+letter
                click('#close')
                until("$('#panel').dataset.screen==='loaded"+letter+"'")
            else:
                click('#next')
                assert ev("$('#panel').dataset.screen")=='again'+letter
                click('#prev')
        click('[data-scope=file]')
        assert page.is_visible('#computer')
        assert '.sloopsong' in page.locator('#computer [download]').get_attribute('href')
        for _ in range(2):click('#next')
        assert 'Export this song' in txt('#actions') or 'Load a song file' in txt('#actions') or 'Connect' in txt('#actions')
    click('#zoom')
    page.keyboard.press('Escape')
    click('#helpBtn')
    assert 'MUTE' in txt('#rescue')
    click('#close')
    print('A-D LCDs, keys 1–8, AGAIN, EMPTY, USB guidance, help, zoom passed')
    for w in [320,360,375,390,500,660,780,781,935,936,1041,1181,1221,1366]:
        page.set_viewport_size(dict(width=w,height=810))
        issues=ev('''()=>{const bad=[];for(const id of ['tracce','sezioni','salva','carica','salva-file','carica-file']){
          $('[data-go='+id.split('-')[0]+']').click();
          if(id.includes('-'))$('[data-scope=file]').click();
          const len=Number($('#count').textContent.split('/')[1]);
          for(let j=0;j<len;j++){
            if(j)$('#next').click();
            if(document.documentElement.scrollWidth>innerWidth)bad.push([id,j,'page']);
            for(const node of $$('nav,.head,.lesson,.strip,#channels button,#banks button,.usbLinks a')){
              if(node.scrollWidth>node.clientWidth+1)bad.push([id,j,node.tagName,node.innerText]);
            }
          }
        }return bad}''')
        assert not issues,(w,issues[:3])
    print('All steps at 14 widths passed')
    page.goto(url+'?fx=38.56.43.23.6.6.48.51.100.76#tracce')
    until("document.querySelector('#edition').textContent.includes('FX B')")
    click('#fxLink')
    until("location.pathname.endsWith('avanzato.html') && document.querySelector('#value').textContent==='30%'")
    click('#initial')
    click('.liveLinks a')
    until("location.pathname.endsWith('live.html') && location.search.startsWith('?fx=10.')")
    assert not errors,errors[:4]
    print('Round trip via custom FX B passed')
    browser.close()
