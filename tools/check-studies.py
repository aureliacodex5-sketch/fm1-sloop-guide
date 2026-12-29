"""Check instrumental lessons, browser audio and physical cues."""
from contextlib import contextmanager, suppress
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from urllib.parse import urljoin, urlsplit
import json, sys, shutil

project_root = Path(__file__).resolve().parents[1]


class PreviewHandler(SimpleHTTPRequestHandler):
    def handle(self):
        # Stopping a preview can close the connection mid-stream.
        with suppress(BrokenPipeError, ConnectionResetError):
            super().handle()

    def log_message(self, format, *args):
        pass


@contextmanager
def preview():
    if len(sys.argv) > 1:
        yield sys.argv[1]
        return
    # Chrome can fall back to ScriptProcessor on file://. The checks below
    # observe AudioWorklet messages, so serve the built site over loopback.
    handler = partial(PreviewHandler, directory=str(project_root / 'public'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/'
        finally:
            server.shutdown()
            thread.join()


with preview() as base, sync_playwright() as pw:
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
            assert project.read_bytes()==(project_root/'src/assets'/filename).read_bytes()
            assert [x['id'] for x in json.loads(project.read_text())['objects']]==[0,2,3,4,5]
        for lang,w in [('it',390),('en',768),('es',1260),('ru',320),('ja',320)]:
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
        print(slug,count,'gestures in 5 languages, clip, audio, solo, mute, A–D, tempo, navigation and project passed',flush=True)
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
    for lang in ['it','en','ru','es','ja']:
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
    print('Just Dance, 8 steps, 5 languages, comparison, ARP keys, playback, download and resume passed')
    # Two-hand brass intro. Both parts run on one clock while the guide
    # follows the selected register, or both hands in the phrase chart.
    p.set_viewport_size(dict(width=1260,height=920))
    p.goto(urljoin(base,'it.html'))
    click('.brass + .preview')
    wait('sample.currentTime>0 && !sample.paused')
    assert 'final-countdown' in ev('sample.src')
    click('.brass')
    wait("document.querySelector('#counter')?.innerText.includes('11')")
    assert ev('study.groups.map(g=>g.key)')==['N6','N7',10,11,'N9',13,6,7,8,'N6',11]
    assert ev('study.patterns.flat().filter(s=>s[4]).length')==20
    assert ev('study.backing[0].flat().filter(s=>s[4]).length')==10
    click('#play')
    wait('window.peak && peak()>.01 && playingPatch.mask===5')
    for i,n in enumerate([1,4,5]):
        click(f'[data-mix="{n}"]')
        wait(f'playingPatch.mask==={n} && peak()>.01')
        assert len(p.locator('#pads button:visible').all())==(5 if n==1 else 6)
    click('#play')
    p.select_option('#chapter','2')
    click('#play')
    wait('playingPatch.mask===1 && $("#panel").dataset.key==="N6" && peak()>.01')
    wait('$("#panel").dataset.key==="7"')
    click('#play')
    p.locator('#pads button:visible').first.hover()
    p.mouse.down()
    wait('playingPatch.note===38 && playingPatch.noteTrack===0 && peak()>.01')
    p.mouse.up()
    wait('peak()===0')
    p.select_option('#chapter','5')
    click('#play')
    wait('playingPatch.mask===4 && playingPatch.values.join()==="59,46,40" && peak()>.01')
    for i,key in enumerate(['N9','13','13','11']):
        click(f'[data-practice="{i}"]')
        wait(f'playingPatch.repeat==={i} && $$(".clip")[{i}].classList.contains("now") && $("#panel").dataset.key==="{key}"')
        assert ev('$("#chapter").selectedIndex')==i+6
    wait('$("#panel").dataset.key==="10" && $$(".t3 .hit")[0]?.textContent==="10"')
    click('#tempo')
    wait('playingPatch.bpm===90')
    click('#full')
    wait('playingPatch.repeat===null && playingPatch.mask===5 && peak()>.01')
    for i in range(4):
        wait(f'$$(".clip")[{i}].classList.contains("now") && $$(".hit").length===2')
    click('#play')
    click('.project summary')
    for ext,kind in [('json','felucca-patch'),('sloopsong','sloop-song')]:
        with p.expect_download() as save:
            click(f'.project [download$=".{ext}"]')
        file=json.loads(Path(save.value.path()).read_text())
        assert file['format']==kind
        if ext=='json':assert file['presetName']=='COUNTDOWN' and file['p'][67]==59
        else: assert len(file['objects'])==5
    click('.returnMenu')
    p.wait_for_selector('#resume')
    assert 'final-countdown.html#passo-11' in p.get_attribute('#resume','href')
    for lang in ['it','en','ru','es','ja']:
        p.goto(urljoin(base,'final-countdown.html?lang='+lang))
        assert ev('document.documentElement.lang')==lang
        for width in [320,375,780,890,1366]:
            p.set_viewport_size(dict(width=width,height=864))
            ev("document.fonts.ready")
            for n in range(11):
                ev('n=>{const s=$("#chapter");s.selectedIndex=n;s.onchange()}',n)
                assert ev("$('#panel').dataset.screen===String(study.steps[$('#chapter').selectedIndex].at(-1).screen)")
                assert ev("document.documentElement.scrollWidth<=innerWidth && !$$('.navigate button,#copy,#hands button,.clip,#pads button').some(b=>b.scrollWidth>b.clientWidth+1)"),(lang,width,n)
                assert ev("$('#instruction').innerText.length>35")
    assert not errors,errors[:5]
    print('The Final Countdown, 11 steps, 5 languages, all phrases, T1 + T3 solos, live keys, downloads and resume passed',flush=True)
    # Discolabirinto uses T1 throughout. T4 enters on phrase two and T2 on phrase three.
    p.goto(urljoin(base,'it.html'))
    click('.disco + .preview')
    wait('sample.currentTime>0 && !sample.paused')
    assert 'discolabirinto' in ev('sample.src')
    click('.course.disco')
    wait("document.querySelector('#panel')?.dataset.key==='SELECT'")
    assert ev('study.patterns.map(row=>row[0][0])')==[40,43,36,35]
    assert ev('study.patterns.every(row=>row.length===28)')
    for k in (1,3):
        assert ev(f'study.backing[{k}].every(row=>row.length===14) && study.backing[{k}][0].every(s=>!s[0])')
        assert p.locator(f'[data-part="{k}"] .pulses i').count()==14
    assert ev('study.backing[1].slice(0,2).flat().every(s=>!s[4])')
    assert ev('study.tracks[1].params.slice(28,33)')==[-24,14,1,0,114]
    assert ev('study.steps[22].map(s=>s.keys[0])')==['OCT−',7,1,2,4,6,8,10,12,14,'OCT+']
    assert ev('study.steps[22].slice(2,-1).every(s=>s.track===2 && s.hold==="SEQ")')
    assert ev('study.steps[23].slice(0,4).map(s=>s.keys[0])')==[7,3,9,13]
    for root,row in zip([28,31,36,35],ev('study.backing[1].map((r,i)=>study.early[1][i]??r)'),strict=True):
        assert [s[0] for s in row]==[root,root,root+12,root,0,root,0,root,root+12,root,0,root,root+12,root]
        assert [i+1 for i,s in enumerate(row) if s[6]&2]==[14]
    assert ev('study.backing[3].map(row=>row[0][0])')==[0,1,1,1]
    click('#play')
    wait("window.peak && peak()>.01 && document.querySelector('#seven .now')")
    assert ev('playingPatch.mask===11 && playingPatch.bpm===128')
    for key in ['7','9','5','4','7']:
        wait('key=>document.querySelector("#panel").dataset.key===key',arg=key)
        expected=['0'] if key=='7' else ['0','3'] if key=='9' else ['0','3','1']
        assert ev("$$('.parts [aria-pressed=true]').map(el=>el.dataset.part)")==expected
        assert ev("$$('.parts .now').map(el=>el.closest('button').dataset.part)")==expected
        if key=='4':
            assert ev('[...document.querySelectorAll("#seven span")].slice(18,21).map(s=>s.textContent)')==['14','–','13']
    click('#firstOnly')
    wait("playingPatch.repeat===0 && document.querySelector('#cycle').textContent.includes('1 / 1')")
    assert ev('study.early[1].length===2')
    # The first phrase normally has no backing. Use the mixer to play
    # every combination, including all muted, without stopping the clock.
    click('#allParts')
    wait('playingPatch.freeMix && playingPatch.mask===11 && !document.querySelector("#autoMix").checked')
    for key,mask in [('1',10),('4',2),('2',0),('4',8),('1',9),('2',11),('4',3),('2',1)]:
        p.keyboard.press(key)
        wait('m=>playingPatch.mask===m && playingPatch.repeat===0 && playingPatch.freeMix',arg=mask)
        assert ev("$$('.parts [aria-pressed=true]').reduce((m,b)=>m|(1<<b.dataset.part),0)")==mask
        if not mask:wait('peak()<.0001')
        else:wait('peak()>.01')
    click('[data-part="1"]')
    wait('playingPatch.mask===3 && playingPatch.freeMix')
    click('#autoMix')
    wait('!playingPatch.freeMix && playingPatch.mask===11 && document.querySelectorAll(".parts .now").length===1')
    click('#tempo')
    wait('playingPatch.bpm===90')
    click('[data-tone=before]')
    assert ev('playingPatch.values')==ev('[...study.changes.map(c=>c.base),0]')
    p.select_option('#chapter','8')
    wait('playingPatch.values.includes(9)')
    assert ev('playingPatch.values')==ev('[...study.changes.map(c=>c.step<=8?c.target:c.base),0]')
    click('#play')
    wait("peak()<.0001")
    p.locator('#pads button').nth(2).hover()
    p.mouse.down()
    wait('playingPatch.note===40 && peak()>.01')
    p.mouse.up()
    wait('peak()<.0001')
    # Taking over T1 must preserve both timed entrances.
    click('#yourLead')
    wait('playingPatch.live && playingPatch.repeat===0 && !document.querySelector(".parts .now")')
    p.keyboard.down('d')
    wait('playingPatch.note===40 && peak()>.01')
    p.keyboard.up('d')
    click('#tempo')
    click('#firstOnly')
    wait("playingPatch.bpm===128 && playingPatch.live && playingPatch.repeat===null")
    wait("document.querySelectorAll('.parts .now').length===1 && peak()>.01")
    assert ev("$('.parts .now').closest('button').dataset.part==='3'")
    wait("document.querySelectorAll('.parts .now').length===2 && peak()>.01")
    click('[data-part="3"]')
    wait('playingPatch.mask===3')
    click('[data-part="1"]')
    wait('playingPatch.mask===1 && peak()<.0001')
    p.keyboard.down('d')
    wait('playingPatch.note===40 && peak()>.01 && document.querySelector("#panel").dataset.key==="7"')
    for field,value,index in [('cut',64,5),('res',85,6),('cho',40,7),('rev',30,8),('dly',38,15)]:
        p.locator('#'+field).fill(str(value))
        assert ev(f'playingPatch.live && playingPatch.note===40 && playingPatch.values[{index}]==={value}')
    assert ev("document.querySelector('output[for=dly]').value")== '30%'
    p.keyboard.down('h')
    wait('playingPatch.note===52 && peak()>.01')
    p.keyboard.up('h')
    wait('playingPatch.note===40')
    p.keyboard.up('d')
    wait('!playingPatch.note && playingPatch.live')
    click('#resetLead')
    assert ev("playingPatch.values") == ev('[...study.changes.map(c=>c.target),0]')
    click('[data-part="3"]')
    click('[data-part="1"]')
    wait('playingPatch.mask===11 && peak()>.01')
    p.keyboard.press('1')
    wait('playingPatch.mask===10 && playingPatch.live')
    click('[data-part="0"]')
    wait('playingPatch.mask===11 && playingPatch.live')
    click('#autoLead')
    wait('!playingPatch.live && document.querySelector(".parts .now")')
    p.locator('#pads button').nth(3).hover()
    p.mouse.down()
    wait('playingPatch.note===43 && playingPatch.live')
    p.mouse.up()
    wait('!playingPatch.note && playingPatch.live && document.querySelector(".parts .now")')
    click('#livePlay')
    wait('peak()<.0001')
    # The bass demonstration counts in with seven beats of drums. All
    # four roots must play before the repeat, with a working manual mixer.
    click('#bassEntry')
    wait('playingPatch.run && playingPatch.countInMask===8 && peak()>.01')
    wait("$('#cycle').textContent==='Solo batteria'")
    assert ev("$$('.parts [aria-pressed=true]').map(el=>el.dataset.part)")==['3']
    assert p.locator('#seven span:visible').count()==14
    for note in ['Mi1','Sol1','Do2','Si1','Mi1']:
        wait("note=>$('#cycle').textContent.includes(note) && $('#seven .now') && peak()>.01",arg=note)
        assert ev("$$('.parts [aria-pressed=true]').map(el=>el.dataset.part)")==['3','1']
        assert ev("$$('#seven .upper').filter(el=>el.textContent).length")==3
    click('[data-part="0"]')
    wait("playingPatch.mask===11 && !playingPatch.countInMask && !$('#seven').classList.contains('bass')")
    click('#livePlay')
    wait("peak()<.0001")
    click('#screen')
    assert p.is_visible('#zoomLCD[open]')
    click('#closeLCD')
    click('.project summary')
    for n,kind in enumerate(['felucca-patch','sloop-song','sloop-song']):
        with p.expect_download() as save:
            p.locator('.project a[download]').nth(n).click()
        item=json.loads(Path(save.value.path()).read_text())
        assert item['format']==kind
        if n==2:
            assert 'Live' in item['name'] and item['objects'][0]['data']!=item['objects'][1]['data']
        if n==0:assert len(item['p'])==71 and item['p'][58:63]==[1,0,1,1,0] and 'steps' not in item
    click('.returnMenu')
    p.wait_for_selector('#resume')
    assert 'discolabirinto.html#passo-9' in p.get_attribute('#resume','href')
    for lang in ['it','en','ru','es','ja']:
        p.goto(urljoin(base,'discolabirinto.html?lang='+lang))
        assert ev('document.documentElement.lang')==lang
        if lang!='it':assert 'Conta fino' not in p.inner_text('#stepName')
        assert ev('study.steps.length===34 && document.querySelectorAll("#seven span").length===28')
        assert ev("study.steps.slice(31,33).map(row=>row[0].keys[0])")==[4,2]
        for width in [320,375,780,890,1366]:
            p.set_viewport_size(dict(width=width,height=864))
            ev('document.fonts.ready')
            for n in range(34):
                ev('n=>{const s=document.querySelector("#chapter");s.selectedIndex=n;s.onchange()}',n)
                assert ev("$('#panel').dataset.screen===String(study.steps[$('#chapter').selectedIndex].at(-1).screen)")
                assert ev("document.documentElement.scrollWidth<=innerWidth && !$$('.navigate button,#copy,#pads button,#compare button,.parts button,.controls,.liveRow,.liveKnobs,.mixLine,.parts button').some(b=>b.scrollWidth>b.clientWidth+1)"),(lang,width,n)
                assert ev("$('#instruction').innerText.length>23 && !/[{}]/.test($('#instruction').innerText+$('#tip').innerText)"),(lang,width,n)
                if width==320 and 21<=n<=25:
                    text=p.inner_text('#copy')
                    expected={21:['STEPS 14','1/8'],22:['OCT−','OCT+'],23:['GATE 90%'],24:['44%','LP89%'],25:['120ms','GLMOD TIME']}
                    assert all(label in text for label in expected[n]),(lang,n,text)
    assert not errors,errors[:3]
    print('Discolabirinto, 34 steps, drums into bass, staggered entries over 4 phrases, manual mixer, live notes and FX, downloads and layout passed')
    b.close()
