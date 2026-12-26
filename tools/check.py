"""Verifica la guida nel browser. Eseguire con Python 3 e Playwright."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv)>1 else (root/'src/base.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--disable-gpu','--disable-dev-shm-usage'])
    errors=[]
    page=browser.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response', lambda res: errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
    page.goto(url)
    page.evaluate('document.fonts.ready')
    assert page.locator('#prev').is_disabled()
    assert page.locator('#fullLoop').get_attribute('aria-pressed')=='false'
    assert page.locator('#grid .cell button').count()==18
    order=[]
    for i in range(28):
        assert page.locator('#progress').inner_text().endswith(f'{i+1:02d} / 28')
        assert page.locator('#actions .active').count()==1
        state=page.evaluate('''() => {
            const cue=scene.cues[gesture];
            const ctx=document.querySelector('#panel').getContext('2d');
            const pixel=(x,y)=>Array.from(ctx.getImageData(Math.round((20+x)*2070/940),Math.round((21+y)*1288/585),1,1).data);
            const lit=Array.from({length:16},(_,n)=>n+1).filter(n=>{
                const [r,g,b]=pixel(67.5+(n-1)*51-10,440);
                return r>235&&g<177&&b<113;
            });
            return [step,gesture,lit,cue.keys.filter(k=>typeof k==='number'),cue.hold==='SEQ',pixel(678,223)];
        }''')
        assert state[2]==state[3],(i,state)
        if state[4]: assert state[5][2]>230 and state[5][0]<160,(i,state)
        order.append(state[:2])
        if i<27:page.locator('#next').click()
    for pos in reversed(order[:-1]):
        page.locator('#prev').click()
        assert page.evaluate('[step,gesture]')==pos
    assert page.locator('#prev').is_disabled()
    page.click('#grid .cell button')
    assert page.evaluate('[step,gesture]')==[2,1]
    page.keyboard.press('ArrowLeft')
    assert page.evaluate('[step,gesture]')==[2,0]
    page.keyboard.press('ArrowRight')
    assert page.evaluate('[step,gesture]')==[2,1]
    page.click('#zoom')
    assert page.evaluate("document.body.classList.contains('enlarged')")
    page.keyboard.press('Escape')
    for num,length in enumerate([2,3,2,4]):
        page.click('#helpBtn')
        page.locator('#options button').nth(num).click()
        for g in range(length):
            assert page.evaluate('[fix,gesture]')==[num,g]
            page.click('#next')
        assert page.evaluate('[step,gesture,fix]')==([2,1,-1] if num<3 else [0,0,-1])
    page.click('.inline[data-fix]')
    page.click('#next')
    page.reload()
    assert page.evaluate('[fix,gesture]')==[3,1]
    page.click('[data-exit]')
    assert page.evaluate('[step,gesture,fix]')==[0,0,-1]
    for w,h in [(320,640),(390,844),(768,1024),(781,900),(936,720),(1366,768),(1920,1080)]:
        page.set_viewport_size(dict(width=w,height=h))
        bad=page.evaluate('''() => {
          const bad=[];
          for (const [j,set] of [lessons,fixes].entries()){
            set.forEach((s,i)=>s.cues.forEach((cue,n)=>{
              go(j===0?i:0,n,j?i:-1,false);
              const nodes=[document.documentElement,...document.querySelectorAll('.lesson,.voice,.head,nav,#actions button,.transport')];
              if(nodes.some(el=>el.scrollWidth>el.clientWidth+2))bad.push([j,i,n,nodes.filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className)]);
            }));
          }
          return bad;
        }''')
        assert not bad,(w,bad[:3])
    page.emulate_media(reduced_motion='no-preference')
    page.evaluate('go(2,1,-1,false)')
    page.wait_for_timeout(4800)
    assert page.evaluate('[step,gesture,fix]')==[2,1,-1]
    assert page.locator('#actions .now').count()==0
    assert page.locator('#actions .lit').count()==4
    page.click('#again')
    page.wait_for_timeout(800)
    assert page.locator('#actions .now').count()==1
    assert not errors,errors
    print('OK · 28 gesti avanti/indietro, 4 correzioni, illuminazione, frecce, zoom, sequenze, ricarica e 7 misure da 320 a 1920 px')
    browser.close()
