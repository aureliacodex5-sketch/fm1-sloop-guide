"""Verify the display guide and its shortcuts in Chrome, online or file://."""
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv)>1 else (root/'src/base.html').as_uri()
pages = set("""env env-dest lfo lfo2 lfo-dest fx filter slicer insert insert2 delay reverb
sel sel2 edit1 edit2 analog voice voice2 global master system drum-global midi midi2 midi3
texture texture2 presets user section tools arp arp2 notes pattern song tracks grid""".split())
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--disable-gpu','--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('response', lambda res: errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
    page.goto(url)
    page.evaluate("lcd.ready")
    page.set_default_timeout(6000)
    # Check every intermediate tile the guide may request, including the
    # ring on REC, page changes, knob turns and playback.
    used=page.evaluate('''() => {
      const tiles = new Set();
      for(const [j,set] of [lessons,fixes].entries()){
        set.forEach((s,i)=>s.cues.forEach((_,n)=>{
          for(let t=0;t<500;t++)tiles.add(lcd.frame(j?0:i,j?i:-1,n,t/100).id);
        }));
      }
      for(let b=0;b<16;b++)tiles.add(lcd.frame(12,-1,0,Infinity,b).id);
      return [...tiles].filter(id=>!(id in lcdFrames.ids));
    }''')
    assert not used,used
    page.click('#screens')
    page.keyboard.press('ArrowLeft')
    assert page.locator('#screenPrev').is_disabled()
    page.keyboard.press('ArrowRight')
    assert page.locator('#bigScreen').get_attribute('data-screen')=='tempo30'
    page.keyboard.press('Escape')
    assert page.evaluate('[step,gesture,fix]')==[0,0,-1]
    page.click('#grid .cell button')
    def key(x,y):
        rect=page.locator('#panel').bounding_box()
        page.mouse.click(rect['x']+(x+20)*rect['width']/940,rect['y']+(y+21)*rect['height']/585)
        return page.locator('#bigScreen').get_attribute('data-screen')
    assert key(336,138)=='row1-4'
    page.keyboard.press('ArrowRight')
    assert page.locator('#bigScreen').get_attribute('data-screen')=='pad2'
    assert page.evaluate('[step,gesture,fix]')==[2,1,-1]
    page.keyboard.press('Escape')
    assert key(691,236)=='grid'
    page.click('#closeViewer')
    page.click('#helpBtn')
    page.click('[data-fix="2"]')
    page.click('#next')
    page.click('#screens')
    assert page.locator('#bigScreen').get_attribute('data-screen')=='cleared'
    page.keyboard.press('Escape')
    assert page.evaluate('[step,gesture,fix]')==[2,1,2]
    page.click('[data-exit]')
    page.click('#sections button')
    for j,expected in enumerate(['fx','sel','env','lfo','edit1','mixer','tracks','song','arp','notes',None,'ring4']):
        if not expected: continue
        assert key(514+59*(j%6),178+58*(j//6))==expected,expected
        page.click('#closeViewer')
    page.click('#screens')
    result=page.evaluate('''async () => {
      const group=$('#group'), list=$('#screenList'), canvas=$('#bigScreen');
      let shown=[], missing=[];
      for(let k=0;k<group.length;k++){
        group.selectedIndex=k;
        group.onchange();
        for(let i=0;i<list.length;i++){
          list.selectedIndex=i;
          if(i)list.onchange();
          for(let j=0;j<200&&!canvas.dataset.loaded&&$('#screenError').hidden;j++)
            await new Promise(resolve=>setTimeout(resolve,15));
          const id=canvas.dataset.screen;
          if(canvas.dataset.loaded!==id||!$('#screenText').innerText.trim())missing.push(id);
          shown.push(id);
        }
      }
      return {shown,missing};
    }''')
    assert not result['missing'], result['missing']
    ids=set(result['shown'])
    assert pages<=ids, pages-ids
    assert {f'engine{i}' for i in range(24)}<=ids
    assert {f'vis{i}' for i in range(12)}<=ids
    page.keyboard.press('ArrowRight')
    assert page.locator('#screenNext').is_disabled()
    assert page.locator('#bigScreen').get_attribute('data-frame')=='0'
    page.click('#pauseVis')
    page.wait_for_function('document.querySelector("#bigScreen").dataset.frame>2')
    page.click('#pauseVis')
    still=page.locator('#bigScreen').get_attribute('data-frame')
    page.wait_for_timeout(145)
    assert page.locator('#bigScreen').get_attribute('data-frame')==still
    for w,h in [(320,640),(360,710),(390,844),(500,850),(640,360),(768,1024),(1366,768)]:
        page.set_viewport_size(dict(width=w,height=h))
        for group in ['guide','engines','drums','help','mix']:
            page.select_option('#group',group)
            bad=page.evaluate('''() => {
              const list=$('#screenList'), bad=[];
              for(let i=0;i<list.length;i++){
                list.selectedIndex=i;
                list.onchange();
                const nodes=[$('#viewer'),$('.viewerBody'),$('.viewerGrid'),$('.screenInfo'),$('#screenText'),$('.browse')];
                if(nodes.some(el=>el.scrollWidth>el.clientWidth+1))bad.push(i);
              }
              return bad;
            }''')
            assert not bad,(w,group,bad)
    page.keyboard.press('Escape')
    assert not errors,errors
    print(f"OK · {len(pages)} pagine principali, {len(ids)} viste distinte per identificatore, 12 motori, 12 visualizzatori, scorciatoie e 7 misure")
    browser.close()
