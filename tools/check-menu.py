"""Exercise the catalogue, all its links, legacy URLs and the local bookmark."""
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from playwright.sync_api import sync_playwright
import shutil,sys
root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else (root/'src/index.html').as_uri()
widths=[320,360,375,390,430,480,550,640,665,666,750,768,780,781,800,860,920,1024,1071,1101,1150,1180,1200,1366,1920]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(locale='it-IT',viewport=dict(width=1366,height=818),reduced_motion='reduce')
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    ev,click,until=page.evaluate,page.click,page.wait_for_function
    def layout(name):
        ev('document.fonts.ready')
        for w in widths:
            page.set_viewport_size(dict(width=w,height=810))
            issue=ev('''()=>{const bad=[];
              if(document.documentElement.scrollWidth>innerWidth)bad.push('page');
              for(const el of document.querySelectorAll('header .wrap,nav,header a,.courseInfo,.guides a,#resume,.searchBar')){
                if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)bad.push([el.className||el.tagName,el.scrollWidth-el.clientWidth]);
              }
              return bad}''')
            assert not issue,(name,w,issue)
        page.set_viewport_size(dict(width=1366,height=818))
    page.goto(url)
    assert ev("$$('.course').length===8 && $$('.guides a').length===19")
    assert ev("[...document.images].every(i=>i.complete && i.naturalWidth)")
    assert not ev("performance.getEntriesByType('resource').some(e=>/lab-engine|audio.js|data.js|lcd.js/.test(e.name))")
    assert not page.is_visible('#resume')
    layout('index')
    click('nav a[href="#mini-guide"]')
    for f in ('play','fx','save','fix','all'):
        click('[data-filter='+f+']')
        visible=ev("$$('.guides a:not([hidden])').map(a=>a.dataset.group)")
        assert visible and (set(visible)=={f} if f!='all' else len(visible)==19)
    click('nav a[href="#lezioni"]')
    page.keyboard.press('/')
    assert ev('document.activeElement.id==="search"')
    for term,result in [('discoteca labirinto','discolabirinto.html'),('lady gaga','just-dance.html'),('europe brass','final-countdown.html'),('mdec','smalltown-boy.html#tuning'),('Robert Miles','children.html'),('small town boy','smalltown-boy.html'),('GATE 55%','night-intro.html#passo-59'),('usb','live.html#salva-file'),('puba','night-intro.html#passo-13'),("l'amour",'intermedio.html')]:
        page.fill('#search',term)
        assert page.locator('a[href="'+result+'"]').first.is_visible(),term
    page.fill('#search','noresult987')
    assert page.is_visible('.noResults')
    click('.noResults button')
    assert ev("$$('.guides a:not([hidden])').length===19")
    print('Menu, images, search, filters and empty state passed')
    checked=set()
    for href in ev("$$('.course,.guides a,nav a[href*=schermate]').map(a=>a.getAttribute('href'))"):
        target=urljoin(url,href)
        page.locator('a[href="'+href+'"]').first.click()
        page.wait_for_url(target)
        page.wait_for_selector('header .returnMenu',state='attached')
        assert page.locator('header .returnMenu').get_attribute('href')=='index.html'
        path=urlsplit(href).path
        if href=='smalltown-boy.html#tuning':assert page.is_visible('#compare')
        elif '?schermate=' in href:
            page.wait_for_selector('#viewer[open] #bigScreen[data-loaded]')
            if 'menu1' in href:assert ev("$('#bigScreen').dataset.screen==='menu1'")
            click('#closeViewer')
        elif '-aiuto-' in href:assert page.locator('body.fix').count()==1
        elif path=='live.html':
            assert ev("$('nav [aria-current=page]').dataset.go")==href.split('#')[1].split('-')[0]
        elif href=='night-intro.html#prova':assert page.is_visible('#record')
        elif href=='intermedio.html#variante':
            assert page.is_visible('#leadEdit')
            click('#close')
        elif href=='night-intro.html#passo-59':assert 'SEQ' in page.inner_text('#instruction')
        elif href=='intermedio.html#stacco':assert page.is_visible('#buildCard')
        if path not in checked:
            layout(href)
            checked.add(path)
        click('.returnMenu')
        page.wait_for_selector('#courseTitle')
        assert not errors,errors[:3]
    assert len(checked)==12
    print('28 destinations and returns, 13 pages at',len(widths),'widths passed')
    for suffix in ['#passo-12','#passo-28-aiuto-4-1','?schermate=mix#passo-2']:
        page.goto(url+suffix)
        page.wait_for_url(urljoin(url,'base.html'+suffix))
        if 'schermate' in suffix:page.wait_for_selector('#viewer[open] #bigScreen[data-loaded]')
        elif 'aiuto' in suffix:assert ev('fix===3')
        else:assert '12' in page.inner_text('#progress')
    page.goto(urljoin(url,'intermedio.html?lead=intro#passo-7'))
    click('.returnMenu')
    page.wait_for_selector('#resume')
    assert page.locator('#resume').get_attribute('href')=='intermedio.html?lead=intro#passo-7'
    click('#resume')
    page.wait_for_url(urljoin(url,'intermedio.html?lead=intro#passo-7'))
    page.goto(urljoin(url,'night-intro.html#passo-59'))
    click('#next')
    click('.returnMenu')
    page.wait_for_selector('#resume')
    assert page.locator('#resume').get_attribute('href')=='night-intro.html#passo-60'
    layout('resume')
    page.goto(url+'#passo-6')
    page.wait_for_url(urljoin(url,'base.html#passo-6'))
    click('.returnMenu')
    page.wait_for_selector('#resume')
    assert page.locator('#resume').get_attribute('href')=='base.html#passo-6'
    assert not errors,errors[:3]
    print('Old links, display shortcuts and resume at the correct step passed')
    browser.close()
