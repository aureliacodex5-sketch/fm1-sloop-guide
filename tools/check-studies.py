"""Check instrumental lessons, browser audio and physical cues."""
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
      const post=MessagePort.prototype.postMessage;
      MessagePort.prototype.postMessage=function(data,...args){
        if(data?.run && data.values)window.playingPatch=data;
        return post.call(this,data,...args);
      };
      const Native=Audio;
      window.Audio=function(){return window.sample=new Native()};
    }''')
    for slug,index,count in [('children',1,105),('smalltown-boy',2,123)]:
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
        files=[slug+'.sloopsong']
        if slug=='smalltown-boy':files.insert(0,slug+'-base.sloopsong')
        if slug=='smalltown-boy':assert ev("[...document.querySelectorAll('a[download]')].map(a=>a.download)")==files
        for filename in files:
            selector=f'a[download="{filename}"]' if slug=='smalltown-boy' else 'a[download]'
            if base.startswith('file:'):
                project=Path(urlsplit(urljoin(p.url,p.get_attribute(selector,'href'))).path)
            else:
                with p.expect_download() as grab:click(selector)
                f=grab.value
                assert f.suggested_filename==filename
                project=f.path()
            assert project.read_bytes()==(Path(__file__).resolve().parents[1]/'assets'/filename).read_bytes()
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
        if slug=='smalltown-boy':
            assert ev("study.order==='ABCD' && study.presets[0]==='SAW BASS'")
            assert ev("study.masks")==[1,3,7,15]
            assert ev("study.tracks[0].pattern.map(s=>s[0])")==[36,48]*4+[34,46]*4+[29,41]*4+[27,39]*3+[26,38]
            assert ev("study.steps.filter(s=>s.track===1 && s.action==='oct').map(s=>s.octave)")==[-1,0]
            assert ev("study.steps.filter(s=>s.track===1 && s.action==='tweak').map(s=>s.display)")==['78','20%','264Hz','230ms','9%','90%']
            old=[3,70,15,0,78,54,56,30,16,25,104]
            new=[1,32,56,9,85,83,108,16,28,47,82]
            assert ev("[...document.querySelector('#chapter').options].map(o=>o.value)")==[
                'start','lead','sound','bass','pad','drums','live','tuning']
            assert ev("study.steps.findIndex(s=>s.chapter==='tuning')") == count-19
            p.goto(urljoin(base,slug+'.html?lang=it#passo-104'))
            assert p.inner_text('#stepName')=='SAVE · D'
            click('#play')
            wait('window.playingPatch?.mask===15 && window.peak && peak()>.01')
            assert ev('playingPatch.values')==old
            click('#next')
            wait('document.querySelector("#chapter").value==="tuning" && peak()<.0001')
            assert p.inner_text('#counter')=='Passo 105 / 123'
            click('#prev')
            wait('document.querySelector("#chapter").value==="live"')
            assert ev("location.hash")== '#passo-104'
            p.goto(urljoin(base,slug+'.html?lang=it'))
            click('#introPlay')
            wait("document.querySelector('#panel').dataset.note==='C2' && window.peak && peak()>.01")
            assert ev('playingPatch.values')==old
            for j in range(4):
                wait('j=>document.querySelector("#buildUp .active b")?.textContent==="ABCD"[j]',arg=j)
                assert ev('[...document.querySelectorAll(".mute")].map(b=>b.ariaPressed)')==['true']*(j+1)+['false']*(3-j)
            wait('document.querySelector("#introPlay").ariaPressed==="false" && peak()<.0001')
            assert ev('!document.querySelector(".roll .now")')
            click('#tempo')
            click('#introPlay')
            wait("document.querySelector('#panel').dataset.note==='C2'")
            click('#play')
            wait('document.querySelector("#introPlay").ariaPressed==="false" && peak()>.01')
            click('#play')
            wait('peak()<.0001')
            p.goto(urljoin(base,slug+'.html?lang=en#tuning'))
            wait('document.querySelector("#chapter").value==="tuning"')
            assert p.inner_text('#stepName')=='Shape the riff'
            assert p.is_hidden('#introPlay')
            # The last bar returns to the first, with silence at step 31.
            notes=ev('study.tracks[2].pattern.map(s=>s[4]?s[0]:0)')
            assert notes[16:24]==[0,72,77,0,72,77,0,77]
            assert notes[24:]==notes[:8]==[0,72,75,0,72,75,0,75]
            assert ev("study.steps.filter(s=>s.track===3 && s.action==='write' && s.page===2).map(s=>s.keys)")==[[2,5,10,13],[3,6,8],[11,14,16]]
            click('[data-tone=before]')
            wait('window.peak && peak()>.01 && window.playingPatch?.mask===4')
            assert ev('playingPatch.values')==old
            click('[data-tone=after]')
            assert ev('playingPatch.values')==new
            click('#fullMix')
            assert ev('playingPatch.mask')==15
            click('#fullMix')
            click('[data-tone=step]')
            assert ev('playingPatch.values')==old
            j=0
            start=ev("study.steps.findIndex(s=>s.chapter==='tuning')+1")
            assert ev("study.steps.filter(s=>s.chapter==='tuning').length")==19
            for k in range(start+1,start+19):
                click('#next')
                wait(f'location.hash==="#passo-{k}" && document.querySelector("#counter").innerText.includes("{k} /")')
                if ev(f'study.steps[{k-1}].action==="tweak"'):j+=1
                assert ev('playingPatch.values')==new[:j]+old[j:]
                assert ev('playingPatch.mask===4 && !!document.querySelector("[data-tone=step].playing")')
            assert j==11
            assert p.is_visible('#introPlay')
            click('#introPlay')
            wait("window.playingPatch?.arrangement && document.querySelector('#panel').dataset.note==='C2'")
            assert ev('playingPatch.values')==new
            assert p.is_hidden('#compare')
            click('#introPlay')
            click('[data-tone=step]')
            wait('peak()>.01')
            click('#prev')
            wait('playingPatch.values.at(-1)===104')
            click('#play')
            wait('peak()<.0001')
            p.goto(urljoin(base,slug+f'.html?lang=en#passo-{count}'))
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
    # The short lesson drives a stopped arpeggiator from the browser pads.
    p.goto(urljoin(base,'it.html'))
    click('.pulse + .preview')
    wait('sample.currentTime>0 && !sample.paused')
    assert 'just-dance' in ev('sample.src')
    click('.pulse')
    wait("document.querySelector('#panel')?.dataset.key==='SELECT'")
    assert ev('study.groups.map(g=>[g.key,g.count])')==[[7,4],['N7',4],['N5',3],[10,4],['N7',1]]
    click('#play')
    wait("window.peak && peak()>.01 && document.querySelector('#pads .now')")
    assert ev('playingPatch.values')==[114,1,0,18,64,10,8,114]
    click('[data-tone=before]')
    wait('playingPatch.values[1]===0')
    click('#tempo')
    wait('playingPatch.bpm===90')
    click('#tempo')
    p.select_option('#chapter','4')
    wait('playingPatch.values[1]===1 && playingPatch.values[2]===0 && playingPatch.values[3]===30')
    p.select_option('#chapter','7')
    wait("document.querySelector('#panel').dataset.key==='N5'")
    wait("document.querySelector('#panel').dataset.key==='10'")
    wait("document.querySelector('#panel').dataset.key==='N7'")
    wait("document.querySelector('#panel').dataset.key==='7'")
    pads=p.locator('#pads button')
    pads.first.hover()
    p.mouse.down()
    wait('playingPatch.note===64 && peak()>.01')
    pads.nth(1).hover()
    wait("playingPatch.note===68 && peak()>.01 && document.querySelector('#panel').dataset.key==='N7'")
    p.mouse.up()
    wait("peak()===0 && !document.querySelector('#pads .active')")
    click('#play')
    wait("peak()>.01 && document.querySelector('#pads .now')")
    click('#play')
    click('#screen')
    assert p.is_visible('#zoomLCD[open]')
    click('#closeLCD')
    click('.project summary')
    with p.expect_download() as save:
        click('.project [download]')
    patch=json.loads(Path(save.value.path()).read_text())
    assert patch['p'][17:21]==[6,1,1,114] and patch['p'][63:65]==[1,0] and 'steps' not in patch
    click('.returnMenu')
    p.wait_for_selector('#resume')
    assert 'just-dance.html#passo-8' in p.get_attribute('#resume','href')
    for lang in ['it','en','ru','es']:
        p.goto(urljoin(base,'just-dance.html?lang='+lang))
        assert ev('document.documentElement.lang')==lang
        for width in [320,390,780,890,1366]:
            p.set_viewport_size(dict(width=width,height=864))
            ev('document.fonts.ready')
            for n in range(8):
                ev(f'goStep=>{{const s=document.querySelector("#chapter");s.selectedIndex=goStep;s.onchange()}}',n)
                assert ev("$('#panel').dataset.screen===String(study.steps[$('#chapter').selectedIndex].at(-1).screen)")
                assert ev("document.documentElement.scrollWidth<=innerWidth && !$$('.navigate button,#copy,#pads button').some(b=>b.scrollWidth>b.clientWidth+1)"),(lang,width,n)
                assert ev("$('#instruction').innerText.length>40")
    assert not errors,errors[:3]
    print('Just Dance, 8 steps, 4 languages, comparison, ARP keys, playback, download and resume passed')
    b.close()
