"""Instrumental FM-1 study of Silent Circle's Crash Version. All four voices
are synthesized from note events. No backing track or vocal melody is used.
"""
import base64, json, struct, subprocess, sys, tempfile, zlib
from pathlib import Path

root=Path(__file__).resolve().parents[1]
assets=root/'src/assets'
source=Path(sys.argv[1]).resolve()
base=json.loads((root/'src/data/night-data.js').read_text().split('const night=',1)[1].strip().rstrip(';'))
bpm=120
bars=165
assert base['globals'][0]==bpm

# The four reference entries are on the downbeats of bars 7, 15, 19 and 27.
sections=[
 (1,'A','Apertura','Crash e batteria. Al sesto giro prepara il La del pizzicato sul tasto 10.'),
 (7,'B','Pizzicato','T2 · FM PLUCK, OCT 0. Le note brevi del pizzicato occupano due pagine da 16 passi.'),
 (15,'B','Basso','T1 · FM BASS. Alterna la nota grave sul battere e l’ottava alta sul levare. Il pizzicato continua.'),
 (19,'C','Lead 1','T3 · FAT LEAD, OCT −1. Tocca SEQ, vai a PATTERN con SELECT e porta GATE al 55% con KNOB 4.'),
 (27,'D','Lead 2','T2 · FM PLUCK, OCT +1. Rispondi con La La Do La, poi Sol Sol La Sol. Sotto continua il primo lead.'),
 (35,'C','Base 1','Spazio per la voce. Restano il basso in ottave e la batteria, con brevi risposte di synth.'),
 (51,'C','Salita','Due battute di Fa e due di Sol. Il basso resta in ottave mentre si prepara il rientro.'),
 (55,'D','Ritornello 1','Suona solo le frasi strumentali. Segui i cambi della fondamentale sul basso.'),
 (71,'B','Ripresa','Ritorna il pizzicato in sedicesimi. Il basso riparte in ottavi.'),
 (77,'C','Riff e risposta','Il primo lead apre il giro. La seconda voce acuta risponde quattro battute dopo.'),
 (85,'C','Base 2','Rientra il basso da solo con la batteria. Aspetta la risposta alta alla fine della frase.'),
 (101,'C','Salita 2','Sposta il basso dal Fa al Sol. Lascia libero il posto del canto.'),
 (105,'D','Ritornello 2','Alterna una battuta piena e le pause del secondo lead.'),
 (113,'B','Stacco','Si toglie il basso. Il pizzicato e la batteria preparano il rientro.'),
 (125,'C','Strumentale','Ascolta il giro grave, poi torna al primo lead senza seguire la linea cantata.'),
 (139,'D','Due lead','T3 tiene il riff in ottavi mentre T2 risponde nel registro acuto. Prova a spegnere una delle due tracce.'),
 (155,'D','Coda','Ripeti la risposta alta. Poi lascia il primo lead, la batteria e un La finale.')
]
def timeline(rows):
    return [dict(start=n-1,bars=(rows[i+1][0] if i+1<len(rows) else bars+1)-n,slot=slot,title=title,hint=hint)
            for i,(n,slot,title,hint) in enumerate(rows)]
parts=timeline(sections)
# The arranger resets even two consecutive B entries. B has four bars
# without bass followed by four bars with bass. B4 + B8 gives 8 + 4.
order=timeline([(i,slot,name,'') for i,slot,name in [
 (1,'A','Apertura'),(7,'B','Pizzicato'),(11,'B','Entra il basso'),(19,'C','Lead 1'),
 (27,'D','Lead 2'),(35,'C','Base 1'),(51,'D','Risposta 1'),(67,'B','Ripresa'),
 (75,'C','Riff'),(81,'D','Due lead'),(85,'C','Base 2'),(101,'D','Risposta 2'),
 (113,'B','Stacco'),(121,'C','Strumentale'),(139,'D','Finale'),(163,'A','Coda')]])
roots={'A':33,'F':29,'D':26,'G':31,'E':28}
riff={'A':[57,57,60,57],'F':[53,53,57,53],'D':[50,50,53,50],
      'G':[55,55,59,55],'E':[52,52,55,52]}
def read_line(track):
    return [s[0] if s[4] else -1 if s[5]==1 else 0 for s in base['tracks'][track]['pattern']]
response=read_line(1)
assert response==[81,81,84,81,-1,0,0,0,0,0,79,79,81,79,-1,0]
def bar(pair,mode,beat=0):
    # T2 switches from the sixteenth-note pluck to the high answer.
    # Long notes are represented by ties on the shared web grid.
    b=[roots[c]+up for c in pair for up in (0,12,0,12)] if mode not in ('drums','pluck') else [0]*8
    l=[v for c in pair for v in riff[c]] if mode in ('one','both') else [0]*8
    k=[0]*16
    if mode in ('pluck','bass'):
        k=base['pluck'][beat*16:beat*16+16]
    if mode in ('both','answer'):
        for i,v in enumerate(response[beat*8:beat*8+8]):
            k[2*i]=v
            if v==-1:k[2*i-1]=k[2*i+1]=-1
    d=[(1 if j%4==0 else 0)|(4 if j%8==4 else 0)|(32 if j==14 else 16 if j%2==0 else 0) for j in range(16)]
    return dict(b=b,k=k,l=l,d=d,h=pair,voice=mode)
def pattern(mode,i):
    return bar(['AF','DG'][i%2],mode,i%2)
def arrange(n):
    i=(n-1)%2
    mode='drums' if n<7 else 'pluck' if n<15 else 'bass' if n<19 else 'one' if n<27 else 'both'
    h=['AF','DG'][i]
    if 35<=n<=70 or 85<=n<=112:
        j=n-(35 if n<85 else 85)
        if j<16:
            mode='answer' if j%8>=6 else 'one' if j%8 in (2,3) else 'base'
        elif j<20:
            h='FF' if j<18 else 'GG'
            mode='one'
        else:
            if j in (23,):h='DA'
            elif 24<=j<=30:h=['FD','GA'][i]
            mode='both' if j in (20,21,32,33) else 'one' if j%4<2 else 'base'
    elif 71<=n<77:mode='bass'
    elif 77<=n<81:mode='one'
    elif 113<=n<125:mode='pluck' if n<121 else 'bass'
    elif 125<=n<139:
        if n<129:h=['FD','GA'][i]
        mode='one' if n<129 or n>=135 else 'both'
    elif n>=139:
        mode='both' if n<159 and n%8 not in (5,6) else 'one' if n<163 else 'base'
    r=bar(h,mode,i)
    if n<=2:r['d']=[2048 if n==1 else 0]+[0]*15
    elif n<=6:r['d']=[1 if j%4==0 else 16 if j%4==2 else 0 for j in range(16)]
    elif n<15:r['d']=[1 if j%4==0 else 16 if j%4==2 else 0 for j in range(16)]
    if n in (7,15,19,27,35,55,71,85,105,113,125,139,155):r['d'][0]|=2048
    if n in (2,6,14,18,26,34,50,54,70,76,84,100,104,112,124,138,154,164):
        r['d'][12:]=[21,1024,512,4]
    if n==165:r.update(b=[33,-1,-1,-1,-1,-1,0,0],h='AA',d=[2049]+[0]*15)
    return r
full=[arrange(n) for n in range(1,bars+1)]
slots={'A':[pattern('drums',0)],'B':[pattern('pluck' if i<4 else 'bass',i) for i in range(8)],
       'C':[pattern('one',i) for i in range(2)],'D':[pattern('both',i) for i in range(2)]}
compact=[slots[p['slot']][i%len(slots[p['slot']])] for p in order for i in range(p['bars'])]
assert len(full)==len(compact)==bars
assert read_line(0)==slots['D'][0]['b']+slots['D'][1]['b']
assert read_line(2)==slots['D'][0]['l']+slots['D'][1]['l']
for timeline in (compact,full):
    for test,start in [(lambda r:r['voice']=='pluck',7),(lambda r:any(r['b']),15),
                       (lambda r:any(r['l']),19),(lambda r:max(r['k'])>=79,27)]:
        assert next(i for i,row in enumerate(timeline,1) if test(row))==start
    for row in timeline:
        if all(n>0 for n in row['b']):
            assert all(high==low+12 for low,high in zip(row['b'][::2],row['b'][1::2]))
(root/'src/data/song-data.js').write_text('// Generated by tools/song.py\nconst touchSong='+json.dumps(
    dict(parts=parts,order=order,slots=slots,full=full),ensure_ascii=False,separators=(',',':'))+';\n')

def vlq(n):
    assert n>=0
    data=[n&127]
    while n>127:
        n>>=7;data.insert(0,(n&127)|128)
    return bytes(data)
def chunk(name,events):
    data=b'\0\xff\x03'+vlq(len(name))+name
    pos=0
    for t,order,e in sorted(events):
        data+=vlq(t-pos)+e;pos=t
    data+=vlq(bars*1920-pos)+b'\xff\x2f\0'
    return b'MTrk'+struct.pack('>I',len(data))+data
def midi(song):
    events=[(0,-1,b'\xff\x51\x03'+round(60_000_000/bpm).to_bytes(3,'big')),
            (0,-1,b'\xff\x58\x04\x04\x02\x18\x08'),(0,-1,b'\xff\x59\x02\x00\x01')]
    for p in parts:
        marker=p['title'].encode('utf-8')
        events.append((p['start']*1920,0,b'\xff\x06'+vlq(len(marker))+marker))
    data=b'MThd'+struct.pack('>IHHH',6,1,5,480)+chunk(b'Touch in the Night - FM-1',events)
    for k,j in enumerate('bkld'):
        ch=[0,1,2,9][k]
        events=[] if k==3 else [(0,-1,bytes([192+ch,[38,11,81][k]]))]
        values=[x for bar in song for x in bar[j]]
        unit=1920//len(song[0][j])
        for i,v in enumerate(values):
            if not v or v==-1:continue
            if j=='d':notes=[n for l,n in enumerate([36,35,38,39,42,46,44,37,40,43,48,49,51,70,63,56]) if v&(1<<l)]
            else:notes=[v]
            length=1
            while i+length<len(values) and values[i+length]==-1:length+=1
            for n in notes:
                dur=unit*length if length>1 else unit if j=='k' and v>=79 else round(unit*base['tracks'][2]['params'][32]/128) if j=='l' else unit//2
                events.append((i*unit,1,bytes([144+ch,n,[96,70,105,100][k]])))
                events.append((i*unit+dur,0,bytes([128+ch,n,0])))
        data+=chunk([b'FM BASS',b'FM PLUCK',b'FAT LEAD',b'80S'][k],events)
    return data
(assets/'fm1-touch-completo.mid').write_bytes(midi(full))

# Use SLOOP's own project serialization and run its complete song clock.
def encode(x,j):
    if j=='d':return [x&255,x>>8]+[0]*8
    if not x or x==-1:return [0]*5+[1 if x==-1 else 2]+[0]*4
    notes=[x]
    return notes+[0]*(4-len(notes))+[len(notes),0,0,100,0,0]
def section_bytes(group,slot):
    data=b''
    for j,tr in zip('bkld',base['tracks']):
        eighth=j in ('b','l') or (j=='k' and slot=='D')
        pattern=[x for bar in group for x in bar[j]]
        if j=='k' and eighth:pattern=pattern[::2]
        if j=='d':pattern=pattern[:16]
        if slot=='B' and j!='b':pattern=pattern[:32 if j=='k' else 16]
        params=tr['params'].copy()
        params[29:31]=[len(pattern),1 if eighth else 2]
        assert len(pattern)<=64 and len(params)==71
        data+=bytes([tr['engine'],tr['preset']])+struct.pack('<71h',*params)
        data+=bytes(y for x in pattern for y in encode(x,j))
    return data
def b64(x):return base64.b64encode(x).decode()
with tempfile.TemporaryDirectory(dir=root) as temp:
    tmp=Path(temp)
    raw=struct.pack('<50h',*base['globals'])+b''.join(section_bytes(v,k) for k,v in slots.items())
    raw+=bytes([len(order)])+bytes(v for p in order for v in ['ABCD'.index(p['slot']),p['bars']])
    subprocess.run(['cc','-O2','-w','-fwrapv','-fno-strict-aliasing','-Ibuild/gen','-Ifirmware/src','-Itests',str(root/'tools/song.c'),'-lm','-o',str(tmp/'test')],cwd=source,check=True)
    subprocess.run([tmp/'test'],cwd=tmp,input=raw,check=True)
    order_data=(tmp/'order').read_bytes()
    assert len(order_data)==36
    items=[]
    for i in [0,2,3,4,5]:
        data=(tmp/str(max(0,i-2))).read_bytes()
        items.append(dict(id=i,len=len(data),crc=zlib.crc32(data),data=b64(data)))
    file=dict(format='sloop-song',version=1,name='Touch in the Night - Crash FM1',firmware='2.8.5',
              date='2026-12-16T00:00:00.000Z',order=b64(order_data),objects=items)
    (assets/'touch-in-the-night.sloopsong').write_text(json.dumps(file,indent=2)+'\n')
    # The standard test UI exposes only two occupied slots. In this build
    # the exported A-D are all populated, so the LCD should show all four.
    from PIL import Image
    from io import BytesIO
    harness=(source/'tests/ui_pages_test.c').read_text()
    harness=harness.replace('project_used(uint32_t i) { return i < 2; }','project_used(uint32_t i) { return i < 4; }')
    harness=harness.replace('arrangement_ready(void) { return 3; }','arrangement_ready(void) { return 15; }')
    (tmp/'ui_pages_test.c').write_text(harness)
    subprocess.run(['cc','-O1','-w','-fwrapv','-fno-strict-aliasing','-I'+str(tmp),'-Ibuild/gen','-Ifirmware/src','-Ifirmware/hal','-Itests',str(root/'tools/song-display.c'),'-lm','-o',str(tmp/'display')],cwd=source,check=True)
    subprocess.run([tmp/'display',tmp],input=order_data,check=True)
    atlas=Image.new('RGB',(240*5,240*4))
    for k in range(len(order)):
        with Image.open(tmp/f'order{k}.ppm') as im:atlas.paste(im,(240*(k%5),240*(k//5)))
    stream=BytesIO()
    atlas.save(stream,'WEBP',lossless=True)
    with (root/'src/data/song-data.js').open('a') as f:f.write('touchSong.lcd="data:image/webp;base64,'+b64(stream.getvalue())+'";\n')
