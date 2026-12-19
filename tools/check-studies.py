"""Check both song studies, including real browser audio and all physical cues."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urljoin, urlsplit
import json, sys, shutil

base=sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/'public').as_uri()+'/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--disable-gpu','--disable-dev-shm-usage'])
    p=b.new_page(locale='it-IT',reduced_motion='reduce')
    p.set_default_timeout(10000)
    p.route('**/*cloudflareinsights.com/**',lambda r:r.abort())
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)
    ev,click,wait=p.evaluate,p.click,p.wait_for_function
    p.add_init_script('''{
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(node,...args){
        if(node instanceof AudioDestinationNode) {
          const meter=this.context.createAnalyser();
          connect.call(this,meter);
          const data=new Float32Array(meter.fftSize);
          window.peak=()=>{meter.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs))};
        }
        return connect.call(this,node,...args);
      };
      const Native=Audio;
      window.Audio=function(){return window.sample=new Native()};
    }''')
    for slug,index,count in [('children',1,105),('smalltown-boy',2,92)]:
        p.set_viewport_size(dict(width=1260,height=920))
        p.goto(urljoin(base,'it.html'))
        click(f'.teaser:nth-child({index}) .preview')
        wait('sample.currentTime>0 && !sample.paused')
        assert slug in ev('sample.src')
        click(f'.teaser:nth-child({index}) .preview')
        assert ev('sample.paused')
        click(f'.teaser:nth-child({index}) .course')
        wait('document.querySelector("#panel").dataset.screen==="0"')
        assert ev('study.steps.length')==count
        assert ev('study.tracks[2].pattern.length===study.bars*8')
        click('#next')
        wait('location.hash==="#passo-2"')
        click('#prev')
        wait('location.hash==="#passo-1"')
        p.select_option('#chapter','lead')
        wait('location.hash==="#passo-3"')
        click('#screen')
        assert p.is_visible('#zoomLCD[open]')
        click('#closeLCD')
        click('#play')
        wait('window.peak && peak()>.01 && document.querySelectorAll(".roll .now").length===4')
        assert not p.is_visible('#audioError')
        click('#tempo')
        assert '90' in p.inner_text('#play')
        click('.trackRow:nth-child(3) .isolate')
        assert ev('[...document.querySelectorAll(".mute")].map(b=>b.ariaPressed)')==['false','false','true','false']
        click('.trackRow:nth-child(3) .isolate')
        for k in range(1,5):click(f'.trackRow:nth-child({k}) .mute')
        wait('peak()<.0001')
        for j in range(4):
            click(f'#scenes button:nth-child({j+1})')
            assert ev('''i=>study.masks[i]===[...document.querySelectorAll('.mute')].reduce((a,b,k)=>a+(b.ariaPressed==='true'?(1<<k):0),0)''',j)
        wait('peak()>.01')
        click('#play')
        wait('peak()<.0001')
        click('.project summary')
        if base.startswith('file:'):
            # Offline the project is already on disk. Chrome can open it in place.
            project=Path(urlsplit(ev("document.querySelector('a[download]').href")).path)
            assert project.name==slug+'.sloopsong'
        else:
            with p.expect_download() as grab:click('a[download]')
            f=grab.value
            assert f.suggested_filename==slug+'.sloopsong'
            project=f.path()
        assert [x['id'] for x in json.loads(project.read_text())['objects']]==[0,2,3,4,5]
        for lang,w in [('it',390),('en',768),('es',1260),('ru',320)]:
            p.set_viewport_size(dict(width=w,height=810))
            p.goto(urljoin(base,slug+'.html?lang='+lang))
            assert ev('document.documentElement.lang')==lang
            assert not errors,errors[:4]
            failures=ev('''()=>{const failures=[];
              for(const [i,s] of study.steps.entries()){
                history.replaceState(null,'','#passo-'+(i+1));
                dispatchEvent(new HashChangeEvent('hashchange'));
                const k=$('#instruction').innerText;
                if(!k || /undefined|\\{[a-z]\\}/.test($('#copy').innerText)
                  || $('#counter').innerText.indexOf((i+1)+' / ')<0
                  || !s.keys.every(n=>k.includes(n))
                  || (s.knob&&!k.includes(s.knob)) || (s.hold&&!k.includes(s.hold))
                  || +$('#panel').dataset.screen!==s.screen+(['write','mute','store'].includes(s.action)?s.keys.length:0)
                  || document.documentElement.scrollWidth>innerWidth+1)
                  failures.push([i,k]);
              }
              return failures;
            }''')
            assert not failures,(slug,lang,failures[:3])
        click('#next')
        wait('location.hash==="#passo-1"')
        p.select_option('#chapter','live')
        wait('location.hash!=="#passo-1"')
        last=ev('location.hash')
        click('.openFaq')
        click('#lessonLink')
        wait('document.querySelector("#chapter")?.value==="live"')
        assert ev('location.hash')==last
        click('.returnMenu')
        p.wait_for_selector('#resume')
        assert slug+'.html'+last in p.get_attribute('#resume','href')
        assert not errors,errors[:3]
        print(slug,count,'gestures in 4 languages, clip, audio, solo, mute, A–D, tempo, navigation and project passed',flush=True)
    b.close()
