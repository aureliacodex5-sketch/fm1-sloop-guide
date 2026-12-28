"""Generate the four live brass phrases with the SLOOP 2.8.5 simulator."""
from pathlib import Path
from copy import deepcopy
import json
import struct
import subprocess
import tempfile
from PIL import Image
from studies import build_host, keys, menu_clip, root, write_song

slug = 'final-countdown'
# Rebase the pickup to the first audible attack. Each practice loop is 16
# sixteenths, so the final A resolves before the opening C# returns.
phrases = [
    [(0,73,1), (1,71,1), (2,73,3), (6,66,5)],
    [(0,74,1), (1,73,1), (2,74,1), (4,73,1), (6,71,6)],
    [(0,74,1), (1,73,1), (2,74,3), (6,66,5)],
    [(0,71,1), (1,69,1), (2,71,1), (4,69,1), (6,68,1), (8,71,1), (10,69,5)],
]
# Rearticulate sustained bass notes at practice boundaries so each pair
# of hands also works on its own. OCT -2 places F#2 on black key N6.
left = [
    [(0,42,6), (6,40,4), (10,38,6)],
    [(0,38,10), (10,47,6)],
    [(0,47,10), (10,40,6)],
    [(0,40,2), (2,41,8), (10,42,6)],
]
groups = []
for k,rows,origin in [(2,phrases,53),(0,left,29)]:
    for n in sorted({note for row in rows for _,note,_ in row}):
        groups.append(dict(note=n,key=keys[n-origin],track=k))
events, steps, changes = [], [], []

def button(cmd, name, track=3):
    steps[-1].append(dict(screen=len(events), keys=[name], track=track))
    events.append(cmd)

def knob(cmd, name, track=3):
    steps[-1].append(dict(screen=len(events), keys=[], knob=name, direction=1, track=track))
    events.append(cmd)

def turn(number, base, target, label, display):
    changes.append(dict(step=len(steps)-1, screen=len(events), label=label,
                        base=base, target=target, display=display))
    knob(f'tweak {number} {base} {target}', f'KNOB {number}')

steps.append([])
button('start', 'HOME',1)
knob('tempo 118', 'SELECT',1)
steps.append([])
knob('preset SYN BRASS', 'PRESETS',1)
knob('level 82', 'KNOB 2',1)
button('oct -1','OCT−',1)
button('oct -1','OCT−',1)
low_home = len(events)-1
bass_step = len(steps)
steps.append([dict(screen=low_home,track=1,keys=[keys[n-29]]) for row in left for _,n,_ in row])
steps.append([])
button('oct 1','OCT+',1)
button('oct 1','OCT+',1)
knob('track 3', 'ALGORITHM')
knob('preset SYN BRASS', 'PRESETS')
steps.append([])
button('ops', 'EDIT')
knob('mod', 'SELECT')
turn(1,45,59,'CUT','555Hz')
steps.append([])
button('fx', 'FX')
turn(2,15,46,'CHO','36%')
turn(4,24,40,'REV','31%')
button('home','HOME')
home = len(events)-1
practice_from = len(steps)
for phrase in phrases:
    steps.append([dict(screen=home,keys=[keys[n-53]]) for _,n,_ in phrase])
# Show each GLO shortcut once to mute and once to restore the part.
# Use a separate capture so neither gesture changes the recorded notes.
mute_events = ['mute 3 3', 'mute 1 1']
steps.append([dict(screen=len(events)+i,hold='GLO',keys=[n],occurrence=i//2)
              for i,n in enumerate([3,3,1,1])] + [dict(screen=home,keys=[])])

def write_notes(phrase, origin, gate):
    # Input the notes through the physical key matrix and use the sequencer's
    # actual LEN/tie encoding. Export only the patch to the user's FM-1.
    commands = []
    for note in sorted({n for _,n,_ in phrase}):
        positions = ' '.join(str(at+1) for at,n,_ in phrase if n==note)
        commands.extend([f'note {note-origin}', 'write 1 '+positions])
    commands.append('notes')
    for at,_,length in phrase:
        if length>1:
            commands.extend([f'cursor {at+1}', f'span {length}'])
    return commands+['pattern',f'gate {gate}','home']

def capture(tmp, low, high):
    commands = (events[:low_home+1]+write_notes(low,29,120)
                +events[low_home+1:]+write_notes(high,53,85)+['riff'])
    subprocess.run([tmp/'study',tmp],input='\n'.join(commands)+'\n',text=True,check=True)
    state = json.loads((tmp/'state.json').read_text())
    tr = state['tracks'][2]
    assert state['globals'][0]==118 and tr['engine']==0 and tr['preset']==11
    assert tr['params'][17]==0 and tr['params'][29:33]==[16,2,0,85]
    assert state['tracks'][0]['params'][29:33]==[16,2,0,120]
    for k,row in [(0,low),(2,high)]:
        check_pattern(state['tracks'][k],row)
    return state

def check_pattern(tr,phrase):
    expected = [0]*16
    for at,n,length in phrase:
        expected[at:at+length] = [n]+[-1]*(length-1)
    actual = [s[0] if s[4] else -1 if s[5]==1 else 0 for s in tr['pattern']]
    assert actual==expected, (expected,actual)

def project(data,tmp):
    tracks=deepcopy(data['tracks'])
    for k,rows in [(0,data['backing'][0]),(2,data['patterns'])]:
        tracks[k]['pattern']=sum(rows,[])
        tracks[k]['params'][29]=64
    raw=struct.pack('<50h',*data['globals'])
    for mask in [5,1,4,5]:
        for k,t in enumerate(tracks):
            p=t['params'].copy()
            p[40]=0 if mask & (1<<k) else 1
            raw+=struct.pack('<2B71h',t['engine'],t['preset'],*p)
            raw+=bytes(n for step in t['pattern'] for n in step)
    raw+=bytes([4,0,4,1,4,2,4,3,4])
    subprocess.run([tmp/'pack'],cwd=tmp,input=raw,check=True)
    write_song(tmp,slug,'The Final Countdown','ABCD',date='2026-12-27')

with tempfile.TemporaryDirectory() as folder:
    tmp = Path(folder)
    build_host(tmp,pack=True)
    # Capture the instructions without the invisible sequencer edits.
    subprocess.run([tmp/'study',tmp],input='\n'.join(events+mute_events+['riff'])+'\n',text=True,check=True)
    screens=[(i,0) for i in range(len(events))]
    screens.extend((len(events)+i,k) for i in range(len(mute_events)) for k in (1,2))
    sheet=Image.new('RGB',(1200,240*((len(screens)+4)//5)))
    for i,(command,frame) in enumerate(screens):
        with Image.open(tmp/f'step{command}-{frame}.ppm') as im:
            sheet.paste(im,(i%5*240,i//5*240))
    sheet.save(root/f'src/assets/{slug}-lcd.webp',lossless=True)
    for c in changes:
        scope,index,label,display=(tmp/f"tweak{c['screen']}.txt").read_text().split()
        assert (scope,label,display)==('track',c['label'],c['display']), (label,display,c)
        c['id']=int(index)
    states = [capture(tmp,a,b) for a,b in zip(left,phrases,strict=True)]
    data = states[0]
    params = data['tracks'][2]['params']
    assert all(state['tracks'][2]['params']==params for state in states)
    assert all(params[c['id']]==c['target'] for c in changes)
    data.update(slug=slug,bpm=118,bars=4,groups=groups,steps=steps,changes=changes,
                practiceFrom=practice_from,bassStep=bass_step,phrases=phrases,left=left,
                backing={0:[state['tracks'][0]['pattern'] for state in states]},
                patterns=[state['tracks'][2]['pattern'] for state in states])
    (root/f'src/data/{slug}-data.js').write_text('// Generated by tools/final-countdown.py\nconst study='+
        json.dumps(data,separators=(',',':'))+';\n')
    patch = dict(format='felucca-patch',version=1,presetName='COUNTDOWN',engine=0,
                 engineName='ANALOG',pE0=63,p=params.copy())
    patch['p'][32]=64  # The shorter gate is for the browser's practice sequence only.
    (root/f'src/assets/{slug}.json').write_text(json.dumps(patch,indent=2)+'\n')
    project(data,tmp)
    menu_clip(slug,tmp)
