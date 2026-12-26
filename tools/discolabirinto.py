"""Rehearse the T1 patch in the 2.8.5 simulator, then pack its four 7/4 phrases."""
from pathlib import Path
from copy import deepcopy
import json, struct, subprocess, tempfile
from PIL import Image
from studies import build_host, keys, menu_clip, root, write_song

slug='discolabirinto'
steps,commands,changes=[],[],[]
def page():
    steps.append([])
def cue(cmd,button,hold=None,direction=1):
    event=dict(screen=len(commands),keys=[])
    if cmd.startswith('track '):cue.track=int(cmd.split()[1])
    if cue.track!=1:event['track']=cue.track
    if button in ('SELECT','PRESETS','ALGORITHM') or str(button).startswith('KNOB'):
        event.update(knob=button,direction=direction)
    elif button is not None:event['keys']=[button]
    if hold:event['hold']=hold
    steps[-1].append(event)
    commands.append(cmd)
cue.track=1
def turn(n,before,after,display):
    changes.append(dict(step=len(steps)-1,screen=len(commands),base=before,target=after,display=display))
    cue(f'tweak {n} {before} {after}', f'KNOB {n}',direction=1 if after>before else -1)
def select(label):
    cue('next-page '+label,'SELECT')

page()
cue('start','HOME')
cue('track 1','ALGORITHM',direction=-1)
cue('tempo 128','SELECT')
page()
cue('preset SAW BASS','PRESETS')
turn(2,104,84,'LEVEL 66')
page()
cue('env','ENV')
turn(3,60,104,'SUS 82%')
select('ENV DEST')
turn(1,30,0,'FLT 0%')
page()
cue('ops','EDIT')
select('EDIT 2')
select('FILTER')
turn(1,0,1,'TYPE BP')
turn(4,64,0,'KTR 0%')
page()
turn(2,52,76,'CUT 1.2kHz')
turn(3,30,106,'RES 83%')
page()
cue('fx','FX')
turn(2,0,30,'CHO 24%')
turn(4,4,24,'REV 19%')
page()
select('FILTER')
turn(1,0,46,'FILT HP73%')
page()
cue('lfo','LFO')
turn(2,0,1,'WAVE TRI')
select('LFO 2')
turn(1,0,1,'SYNC 4BAR')
turn(2,0,1,'TRIG FREE')
page()
select('LFO DEST')
turn(2,0,9,'FLT +14%')
page()
cue('home','HOME')
cue('length 28','KNOB 3')
cue('page 1','N1','SEQ')

# The 12 white buttons on the second page address steps 17–28.
for bank,note,positions in [(1,40,[1,9,15]),(1,52,[5,11]),(1,50,[7,13]),
                            (2,50,[3,5,11]),(2,52,[4,9]),(2,40,[7])]:
    page()
    if bank==2 and note==50:cue('page 2','N2','SEQ')
    cue(f'note {note-29}',keys[note-29])
    for pos in positions:
        cue(f'write {bank} {pos}',pos,'SEQ')
        steps[-1][-1]['after']=1
# A separate cue per cursor/length pair keeps the LCD and the fingers together.
for positions in [[1,5,7,9],[11,13,15],[21,23,25,27]]:
    page()
    if positions[0]==1:cue('notes','SEQ')
    for pos in positions:
        length=4 if pos in (1,15) else 2
        cue(f'cursor {pos}','KNOB 1')
        cue(f'span {length}','KNOB 3')
page()
cue('pattern','SELECT')
turn(4,64,121,'GATE 95%')
page()
cue('home','HOME')
cue('riff-play 1','PLAY')
cue('riff-play 0','PLAY')

# Practice in E. Mute the two backing tracks independently so T4 can
# enter one phrase before T2. The song transposes the bass with T1.
def rhythm(track,preset,level):
    page()
    cue(f'track {track}','ALGORITHM')
    cue(('preset-back ' if track==2 else 'preset ')+preset,'PRESETS',direction=-1 if track==2 else 1)
    cue(f'level {level}','KNOB 2',direction=-1)
    cue('length 14','KNOB 3',direction=-1)
    cue('div 1','KNOB 2','SEQ',direction=-1)
def hits(pad,positions,lower=False):
    page()
    if lower:cue('oct -1','OCT−')
    cue(f'note {pad}',keys[pad])
    for pos in positions:
        cue(f'write 1 {pos}',pos,'SEQ')
        steps[-1][-1]['after']=1
    if lower:cue('oct 1','OCT+')
# In the music video, the bass enters at 1:35. Low eighths on the
# offbeats, upper octave on beats 2, 5 and 7. The beat-one note is the
# destination of the slide from the end of the preceding phrase.
rhythm(2,'FM BASS',102)
hits(11,[1,2,4,6,8,10,12,14],lower=True)
hits(11,[3,9,13])
cue('recall-seq PATTERN','SEQ')
cue('tweak 4 64 114','KNOB 4')
page()
cue('ops','EDIT')
select('EDIT 2')
cue('tweak 1 34 56','KNOB 1')
cue('recall-fx FILTER','FX')
cue('tweak 1 0 -57','KNOB 1',direction=-1)
page()
cue('recall-edit EDIT 2','EDIT')
select('VOICE')
cue('tweak 2 36 66','KNOB 2')
cue('tweak 3 0 1','KNOB 3')
cue('home','HOME')
rhythm(4,'909',36)
hits(0,[1,3,5,7,9,11,13])
hits(6,[3,7,11])
hits(7,[2,4,6,8,10,12,14])
page()
cue('track 1','ALGORITHM',direction=-1)
for track in [2,4]:
    cue(f'mute {track}',track,'GLO')
    steps[-1][-1]['after']=1
cue('riff-play 1','PLAY')
for track in [4,2]:
    page()
    cue(f'riff-unmute {track}',track,'GLO')
page()
cue('riff-play 0','PLAY')
cue('home','HOME')
commands.append('disco')

def pack(state,tmp,live=False):
    # The arranger counts 4/4 bars. 4 x 28 sixteenths fit exactly in 2+2+2+1
    # bars. Split only before new attacks, never in the middle of a tied note.
    raw=struct.pack('<50h',*state['globals'])
    full={}
    for k,rows in state['backing'].items():
        intro=state['early'][k] if live else []
        full[k]=sum(intro+rows[len(intro):],[])
    full[0]=sum(state['patterns'],[])
    bars=[2,2,2,1]
    for index,count in enumerate(bars):
        for k,tr in enumerate(state['tracks']):
            params=tr['params'].copy()
            pattern=tr['pattern']
            if k in full:
                bar=16 if k==0 else 8
                pattern=full[k][2*index*bar:(2*index+count)*bar]
                assert len(pattern)==bar*count
                if k==0:assert pattern[0][4]==1
            params[29]=len(pattern)
            raw+=struct.pack('<2B71h',tr['engine'],tr['preset'],*params)
            raw+=bytes(n for s in pattern for n in s)
    raw+=bytes([4])+bytes(n for pair in enumerate(bars) for n in pair)
    args=[tmp/'pack']
    if live:args.append('--live')
    subprocess.run(args,cwd=tmp,input=raw,check=True)
    write_song(tmp,slug+('-live' if live else ''),'Discolabirinto'+(' Live' if live else ''),
               'ABCD',date='2026-12-26',working='loop' if live else '0')

def build(tmp):
    build_host(tmp,pack=True)
    subprocess.run([tmp/'study',tmp],input='\n'.join(commands)+'\n',text=True,check=True)
    data=json.loads((tmp/'state.json').read_text())
    tr=data['tracks'][0]
    assert data['globals'][0]==128 and (tr['engine'],tr['preset'])==(0,20)
    assert tr['params'][28:33]==[-24,28,2,0,121]
    first=tr['pattern']
    assert [s[0] if s[4] else -s[5] for s in first]==[
        40,-1,-1,-1,52,-1,50,-1,40,-1,52,-1,50,-1,
        40,-1,-1,-1,50,52,50,-1,40,-1,52,-1,50,-1]
    _,bass,spare,drums=data['tracks']
    assert (bass['engine'],bass['preset'],bass['params'][0])==(1,12,102)
    assert bass['params'][28:33]==[-24,14,1,0,114]
    assert bass['params'][37:39]==[2,66] and bass['params'][41]==1
    assert [s[0] for s in bass['pattern']]==[28,28,40,28,0,28,0,28,40,28,0,28,40,28]
    # Check every T2 label against the actual 2.8.5 display. Keep these
    # changes separate from the live T1 knobs and the downloadable patch.
    labels=['GATE 90%','IDX 44%','FILT LP89%','GLD 120ms','GLMOD TIME']
    screens=[i for i,cmd in enumerate(commands) if cmd.startswith('tweak ') and i>changes[-1]['screen']]
    for screen,label in zip(screens,labels,strict=True):
        display=(tmp/f'tweak{screen}.txt').read_text()
        assert display.endswith(' '+label),display
    assert drums['params'][29:31]==[14,1] and drums['params'][63]==6 and data['globals'][25]==36
    assert [s[0] for s in drums['pattern']]==[1,16,9,16,1,16,9,16,1,16,9,16,1,16]
    assert not any(s[0] or s[4] for s in spare['pattern'])
    cutoffs=(tmp/'cutoff.txt').read_text().splitlines()
    assert cutoffs[76]=='1.2 kHz'
    for d in changes:
        scope,i,display=(tmp/f"tweak{d['screen']}.txt").read_text().split(' ',2)
        assert scope=='track' and display==d['display'] and tr['params'][int(i)]==d['target'],(d,display)
        d['id']=int(i)
    atlas=Image.new('RGB',(5*240,240*((len(commands)+3)//5)))
    for group in steps:
        for cue in group:
            i=cue['screen']
            with Image.open(tmp/f"step{i}-{cue.pop('after',0)}.ppm") as im:
                atlas.paste(im,(240*(i%5),240*(i//5)))
    atlas.save(root/f'src/assets/{slug}-lcd.webp',lossless=True)
    rows=[]
    rests=[[0,0,0,0,0,2,0,0,0,0] for _ in bass['pattern']]
    # Auto playback and the song file keep the rests. For a live mix,
    # also supply the parts that can be switched on before their entrance.
    backing={1:[],3:[]}
    early={1:[],3:[drums['pattern']]}
    silent_drums=[[0]*10 for _ in range(14)]
    for phrase,(low,rootNote) in enumerate([(40,28),(43,31),(36,36),(35,35)],1):
        row=deepcopy(first)
        for step in row:
            if step[0]==40:step[0]=low
        if low==35:
            row[18],row[19]=deepcopy(row[4:6])
        rows.append(row)
        part=deepcopy(bass['pattern'])
        for step in part:
            if step[4]:step[0]+=rootNote-28
        # The four-phrase song and the web demo connect successive roots.
        # The single-key practice loop needs no slide back to the same E.
        part[-1][6]|=2  # SF_SLIDE
        if phrase<3:early[1].append(part)
        backing[1].append(part if phrase>=3 else rests)
        backing[3].append(drums['pattern'] if phrase>=2 else silent_drums)
    data.update(slug=slug,track=0,bpm=128,bars=7,steps=steps,changes=changes,patterns=rows,
                backing=backing,early=early,cutoffs=cutoffs)
    (root/f'src/data/{slug}-data.js').write_text('// Generated by tools/discolabirinto.py\nconst study='+
        json.dumps(data,separators=(',',':'))+';\n')
    patch=dict(format='felucca-patch',version=1,presetName='LABIRINTO',engine=0,
               engineName='ANALOG',pE0=63,p=tr['params'].copy())
    patch['p'][29:33]=[16,2,0,64]
    (root/f'src/assets/{slug}.json').write_text(json.dumps(patch,indent=2)+'\n')
    pack(data,tmp)
    pack(data,tmp,live=True)
    menu_clip(slug,tmp)

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as directory:
        build(Path(directory))
