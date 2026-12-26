"""Generate two instrumental FM-1 lessons using SLOOP 2.8.5's UI test harness."""
from pathlib import Path
import base64, json, struct, subprocess, sys, tempfile, zlib
from PIL import Image

root = Path(__file__).resolve().parents[1]
src = Path(sys.argv[1]).resolve()
white = [0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26]
black = [1,3,5,8,10,13,15,17,20,22,25]
keys = {k:i for i,k in enumerate(white,1)} | {k:'N'+str(i) for i,k in enumerate(black,1)}
# Each row is a bar, in eighth notes. Positive = attack, -1 = LEN, 0 = rest.
children = [
    [77,-1,-1,-1,-1,-1,-1,-1], [-1,-1,-1,-1,80,-1,79,75],
    [-1,-1,-1,-1,-1,-1,-1,-1], [-1,-1,-1,-1,80,-1,79,72],
    [-1,-1,-1,-1,-1,-1,-1,-1], [-1,-1,-1,-1,80,-1,79,68],
    [-1,-1,-1,-1,-1,-1,-1,-1], [-1,-1,-1,-1,65,68,72,75],
]
# T3 keeps the same five attacks per bar. The F–G–G fill in the
# reference MIDI belongs to a separate part, not to the repeating pluck.
smalltown = [[0,72,n,0,72,n,0,n] for n in (75,74,77,75)]
scores = {
    'children': dict(title='Children',artist='Robert Miles',bpm=137,lead=children,
        presets=['FM BASS','WARM PAD','M1 PIANO','909'],masks=[4,6,14,15],order='ABCDBD',
        bass=[[0,n]*4 for n in [37,34,29,29]],
        pad=[[53,56,61],[53,58,61],[53,56,60],[53,56,60]]),
    'smalltown-boy': dict(title='Smalltown Boy',artist='Bronski Beat',bpm=135,lead=smalltown,
        presets=['SAW BASS','SAW PAD','FM PLUCK','80S'],masks=[1,3,7,15],order='ABCD',
        bass=[[n,n+12]*4 for n in [36,34,29]]+[[27,39]*3+[26,38]],
        pad=[[60,63,67],[58,62,65],[60,65,68],[58,63,67]]),
}

def plan(data):
    steps, events = [], []
    track, chapter = 1, 'start'
    piano = data['lead'] is children
    def cue(action,value=None,buttons=(),hold=None,knob=None,command=None,direction=1,**extra):
        step=dict(action=action,chapter=chapter,track=track,keys=buttons,**extra)
        if value is not None:step['value']=value
        if knob:step['knob']=knob
        if hold:step['hold']=hold
        if direction<0:step['direction']=-1
        steps.append(step)
        events.append(command or (action+(' '+str(value) if value is not None else '')))
    cue('start',buttons=['HOME'])
    cue('tempo',data['bpm'],knob='SELECT')
    def select(n,part):
        nonlocal track,chapter
        old,track,chapter=track,n,part
        cue('track',n,knob='ALGORITHM',direction=n-old)
        preset=data['presets'][n-1]
        backwards=piano and n==3
        cue('preset',preset,knob='PRESETS',direction=-1 if backwards else 1,
            command=('preset-back ' if backwards else 'preset ')+preset)
    def seq(row,div):
        cue('length',len(row),knob='KNOB 3',direction=len(row)-16)
        cue('div',div,hold='SEQ',knob='KNOB 2',direction=div-2)
    def write(notes,positions,page,pages,octave=0):
        pads=notes if track==4 else [n-[29,53,65][track-1]-12*octave for n in notes]
        context=dict(page=page,pages=pages,notes=notes)
        cue('note',buttons=[keys[k] for k in pads],simultaneous=len(notes)>1,
            command='note '+' '.join(map(str,pads)),**context)
        cue('write',buttons=positions,hold='SEQ',
            command='write '+str(page)+' '+' '.join(map(str,positions)),**context)
    def fill(row,octave=0):
        pages=(len(row)+15)//16
        for p in range(pages):
            if pages>1:cue('page',p+1,['N'+str(p+1)],'SEQ',page=p+1,pages=pages)
            lower=not piano and track==1 and p==1
            if lower:cue('oct',-1,['OCT−'],octave=-1)
            batches={}
            for pos,n in enumerate(row[p*16:p*16+16],1):
                if n and n!=-1:batches.setdefault(tuple(n if isinstance(n,list) else [n]),[]).append(pos)
            for pitches,positions in batches.items():write(list(pitches),positions,p+1,pages,-1 if lower else octave)
            if lower:cue('oct',1,['OCT+'],octave=0)
    def tweak(name,knob,base,target):
        cue('tweak',target,knob=f'KNOB {knob}',direction=target-base,
            command=f'tweak {knob} {base} {target}',name=name,base=base)
    def articulation(gate,row):
        cue('notes',buttons=['SEQ'])
        for i,n in enumerate(row[:-1]):
            if n>0 and row[i+1]==-1:
                length=1
                while i+length<len(row) and row[i+length]==-1:length+=1
                cue('cursor',i+1,knob='KNOB 1')
                cue('span',length,knob='KNOB 3',pos=i+1)
        cue('pattern',knob='SELECT')
        cue('gate',gate,knob='KNOB 4',direction=gate-64)
        cue('home',buttons=['HOME'])
    lead=sum(data['lead'],[])
    select(3,'lead')
    cue('oct',1,['OCT+'])
    seq(lead,1)
    fill(lead)
    cue('oct',-1,['OCT−'])
    chapter='sound'
    articulation(112 if piano else 56,lead)
    cue('fx',buttons=['FX'])
    if not piano:cue('chorus',30,knob='KNOB 2')
    cue('delay',39 if piano else 16,knob='KNOB 3',direction=1 if piano else -1)
    cue('reverb',43 if piano else 25,knob='KNOB 4',direction=1 if piano else -1)
    cue('home',buttons=['HOME'])
    select(1,'bass')
    if not piano:tweak('LEVEL',2,104,100)
    bass=sum(data['bass'],[])
    seq(bass,1)
    fill(bass)
    if not piano:
        cue('ops',buttons=['EDIT'])
        tweak('MIX',3,64,25)
        cue('mod',knob='SELECT')
        tweak('CUT',1,52,44)
        cue('env',buttons=['ENV'])
        tweak('DEC',2,60,75)
        tweak('SUS',3,60,11)
        cue('notes',buttons=['SEQ'])
        cue('pattern',knob='SELECT')
        tweak('GATE',4,64,114)
        cue('home',buttons=['HOME'])
    select(2,'pad')
    seq(data['pad'],7)
    cue('level',94,knob='KNOB 2',direction=-1)
    articulation(117,[])
    fill(data['pad'])
    select(4,'drums')
    drums={0:[1,5,9,13],6 if piano else 4:[5,13],7:[3,7,11,15]}
    for drum,positions in drums.items():write([drum],positions,1,1)
    chapter='live'
    mask=15
    for i,stage in enumerate(data['masks']):
        change=[j+1 for j in range(4) if (mask^stage)>>j&1]
        cue('mute',i,change,'GLO',command='mute '+' '.join(map(str,change)),mask=stage)
        cue('store',i,[i+5],'SAVE',command=f'store {i} {stage}',mask=stage)
        mask=stage
    if not piano:
        # Section D is saved with all four parts on. Return to T3 without
        # recalling its preset, which would erase the starting sound.
        track,chapter=3,'tuning'
        cue('track',3,knob='ALGORITHM',direction=-1,intro=True)
        cue('ops',buttons=['EDIT'])
        tweak('R4',4,3,1)
        cue('mod',knob='SELECT')
        tweak('IDX',1,70,32)
        tweak('MDEC',2,15,56)
        tweak('FB',3,0,9)
        cue('env',buttons=['ENV'])
        tweak('DEC',2,78,85)
        tweak('REL',4,54,83)
        cue('notes',buttons=['SEQ'])
        cue('pattern',knob='SELECT')
        tweak('GATE',4,56,108)
        cue('fx',buttons=['FX'])
        tweak('CHO',2,30,16)
        tweak('DLY',3,16,28)
        tweak('REV',4,25,47)
        cue('home',buttons=['HOME'])
        tweak('LEVEL',2,104,82)
    return steps,events

def verify(data,state):
    assert state['globals'][0]==data['bpm']
    for i,part in enumerate(['bass','pad','lead']):
        tr=state['tracks'][i]
        expected=data[part] if i==1 else sum(data[part],[])
        result=[s[:s[4]] if s[4]>1 else s[0] if s[4] else -1 if s[5]==1 else 0 for s in tr['pattern']]
        assert result==expected,(part,result,expected)
        assert tr['params'][29:31]==[len(expected),7 if i==1 else 1]
    if data['lead'] is smalltown:
        t=state['tracks'][0]
        assert (t['engine'],t['preset'])==(0,20)  # ANALOG / SAW BASS
        assert data['masks']==[1,3,7,15] and data['order']=='ABCD'
    clap=8 if data['lead'] is children else 4
    drums=[(1 if i%4==0 else 0)|(clap if i%8==4 else 0)|(16 if i%4==2 else 0) for i in range(16)]
    assert [s[0] for s in state['tracks'][3]['pattern']]==drums

def capture(slug,data,tmp):
    steps,events=plan(data)
    work=tmp/slug
    work.mkdir(exist_ok=True)
    records=events.copy()
    snapshot=next(i for i,s in enumerate(steps) if s['chapter']=='live')
    records.insert(snapshot,'snapshot')
    records.append('finish')
    subprocess.run([tmp/'study',work],input='\n'.join(records)+'\n',text=True,check=True)
    initial=json.loads((work/'state.json').read_text())
    verify(data,initial)
    final=work/'tuned.json'
    state=json.loads(final.read_text()) if slug=='smalltown-boy' else initial
    verify(data,state)
    assert all(len(tr['params'])==71 for tr in state['tracks'])
    tiles={}
    def add(name):
        tiles[name]=len(tiles)
        return tiles[name]
    for i,s in enumerate(steps):
        k=i+(i>=snapshot)
        if s['action']=='tweak':
            scope,param,name,display=(work/f'tweak{k}.txt').read_text().split()
            if scope=='global':s['global']=True
            params=state['globals'] if scope=='global' else state['tracks'][s['track']-1]['params']
            assert name==s['name'] and params[int(param)]==s['value'],(s,param,name,display)
            s.update(id=int(param),display=display)
        s['screen']=add(f'step{k}-0')
        if s['action'] in ('write','mute','store'):
            for n in range(len(s['keys'])):add(f'step{k}-{n+1}')
    if slug=='smalltown-boy':
        # The two files differ exclusively in the eleven demonstrated knobs.
        expected=json.loads((work/'state.json').read_text())
        for s in steps:
            if s['chapter']=='tuning' and s['action']=='tweak':
                assert s['track']==3 and not s.get('global')
                params=expected['tracks'][2]['params']
                assert params[s['id']]==s['base']
                params[s['id']]=s['value']
        assert state==expected
    mix=[add('mix'+str(15^mask)) for mask in range(16)]
    play=[add('play'+str(i)) for i in range(len(data['lead'])*8)]
    slow=[add('slow'+str(i)) for i in range(len(play))]
    solo={m:add('solo'+str(m)) for m in (1,2,4,8)}
    recall=[add('recall'+str(i)) for i in range(1,5)]
    intro=None
    if slug=='smalltown-boy':
        intro=[[[add(f'intro{speed}-{scene}-{n}') for n in range(len(play))]
                for scene in range(4)] for speed in range(2)]
        # A and B have no riff. Only C and D need new screens for the final playback.
        final_intro=[row[:2]+[[add(f'final{speed}-{scene}-{n}') for n in range(len(play))]
                     for scene in (2,3)] for speed,row in enumerate(intro)]
    atlas=Image.new('RGB',(240*12,240*((len(tiles)+11)//12)))
    for tile,j in tiles.items():
        with Image.open(work/(tile+'.ppm')) as im:atlas.paste(im,(240*(j%12),240*(j//12)))
    atlas.save(root/f'src/assets/{slug}-lcd.webp',lossless=True)
    public={k:data[k] for k in ('title','artist','bpm','presets','masks')}
    if intro:
        public.update(order=data['order'],intro=intro,finalIntro=final_intro)
    public.update(state,slug=slug,steps=steps,bars=len(data['lead']),mix=mix,play=play,slow=slow,solo=solo,recall=recall)
    (root/'src/data'/(slug+'-data.js')).write_text('// Generated by tools/studies.py\nconst study='+json.dumps(public,ensure_ascii=False,separators=(',',':'))+';\n')
    print(slug,len(steps),'gestures',len(tiles),'LCD frames')
    return initial,state

def export_song(slug,data,state,tmp,base=False):
    # Section mutes reproduce the four SAVE gestures. PLAY begins on A.
    raw=struct.pack('<50h',*state['globals'])
    for mask in data['masks']:
        for k,t in enumerate(state['tracks']):
            params=t['params'].copy()
            params[40]=0 if mask & (1<<k) else 1
            raw+=struct.pack('<2B71h',t['engine'],t['preset'],*params)
            raw+=bytes(n for s in t['pattern'] for n in s)
    order=data['order']
    raw+=bytes([len(order)])+bytes(n for char in order for n in ('ABCD'.index(char),len(data['lead'])))
    subprocess.run([tmp/'pack'],cwd=tmp,input=raw,check=True)
    write_song(tmp,slug,data['title'],order,base)

def write_song(tmp,slug,title,order,base=False,date='2026-12-21',working='0'):
    b64=lambda content:base64.b64encode(content).decode()
    objects=[]
    for i in [0,2,3,4,5]:
        chunk=(tmp/(working if i==0 else str(i-2))).read_bytes()
        objects.append(dict(id=i,len=len(chunk),crc=zlib.crc32(chunk),data=b64(chunk)))
    song=dict(format='sloop-song',version=1,name=title+(' - FM1 base' if base else ' - FM1 study'),firmware='2.8.5',
              date=date+'T00:00:00.000Z',order=b64((tmp/'order').read_bytes()),objects=objects)
    file=slug+'-base' if base else slug
    path=root/f'src/assets/{file}.sloopsong'
    path.write_text(json.dumps(song,indent=2)+'\n')
    subprocess.run(['node','tools/verify-song.js',src,path,str(len(order))],cwd=root,check=True)

def menu_clip(slug,tmp):
    subprocess.run(['node','tools/render-study.js',slug,tmp/'clip.pcm'],cwd=root,check=True)
    subprocess.run([sys.executable,'tools/encode-song.py',tmp/'clip.pcm',root/f'src/assets/menu-{slug}.mp3'],cwd=root,check=True)

def build_host(tmp,pack=False):
    harness=(src/'tests/ui_pages_test.c').read_text().replace(
        'static uint32_t arrangement_ready(void) { return 3; }',
        'static uint32_t occupied_sections = 0; static uint32_t arrangement_ready(void) { return occupied_sections; }')
    (tmp/'ui_pages_test.c').write_text(harness)
    cc=['cc','-O2','-fwrapv','-fno-strict-aliasing','-w','-DSTUDY_CAPTURE','-I'+str(tmp),
        '-Ibuild/gen','-Ifirmware/src','-Ifirmware/hal','-Itests']
    subprocess.run(cc+[root/'tools/dance.c','-lm','-o',tmp/'study'],cwd=src,check=True)
    if pack:
        subprocess.run(cc+[root/'tools/song.c','-lm','-o',tmp/'pack'],cwd=src,check=True)

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as folder:
        tmp=Path(folder)
        build_host(tmp,pack=True)
        for slug,data in scores.items():
            initial,state=capture(slug,data,tmp)
            if slug=='smalltown-boy':export_song(slug,data,initial,tmp,base=True)
            export_song(slug,data,state,tmp)
            menu_clip(slug,tmp)
