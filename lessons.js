const keyMotion = {hold:.55, period:.92, press:.29};
// I numeri dei tasti sono quelli della fila inferiore, contata da sinistra.
// Ogni riga è un gesto autonomo. Non si chiede mai di navigare con un tasto premuto.
const sections = [
  [i18n('Inizio'), 'sliders', 0],
  [i18n('Batteria'), 'drum', 1],
  [i18n('Basso'), 'wave', 5],
  [i18n('Lead synth'), 'keys', 8],
  [i18n('Salva'), 'save', 12]
];
function tap(text,...keys) { return {text, keys} }
function combo(text,hold,...keys) { return {text,hold,keys} }
function turn(text,knob,direction=1) { return {text,knob,direction,keys:[]} }
function choose(title, track, color, preset, hint) {
  return {
    title, track, preset, hint,
    cues: [
      turn(i18n('Gira [ALGORITHM] fino alla **traccia ')+track+i18n('**, quella ')+color+'.', 'ALGORITHM', track===1?-1:1),
      turn(i18n('Con [PRESETS] scegli **')+preset+i18n('** sul display.'), 'PRESETS')
    ]
  };
}
function write(title, track, key, sound, steps, hint) {
  return {
    title, track, key, sound, steps, hint,
    cues: [
      tap(i18n('Tocca il tasto [')+key+i18n('] e lascialo.'), key),
      combo(i18n('Tieni premuto [SEQ] e tocca ')+(steps.length>1?i18n('in ordine'):i18n('il tasto'))+'<span class="keys">'+steps.map(n=>'['+n+']').join(' → ')+i18n('</span>Poi lascia [SEQ].'),'SEQ',...steps)
    ]
  };
}
const lessons = [
  {
    title:i18n('Imposta il tempo'), track:1,
    hint:i18n('Parti con un loop vuoto e fermo. <button class="inline" data-fix="3">Come lo svuoto?</button>'),
    cues:[
      tap(i18n('Se non vedi **TRACKS**, tocca [HOME]. Altrimenti vai avanti.'), 'HOME'),
      turn(i18n('Gira [SELECT] fino a **120 BPM**.'), 'SELECT')
    ]
  },
  choose(i18n('Scegli la batteria'),4,i18n('arancione'),'808',i18n('Resta su TRACKS. Se il kit 808 è già selezionato, passa avanti.')),
  write(i18n('Aggiungi la cassa'),4,1,'KICK',[1,5,9,13],i18n('Conta i 16 tasti della fila in basso da sinistra. Puoi fare tutto con calma, senza premere REC.')),
  write(i18n('Aggiungi il clap'),4,4,'CLAP',[5,13],i18n('Il battito di mani si sovrappone alla cassa. Puoi usare gli stessi passi per più suoni.')),
  write(i18n('Aggiungi il charleston'),4,5,'HAT',[3,7,11,15],i18n('Il charleston suona tra un colpo di cassa e il successivo.')),
  choose(i18n('Scegli il basso'),1,i18n('blu'),'FM BASS',i18n('La batteria resta in memoria. Cambia traccia con SEQ rilasciato.')),
  write(i18n('Basso in La'),1,10,'A2',[3,7,11],i18n('Il tasto 10 suona un La basso. Inseriscilo tre volte, con calma.')),
  write(i18n('Chiudi con il Sol'),1,9,'G2',[15],i18n('Scendi di un tasto per l’ultima nota del basso.')),
  choose(i18n('Scegli il lead'),3,i18n('gialla'),'FAT LEAD',i18n('Sulla traccia 3 scriverai la melodia. La traccia 2 resta libera. <a class="inline" href="lead.html">Prova il suono e gli effetti</a>')),
  write(i18n('Inizia con il Do'),3,12,'C5',[4,12],i18n('Scegli il Do acuto e fallo suonare due volte.')),
  write(i18n('Sali al Mi'),3,14,'E5',[6],i18n('Aggiungi una nota più alta dopo il primo Do.')),
  write(i18n('Torna al La'),3,10,'A4',[14],i18n('È lo stesso tasto del basso, ma qui suona due ottave più in alto.')),
  {
    title:i18n('Ascolta il giro'), track:3, hint:i18n('Sulla tua FM-1 ora sentirai batteria, basso e lead insieme. Il giro si ripete ogni due secondi.'),
    cues:[
      tap(i18n('Premi [PLAY/STOP] una volta e ascolta qualche giro.'), 'PLAY'),
      tap(i18n('Premi di nuovo [PLAY/STOP] per fermarti.'), 'PLAY')
    ]
  },
  {
    title:i18n('Salva il loop'), track:3, hint:i18n('Se leggi AGAIN, lascia SAVE e scegli una sezione libera. <button class="inline" data-fix="3">Come inizio un nuovo loop?</button>'),
    cues:[
      combo(i18n('A musica ferma, tieni [SAVE] e tocca [5] per salvare in **A**. Lascia [SAVE].'),'SAVE',5),
      {text:i18n('Controlla che appaia **SAVED A**. Se A è occupata, tieni [SAVE] e scegli [6], [7] o [8] per B, C o D. Poi lascia [SAVE].'),keys:[],check:true}
    ]
  }
];
const fixes = [
  {
    title:i18n('Annulla l’ultima modifica'), icon:'undo', track:3,
    hint:i18n('Puoi annullare una sola modifica. I passi inseriti senza lasciare SEQ vengono tolti insieme.'),
    cues:[
      combo(i18n('Tieni [EDIT], tocca [OCT−] e lascia tutto.'), 'EDIT','OCT−'),
      combo(i18n('Solo se vuoi **ripristinarla**, tieni [EDIT], tocca [OCT+] e lascia tutto.'), 'EDIT','OCT+')
    ]
  },
  {
    title:i18n('Togli un colpo o una nota'), icon:'erase', track:4, sound:'KICK',key:1, steps:[9],
    hint:i18n('Esempio per la cassa al passo 9. Su basso o lead salta la scelta del suono.'),
    cues:[
      turn(i18n('Con [ALGORITHM] scegli la traccia da correggere.'), 'ALGORITHM'),
      tap(i18n('Solo per la batteria, tocca e lascia il suono da togliere, qui [1].'),1),
      combo(i18n('Tieni [SEQ] e tocca il passo acceso da spegnere, qui [9]. Poi lascia [SEQ].'),'SEQ',9)
    ]
  },
  {
    title:i18n('Svuota una traccia'), icon:'trash', track:4,
    hint:i18n('Le altre tracce restano intatte. Se cambi idea, lascia REC prima che il cerchio sia pieno.'),
    cues:[
      turn(i18n('Da **TRACKS**, scegli con [ALGORITHM] la traccia da svuotare.'), 'ALGORITHM'),
      combo(i18n('Tieni [REC] per circa **2 secondi**. Quando il cerchio è pieno e leggi **CLEARED**, lascia [REC].'),'REC')
    ]
  },
  {
    title:i18n('Azzera tutto il loop'), icon:'reset', track:3,
    hint:i18n('Con <b>SAVED A</b> il giro resta in A. Se hai solo il salvataggio automatico, salva prima in una sezione libera.'),
    cues:[
      tap(i18n('Ferma il loop. Da **TRACKS** tocca [ENV], poi [SAVE].'),'ENV','SAVE'),
      turn(i18n('Gira [SELECT] a destra fino a **TOOLS**.'), 'SELECT'),
      turn(i18n('Per **NEW**, gira [KNOB 4] a destra di **due scatti** entro 1,5 secondi.'), 'KNOB 4'),
      tap(i18n('Leggi **NEW LOOP, A-D KEPT** e tocca [HOME]. Riparti a **90 BPM**.'), 'HOME')
    ]
  }
];
const voiceNames = {1:i18n('Basso'),3:i18n('Lead synth'),4:i18n('Batteria')};
const patterns = [4,1,3].map(track => {
  const values = Array.from({length:16},()=>[]);
  lessons.filter(s=>s.track===track && s.steps).forEach(s=>s.steps.forEach(n=>values[n-1].push(s.sound)));
  return {track, values};
});
