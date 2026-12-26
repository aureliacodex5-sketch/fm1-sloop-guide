'use strict';
// Choices point to another check, never to an action on the instrument.
const faqSteps=(()=>{
  const check=(title,cue,screen,question,answers,hint='',link=null)=>({title,cue,screen,question,answers,hint,link});
  const end=(title,text,screen,link,solved=false)=>({...check(title,tap(text),screen,'',{},'',link),solved});
  const hold=(text,button)=>combo(text,button);
  const links={
    mix:[i18n('Prova il mixer'),'live.html#tracce'],save:[i18n('Esporta una copia'),'live.html#salva-file'],
    file:[i18n('Carica un file passo per passo'),'live.html#carica-file'],load:[i18n('Prova il richiamo'),'live.html#carica'],
    record:[i18n('Prova a registrare'),'night-intro.html#prova'],undo:[i18n('Ripassa Annulla'),'base.html#passo-1-aiuto-1-1'],
    led:[i18n('Guarda LIGHTS'),'base.html?schermate=menu&schermo=menu1'],
    clock:[i18n('Guarda SYSTEM'),'base.html?schermate=mix&schermo=system'],
    gate:[i18n('Ascolta il Lead 1'),'night-intro.html#passo-59'],fx:[i18n('Confronta gli effetti'),'avanzato.html'],
    start:[i18n('Crea il primo loop'),'base.html'],sections:[i18n('Prova le sezioni'),'live.html#sezioni'],
    about:[i18n('Trova la versione'),'base.html?schermate=menu&schermo=about']
  };
  const tracks={},solos={},slots={};
  for(let n=1;n<=4;n++){
    tracks['T'+n]='t'+n;
    solos['SOLO '+n]='solo'+n;
    const letter='ABCD'[n-1];
    slots[letter]='carica'+letter;
  }
  const steps={
    audio:check(i18n('Da dove aspetti il suono?'),tap(i18n('L’FM-1 e la guida hanno volumi separati. Scegli quale vuoi controllare.')),'tracks',
      i18n('Dove c’è silenzio?'),{'Sull’FM-1':'master','Nella guida':'browser'}),
    browser:check(i18n('Prova l’audio della guida'),tap(i18n('Tieni basso il volume del telefono o del computer. Premi il pulsante di prova qui sotto.')),'tracks',
      i18n('Senti due colpi di cassa?'),{'Sì, li sento':'browserOk','No, silenzio':'uscitaWeb'},i18n('Il test riproduce un campione della lezione base.')),
    browserOk:end(i18n('Il browser suona'),i18n('Torna alla lezione. Se vedi l’altoparlante barrato, toccalo per riattivare i suoni. Poi avvia la demo.'),'tracks',links.start,true),
    uscitaWeb:end(i18n('Controlla l’uscita audio'),i18n('Riattiva l’audio della scheda e alza poco alla volta il volume multimediale. Verifica se l’audio sta uscendo da cuffie Bluetooth. Poi torna indietro e riprova.'),'tracks'),
    master:check(i18n('Alza appena il volume'),turn(i18n('Parti con [MASTER] basso. Giralo un poco a destra. Se usi le cuffie, controlla il connettore prima di indossarle.'),'MASTER'),'tracks',
      i18n('Cosa vedi su REC?'),{'È spento':'nota','È acceso o lampeggia':'stopAudio'}),
    stopAudio:check(i18n('Esci dalla registrazione'),tap(i18n('Se [REC] è acceso o lampeggia, toccalo e rilascialo subito.'),'REC'),'off',
      i18n('REC si è spento?'),{'Sì':'nota','No':'assistenza'},i18n('Tenere premuto REC può cancellare la traccia.')),
    nota:check(i18n('Prova un tasto bianco'),tap(i18n('Vai su **TRACKS**. Se sei già lì, lascia [HOME] libero. Tocca il primo tasto bianco a sinistra [1].'),1),'key',
      i18n('Cosa senti?'),{'Una nota, ma il giro tace':'play','Ancora niente':'cuffie','Ora sento tutto':'audioOk'},i18n('Se vedi LOCK, tocca HOME per uscire prima della prova.')),
    cuffie:check(i18n('Controlla l’uscita'),tap(i18n('Abbassa [MASTER]. Prova un paio di cuffie funzionanti nell’uscita audio. Rialza poco il volume e riprova [1].'),1),'key',
      i18n('La nota si sente in cuffia?'),{'Sì':'soloCuffie','No, controllo il mixer':'traccia'}),
    soloCuffie:end(i18n('Il segnale arriva alle cuffie'),i18n('Abbassa MASTER e scollega le cuffie. Per casse esterne controlla il cavo, il volume e l’ingresso selezionato. Riprova lo stesso tasto.'),'key'),
    audioOk:end(i18n('L’audio è tornato'),i18n('Regola [MASTER] al volume che ti serve. Se sparisce solo una parte, controlla il mixer con [GLO].'),'tracks',links.mix,true),

    traccia:check(i18n('Trova la traccia muta'),tap(i18n('Su **TRACKS** leggi i numeri a sinistra. Nel nostro esempio il basso è T1, il Lead 2 è T2, il Lead 1 è T3 e la batteria è T4.')),'tracks',
      i18n('Quale traccia manca?'),tracks,i18n('Usa il numero del tuo FM-1, anche se il suono è diverso.')),
    solo:check(i18n('Cerca un SOLO bianco'),hold(i18n('Tieni [GLO] e guarda la seconda fila sul display. Una casella **bianca** lascia suonare solo le tracce in SOLO. Poi rilascia.'),'GLO'),'solo1',
      i18n('Quale SOLO è bianco?'),{...solos,'Nessuno':'livello'},i18n('Qui vedi SOLO 1 come esempio. Scegli quello che vedi sul tuo strumento.')),
    passi:check(i18n('Ci sono note nel giro?'),tap(i18n('Da **TRACKS** guarda la riga della traccia. I segni colorati indicano i passi scritti. Prova anche un tasto bianco con REC spento.')),'tracks',
      i18n('La riga è vuota?'),{'Sì, è vuota':'vuota','No, vedo le note':'assistenza'},i18n('In Touch in the Night la sezione A contiene solo la batteria. Entrambi i lead sono in D.')),
    vuota:check(i18n('Cerca le note mancanti'),tap(i18n('Se avevi già suonato questa parte, evita nuove modifiche finché non hai provato a recuperarla.')),'tracks',
      i18n('Dove erano le note?'),{'Le ho appena cancellate':'recupero','In un altro giro':'salvataggio','Devo ancora inserirle':'inizia'}),
    mixOk:end(i18n('La traccia si sente'),i18n('Lascia [GLO]. Per ritrovare questo mix in una sezione, salvalo dopo aver controllato quali posti sono liberi.'),'mix',[i18n('Salva il giro'),'live.html#salva'],true),

    play:check(i18n('Controlla REC'),tap(i18n('Guarda [REC] prima di premere PLAY. Se lampeggia, l’FM-1 è pronto a registrare. Se è fisso, sta registrando.')),'armed',
      i18n('REC è acceso o lampeggia?'),{'Sì':'stopRec','No, è spento':'avvia'},i18n('Sul display di esempio vedi REC READY.')),
    stopRec:check(i18n('Termina la registrazione'),tap(i18n('Tocca e rilascia [REC] una volta. Se stavi suonando liberamente, questo chiude il giro.'),'REC'),'off',
      i18n('Adesso REC è spento?'),{'Sì':'avvia','No':'assistenza'},i18n('Evita di tenerlo premuto. Una pressione lunga cancella la traccia.')),
    avvia:check(i18n('Guarda il contatore'),tap(i18n('Se il contatore è fermo, premi [PLAY] una volta. Segui i numeri in alto sul display per due secondi.'),'PLAY'),'play0',
      i18n('Cosa succede?'),{'Parte e suona':'playOk','Scorre in silenzio':'traccia','Leggo EMPTY SECTION':'modo','Resta fermo':'clock'}),
    modo:check(i18n('Controlla la modalità'),tap(i18n('A musica ferma, da **TRACKS** tocca [SAVE] e rilascialo. Nella pagina SONG leggi la modalità in alto.'),'SAVE'),'song',
      i18n('Quale modalità leggi?'),{'SONG MODE':'loop','LOOP MODE':'riprova'},i18n('Se la scaletta richiama una sezione vuota, prova ad ascoltare il giro di lavoro.')),
    loop:check(i18n('Torna al giro'),tap(i18n('Solo se leggi **SONG MODE**, tocca [OCT−]. Controlla che appaia **LOOP MODE**.'),'OCT−'),'loop',
      i18n('Vedi LOOP MODE?'),{'Sì':'riprova','No':'assistenza'}),
    clock:check(i18n('Controlla la sorgente del tempo'),tap(i18n('Da TRACKS tocca [GLO] e rilascialo subito. Si apre una pagina di impostazioni.'),'GLO'),'global',
      i18n('Chi deve dare il tempo?'),{'L’FM-1 da solo':'sistema','Un altro dispositivo':'esterno'}),
    sistema:check(i18n('Apri SYSTEM'),turn(i18n('Gira [SELECT] fino a **SYSTEM**. Cerca **SYNC** nella seconda colonna.'),'SELECT'),'system',
      i18n('Cosa c’è sotto SYNC?'),{'USB o TRS':'interno','INT':'riprova'},i18n('È la pagina SYSTEM di GLO, diversa dal menu HOME.')),
    interno:check(i18n('Usa il tempo interno'),turn(i18n('Se suoni da solo, gira [KNOB 2] verso sinistra fino a **INT**.'),'KNOB 2',-1),'system',
      i18n('Leggi INT?'),{'Sì':'riprova','No':'assistenza'},i18n('Segnati il valore precedente per ricollegare il dispositivo MIDI.')),
    esterno:check(i18n('Verifica il collegamento MIDI'),turn(i18n('Con [SELECT] cerca **SYSTEM**. Scegli con [KNOB 2] la porta del cavo, USB o TRS. Avvia il dispositivo che invia clock e START.'),'SELECT'),'system',
      i18n('Il contatore avanza?'),{'Sì':'playOk','No':'verificaMidi'},i18n('Il display di esempio mostra INT, il tempo interno.')),
    verificaMidi:end(i18n('Controlla il dispositivo esterno'),i18n('Abilita l’invio di clock e START sulla porta collegata all’FM-1. Per provare l’FM-1 da solo, annota la sorgente e imposta SYNC su INT.'),'system',links.clock),
    riprova:check(i18n('Riprova in TRACKS'),tap(i18n('Tocca [HOME] per tornare a TRACKS. Se il giro è fermo, premi [PLAY] una volta.'),'PLAY'),'play0',
      i18n('Il contatore si muove?'),{'Sì, sento il giro':'playOk','Sì, ma è muto':'traccia','No':'assistenza'}),
    playOk:end(i18n('Il sequencer è partito'),i18n('Con [PLAY] puoi fermare il giro e farlo ripartire. In LOOP si ripete la parte corrente.'),'play7',links.sections,true),
    inizia:end(i18n('Parti da una traccia vuota'),i18n('Nella mini guida puoi provare prima a registrare dal vivo. Usa REC solo quando sei pronto.'),'tracks',links.record),

    recupero:check(i18n('Fermati prima di modificare'),tap(i18n('Non aggiungere altre note. **UNDO** può annullare una sola modifica del pattern. Se hai appena cancellato una traccia, resta su quella.')),'tracks',
      i18n('Che cosa hai cancellato?'),{'Note o una traccia':'recUndo','Ho usato NEW':'nuovo','Una sezione A–D':'persa'}),
    recUndo:check(i18n('Controlla la registrazione'),tap(i18n('Guarda la spia di [REC]. Per annullare deve essere spenta. Se lampeggia puoi vedere REC READY come nell’esempio.')),'armed',
      i18n('REC è spento?'),{'Sì':'undo','No, è acceso o lampeggia':'offUndo'}),
    offUndo:check(i18n('Fai un tocco breve'),tap(i18n('Tocca e rilascia subito [REC]. Una pressione lunga cancella la traccia.'),'REC'),'off',
      i18n('La spia è spenta?'),{'Sì':'undo','No':'assistenza'}),
    undo:check(i18n('Annulla una volta'),combo(i18n('Tieni [EDIT], tocca [OCT−] una volta e lascia [EDIT]. Cerca **UNDO** sul display.'),'EDIT','OCT−'),'undo',
      i18n('Sono tornate le note giuste?'),{'Sì':'recuperato','Ho annullato altro':'redo','No, niente':'copia'},i18n('Controlla la riga su TRACKS. Puoi ascoltare il giro con PLAY.')),
    redo:check(i18n('Rimetti la modifica'),combo(i18n('Se hai annullato la modifica sbagliata, tieni [EDIT], tocca [OCT+] una volta e lascia [EDIT]. Cerca **REDO**.'),'EDIT','OCT+'),'redo',
      i18n('Hai ritrovato quello che cercavi?'),{'Sì':'recuperato','No':'copia'},i18n('REDO ripete ciò che hai appena annullato.')),
    recuperato:end(i18n('Hai recuperato le note'),i18n('Ora salva il giro in una sezione libera. Se sono tutte occupate, esporta il brano prima di sostituirne una.'),'undo',[i18n('Salva senza perdere il giro'),'live.html#salva'],true),
    nuovo:check(i18n('NEW conserva le sezioni'),tap(i18n('NEW svuota il giro di lavoro. A–D restano disponibili. UNDO può recuperare al massimo il pattern dell’ultima traccia.')),'bank',
      i18n('Che cosa vuoi cercare?'),{'Una sezione o un file':'copia','Solo l’ultima traccia':'recUndo'}),
    persa:check(i18n('Verifica se il giro è ancora lì'),tap(i18n('UNDO non recupera una sezione cancellata o sovrascritta. Guarda prima il giro di lavoro su TRACKS. Evita altri richiami.')),'tracks',
      i18n('Il giro giusto è ancora su TRACKS?'),{'Sì':'proteggi','No':'copia'}),
    copia:check(i18n('Cerca una copia precedente'),tap(i18n('Hai ancora una versione del giro in un’altra sezione o in un file esportato? Evita di salvare sopra quella copia.')),'bank',
      i18n('Dove può essere?'),{'In A–D':'salvataggio','In un file':'file','Non ho copie':'senza'}),
    senza:end(i18n('Cosa puoi ancora conservare'),i18n('Se UNDO non recupera le note e non hai altre copie, l’autosalvataggio non offre uno storico. Conserva le parti rimaste prima di risuonare quella persa.'),'tracks',links.save),

    luci:check(i18n('Apri il menu HOME'),hold(i18n('Tieni [HOME] per circa **0,7 secondi** e rilascia quando appare MENU. Se lo vedi già, vai avanti.'),'HOME'),'screen',
      i18n('Vedi MENU in alto?'),{'Sì':'lights','No':'richiamaMenu'},i18n('I colori e la mano nella guida indicano dove premere. Le luci dello strumento seguono le sue impostazioni.')),
    richiamaMenu:check(i18n('Distingui tocco e pressione'),hold(i18n('Se vedi LOCK, tocca [HOME] per uscire. Poi tieni [HOME] premuto finché appare **MENU** e rilascialo.'),'HOME'),'screen',
      i18n('Ora vedi MENU?'),{'Sì':'lights','No':'assistenza'},i18n('Un tocco breve su TRACKS apre il visualizzatore.')),
    lights:check(i18n('Cerca LIGHTS'),turn(i18n('Gira [SELECT] fino a **LIGHTS 2/5**. Sul display vedrai tre righe.'),'SELECT'),'lights',
      i18n('Cosa vuoi illuminare?'),{'Tutti i tasti':'luminosita','Solo le note che suonano':'note'}),
    luminosita:check(i18n('Accendi la retroilluminazione'),turn(i18n('Con [KNOB 1] porta **LIGHTS** su **LOW**. Se è già su MID o HIGH, puoi lasciarlo così.'),'KNOB 1'),'low',
      i18n('LIGHTS è diverso da OFF?'),{'Sì':'tasti','No':'versione'}),
    tasti:check(i18n('Illumina la tastiera'),turn(i18n('Gira [KNOB 2] a destra fino a **ALL KEYS**. Per illuminare soltanto i tasti bianchi scegli WHITE KEYS.'),'KNOB 2'),'keys',
      i18n('Vuoi vedere anche le note suonate?'),{'Sì':'ancheNote','No, basta la luce fissa':'chiudiLuci'}),
    note:check(i18n('Accendi le note'),turn(i18n('Gira [KNOB 3] a destra fino a **NOTES ON**. Per vedere solo le note, regola KEYS su OFF con [KNOB 2].'),'KNOB 3'),'notesOnly',
      i18n('Vedi NOTES ON?'),{'Sì':'provaNote','Manca la voce':'versione'}),
    ancheNote:check(i18n('Aggiungi le note'),turn(i18n('Gira [KNOB 3] a destra fino a **NOTES ON**. La nota suonata si illumina sopra la luce di fondo.'),'KNOB 3'),'notes',
      i18n('Vedi NOTES ON?'),{'Sì':'provaNote','Manca la voce':'versione'}),
    provaNote:check(i18n('Prova sul synth'),hold(i18n('Tieni [HOME] per 0,7 secondi per uscire. Su TRACKS scegli una traccia synth con [ALGORITHM]. A REC spento, suona una nota.'),'HOME'),'tracks',
      i18n('Si illumina il tasto che premi?'),{'Sì':'luciOk','No':'versione'},i18n('NOTES segue il synth selezionato, anche mentre gira il sequencer.')),
    chiudiLuci:check(i18n('Esci dal menu'),hold(i18n('Tieni [HOME] per circa 0,7 secondi e rilascia.'),'HOME'),'tracks',
      i18n('La tastiera resta illuminata?'),{'Sì':'luciOk','No':'versione'}),
    luciOk:end(i18n('Le luci sono attive'),i18n('Per cambiare intensità torna in LIGHTS. Con KNOB 1 scegli LOW, MID o HIGH.'),'lights',links.led,true),
    versione:end(i18n('Verifica la versione'),i18n('Nel menu aperto con [HOME], vai su SYSTEM con [SELECT]. Muovi [KNOB 4] su ABOUT e tocca [OCT+]. Questa guida usa SLOOP 2.8.5.'),'screen',links.about),

    suono:check(i18n('Quale suono stai cercando?'),tap(i18n('Scegli l’esempio della lezione. Lo stesso preset cambia molto con la durata delle note e gli effetti.')),'tracks',
      i18n('Dove senti la differenza?'),{'Touch in the Night · Lead 1':'fat','Touch in the Night · Lead 2':'fx','L’Amour Toujours':'dance','Un altro suono':'preset'}),
    fat:check(i18n('Controlla T3'),turn(i18n('Da **TRACKS** gira [ALGORITHM] fino alla traccia gialla **T3**. Nell’esercizio il Lead 1 entra nella sezione C e resta in D.'),'ALGORITHM'),'tracks',
      i18n('Leggi FAT LEAD sulla T3?'),{'Sì':'seq','No':'fatPreset'}),
    fatPreset:check(i18n('Scegli FAT LEAD'),turn(i18n('Se vuoi conservare il timbro attuale, esporta prima una copia. Poi da TRACKS gira [PRESETS] fino a **FAT LEAD**.'),'PRESETS'),'tracks',
      i18n('Ora leggi FAT LEAD?'),{'Sì':'seq','Non lo trovo':'preset'},i18n('Il preset è del motore ANALOG.'),links.save),
    seq:check(i18n('Apri le pagine SEQ'),tap(i18n('Sulla **T3** tocca [SEQ] e rilascialo subito.'),'SEQ'),'seq',
      i18n('Cosa leggi in basso?'),{'NOTES 1/2':'pattern','PATTERN 2/2':'gate','DRUMS':'preset'},i18n('Se tieni premuto SEQ, entri nella griglia dei passi.')),
    pattern:check(i18n('Trova PATTERN'),turn(i18n('Con [SEQ] rilasciato, gira [SELECT] fino a **PATTERN 2/2**.'),'SELECT'),'gate',
      i18n('Vedi GATE a destra?'),{'Sì':'gate','No':'versione'}),
    gate:check(i18n('Separa le note del Lead 1'),turn(i18n('Regola [KNOB 4] fino a **GATE 55%**. Se il valore è più alto, gira a sinistra. Ascolta il doppio La con [PLAY].'),'KNOB 4'),'gate',
      i18n('Ora distingui i due attacchi?'),{'Sì':'gateOk','No':'legato'},i18n('Usa questo valore sulla T3 di Touch in the Night. La T2 ha una regolazione diversa.'),links.gate),
    gateOk:end(i18n('Hai trovato lo stacco'),i18n('Hai regolato la durata delle note. Per conservare il risultato in C e D, salva la modifica separatamente in ciascuna sezione dopo aver fatto una copia.'),'gate',[i18n('Come aggiornare C e D'),'live.html#tracce'],true),
    legato:end(i18n('Verifica le due note'),i18n('Apri NOTES con [SELECT]. Controlla che i primi due La siano due note distinte, lunghe un passo ciascuna. Una sola nota lunga non crea un secondo attacco.'),'seq',links.gate),
    fx:end(i18n('Controlla il Lead 2'),i18n('In D seleziona **T2 · FM PLUCK**. Nella lezione effetti ascolta prima A, poi B. Cambia un solo parametro alla volta per riconoscere la differenza.'),'tracks',links.fx),
    dance:end(i18n('Controlla il Fa♯ ripetuto'),i18n('Per il tema di L’Amour Toujours confronta i singoli attacchi del Fa♯. Nella mini guida puoi ascoltare il passaggio lento e verificare il GATE della T3.'),'tracks',[i18n('Prova lo stacco'),'intermedio.html#stacco']),
    preset:end(i18n('Confronta il punto di partenza'),i18n('Da TRACKS scegli la traccia con [ALGORITHM] e leggi il nome del preset. Se suoni a mano, verifica anche l’ottava. Conserva una copia prima di cambiare timbro.'),'tracks',[i18n('Prova a modificare il lead'),'lead.html']),

    salvataggio:check(i18n('Cerca il giro'),tap(i18n('Il giro di lavoro è separato dalle quattro sezioni A–D. L’autosalvataggio conserva l’ultimo stato. Un brano esportato ha estensione **.sloopsong**.')),'bank',
      i18n('Dove lo avevi salvato?'),{'Sull’FM-1 o non ricordo':'banco','In un file':'file'},i18n('Per ora evita di caricare o sovrascrivere una sezione.')),
    banco:check(i18n('Guarda A–D'),hold(i18n('A musica ferma e con REC spento, tieni [SAVE] e osserva le lettere colorate. Lascia [SAVE] senza premere altri tasti.'),'SAVE'),'bank',
      i18n('Vedi una sezione occupata?'),{'Sì':'sicurezza','No':'nessuna'},i18n('I tasti da 5 a 8 salvano il giro. Per questo controllo lasciali liberi.')),
    nessuna:check(i18n('Guarda il giro attuale'),tap(i18n('Su **TRACKS**, con REC spento, premi [PLAY] per ascoltare il giro di lavoro. Premi di nuovo per fermarlo.'),'PLAY'),'play0',
      i18n('È il giro che cercavi?'),{'Sì':'proteggi','No':'cercaFile'}),
    cercaFile:check(i18n('Controlla i download'),tap(i18n('Cerca un file **.sloopsong** sul computer o sul telefono con cui avevi esportato il brano.')),'tracks',
      i18n('Hai trovato il file?'),{'Sì':'file','No':'senza'}),
    sicurezza:check(i18n('Proteggi il giro attuale'),tap(i18n('Il richiamo sostituisce il giro di lavoro. Se hai modifiche da tenere, prima esporta una copia oppure salvale in una sezione libera.')),'bank',
      i18n('Puoi sostituire il giro di lavoro?'),{'Sì, posso sostituirlo':'modalita','No, prima lo salvo':'proteggi'},i18n('Le sezioni A–D restano memorizzate.'),links.save),
    proteggi:end(i18n('Prima conserva il giro'),i18n('Per tenerlo sul dispositivo usa una sezione libera. Se tutti i posti sono occupati, esporta una copia con l’editor SLOOP prima di proseguire.'),'bank',[i18n('Come salvare il giro'),'live.html#salva']),
    modalita:check(i18n('Verifica la modalità'),tap(i18n('A musica ferma, da **TRACKS** tocca [SAVE] e rilascialo. Guarda la scritta in alto.'),'SAVE'),'loop',
      i18n('Che cosa leggi?'),{'LOOP MODE':'sezione','SONG MODE':'passaLoop'}),
    passaLoop:check(i18n('Imposta LOOP MODE'),tap(i18n('Dalla schermata SONG, solo se leggi SONG MODE, tocca [OCT−].'),'OCT−'),'loop',
      i18n('Leggi LOOP MODE?'),{'Sì':'sezione','No':'assistenza'}),
    sezione:check(i18n('Scegli il posto occupato'),tap(i18n('Tocca [HOME] per tornare a TRACKS. Qui sotto scegli la lettera della sezione da caricare.'),'HOME'),'tracks',
      i18n('Quale vuoi richiamare?'),slots,i18n('Nell’esempio di Touch in the Night trovi i due lead insieme in D.')),
    ascolta:check(i18n('Riascolta il giro'),tap(i18n('Premi [PLAY] per ascoltare. Premilo ancora per fermare il giro.'),'PLAY'),'play0',
      i18n('È quello che cercavi?'),{'Sì':'ritrovato','No':'altra'}),
    ritrovato:end(i18n('Hai trovato il giro'),i18n('Il giro è pronto su TRACKS. Per conservarne una variante, salvala in un posto libero.'),'tracks',links.sections,true),
    altra:end(i18n('Cerca in un altro posto'),i18n('Se leggi EMPTY, quella sezione è vuota. Torna indietro fino alla scelta della lettera e scegli una casella colorata. Se manca il brano, verifica i file esportati.'),'bank',links.load),
    file:check(i18n('Prima di importare'),tap(i18n('Il caricamento di un file **.sloopsong** sostituisce il giro, le sezioni A–D e la scaletta. Salva il brano attuale con un nome diverso.')),'bank',
      i18n('Hai già messo al sicuro il brano?'),{'Sì, ho una copia':'importa','Non ancora':'esporta'}),
    esporta:end(i18n('Esporta il brano attuale'),i18n('Da Song & sections nell’editor SLOOP scegli **Export this song**. Verifica che il file sia arrivato prima di importare un altro brano.'),'bank',links.save),
    importa:end(i18n('Apri il file giusto'),i18n('In **Song & sections** scegli **Load a song file** e controlla il nome del file prima di confermare. Segui i passaggi della mini guida.'),'bank',links.file),
    assistenza:end(i18n('Annota quello che vedi'),i18n('Conserva il giro. Annota il messaggio sul display, la versione di SLOOP e l’ultimo tasto premuto. Trovi la versione in HOME → SYSTEM → ABOUT.'),'tracks',links.about)
  };
  for(let n=1;n<=4;n++){
    steps['t'+n]=check(i18n('Controlla MUTE ')+n,hold(i18n('Tieni [GLO]. Nella prima riga del display cerca **MUTE ')+n+i18n('**. Guarda il colore e rilascia [GLO].'),'GLO'),'mute'+n,
      i18n('La casella MUTE ')+n+i18n(' è grigia?'),{'Sì, come qui':'unmute'+n,'No, è colorata':'solo'},i18n('Grigia significa traccia muta. Colorata significa traccia attiva.'));
    steps['unmute'+n]=check(i18n('Riattiva T')+n,combo(i18n('Solo se la casella è grigia, tieni [GLO], tocca il tasto bianco [')+n+i18n('] e rilascia [GLO]. La casella torna colorata.'),'GLO',n),'mix',
      i18n('Riascolta il giro. Senti T')+n+'?',{'Sì':'mixOk','Non ancora':'solo'},i18n('Conta i tasti bianchi della fila inferiore partendo da sinistra.'));
    steps['solo'+n]=check(i18n('Disattiva SOLO ')+n,combo(i18n('Tieni [GLO] e tocca il tasto bianco [')+(4+n)+i18n(']. La casella **SOLO ')+n+i18n('** diventa scura. Poi rilascia [GLO].'),'GLO',4+n),'mix',
      i18n('La traccia è tornata?'),{'Sì':'mixOk','No':'livello'},i18n('Se restano altri SOLO bianchi, spegni solo quelli. I tasti 5, 6, 7 e 8 corrispondono a T1, T2, T3 e T4.'));
    steps['vol'+n]=check(i18n('Ascolta T')+n,{...turn(i18n('Con il giro in riproduzione, tieni [GLO] e gira piano [KNOB ')+n+i18n('] a destra se il volume è basso. Poi rilascia [GLO].'),'KNOB '+n),hold:'GLO'},'mix',
      i18n('Ora senti la traccia?'),{'Sì':'mixOk','No':'passi'},i18n('Se il livello è già alto, lascialo com’è.'));
    const letter='ABCD'[n-1];
    steps['carica'+letter]=check(i18n('Richiama ')+letter,combo(i18n('A musica ferma, tieni [SAVE], tocca il tasto bianco [')+n+i18n('] e lascia [SAVE]. Cerca **LOADED ')+letter+'**.','SAVE',n),'loaded'+letter,
      i18n('Cosa leggi?'),{['LOADED '+letter]:'ascolta',['EMPTY '+letter]:'altra','Altro':'assistenza'},i18n('Fallo solo se puoi sostituire il giro attuale. Conta i tasti bianchi da sinistra.'));
  }
  return steps;
})();

// Keep the selected track throughout MUTE → SOLO → volume.
function faqStepFor(trail){
  const step=faqSteps[trail.at(-1)];
  if(!step||!Object.values(step.answers).includes('livello'))return step;
  const n=trail.find(id=>/^t[1-4]$/.test(id)).slice(1);
  const answers=Object.fromEntries(Object.entries(step.answers).map(([answer,id])=>
    [answer,id==='livello'?'vol'+n:id]));
  return {...step,answers};
}
