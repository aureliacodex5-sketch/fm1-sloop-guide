"""Test FAQ routes, the native displays, lesson return links and browser audio."""
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
import shutil,sys
root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else (root/'src/index.html').as_uri()
faq=urljoin(url,'faq.html')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(locale='it-IT',viewport=dict(width=1280,height=800),reduced_motion='reduce')
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    ev,click,until=page.evaluate,page.click,page.wait_for_function
    page.goto(url)
    assert page.is_visible('#faqEntry') and page.is_visible('nav a[href="faq.html"]')
    for term,target in [('non sento','audio'),('traccia non suona','traccia'),('sequencer non parte','play'),
                        ('ho cancellato','recupero'),('LED','luci'),('suono diverso','suono'),('giro salvato','salvataggio')]:
        page.fill('#search',term)
        assert page.is_visible('#faqResults a[href="faq.html#'+target+'"]'),term
    page.fill('#search','noresult987')
    assert page.is_visible('.noResults') and not page.is_visible('#faqEntry')
    click('.noResults button')
    click('#faqEntry')
    page.wait_for_url(faq)
    page.wait_for_selector('.problems a')
    assert page.locator('.problems a').count()==7
    print('Home links, seven searches, empty state and FAQ index passed')
    routes=ev("""()=>{
      const routes={},edges=new Set(),review=new Set();
      function visit(path){
        const id=path.at(-1),node=faqStepFor(path);
        if(!node||![...faqLCD.tiles,...liveLCD.tiles].includes(node.screen))throw Error('Missing '+id);
        if(!routes[id])routes[id]=path.join('/');
        const context=id.startsWith('solo')?path.find(k=>/^t[1-4]$/.test(k)):'';
        if(review.has(id+context))return;
        review.add(id+context);
        if(!!node.question!==!!Object.keys(node.answers).length)throw Error('Dead end '+id);
        if(id.startsWith('carica')&&!path.includes('sicurezza'))throw Error('Unprotected load');
        for(const [text,next] of Object.entries(node.answers)){
          if(path.includes(next))throw Error('Cycle '+path);
          edges.add(id+' '+next);
          visit([...path,next]);
        }
      }
      faqTopics.forEach(([id])=>visit([id]));
      const skipped=Object.keys(faqSteps).filter(id=>!routes[id]);
      if(skipped.length)throw Error('Unreachable '+skipped);
      return [routes,edges.size];
    }""")
    print(len(routes[0]),'checks and outcomes,',routes[1],'transitions verified, no cycles or orphaned nodes')
    ev("document.fonts.ready")
    for w in [320,390,768,781,920,1280]:
        page.set_viewport_size(dict(width=w,height=810))
        result=ev("""paths=>{
          const issues=[];
          for(const [id,path] of Object.entries({home:'',...paths})){
            history.replaceState(null,'','#'+path);
            window.dispatchEvent(new HashChangeEvent('hashchange'));
            if(document.documentElement.scrollWidth>innerWidth)issues.push([id,'page']);
            for(const el of $$('header .wrap,.tools,.lesson,#answers a,.path,.problems a')){
              if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)issues.push([id,el.className||el.tagName]);
            }
            if(id==='home')continue;
            const step=faqStepFor(path.split('/'));
            if($('#wizard').dataset.step!==id || $('#title').textContent!==step.title)issues.push([id,'step']);
            if(!$('#panel').dataset.screen.startsWith(step.screen.replace(/play0/,'play')))issues.push([id,'screen']);
            const links=$$('#answers a').map(a=>a.hash.split('/').at(-1));
            if(step.question&&links.join()!==Object.values(step.answers).join())issues.push([id,'answers']);
            if(step.link&&$('#related').getAttribute('href')!==step.link[1])issues.push([id,'link']);
            if(innerWidth===390){
              const ctx=$('#panel').getContext('2d');
              const pixel=(x,y)=>Array.from(ctx.getImageData(Math.round((20+x)*2070/940),Math.round((21+y)*1288/585),1,1).data);
              const lit=Array.from({length:16},(_,n)=>n+1).filter(n=>{
                const [r,g,b]=pixel(67.5+(n-1)*51-10,440);
                return r>235&&g<177&&b<113;
              });
              if(lit.join()!==step.cue.keys.filter(k=>typeof k==='number').join())issues.push([id,'lit',lit]);
            }
          }
          return issues;
        }""",routes[0])
        assert not result,(w,result[:6])
        assert not errors,errors[:3]
    print('All steps and physical key highlights passed across 6 widths')
    def at(id):
        until("id=>$('#wizard').dataset.step===id&&!$('#wizard').hidden",arg=id)
    def answer(id):
        click('#answers a[href$="/'+id+'"]')
        at(id)
    page.set_viewport_size(dict(width=390,height=844))
    click('.path a')
    click('.problems a[href="#traccia"]')
    for id in ['t3','unmute3','solo','solo2','vol3']:answer(id)
    assert ev("$('#action').textContent.includes('KNOB 3')")
    click('#prevCheck')
    at('solo2')
    click('#restart')
    at('traccia')
    click('.path a')
    click('.problems a[href="#luci"]')
    for id in ['lights','luminosita','tasti','ancheNote']:answer(id)
    click('#lcd')
    assert page.is_visible('#detail[open] #large')
    assert ev("$('#large').getContext('2d').getImageData(0,0,240,240).data.some((v,i)=>i%4!==3 && v>150)")
    page.keyboard.press('Escape')
    click('#expand')
    assert page.is_visible('#detail[open] #bigPanel')
    click('#close')
    page.reload()
    at('ancheNote')
    page.go_back()
    at('tasti')
    page.go_forward()
    at('ancheNote')
    answer('provaNote')
    answer('luciOk')
    assert page.is_visible('#counter.ok')
    page.goto(faq+'#salvataggio/caricaB')
    at('salvataggio')
    for id in ['banco','sicurezza','modalita','passaLoop','sezione','caricaD','ascolta','ritrovato']:answer(id)
    page.goto(faq+'#recupero')
    for id in ['recUndo','undo','redo','copia','file','esporta']:answer(id)
    assert page.locator('#related').get_attribute('href')=='live.html#salva-file'
    page.goto(faq+'#suono')
    for id in ['fat','seq','pattern','gate']:answer(id)
    assert '55%' in page.inner_text('#action')
    print('Mixer, lights, zoom, Back/Forward, save, undo and Lead 1 paths passed')
    page.goto(faq+'#audio')
    ev("sloopAudio.setEnabled(false)")
    answer('browser')
    ev("""()=>{window.hitCount=0;const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer.getChannelData(0).some(x=>Math.abs(x)>.01))hitCount++;
        return start.apply(this,args);
      }}""")
    click('#trySound')
    until('window.hitCount===2')
    assert not page.is_visible('#audioError')
    answer('browserOk')
    print('Audio test produced two non-silent samples')
    page.set_viewport_size(dict(width=1280,height=800))
    for lesson in ['base.html#passo-7','night-intro.html#passo-59','lead.html','intermedio.html?lead=intro#passo-7','avanzato.html','night.html','live.html#tracce']:
        page.goto(urljoin(url,lesson))
        click('#helpBtn')
        prev=page.url
        click('.openFaq')
        page.wait_for_selector('#lessonLink')
        assert page.locator('#lessonLink').evaluate('a=>a.href')==prev,(lesson,prev,page.url)
        if lesson.startswith('base'):
            click('#lessonLink')
            page.wait_for_url(prev)
    assert not errors,errors[:3]
    print('Return to the right lesson and step passed on all seven pages')
    page.emulate_media(reduced_motion='no-preference')
    page.goto(faq+'#play/avvia')
    at('avvia')
    until("$('#panel').dataset.screen==='play7'")
    click('#replay')
    until("$('#panel').dataset.screen==='play0'")
    assert not errors,errors[:3]
    print('Animation and replay passed')
    browser.close()
