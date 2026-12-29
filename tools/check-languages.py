"""Check the published multilingual guide with Chrome and Playwright."""
from pathlib import Path
from urllib.parse import urljoin, urlsplit, parse_qs
from playwright.sync_api import sync_playwright
import hashlib, json, shutil, sys

root=Path(__file__).resolve().parents[1]
base=sys.argv[1] if len(sys.argv)>1 else (root/'public').as_uri()+'/'
languages={'it':('Il tuo primo loop','non sento'),'en':('Your first loop','hear'),
           'ru':('Ваш первый луп','слышно'),'es':('Tu primer bucle','oigo'),
           'ja':('はじめてのループ','聞こえない')}
def link(rel):
    return urljoin(base,rel)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome'),
        args=['--disable-gpu','--disable-dev-shm-usage'])
    errors=[]
    def page(js=True,locale="en-US"):
        p=browser.new_page(viewport=dict(width=1280,height=820),java_script_enabled=js,locale=locale,
            reduced_motion='reduce')
        p.set_default_timeout(12000)
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.on('response', lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
        return p
    plain=page(False)
    p=page()
    def switch(code):
        with p.expect_navigation(wait_until='load'):
            p.select_option('#language',code)
        assert p.locator('html').get_attribute('lang')==code
        assert p.locator('#language').input_value()==code
    def layout(lang):
        assert p.locator('#language').input_value()==lang,p.url
        assert p.locator('#language option').count()==len(languages)
        p.evaluate('document.fonts.ready')
        for w in (320,390,800,1024,1366):
            p.set_viewport_size(dict(width=w,height=810))
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lang,w,p.url)
    # The generic URL follows browser preferences, including regional tags.
    plain.goto(link('index.html'))
    assert plain.get_attribute('html','lang')=='en'
    assert plain.inner_text('.course.start h2')==languages['en'][0]
    assert plain.get_attribute('meta[property="og:locale"]','content')=='en_US'
    for locale,expected in [('it-CH','it'),('es-MX','es'),('ru-RU','ru'),('en-GB','en'),('ja-JP','ja'),('fr-FR','en')]:
        fresh=page(locale=locale)
        fresh.goto(link('index.html#mini-guide'))
        assert fresh.get_attribute('html','lang')==expected,locale
        assert fresh.inner_text('.course.start h2')==languages[expected][0]
        assert fresh.url.endswith('#mini-guide')
        assert fresh.evaluate("localStorage.getItem('sloop.guide.language')") is None
        fresh.click('.course.start')
        fresh.wait_for_selector('#actions .active')
        assert fresh.locator('#language').input_value()==expected
        fresh.close()
    ordered=page(locale='fr-CA')
    ordered.add_init_script("Object.defineProperty(navigator,'languages',{value:['fr-CA','es-AR','it']})")
    ordered.goto(link('index.html'))
    assert ordered.locator('#language').input_value()=='es'
    ordered.goto(link('base.html?lang=ru#passo-7'))
    assert ordered.locator('#language').input_value()=='ru'
    ordered.goto(link('index.html'))
    assert ordered.locator('#language').input_value()=='ru'
    ordered.goto(link('en.html'))
    assert ordered.locator('#language').input_value()=='en'
    ordered.close()
    blocked=page(locale='de-DE')
    blocked.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}})")
    blocked.goto(link('index.html'))
    assert blocked.locator('#language').input_value()=='en'
    blocked.goto(link('index.html?lang=it'))
    blocked.click('.course.start')
    blocked.wait_for_selector('#actions .active')
    assert blocked.locator('#language').input_value()=='it'
    blocked.close()
    print('Browser preferences, English fallback, explicit links and blocked storage passed',flush=True)
    audio_files=set()
    for lang,(name,term) in languages.items():
        menu=lang+'.html'
        plain.goto(link(menu))
        assert plain.get_attribute('html','lang')==lang
        assert plain.inner_text('.course.start h2')==name
        assert plain.locator('h1').count()==1
        assert plain.locator('link[hreflang]').count()==len(languages)+1
        canonical=plain.get_attribute('link[rel=canonical]','href')
        meta=lambda k: plain.get_attribute('meta[property="og:'+k+'"]','content')
        assert canonical==meta('url')==plain.get_attribute('link[hreflang='+lang+']','href')
        assert meta('title')==plain.title() and meta('description')==plain.get_attribute('meta[name=description]','content')
        image='assets/og-fm1-'+lang+'.jpg'
        assert meta('image')==urljoin(canonical,image)==plain.get_attribute('meta[name="twitter:image"]','content')
        assert meta('locale').startswith(lang+'_') and meta('image:alt')
        schema=json.loads(plain.text_content('script[type="application/ld+json"]'))
        assert schema['inLanguage']==lang and schema['url']==canonical and len(schema['mainEntity']['itemListElement'])==plain.locator('.course').count()
        p.goto(link(menu))
        assert p.evaluate("""src=>new Promise(resolve=>{
            const img=new Image();img.onload=()=>resolve([img.naturalWidth,img.naturalHeight]);
            img.onerror=()=>resolve(null);img.src=src;})""",link(image))==[1200,630]
        layout(lang)
        if lang=='ja':
            assert p.locator('#language option:checked').inner_text()=='日本語'
            for query, card in [('ﾋﾟｱﾉ','.piano'),('がが','.pulse'),('両手','.brass'),('７／４','.disco')]:
                p.fill('#search',query)
                assert p.is_visible('.course'+card),query
            # IME Enter confirms the current word without activating the result.
            p.eval_on_selector('#search', '''el=>el.dispatchEvent(new KeyboardEvent(
                'keydown',{key:'Enter',isComposing:true,bubbles:true}))''')
            assert p.evaluate("document.activeElement.id==='search'")
        p.fill('#search',term)
        assert p.is_visible('#faqResults a[href$="#audio"]'),(lang,term)
        p.click('#clear')
        p.click('.course.start')
        # The button is in the initial HTML. Wait for the deferred lesson script.
        p.wait_for_selector('#actions .active')
        layout(lang)
        p.click('#next')
        p.wait_for_url('**#passo-2')
        p.click('.returnMenu')
        p.wait_for_selector('#courseTitle')
        assert urlsplit(p.url).path.endswith('/'+menu)
        for route in ['faq.html#traccia/t3/unmute3','night-intro.html#passo-59','night.html',
                      'intermedio.html?lead=intro#passo-7','lead.html','live.html#tracce','avanzato.html']:
            path,_,frag=route.partition('#')
            p.goto(link(path+('&' if '?' in path else '?')+'lang='+lang+('#'+frag if frag else '')))
            layout(lang)
            if path=='faq.html':
                assert p.get_attribute('#wizard','data-step')=='unmute3'
                assert p.locator('#answers a').count()>0
            elif path.startswith('intermedio'):
                p.click('#next')
                p.wait_for_url('**#passo-8')
            elif path=='avanzato.html':
                p.click('#export')
                with p.expect_download() as downloading:
                    p.click('#download')
                file=downloading.value
                assert file.suggested_filename=='touch-in-the-night-fx.sloopsong'
                data=Path(file.path()).read_bytes()
                assert len(data)>25000
                song=json.loads(data)
                song.pop('date')  # makeSong records the download time.
                audio_files.add(hashlib.sha256(json.dumps(song,sort_keys=True).encode()).digest())
        print(lang,'static HTML, metadata, image, search, lessons, FAQ, export and layout passed',flush=True)
    assert len(audio_files)==1,'Localisation changed the FM-1 file'
    p.goto(link('intermedio.html?lead=intro&lang=it#passo-7'))
    for lang in ('en','ru','es','ja'):
        switch(lang)
        assert parse_qs(urlsplit(p.url).query)['lead']==['intro'] and p.url.endswith('#passo-7')
    p.click('#helpBtn')
    p.click('.openFaq')
    p.wait_for_selector('.problems a')
    p.click('.problems a[href="#audio"]')
    switch('en')
    assert p.get_attribute('#wizard','data-step')=='audio'
    p.click('#lessonLink')
    p.wait_for_selector('#language')
    assert p.url.endswith('#passo-7') and p.locator('#language').input_value()=='en'
    p.click('.returnMenu')
    p.wait_for_selector('#courseTitle')
    for lang in ('ru','es','ja','it','en'):
        switch(lang)
        assert p.inner_text('.course.start h2')==languages[lang][0]
    assert not errors,errors[:8]
    print('Saved choice, switching mid-lesson, FAQ return and identical song data passed')
    browser.close()
