"""One gesture list for the illustrated guide and SLOOP host verification."""
import json
from pathlib import Path
import sys
import base64
import io
import wave
import array
import struct
import math
from PIL import Image

dest=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1])
intro='--intro' in sys.argv
theme=intro or '--theme' in sys.argv
version='intro' if intro else 'tema' if theme else 'arpeggio'
score=[]
lead_gate=38  # PATTERN displays 30%. The sequencer uses 128 units per step.
# Long notes are edited separately on the NOTES page after step entry.
long_steps={1,5,9,13,17,21,25} if theme else set()
if intro:long_steps.add(27)
chapter='Inizio'
gestures=[]
events=[]
track=1
def add(title,text,hint,event,keys=(),hold=None,knob=None,direction=1,**kw):
    gestures.append(dict(title=title,text=text,hint=hint,keys=keys,hold=hold,knob=knob,direction=direction,track=track,chapter=chapter,**kw))
    events.append(event)

def choose(number,name,preset):
    global track,chapter
    chapter=name
    prev,track=track,number
    add(name+' · T'+str(track),f'Gira [ALGORITHM] fino a **T{track}**.',f'Controlla che la riga {track} sia selezionata in TRACKS.',f'track {number}',knob='ALGORITHM',direction=1 if number>prev else -1)
    add(preset,f'Con [PRESETS] scegli **{preset}**.', 'Se è già selezionato, passa avanti.','preset '+preset,knob='PRESETS')

def length(size,div,delta):
    add(f'{size} passi',f'Da TRACKS gira [KNOB 3] fino a **{size}** sotto STEPS.',
        'Due pagine da 16 tasti coprono quattro battute.' if size==32 else 'Userai quattro accordi, uno per battuta.',
        'length '+str(size),knob='KNOB 3',direction=1 if size==32 else -1)
    add('Durata dei passi',f'Tieni [SEQ] e gira [KNOB 2] fino a **{div}**. Lascia [SEQ].',
        'Controlla DIV in basso. '+('Ora ogni battuta occupa 8 passi.' if size==32 else 'Ogni passo durerà una battuta.'),
        'div '+str(delta),hold='SEQ',knob='KNOB 2',direction=1 if delta>0 else -1)

def bank(n):
    key='N'+str(n)
    add('Pagina '+str(n)+' di 2',f'Tieni [SEQ], tocca [{key}] e lascia [SEQ].',
        'Usa il '+('primo' if n==1 else 'secondo')+' tasto nero della fila alta. Controlla PAGE '+str(n)+'/2.',
        'page '+str(n),[key],hold='SEQ')

def raw(k):
    if isinstance(k,str):
        return [1,3,5,8,10,13,15,17,20,22,25][int(k[1:])-1]
    return [0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26][k-1]

def write(name,notes,steps,page=1):
    if not isinstance(notes,list):notes=[notes]
    chord=len(notes)>1
    labels=' + '.join('['+str(k)+']' for k in notes)
    row='Fila bassa da sinistra.' if not isinstance(notes[0],str) else 'Tasto nero numero '+notes[0][1:]+' della fila alta, da sinistra.'
    if chord:row='Premi i tre tasti insieme. N indica un tasto nero della fila alta.'
    desc=('Premi insieme '+labels+' e rilasciali.' if chord else 'Tocca '+labels+' e rilascialo.')
    context='Pagina '+str(page)+'/2 · ' if track in (1,3) else ''
    if track==3:
        for k in steps:
            pos=k+(page-1)*16
            pitch=53+raw(notes[0])+(0 if theme else 12)
            score.append(dict(step=pos, length=2 if pos in long_steps else 1, title=name,
                              key=notes[0], midi=pitch, gesture=len(gestures)))
    name=chapter+' · '+name
    add(name,desc,context+row,'note '+' '.join(str(raw(k)) for k in notes),notes,simultaneous=chord)
    seq=' → '.join(f'[{k}]' for k in steps)
    hint='Tocca i tasti bianchi in ordine.' if len(steps)>1 else 'Usa la fila in basso.'
    if page==2:hint='Sul display leggi '+', '.join(str(k+16) for k in steps)+'. Usa i numeri fisici qui sotto.'
    add(name,'Tieni [SEQ] e tocca '+seq+'. Lascia [SEQ].',context+hint,
        f'write {page} '+' '.join(str(k) for k in steps),steps,hold='SEQ')

add('Un giro nuovo','Parti da **TRACKS** con un giro vuoto e fermo. Se sei su un’altra pagina tocca [HOME].',
    'Salva prima il giro precedente. Per l’esempio tieni A per il giro base, D per l’arpeggio, B per il lead semplice e C per il completo.','start',['HOME'])
add('Tempo','Gira [SELECT] fino a **139 BPM**.','Usa LOOP MODE, sincronizzazione interna e ottava 0.','tempo 139',knob='SELECT')
choose(3,'Lead','FAT LEAD')
if theme:
    # Upper voice of the repeat in MIDI 25649, Spoor 1, bars 37-40.
    # The first statement (33-36) holds B over the A at step 28.
    length(32,'1/8',1)
    bank(1)
    write('Fa♯4','N6',[1,5,7])
    write('Re5',13,[8,16])
    write('Do♯5','N9',[9,13,15])
    bank(2)
    write('Si4',11,[1,5,7,9,11,13,15],2)
    write('La4',10,[8,14,16] if intro else [8,12,14,16],2)
    chapter='Durate lead'
    add('Apri NOTES','Tocca [SEQ] e rilascialo. Se necessario, con [SELECT] torna a **NOTES**.',
        f'Ora allunghi {len(long_steps)} note. Per ogni nota regola prima NOTE e poi LEN.','notes',['SEQ'])
    for pos in sorted(long_steps):
        if pos!=1:
            add('Cerca il passo '+str(pos),f'Gira [KNOB 1] fino a **{pos}/32** sotto NOTE.',
                'Segui il numero in alto a sinistra. Il cursore salta le code delle note lunghe.',
                'cursor '+str(pos),knob='KNOB 1')
        add('Allunga il passo '+str(pos),f'Sul passo **{pos}/32** gira [KNOB 3] di uno scatto a destra, fino a **LEN 2**.',
            'Se il cursore non è su 1/32, usa prima KNOB 1.' if pos==1 else 'La nota occupa due passi. Il secondo continua il suono senza un altro attacco.',
            'sustain '+str(pos),knob='KNOB 3')
    chapter='Stacco lead'
    add('Apri PATTERN','Con [SELECT] passa da **NOTES** a **PATTERN**.',
        'Se parti da TRACKS, scegli T3 con ALGORITHM e tocca SEQ. Se leggi già PATTERN, vai avanti.',
        'pattern',knob='SELECT')
    add('Separa i due Fa♯','Su **T3**, gira [KNOB 4] a sinistra fino a **GATE 30%**.',
        'Il Fa♯ del passo 5 continua sul 6. Un breve stacco fa sentire il nuovo Fa♯ al 7, prima del Re5 all’8.',
        f'gate {lead_gate}',knob='KNOB 4',direction=-1)
    add('Torna alle tracce','Tocca [HOME].','Il Si del passo 27 dura due passi. Nel tema completo al 28 suonerai un La.' if intro else 'Dal passo 27 al 32 lascia LEN 1. Sentirai tre volte Si–La. Premi Ascolta per sentire il lead.','home',['HOME'])
else:
    add('Alza di un’ottava','Tocca [OCT+] una volta.','Il motivo parte dal Re acuto. Non tenere premuto il tasto.','oct 1',['OCT+'])
    length(32,'1/8',1)
    bank(1)
    write('Re5',6,[2,4,6,8])
    write('Do♯5','N4',[10,12,14,16])
    write('La5',10,[3,11])
    write('Sol5',9,[5,13])
    write('Fa♯5','N6',[7,15])
    bank(2)
    write('Re5',6,[2,4,6,8,10,12,14,16],2)
    write('La5',10,[3,11],2)
    write('Sol5',9,[5,13],2)
    write('Fa♯5','N6',[7,15],2)
    add('Torna all’ottava 0','Tocca [OCT−] una volta.','Il lead già scritto resta acuto. Adesso puoi cambiare traccia.','oct -1',['OCT−'])
choose(4,'Batteria','909')
write('Cassa',1,[1,5,9,13])
write('Clap',4,[5,13])
write('Hi-hat',5,[3,7,11,15])
choose(1,'Basso','FM BASS')
length(32,'1/8',1)
bank(1)
write('Re2',6,[2,4,6,8])
write('Fa♯2','N6',[10,12,14,16])
bank(2)
write('Si1',4,[2,4,6,8],2)
write('Sol1',2,[10,12,14,16],2)
choose(2,'Pad','WARM PAD')
length(4,'1BAR',7)
add('Volume del pad','Da TRACKS gira [KNOB 2] a sinistra fino a **60** sotto LEVEL.',
    'Il pad resta dietro la melodia. Potrai regolarlo dal mixer.','level 77',knob='KNOB 2',direction=-1)
add('Apri il sequencer','Tocca [SEQ] e rilascialo.','Questa volta basta un tocco breve.','notes',['SEQ'])
add('Durata degli accordi','Con [SELECT] vai a **PATTERN**.','Se vedi già PATTERN, passa oltre.','pattern',knob='SELECT')
add('Allunga il pad','Gira [KNOB 4] fino a **90%** sotto GATE.','L’accordo dura quasi tutta la battuta.','gate 114',knob='KNOB 4')
add('Torna alle tracce','Tocca [HOME].','Controlla di essere su T2 con WARM PAD.','home',['HOME'])
write('Re maggiore',[6,'N6',10],[1])
write('Fa♯ maggiore',['N4','N6','N8'],[2])
write('Si minore',[4,6,'N6'],[3])
write('Sol maggiore',[2,4,6],[4])
chapter='Finale'
def store_section(letter):
    key=5+'ABCD'.index(letter)
    add('Salva in '+letter,
        f'A musica ferma, se **{letter} è libera**, tieni [SAVE], tocca [{key}] e lascia [SAVE]. Attendi **SAVED {letter}**.',
        'Se compare AGAIN lascia SAVE senza ripremere. Scegli una sezione libera e adatta i tasti di richiamo.',
        f'save {key-5}',[key],hold='SAVE',mix=12 if letter=='C' else 4)

if not theme or intro:
    add('Lascia solo il lead','Con tutte le tracce attive tieni [GLO] e tocca [1] → [2] → [4]. Poi lascia [GLO].',
        'La prima riga del mixer deve mostrare attiva solo T3. Le altre tracce restano programmate.',
        'mute 1 2 4',[1,2,4],hold='GLO',mix=4)
    store_section('B' if intro else 'D')
else:
    add('Lead e batteria','Con tutte le tracce attive tieni [GLO] e tocca [1] → [2]. Poi lascia [GLO].',
        'Restano attive T3 e T4. Il basso e il pad entreranno più avanti.',
        'mute 1 2',[1,2],hold='GLO',mix=12)
    store_section('C')

# Optional B-to-C tutorial. Start from the simple lead, already saved in B.
base_count=len(gestures)
if intro:
    chapter='Da B a C'
    track=3
    add('Scegli il lead','Da **TRACKS** gira [ALGORITHM] fino a **T3**.',
        'Parti dal giro semplice già salvato in B. Ferma la musica e lascia l’ottava a 0.','edit 3',knob='ALGORITHM')
    add('Apri il sequencer','Tocca [SEQ] e rilascialo.',
        'Correggi solo il finale della quarta battuta.','notes',['SEQ'])
    add('Apri NOTES','Con [SELECT] torna a **NOTES**.',
        'Se il display mostra già NOTES, vai avanti.','backnotes',knob='SELECT',direction=-1)
    add('Cerca il Si','Gira [KNOB 1] fino a **27/32** sotto NOTE.',
        'Il Si4 occupa due passi. Ora libererai il secondo.','cursor 27',knob='KNOB 1')
    add('Accorcia il Si','Gira [KNOB 3] di uno scatto a sinistra fino a **LEN 1**.',
        'Il passo 28 è ora libero per il La4.','shorten 27',knob='KNOB 3',direction=-1)
    add('Torna alle tracce','Tocca [HOME].','Controlla che T3 sia ancora selezionata.','home',['HOME'])
    bank(2)
    add('Scegli il La4','Tocca il tasto bianco [10] e lascialo.',
        'Conta da sinistra nella fila inferiore.','note '+str(raw(10)),[10])
    add('Aggiungi il La4','Tieni [SEQ], tocca solo il bianco [12] e lascia [SEQ].',
        'Pagina 2/2. Il tasto 12 corrisponde al passo 28. I La ai passi 24, 30 e 32 sono già presenti.','write 2 12',[12],hold='SEQ')
    add('Fai entrare la 909','Se T4 è spenta tieni [GLO], tocca [4] e lascia [GLO].',
        'Prima di salvare in C controlla che siano attive solo T3 e T4.',
        'mute 4',[4],hold='GLO',mix=12)
    store_section('C')

score.sort(key=lambda hit:hit['step'])

def write_midi(path):
    # Standard MIDI file, format 0. T3 on channel 3. No embedded samples.
    ppq=480
    def vlq(value):
        assert value>=0
        data=[value&127]
        while value>127:
            value>>=7
            data.insert(0,128|(value&127))
        return bytes(data)
    label=b"FM-1 T3 - "+version.title().encode()
    data=b'\0\xff\x03'+vlq(len(label))+label
    data+=b'\0\xff\x51\x03'+round(60_000_000/139).to_bytes(3,'big')
    data+=b'\0\xff\x58\x04\x04\x02\x18\x08' # 4/4
    data+=b'\0\xff\x59\x02\x02\x00' # D major
    tick=0
    for hit in score:
        at=(hit['step']-1)*ppq//2
        duration=hit['length']*ppq//2
        if theme:
            # SLOOP seq_step releases short notes after GATE. A final
            # tied step adds half a step to that value.
            units=lead_gate+(192 if hit['length']==2 else 0)
            duration=round(units*ppq/256)
        data+=vlq(at-tick)+bytes([0x92,hit['midi'],100])
        data+=vlq(duration)+bytes([0x82,hit['midi'],0])
        tick=at+duration
    data+=vlq(16*ppq-tick)+b'\xff\x2f\x00'
    path.write_bytes(b'MThd'+struct.pack('>IHHH',6,0,1,ppq)+b'MTrk'+struct.pack('>I',len(data))+data)

if sys.argv[2]=='setup':
    (src/'events').write_text('\n'.join(events)+'\n')
    print(base_count,'gesti e',len(events)-base_count,'passi per la variazione')
else:
    # Compact, lossless inline LCD tiles. Identical images share one tile.
    frames={};unique={}
    for path in sorted(src.glob('*.ppm')):
        with Image.open(path) as im:
            data=im.tobytes()
            frames[path.stem]=unique.setdefault(data,len(unique))
    print(len(unique),'LCD tiles')
    cols=12
    atlas=Image.new('RGB',(240*cols,240*math.ceil(len(unique)/cols)))
    for data,i in unique.items():
        atlas.paste(Image.frombytes('RGB',(240,240),data),(i%cols*240,i//cols*240))
    buf=io.BytesIO()
    atlas.save(buf,'WEBP',lossless=True)
    write_midi(dest/'src/assets'/f'fm1-{version}.mid')
    obj=dict(score=score,steps=gestures[:base_count],edits=gestures[base_count:],frames=frames,cols=cols,src='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode())
    name='intro' if intro else 'theme' if theme else 'dance'
    (dest/'src/data'/(name+'-data.js')).write_text('// Generated by tools/dance.py\nconst '+name+'Data='+json.dumps(obj,ensure_ascii=False,indent=2)+';\n')
    # Same PCM16 format as the beginner guide. No fetch required on file://.
    def read(name):
        with wave.open(str(src/(name+'.wav'))) as f:
            assert f.getparams()[:3]==(2,2,44100) and sys.byteorder=='little'
            data=array.array('h',f.readframes(f.getnframes()))
            assert 500<max(map(abs,data))<32767,name
            return data
    def save(name,clips):
        lines=['// Stereo PCM16, 44100 Hz. Generated from SLOOP by tools/dance.py.']
        for key,data in clips.items():
            lines.append('sloopAudio.sample("'+key+'","'+base64.b64encode(data.tobytes()).decode()+'");')
        (dest/'src/assets/audio'/(name+'.js')).write_text('\n'.join(lines)+'\n')
    clips={}
    for i in ([3] if theme else [1,2,3,4]):
        audio=read('track'+str(i))
        cycle=len(audio)//3
        assert cycle==2*round(44100*60*16/139)
        loop=audio[cycle:cycle*2]
        for j in range(-480,0):
            w=((-j-1)//2)/240
            loop[j]=round(loop[j]*w+audio[cycle+j]*(1-w))
        clips[name+str(i)]=loop
    if theme:
        save(name,clips)
        # Rehearse steps 21–32 then 1–4 at the original pitch. The final
        # F# resolves on the downbeat and has two more steps to ring out.
        slow=read('slow')
        eighth=2*44100*30//90
        assert len(slow)==3*32*eighth
        for suffix,first,last in [('start',0,8),('ending',20,36)]:
            sample=slow[(32+first)*eighth:(32+last)*eighth]
            for j in range(440):
                sample[j]=round(sample[j]*(j//2)/220)
                sample[-1-j]=round(sample[-1-j]*(j//2)/220)
            key=name+'-'+suffix
            save(key,{key:sample})
    else:
        save('arpeggio',{'dance3':clips.pop('dance3')})
        save('dance',clips)
    clips={}
    for i,event in enumerate(events):
        if not event.startswith('note '):continue
        samples=read('key'+str(i))
        for j in range(-1800,0):
            samples[j]=round(samples[j]*(((-j-1)//2)/900))
        clips[(name+'-key' if theme else 'touch')+str(i)]=samples
    save(name+'-keys' if theme else 'touch',clips)
