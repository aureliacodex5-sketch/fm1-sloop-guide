'use strict';
// Each step specifies the button gesture, example LCD and audible state.
function liveLessons(page,slot){
  const k=slot+1,s=slot+5,letter='ABCD'[slot];
  const home='complete';
  const step=(title,hint,gesture,screen,tip='',extra={})=>({title,hint,gesture,screen,tip,...extra});
  const plain=text=>({keys:[],text});
  function mix(title,hint,key,mask,solo=0){
    const name=key>4?'SOLO':'MUTE';
    return step(title,hint,combo(i18n('Tieni [GLO], tocca [')+key+i18n('] e lascia [GLO].'),'GLO',key),'mix'+(15^mask),
      '**'+name+'** · '+[i18n('Basso'),i18n('Lead 2'),i18n('Lead 1'),i18n('Batteria')][(key-1)%4]+' · T'+((key-1)%4+1),{mask,solo});
  }
  const connect=step(i18n('Collega l’FM-1'),i18n('Ferma la musica. Collega l’FM-1 via USB a un computer e apri l’editor SLOOP in Chrome o Edge.'),
    plain(i18n('Premi **Connect** nell’editor e consenti l’accesso MIDI quando richiesto.')),home,
    i18n('Verifica che l’editor riconosca lo strumento. I comandi USB si eseguono sul computer.'),{editor:true});
  const backup=step(i18n('Esporta il tuo brano'),i18n('Prima di cambiare canzone, fai una copia del giro corrente, delle sezioni e della scaletta.'),
    plain(i18n('Apri **Song & sections**. In **Songs** scegli **Export this song**.')),home,
    i18n('Assegna un nome riconoscibile e verifica di avere il file **.sloopsong** sul computer.'),{editor:true});
  const listen=step(i18n('Avvia la canzone'),i18n('Da TRACKS tocca SAVE e controlla la scritta in alto. Se leggi già SONG MODE, salta il cambio di modalità.'),
    tap(i18n('Solo se leggi **LOOP MODE**, tocca [OCT−].'),'OCT−'),'song',i18n('Con **SONG MODE** sul display, premi [PLAY] per seguire tutta la scaletta.'));
  if(page==='tracce')return [
    step(i18n('Parti con i due lead'),i18n('Usa il giro completo dell’esercizio o la sezione D del file. Parti in LOOP MODE con REC spento, tutte le tracce attive e nessun SOLO.'),
      tap(i18n('Premi [PLAY/STOP] una volta. Nella demo premi **Suona**.'),'PLAY'),'play0',
      i18n('Vai avanti mentre suona. Ogni passo cambia il mix della demo. Conta i tasti bianchi da sinistra.'),{go:'carica',link:i18n('Come richiamo D?')}),
    mix(i18n('Togli il basso'),i18n('Spegni la T1. Il giro continua a tempo e tutte le note restano in memoria.'),1,14),
    mix(i18n('Togli il Lead 2'),i18n('Spegni la risposta acuta sulla T2. Ora senti il Lead 1 insieme alla batteria.'),2,12),
    mix(i18n('Lascia il Lead 1'),i18n('Spegni anche la batteria. Ora suona soltanto la T3. Aspetta due battute prima di aggiungere il ritmo.'),4,4),
    mix(i18n('Fai entrare la batteria'),i18n('Tocca di nuovo lo stesso tasto sul primo battito. Il MUTE cambia subito. La batteria rientra al punto in cui si trova il giro.'),4,12),
    mix(i18n('Aggiungi il basso'),i18n('Sul prossimo inizio di battuta riaccendi la T1. Ascolta il basso che alterna la nota grave e la sua ottava.'),1,13),
    mix(i18n('Aggiungi il Lead 2'),i18n('Riaccendi la T2 e ascolta la risposta acuta. Ora suonano tutte e quattro le tracce.'),2,15),
    mix(i18n('Isola il Lead 2'),i18n('Prova SOLO sulla T2. Le altre tracce continuano a scorrere in silenzio. Puoi sommare più SOLO.'),6,15,2),
    mix(i18n('Torna al gruppo'),i18n('Togli SOLO con lo stesso tasto. Ritrovi le tracce che erano accese prima.'),6,15),
    step(i18n('Libera la mano'),i18n('Per cambiare spesso le tracce puoi lasciare aperto il mixer. È un passaggio facoltativo.'),
      combo(i18n('Tieni [GLO], tocca [HOME], poi rilascia [GLO].'),'GLO','HOME'),'lock',
      i18n('Con **LOCK** usa direttamente 1–4 per MUTE e 5–8 per SOLO. Tocca [HOME] per uscire prima di usare SAVE.'))
  ];
  if(page==='sezioni')return [
    step(i18n('Parti dalla batteria'),i18n('Conserva prima il tuo giro. Usa il file della guida, a musica ferma in LOOP MODE. Se stai usando il tuo progetto, le lettere possono contenere parti diverse.'),
      combo(i18n('Tieni [SAVE], tocca [1] e rilascia. Poi premi [PLAY].'),'SAVE',1),'loadedA',
      i18n('A è la batteria. Premi **Suona** nella demo e prova le altre sezioni mentre gira.'),{go:'carica-file',link:i18n('Carica il file della guida')}),
    step(i18n('Entra col pizzicato'),i18n('Mentre A suona, chiedi B. Lascia SAVE dopo il tasto. Il display indica NEXT e il cambio avviene alla battuta successiva.'),
      combo(i18n('Tieni [SAVE], tocca [2] e rilascia.'),'SAVE',2),'nextB',
      i18n('Il basso entra alla quinta battuta di B. Per seguire i tempi del disco, ripeti B come indicato nello schema dell’intro qui sotto.')),
    step(i18n('Passa al Lead 1'),i18n('Durante l’ultima battuta di B prepara C. Al posto del pizzicato entra FAT LEAD sulla T3, con GATE al 55%.'),
      combo(i18n('Tieni [SAVE], tocca [3] e rilascia.'),'SAVE',3),'nextC',
      i18n('Ogni traccia riparte dal primo passo della sezione scelta. Se leggi **SONG PLAYS**, ferma il brano e passa a LOOP MODE.')),
    step(i18n('Fai entrare il Lead 2'),i18n('Richiama D per sentire entrambe le melodie. Qui la T2 ha note diverse da quelle del pizzicato di B.'),
      combo(i18n('Tieni [SAVE], tocca [4] e rilascia.'),'SAVE',4),'nextD',
      i18n('Per togliere solo il Lead 2 durante D usa [GLO] + [2]. Per tornare alla sezione C usa [SAVE] + [3].'))
  ];
  if(page==='salva-file')return [
    step(i18n('Ferma il brano'),i18n('Salva prima nelle rispettive sezioni le modifiche che vuoi riascoltare con SONG. Se la musica è già ferma, vai avanti.'),
      tap(i18n('Se sta suonando, premi [PLAY/STOP].'),'PLAY'),home,
      i18n('Un file del brano include anche il giro corrente. **Salva B** nella lezione effetti crea una copia della guida. Per il tuo FM-1 usa l’editor.')),
    step(i18n('Conserva la scaletta'),i18n('Se hai modificato l’ordine sul dispositivo, salvalo anche sull’FM-1. Da TRACKS tocca SAVE per aprire SONG.'),
      tap(i18n('Sulla schermata **SONG**, tocca brevemente [SAVE].'),'SAVE'),'song',
      i18n('Questo salva la scaletta sul dispositivo. Se hai già salvato l’ordine, passa al collegamento USB.')),
    connect,backup
  ];
  if(page==='carica-file')return [
    connect,backup,
    step(i18n('Scegli il file'),i18n('Puoi usare la tua copia oppure scaricare il file della guida qui sotto. Per la versione con gli effetti apri Effetti Lead 2 e scegli Salva B.'),
      plain(i18n('In **Song & sections → Songs**, premi **Load a song file** e scegli il file **.sloopsong**.')),home,
      i18n('Conferma solo dopo il backup. Verranno sostituiti **giro di lavoro, A–D e ordine del brano**.'),{warn:true,editor:true}),
    step(i18n('Apri la scaletta'),i18n('Attendi la fine del caricamento nell’editor. Sul dispositivo torna a TRACKS con HOME se necessario.'),
      tap(i18n('Tocca [SAVE] una volta e rilascialo.'),'SAVE'),'loop',
      i18n('Per suonare da solo le entrate, scegli **LOOP MODE** e segui la lezione Sezioni. Per la riproduzione automatica vai avanti.')),
    listen
  ];
  if(page==='salva')return [
    step(i18n('Prepara il giro'),i18n('Una sezione conserva le quattro tracce insieme, inclusi i MUTE. Riaccendi le parti che ti serviranno. Togli i SOLO, che restano un controllo dal vivo.'),
      tap(i18n('Se la musica suona, premi [PLAY/STOP] per fermarla.'),'PLAY'),home,
      i18n('L’autosalvataggio conserva il giro di lavoro. Per ritrovarlo dopo averne caricato un altro, salvalo in A, B, C o D.')),
    step(i18n('Scegli dove salvare'),i18n('Scegli la lettera dell’esempio qui sopra. Sull’FM-1 controlla quali posizioni sono occupate. Nel file della guida A–D sono già tutte in uso.'),
      {text:i18n('Tieni premuto [SAVE] e guarda le caselle A–D. Le sezioni occupate sono colorate.'),hold:'SAVE',keys:[]},'bank',
      i18n('Per tenere tutte le sezioni, esporta prima il brano sul computer.'),{go:'salva-file',link:i18n('Esporta una copia via USB')}),
    step(i18n('Salva in ')+letter,i18n('Con SAVE premuto usa il gruppo 5–8. Se ')+letter+i18n(' è libera, il display conferma subito SAVED ')+letter+i18n('. Se è occupata compare AGAIN.'),
      combo(i18n('Tieni [SAVE], tocca [')+s+i18n('] una volta e rilascia.'),'SAVE',s),'saved'+letter,
      i18n('Se compare **AGAIN: ')+letter+i18n('**, fermati. Il giro precedente è ancora al suo posto.'),{warn:true}),
    step(i18n('Se compare AGAIN'),i18n('Per annullare, lascia SAVE e aspetta più di 3 secondi. Poi scegli una sezione libera. Se hai già visto SAVED ')+letter+i18n(', hai finito.'),
      combo(i18n('Solo per **sostituire ')+letter+i18n('** dopo il backup, con [SAVE] premuto tocca ancora [')+s+i18n('] entro 3 secondi.'),'SAVE',s),'again'+letter,
      i18n('Controlla **SAVED ')+letter+i18n('**. Tieni la musica ferma e lascia terminare la scrittura prima di spegnere.'),{warn:true})
  ];
  return [
    step(i18n('Proteggi il giro attuale'),i18n('Richiamare una sezione a musica ferma sostituisce il giro di lavoro. Se hai modifiche da tenere, salvale prima.'),
      tap(i18n('Ferma la musica. Da **TRACKS** tocca [SAVE] una volta per controllare la modalità.'),'SAVE'),'loop',
      i18n('Scegli qui sopra la sezione da richiamare. Nel file della guida **D** contiene entrambi i lead.'),{go:'salva',link:i18n('Prima salvo il giro')}),
    step(i18n('Controlla LOOP MODE'),i18n('Se leggi LOOP MODE, lascia tutto com’è. Se leggi SONG MODE, cambia modalità sulla schermata SONG.'),
      tap(i18n('Solo da **SONG MODE** tocca [OCT−]. Torna a TRACKS con [HOME].'),'OCT−'),'loop',
      i18n('In LOOP puoi ripetere una parte e cambiare le tracce con GLO. In SONG parte tutta la scaletta.')),
    step(i18n('Richiama ')+letter,i18n('Usa il gruppo 1–4 per caricare. Controlla che la musica sia ferma e di avere già conservato il giro precedente.'),
      combo(i18n('Tieni [SAVE], tocca [')+k+i18n('] e rilascia. Cerca **LOADED ')+letter+'**.','SAVE',k),'loaded'+letter,
      i18n('Se leggi **EMPTY ')+letter+i18n('**, quella sezione è vuota. Scegline un’altra. Con la musica in corso in LOOP leggeresti **NEXT: ')+letter+'**.'),
    step(i18n('Ascolta la sezione'),i18n('Premi PLAY per controllare il giro richiamato. Puoi modificarlo e salvarlo in un altro posto per conservarne due versioni.'),
      tap(i18n('Premi [PLAY/STOP]. Controlla le tracce con [GLO].'),'PLAY'),home,
      i18n('Se hai caricato un tuo brano, le tracce possono essere diverse da quelle della guida.'),{go:'sezioni',link:i18n('Prova la sezione ')+letter})
  ];
}
