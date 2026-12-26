"""One step list for the browser and the SLOOP host simulator."""
from pathlib import Path
import struct
import base64, io, json, math, sys
from PIL import Image

dest=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1])
steps,events=[],[]
part='Prima di iniziare'
track=1
def add(title,text,hint,event,*keys,hold=None,knob=None,direction=1,**extra):
    steps.append(dict(title=title,text=text,hint=hint,track=track,chapter=part,
                      keys=keys,hold=hold,knob=knob,direction=direction,**extra))
    events.append(event)

def choose(number,chapter,preset,hint):
    global track,part
    prev,track,part=track,number,chapter
    add(f'{chapter} · T{track}',f'Gira [ALGORITHM] fino a **T{track}**.',hint,
        f'track {track}',knob='ALGORITHM',direction=1 if number>prev else -1)
    add(preset,f'Gira [PRESETS] fino a **{preset}**.',
        'Se il nome è già giusto, prosegui. Controlla la riga evidenziata sul display.',
        'preset '+preset,knob='PRESETS')

def eighths():
    add('Due battute in 16 passi','Tieni [SEQ] e gira [KNOB 2] a sinistra fino a **DIV 1/8**. Lascia [SEQ].',
        'Lascia STEPS a 16. Ogni battuta occupa otto tasti.','div 1',hold='SEQ',knob='KNOB 2',direction=-1)

def write(name,keys,hits,page=1,tip='',octave=0):
    keys=keys if isinstance(keys,list) else [keys]
    chord=len(keys)>1
    labels=' + '.join(f'[{k}]' for k in keys)
    text=f'Premi insieme {labels} e rilasciali.' if chord else f'Tocca {labels} e rilascialo.'
    raw=[(0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26)[k-1] for k in keys]
    midi=[53+n+12*octave-(24 if track==1 else 0) for n in raw]
    if track==4:midi=[{1:36,3:38,5:42,6:46}[k] for k in keys]
    add(name,text,tip or 'Conta i tasti bianchi dal primo a sinistra. Per ora scegli solo il suono.',
        'note '+' '.join(map(str,raw)),*keys,simultaneous=chord,pitches=midi)
    seq=' → '.join(f'[{k}]' for k in hits)
    hint='Tocca in ordine i tasti bianchi indicati. Un tocco per ogni passo.'
    if track==2:
        hint='Controlla PAGE 1/2.' if page==1 else 'Su PAGE 2/2 il tasto 1 vale 17. Segui i numeri fisici qui sotto.'
    add('Scrivi '+name,'Tieni [SEQ] e tocca '+seq+'. Lascia [SEQ].',hint,
        f'write {page} '+' '.join(map(str,hits)),*hits,hold='SEQ',pitches=midi)

def page(n):
    add(f'Pagina {n} di 2',f'Tieni [SEQ] e tocca [N{n}]. Lascia [SEQ].',
        'N indica un tasto nero. Conta da sinistra e verifica PAGE '+str(n)+'/2.',
        f'page {n}',f'N{n}',hold='SEQ')

add('Parti da un giro vuoto','Con il giro fermo, torna a **TRACKS** con [HOME] se serve.',
    'Salva il lavoro precedente. Parti in LOOP MODE con ottava 0 e sincronizzazione interna.','start','HOME')
add('Imposta il tempo','Gira [SELECT] fino a **120 BPM**.',
    'Per studiare puoi usare 90 BPM. La base e il lead hanno la stessa durata di due battute.','tempo 120',knob='SELECT')
choose(4,'Batteria','80S','Parti dalla traccia arancione. Lascia 16 passi a 1/16. La batteria si ripete ogni battuta.')
write('la cassa',1,[1,5,9,13],tip='Quattro colpi regolari. La cassa continua anche sotto il rullante.')
write('il rullante',3,[5,13],tip='Rispondi sul secondo e sul quarto movimento.')
write('il charleston chiuso',5,[1,3,5,7,9,11,13],tip='Otto colpi per battuta. Tieni libero il passo 15 per il suono aperto.')
write('il charleston aperto',6,[15],tip='L’ultimo colpo aperto anticipa la ripartenza.')
choose(1,'Basso','FM BASS','Su ogni battito alterna la nota grave e la stessa nota un’ottava sopra. Premi «Senti T1» per ascoltare il «pu-ba».')
eighths()
for j,(key,name) in enumerate([(3,'La'),(1,'Fa'),(6,'Re'),(2,'Sol')]):
    if name=='Re':
        add('Scendi per il Re','Tocca [OCT−] una volta e rilascialo.',
            'Con OCT a −1 puoi raggiungere il Re grave. Il La e il Fa già scritti restano uguali.','oct -1','OCT−')
    if name=='Sol':
        add('Torna all’ottava 0','Tocca [OCT+] una volta e rilascialo.',
            'Il Re resta memorizzato. Suona il Sol con OCT a 0 e lascia così la tastiera per il pizzicato.','oct 1','OCT+')
    octave=-1 if name=='Re' else 0
    start=4*j+1
    write(name+'1 · grave',key,[start,start+2],octave=octave,
          tip='Sul battere. Lascia OCT a '+('−1' if octave else '0')+'. Prima scegli la nota grave, poi scrivila sui passi dispari.')
    write(name+'2 · alto',key+7,[start+1,start+3],octave=octave,
          tip=f'Sul levare. Sali di sette tasti bianchi dal {key} al {key+7}. Lascia OCT invariato e completa i due passi pari.')
choose(2,'Pizzicato','FM PLUCK','È la parte a 0:12. La stessa traccia servirà più avanti per la risposta acuta.')
add('Due pagine da 16','Gira [KNOB 3] fino a **STEPS 32**.','Lascia DIV a 1/16. Ogni pagina dura una battuta.','length 32',knob='KNOB 3')
add('Regola il pizzicato','Gira [KNOB 2] fino a **LEVEL 70**.','Su T2 lascia OCT a 0. La prima nota è il La del tasto 10.','level 89',knob='KNOB 2',direction=-1)
page(1)
write('La4',10,[1,3,4,6],tip='Lascia vuoti il secondo e il quinto passo. Il pizzicato corre in sedicesimi.')
write('Sol4',9,[7])
write('Fa4',8,[9,10,11,12,13,15])
write('Mi4',7,[16])
page(2)
write('Re4',6,[1,3,4,7],2)
write('Fa4',8,[6,15],2)
write('Sol4',9,[9,10,11,12,13,16],2)
add('Ascolta il pizzicato','Premi [PLAY], poi ancora [PLAY] per fermarti.', 'Con «Senti T2» puoi controllare solo il pizzicato. Se vuoi conservarlo, salva ora il giro in una sezione libera.','start','PLAY',savePoint=True)
choose(3,'Lead 1','FAT LEAD','È il riff di 0:36. Suona una nota a ogni ottavo e stacca sempre le due uguali.')
eighths()
add('Scendi di un’ottava','Tocca [OCT−] una volta.','Per tutta la frase del primo lead lascia OCT a −1.','oct -1','OCT−')
add('Apri SEQ sul Lead 1','Su **T3 · FAT LEAD** tocca [SEQ] e rilascialo.',
    'Un tocco breve apre le pagine del sequencer. Lascia SEQ prima di girare le manopole.','notes','SEQ')
add('Cerca PATTERN','Gira [SELECT] fino a **PATTERN**.',
    'Se la pagina è già aperta, passa avanti. Lascia 16 passi e DIV 1/8.','pattern',knob='SELECT')
add('GATE al 55%','Gira [KNOB 4] fino a **GATE 55%**.',
    'Ascolta il doppio La con «Senti T3». Ogni nota dura poco più di mezzo passo. Regola il GATE di PATTERN sulla T3, lasciando invariata la T2.','gate 70',knob='KNOB 4')
add('Apri gli effetti','Tocca [FX] e rilascialo. Con [SELECT] cerca **FX 1/7** se serve.',
    'Regola solo il chorus.','effects','FX')
add('Allarga il suono','Gira [KNOB 2] fino a **CHO 30%**.',
    'Così le note del primo lead risaltano contro il basso.','chorus 38',knob='KNOB 2')
add('Torna alle tracce','Tocca [HOME].','Il primo lead parte sul La.','home','HOME')
write('La3',10,[1,2,4,7],octave=-1)
write('Do4',12,[3],octave=-1)
write('Fa3',8,[5,6,8,11],octave=-1)
write('Re3',6,[9,10,12],octave=-1)
write('Sol3',9,[13,14,16],octave=-1)
write('Si3',11,[15],octave=-1)
add('Ritorna a OCT 0','Tocca [OCT+] una volta.','Resta su T3. Con «Senti T3» controlla tutti e 16 gli attacchi. Se vuoi mantenere questo giro, salvalo in una sezione libera.','oct 1','OCT+',savePoint=True)
part='Lead 2'
track=2
add('Torna sul pizzicato','Gira [ALGORITHM] fino a **T2**.','Da 0:52 il secondo lead prende il posto del pizzicato. Per tenerli entrambi salva il giro prima di proseguire.','track 2',knob='ALGORITHM',direction=-1,savePoint=True)
page(1)
add('Libera solo T2','A musica ferma, controlla **T2** e tieni [REC] per circa due secondi. Poi rilascialo.',
    'Questo cancella il pizzicato nel giro di lavoro. Fallo solo dopo aver salvato la versione che vuoi tenere. Per annullare usa EDIT + OCT−.','wipe','REC')
add('Riduci a 16 passi','Gira [KNOB 3] fino a **STEPS 16**.','La T2 mantiene il suono FM PLUCK.','length 16',knob='KNOB 3',direction=-1)
eighths()
add('Sali di un’ottava','Tocca [OCT+] una volta.','Controlla OCT +1. La risposta acuta comincia dal La5.','oct 1','OCT+')
add('Ora puoi suonare','Tocca [HOME] per vedere **TRACKS**.',
    'Puoi registrare il secondo lead dal vivo con «Suona tu» oppure proseguire per inserirlo passo per passo.','home','HOME',fork=True)
write('La5',10,[1,2,4,13],tip='Stacca i primi due La. L’ultimo ritorna nella seconda battuta.',octave=1)
write('Do6',12,[3],tip='È la nota più alta. Una volta sola, sul terzo passo.',octave=1)
write('Sol5',9,[11,12,14],tip='Nella seconda battuta lascia vuoti il 9 e il 10. Entra sul passo 11.',octave=1)
part='Durate e finale'
add('Apri NOTES','Tocca [SEQ] e rilascialo. Se serve, torna a **NOTES** con [SELECT].',
    'Allunga le ultime note delle due frasi. Le altre restano separate.','notes','SEQ')
for pos,note in [(4,'La'),(14,'Sol')]:
    add('Cerca il passo '+str(pos),f'Gira [KNOB 1] fino a **{pos}/16** sotto NOTE.',
        f'Scegli il {note} alla fine della frase. Il cursore salta i passi vuoti.',f'cursor {pos}',knob='KNOB 1')
    add('Tieni il '+note,f'Sul passo **{pos}** gira [KNOB 3] fino a **LEN 2**.',
        f'La nota continua sul passo {pos+1}. Non ripremere il tasto.',f'sustain {pos}',knob='KNOB 3')
add('Torna alle tracce','Tocca [HOME].','Controlla le quattro tracce e assicurati che REC sia spento.','home','HOME')
add('Ripristina OCT 0','Tocca [OCT−] una volta.','La frase registrata resta acuta.','oct -1','OCT−')
add('Ascolta il risultato','Premi [PLAY] sull’FM-1. Premi di nuovo [PLAY] per fermarti.',
    'Confronta il tuo giro con la demo. A musica ferma puoi salvarlo in una sezione libera.','start','PLAY',finish=True)
# Keep the frame index aligned with the lesson even when capturing extra LCDs.
for s in steps:
    if s['chapter']=='Pizzicato' or s['title']=='Torna sul pizzicato' or (s['chapter']=='Lead 2' and s['title']=='Pagina 1 di 2'):s['pluck']=True
fork=next(i for i,s in enumerate(steps) if s.get('fork'))
if sys.argv[2]=='setup':
    (src/'events').write_text('\n'.join(events[:fork+1]+['ready']+events[fork+1:]+['verify_night'])+'\n')
    print(len(steps),'gesti')
else:
    data=json.loads((src/'state.json').read_text())
    for i,s in enumerate(steps):
        s['screen']='step'+str(i+(i>fork))+'-'
    unique,tiles={},{}
    for path in sorted(src.glob('*.ppm')):
        with Image.open(path) as im:
            tiles[path.stem]=unique.setdefault(im.convert('RGB').tobytes(),len(unique))
    for s in steps:
        assert s['screen']+'0' in tiles
    cols=10
    atlas=Image.new('RGB',(240*cols,240*math.ceil(len(unique)/cols)))
    for pixels,i in unique.items():
        atlas.paste(Image.frombytes('RGB',(240,240),pixels),(i%cols*240,i//cols*240))
    buf=io.BytesIO()
    atlas.save(buf,'WEBP',lossless=True)
    data.update(pluck=json.loads((src/'pluck.json').read_text()),steps=steps,tiles=tiles,cols=cols,src='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode())
    (dest/'src/data/night-data.js').write_text('// Generated by tools/night.py\nconst night='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
    print(len(unique),'schermate')
    # The exported score uses GM program approximations. The demo itself
    # renders the SLOOP state directly, including its presets and sends.
    def delta(v):
        assert v>=0
        bs=[v&127]
        while v>127:
            v>>=7
            bs.insert(0,128|(v&127))
        return bytes(bs)
    def chunk(name,events):
        block=b'\0\xff\x03'+delta(len(name))+name
        now=0
        for t,order,event in sorted(events):
            block+=delta(t-now)+event
            now=t
        block+=delta(3840-now)+b'\xff\x2f\0'
        return b'MTrk'+struct.pack('>I',len(block))+block
    midi=b'MThd'+struct.pack('>IHHH',6,1,5,480)
    midi+=chunk(b'Touch in the Night - FM-1',[
        (0,0,b'\xff\x51\x03'+round(60_000_000/120).to_bytes(3,'big')),
        (0,1,b'\xff\x58\x04\x04\x02\x18\x08'),(0,2,b'\xff\x59\x02\x00\x01')])
    for k,tr in enumerate(data['tracks']):
        channel=[0,1,2,9][k]
        events=[] if k==3 else [(0,-1,bytes([192+channel,[38,11,81][k]]))]
        pattern=tr['pattern']
        unit=120 if k==3 else 240
        for i,s in enumerate(pattern*(2 if k==3 else 1)):
            notes=s[:s[4]] if k!=3 else [pitch for lane,pitch in [(0,36),(2,38),(4,42),(5,46)] if s[0]&(1<<lane)]
            span=unit*2 if k==1 and i in (3,13) else round(unit*tr['params'][32]/128) if k==2 else unit//2
            for n in notes:
                events.append((i*unit,1,bytes([144+channel,n,75 if k==1 else 100])))
                events.append((i*unit+span,0,bytes([128+channel,n,0])))
        midi+=chunk([b'FM BASS',b'FM PLUCK',b'FAT LEAD',b'80S'][k],events)
    (dest/'src/assets/fm1-touch-in-the-night.mid').write_bytes(midi)
