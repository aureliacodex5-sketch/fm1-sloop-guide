// Display reference for SLOOP 2.8.5, firmware/src/params.c and GUIDE.md.
// Entries show the real title on the LCD, an Italian explanation and the
// physical gesture. Page families remember their last page on the device.
const fmScreens=(()=>{
  function pages(key,items){
    return items.map(([id,title,info])=>{
      const enter=key==='SAVE'?i18n('Tocca [ENV], poi [SAVE]'):
        key==='EDIT'?i18n('Su una traccia synth tocca [EDIT]'):i18n('Tocca [')+key+']';
      return [id,title,info,enter+i18n(' e gira [SELECT] fino a **')+title+'**.'];
    });
  }
  const engines=[
    ['ANALOG','OSC','FLT',i18n('Due oscillatori, rumore e filtro. È il motore del lead della guida.')],
    ['DIGITAL','OPS','MOD',i18n('Sintesi FM a quattro operatori. È il motore del basso della guida.')],
    ['PHASE','PHS','LINE',i18n('Distorsione di fase per cambiare la forma dell’onda.')],
    ['LOFI','CHIP','MOTN',i18n('Onde digitali a bassa risoluzione e suoni a 8 bit.')],
    ['SAMPLE','SET','TONE',i18n('Campioni di strumenti e suoni caricati nella memoria.')],
    ['VOICE','VOWL','TONE',i18n('Vocali e passaggi da una vocale all’altra.')],
    ['TRIO','OSC','TONE',i18n('Tre oscillatori con intervalli regolabili.')],
    ['WHEEL','BARS','TONE',i18n('Registri di un organo a ruote foniche.')],
    ['GRAIN','GRAN','SPRY',i18n('Piccoli frammenti di un campione ripetuti e sovrapposti.')],
    ['FM6','OPS','PATCH',i18n('Sintesi FM a sei operatori e suoni in formato DX7.')],
    ['PHYS','BODY','EXCT',i18n('Simulazione di corde, campane e membrane.')],
    ['NOISE','SRC','MOVE',i18n('Rumori, crepitii e timbri metallici.')]
  ];
  const visuals=[
    ['Oscilloscope',i18n('La forma d’onda del mix.')],
    ['Spectrum',i18n('Le frequenze più basse sono a sinistra, le alte a destra.')],
    ['Spectrogram',i18n('I colori mostrano come cambiano le frequenze nel tempo.')],
    ['Lissajous',i18n('Più il disegno si allarga, più il suono è aperto in stereo.')],
    ['VU meters',i18n('Il livello di ciascuna traccia e del mix finale.')],
    ['Circle',i18n('L’onda si avvolge in un cerchio che pulsa con la cassa.')],
    ['Tape',i18n('Le bobine seguono la musica. In basso trovi battuta e tempo.')],
    ['LCD',i18n('Tempo, battuta e livelli delle quattro tracce.')],
    ['Bounce',i18n('Una pallina per traccia. Ogni nota la fa saltare.')],
    ['Orbit',i18n('Ogni traccia ha il suo pianeta e una diversa velocità di rotazione.')],
    ['Wires',i18n('Una corda per traccia. Le note la fanno vibrare.')],
    ['Sloop',i18n('La vela si illumina con i colori delle tracce che suonano.')]
  ];
  const menu=[
    ['SCREEN',i18n('Colori del display, ingrandimento dei valori e risposta delle manopole.')],
    ['LIGHTS',i18n('Luminosità dei LED e tasti che si illuminano mentre suoni.')],
    ['AUDIO',i18n('Altoparlante, audio USB e risonanza del filtro.')],
    ['SEQ',i18n('Avanzamento del cursore e anteprima dei colpi della batteria.')],
    ['SYSTEM',i18n('Secondo processore, calibrazione, MIDI Learn e versione del firmware.')]
  ];
  const book=[
    ['guide',i18n('Guida passo per passo'),lessons.flatMap((s,i)=>s.cues.map((cue,g)=>[
      lcd.frame(i,-1,g,Infinity,i===12&&!g?0:-1).id,pad(position(i,g))+' · '+s.title,
      cue.text,i18n('Per vedere le altre pagine scegli un gruppo qui sopra.')
    ]))],
    ['help',i18n('Se sbagli'),fixes.flatMap((s,i)=>s.cues.map((cue,g)=>[
      lcd.frame(0,i,g).id,(g+1)+' · '+s.title,cue.text,s.hint
    ]))],
    ['home',i18n('HOME · Tracce'),[
      ['tracks','TRACKS',i18n('Le quattro righe mostrano i suoni e i passi inseriti. Il numero acceso indica la traccia selezionata.'),i18n('Da un’altra pagina tocca [HOME]. Cambia traccia con [ALGORITHM].')],
      ['beat8',i18n('TRACKS · Play'),i18n('La linea bianca segue la posizione nel giro. In alto vedi tempo e battuta.'),i18n('Da TRACKS tocca [PLAY/STOP]. Premi di nuovo per fermarti.')],
      ['splash',i18n('Avvio'),i18n('Qui trovi il numero della versione di SLOOP.'),i18n('Compare quando accendi l’FM-1.')]
    ]],
    ['drums',i18n('T4 · Batteria'),[
      ['grid',i18n('DRUMS · Grid'),i18n('Una riga per suono e una colonna per passo. I quadratini arancioni sono i colpi.'),i18n('Da TRACKS scegli T4 con [ALGORITHM]. Tocca [SEQ] e cerca GRID con [SELECT].')],
      ['drum-kit',i18n('DRUMS · Kit'),i18n('Con [KNOB 1] scegli il kit. Qui è selezionato 808.'),i18n('Su T4 tocca [SEQ] e gira [SELECT] fino a KIT.')],
      ['drum-sound',i18n('DRUMS · Sound'),i18n('Scegli un colpo con [KNOB 1]. TUNE cambia l’intonazione e DECAY la durata.'),i18n('Su T4 tocca [SEQ] e gira [SELECT] fino a SOUND.')],
      ['drum-sheet',i18n('GRID · Dettaglio del colpo'),i18n('Qui puoi ripetere, spostare, copiare o eliminare il colpo scelto.'),i18n('In GRID scegli suono e passo con [KNOB 1] e [KNOB 2]. Tieni [OCT+] per 0,4 s. Esci con [OCT−].')],
      ['drum-mute',i18n('ERASE · Mute'),i18n('Spegni un suono senza cancellarne i passi. Qui la cassa è su OFF.'),i18n('Su T4 tieni [EDIT] e tocca un tasto nero. Poi tocca il tasto bianco del suono.')]
    ]],
    ['seq',i18n('SEQ · Sequencer'),[
      ['notes','NOTES',i18n('Le note appaiono su una griglia. In orizzontale leggi il tempo, in verticale l’altezza.'),i18n('Scegli T1, T2 o T3. Tocca [SEQ] e cerca NOTES con [SELECT].')],
      ['note-sheet',i18n('NOTES · Dettaglio nota'),i18n('La striscia sotto la griglia contiene le opzioni della nota selezionata.'),i18n('In NOTES scegli la nota con [KNOB 1]. Tieni [OCT+] per 0,4 s. Esci con [OCT−].')],
      ['pattern','PATTERN',i18n('LEN è il numero di passi. DIV è la durata di ogni passo. In questa guida usiamo 16 e 1/16.'),i18n('Su una traccia synth tocca [SEQ] e gira [SELECT] fino a PATTERN.')],
      ['steps','STEPS',i18n('Ogni casella corrisponde a un tasto bianco. I passi gialli sono quelli del lead.'),i18n('Tieni premuto [SEQ]. Lascia il tasto per uscire.')],
      ['step-held',i18n('STEPS · Dettaglio'),i18n('Modifica la nota, la forza, le ripetizioni o l’anticipo del singolo passo.'),i18n('Tieni [SEQ] e mantieni premuto anche un passo acceso.')],
      ['step-lock',i18n('STEPS · Lock'),i18n('Cambia un parametro solo su quel passo. Qui cambia la distorsione.'),i18n('Con [SEQ] e il passo premuti scegli il parametro con [ALGORITHM] e regola il valore con [PRESETS].')]
    ]],
    ['mix',i18n('GLO · Mixer'),[
      ['mixer','MIX',i18n('I quattro KNOB regolano i volumi. I tasti 1–4 silenziano le tracce, 5–8 le fanno suonare da sole.'),i18n('Tieni premuto [GLO]. Per lasciare il mixer aperto tocca anche [HOME].')],
      ...pages('GLO',[
        ['global','GLOBAL',i18n('Tempo, swing, metronomo e accordatura generale.')],
        ['master','MASTER',i18n('Effetti sull’intero mix. FILT cambia il filtro, ROLL ripete il suono.')],
        ['system','SYSTEM',i18n('Uscita MIDI, sorgente del tempo, ingresso e stato del sistema.')],
        ['drum-global','DRUMS',i18n('Canale MIDI, volume, riverbero e ritardo della batteria.')],
        ['midi','MIDI',i18n('Un canale MIDI per ciascuna traccia.')],
        ['midi2','MIDI 2',i18n('Ingresso, canali liberi, uscita e intervallo del pitch bend.')],
        ['midi3','MIDI 3',i18n('Controllo degli effetti, mappa della batteria, comandi remoti e clock.')],
        ['texture','TEXTURE',i18n('Aggiungi un sottofondo, per esempio vinile o pioggia.')],
        ['texture2','TEXTURE 2',i18n('Velocità del sottofondo, quando suona e come si abbassa al colpo di cassa.')]
      ]),
      ['learn','MIDI Learn',i18n('Associa una manopola di un controller esterno a un parametro dell’FM-1.'),i18n('Tieni [GLO] e tocca il primo tasto nero. Lascia [GLO] e apri la pagina da controllare.')],
      ['learn-knob','MIDI Learn · Send a CC',i18n('La scritta in alto indica quale parametro aspetta il comando MIDI.'),i18n('Gira la manopola sull’FM-1, poi quella sul controller. Per finire tieni [GLO] e tocca il primo tasto nero.')]
    ]],
    ['edit',i18n('EDIT · Synth'),[
      ...pages('EDIT',[
        ['edit1','OSC',i18n('Prima pagina di FAT LEAD. Regola forma d’onda, intonazione, mix e rumore.')],
        ['edit2','FLT',i18n('Seconda pagina di FAT LEAD. CUT apre o chiude il filtro.')],
        ['analog','FILTER',i18n('Solo con il motore ANALOG. Scegli il tipo di filtro e regola frequenza e risonanza.')],
        ['voice','VOICE',i18n('Scegli se suonare più note insieme o una per volta e regola il passaggio tra note.')],
        ['voice2','VOICE 2',i18n('Assegnazione delle voci, scordatura, posizione stereo e mute.')]
      ]),
      ['erase','ERASE',i18n('Puoi cancellare le note corrispondenti a un tasto. Per annullare una modifica usa [EDIT] e [OCT−].'),i18n('Tieni [EDIT]. Se vuoi solo guardare, lascia il tasto senza suonare.')]
    ]],
    ['engines',i18n('EDIT · 12 motori'),engines.flatMap(([name,a,b,text],i)=>[a,b].map((title,j)=>[
      'engine'+(i*2+j),name+' · '+title,text,
      i18n('Su una traccia synth tocca [ENV], poi [SAVE]. Cerca PRESETS con [SELECT]. Scegli **')+name+i18n('** con [KNOB 2], poi [EDIT] e [SELECT] fino a **')+title+'**.'
    ]))],
    ['env',i18n('ENV · Inviluppo'),pages('ENV',[
      ['env','ENV',i18n('La curva mostra come inizia e finisce una nota. ATK regola l’attacco, REL la coda.')],
      ['env-dest','ENV DEST',i18n('Scegli quanto l’inviluppo modifica filtro, intonazione e forma del suono.')]
    ])],
    ['lfo',i18n('LFO · Modulazione'),pages('LFO',[
      ['lfo','LFO',i18n('RATE imposta la velocità della modulazione e WAVE la forma dell’onda.')],
      ['lfo2','LFO 2',i18n('Sincronizza l’onda con il tempo del giro e scegli come riparte.')],
      ['lfo-dest','LFO DEST',i18n('Scegli cosa far oscillare tra intonazione, filtro, forma e volume.')]
    ])],
    ['fx',i18n('FX · Effetti'),[
      ...pages('FX',[
        ['fx','FX',i18n('Distorsione, chorus, delay e riverbero della traccia scelta.')],
        ['filter','FILTER',i18n('Il filtro della traccia. Al centro è spento, a sinistra attenua gli alti e a destra i bassi.')],
        ['slicer','SLICER',i18n('Taglia o ripete il suono con un ritmo. PAT sceglie il disegno ritmico.')],
        ['insert','INSERT',i18n('Aggiunge un effetto alla traccia. La prima manopola sceglie il tipo.')],
        ['insert2','INSERT 2',i18n('MIX regola la quantità di effetto rispetto al suono originale.')],
        ['delay','DLY',i18n('Durata, ripetizioni, tono e livello dell’eco condivisa.')],
        ['reverb','REV/CHO',i18n('Dimensione e smorzamento del riverbero, velocità e profondità del chorus.')]
      ]),
      ['punch','PUNCH',i18n('Effetti da attivare con i tasti mentre il giro suona.'),i18n('Tieni [FX] e prova un tasto. Rilascialo per togliere l’effetto.')]
    ]],
    ['arp',i18n('ARP · Arpeggiatore'),[
      ...pages('ARP',[
        ['arp','ARP',i18n('Riproduce in sequenza le note di un accordo. MODE sceglie l’ordine, RATE la velocità.')],
        ['arp2','ARP 2',i18n('Regola swing e probabilità. HOLD mantiene le note anche dopo il rilascio.')]
      ]),
      ['roll','ROLL',i18n('Ripeti la nota o il colpo al ritmo impostato con [KNOB 1].'),i18n('Tieni premuto [ARP] e suona un tasto.')]
    ]],
    ['sel',i18n('SEL · Scale e accordi'),[
      ...pages('SEL',[
        ['sel','SEL',i18n('Scegli la nota di base, la scala, l’adattamento dei tasti e il tipo di accordo.')],
        ['sel2','SEL 2',i18n('Trasposizione, ritardo fra le note dell’accordo e passaggio tra accordi.')]
      ]),
      ['chords','KEY',i18n('Scegli la tonalità con i tasti e la scala con [KNOB 2].'),i18n('Tieni premuto [SEL] per vedere la mappa.')]
    ]],
    ['rec',i18n('REC · Registrazione'),[
      ['ring4',i18n('REC READY · Con note'),i18n('Quando il giro contiene già delle note, la registrazione segue il tempo impostato.'),i18n('A musica ferma tocca [REC]. Tocca ancora [REC] per uscire prima di suonare.')],
      ['rec-free',i18n('REC READY · Free'),i18n('Parti dalla prima nota. Il tempo si adatta a quello che hai suonato.'),i18n('Con un giro vuoto e fermo tocca [REC] e imposta FREE con [KNOB 1].')],
      ['rec-tempo',i18n('REC READY · Tempo'),i18n('Registra al tempo impostato. LENGTH indica la lunghezza del giro.'),i18n('Con un giro vuoto e fermo tocca [REC] e scegli TEMPO con [KNOB 1].')],
      ['rec-count',i18n('REC READY · Count'),i18n('Prepara il conto alla rovescia prima di suonare.'),i18n('In REC READY con TEMPO selezionato scegli COUNT con [KNOB 3].')],
      ['count-in','COUNT-IN',i18n('Aspetta la fine del conto e inizia a suonare sul primo battito.'),i18n('Con START su COUNT premi [PLAY/STOP].')],
      ['free-take','FREE TAKE',i18n('Il numero grande indica i secondi. A destra vedi le battute e il tempo stimato.'),i18n('In modalità FREE suona la prima nota. Premi [REC] sul primo battito del giro successivo per chiudere.')],
      ['ring20','CLEAR',i18n('Il cerchio rosso indica quanto manca per cancellare la traccia.'),i18n('Tenendo [REC] si avvia la cancellazione. Per annullarla lascia [REC] prima che il cerchio si chiuda.')],
      ['cleared','TRACK 4 CLEARED',i18n('La traccia 4 è stata svuotata. Le altre tracce sono ancora presenti.'),i18n('Se hai sbagliato, tieni subito [EDIT], tocca [OCT−] e lascia tutto.')]
    ]],
    ['save',i18n('SAVE · Sezioni e brano'),[
      ['song','SONG',i18n('Mostra le sezioni A–D e il loro ordine nel brano.'),i18n('Da TRACKS tocca [SAVE] una volta. Per tornare alle tracce tocca [HOME].')],
      ['sections',i18n('SONG · Sezioni'),i18n('1–4 richiamano A–D. Per salvare, 5–8 corrispondono ad A–D. Scegli una sezione libera.'),i18n('A musica ferma tieni premuto [SAVE].')],
      ['song-mode','SONG MODE',i18n('In questa modalità il lettore segue l’ordine delle sezioni.'),i18n('A musica ferma tieni [SAVE] e tocca [13] per passare da LOOP a SONG.')],
      ['loop-mode','LOOP MODE',i18n('È la modalità usata nella guida. Il tuo giro si ripete finché non lo fermi.'),i18n('Se vedi SONG MODE, a musica ferma tieni [SAVE] e tocca [13] una volta.')],
      ['song-record','SONG REC',i18n('Registra in che ordine richiami le sezioni e per quante battute le suoni.'),i18n('Tieni [SAVE] e tocca [14]. Per terminare ripeti il gesto oppure ferma la riproduzione.')],
      ['chain',i18n('SONG · Chain'),i18n('Le sezioni scelte suonano in successione. Qui ascolti A, poi B due volte.'),i18n('Con A e B già salvate, avvia il giro. Tieni [SAVE], tocca [1] [2] [2] e lascia [SAVE].')],
      ['again','AGAIN: A',i18n('A è già occupata. Un secondo tocco sullo stesso tasto entro tre secondi la sovrascrive.'),i18n('Lascia [SAVE]. Scegli una sezione libera prima di riprovare.')],
      ['saved','SAVED A',i18n('La conferma appare in basso quando lasci SAVE.'),i18n('Per salvare in A, se è libera, tieni [SAVE], tocca [5] e lascia [SAVE].')],
      ...pages('SAVE',[
        ['presets','PRESETS',i18n('Scegli un suono con [KNOB 1] oppure cambia motore con [KNOB 2].')],
        ['user','USER',i18n('Le 32 posizioni per i tuoi suoni personali. EMPTY indica una posizione libera.')],
        ['section','SECTION',i18n('Le quattro sezioni. USED indica una posizione già occupata.')],
        ['tools','TOOLS',i18n('CLRSQ cancella il pattern, INIT ripristina il suono e NEW azzera il giro di lavoro.')]
      ]),
      ['fav','FAV ADDED',i18n('Il suono è stato aggiunto ai preferiti e comparirà in cima alla lista.'),i18n('In PRESETS gira [KNOB 4] a destra per aggiungere il suono, a sinistra per rimuoverlo.')],
      ['new-warn','AGAIN: NEW',i18n('Manca un solo scatto per cancellare tutto il giro di lavoro.'),i18n('Se vuoi fermarti, lascia la manopola e aspetta che scompaia il messaggio.')],
      ['new-loop','NEW LOOP, A-D KEPT',i18n('Il giro è stato azzerato. Le sezioni salvate sono rimaste in memoria.'),i18n('Tocca [HOME] per tornare a TRACKS.')]
    ]],
    ['menu',i18n('HOME · Impostazioni'),[
      ...menu.map(([title,text],i)=>['menu'+i,title,text,i18n('Tieni [HOME] per 0,7 s. Con [SELECT] vai a **')+title+i18n('**. Esci con [OCT−].')]),
      ['calibrate-key',i18n('Calibrazione · Tasti'),i18n('Serve se i comandi rispondono in modo errato. Premi il tasto indicato sul display.'),i18n('In SYSTEM del menu HOME scegli HARDWARE CALIBRATION e tocca [OCT+]. Per annullare aspetta 30 secondi senza toccare nulla.')],
      ['calibrate-knob',i18n('Calibrazione · Manopole'),i18n('Dopo i tasti il display mostra una manopola per volta.'),i18n('Gira a destra la manopola indicata. Con 30 secondi di inattività mantieni la configurazione precedente.')],
      ['about','ABOUT',i18n('Versione di SLOOP e crediti. I dati della tua FM-1 possono differire da quelli del simulatore.'),i18n('Tieni [HOME]. Vai a SYSTEM con [SELECT], seleziona ABOUT con [KNOB 4] e tocca [OCT+].')],
      ['locked','LOCK',i18n('La pagina resta aperta quando lasci il tasto. Qui è bloccata la vista STEPS.'),i18n('Tieni [SEQ] e tocca [HOME]. Tocca di nuovo [HOME] per uscire.')]
    ]],
    ['vis',i18n('HOME · Visualizzatori'),visuals.map(([name,info],i)=>[
      'vis'+i,name,info,i18n('Da TRACKS tocca [HOME]. Gira [SELECT] fino a **')+name.toUpperCase()+i18n('**. Tocca [HOME] per uscire.')
    ])]
  ];
  const dialog=$('#viewer'), group=$('#group'), list=$('#screenList');
  const canvas=$('#bigScreen'), context=canvas.getContext('2d',{alpha:false});
  const pause=$('#pauseVis'), prev=$('#screenPrev'), next=$('#screenNext');
  let groupIndex=0, item=0, revision=0, timer, animateVisual, isPaused=lowMotion;
  const shortcuts={HOME:'home',FX:'fx',SEL:'sel',ENV:'env',LFO:'lfo',EDIT:'edit',GLO:'mix',SAVE:'save',ARP:'arp',SEQ:'seq',REC:'rec'};
  book.forEach(([key,title])=>group.add(new Option(title,key)));
  function move(delta){
    const len=book[groupIndex][2].length;
    if(delta<0?prev.disabled:next.disabled)return;
    if(item+delta<0)show(groupIndex-1,book[groupIndex-1][2].length-1);
    else if(item+delta>=len)show(groupIndex+1,0);
    else show(groupIndex,item+delta);
  }
  function stop(){
    revision++;
    clearTimeout(timer);
    animateVisual=null;
  }
  function setPause(){
    pause.innerHTML=icon(isPaused?'play':'pause')+(isPaused?i18n('Riproduci'):i18n('Pausa'));
  }
  async function render(id){
    stop();
    const version=revision;
    const animated=id.startsWith('vis');
    canvas.dataset.screen=id;
    canvas.removeAttribute('data-loaded');
    context.clearRect(0,0,240,240);
    $('#screenError').hidden=true;
    pause.hidden=!animated;
    try{
      if(animated){
        setPause();
        const reel=new Image();
        reel.src=lcdFrames.visual[Number(id.slice(3))];
        await reel.decode();
        if(version!==revision)return;
        let n=0;
        animateVisual=()=>{
          if(version!==revision)return;
          context.drawImage(reel,n%8*240,Math.floor(n/8)*240,240,240,0,0,240,240);
          canvas.dataset.frame=n;
          n=(n+1)%32;
          if(!isPaused)timer=setTimeout(animateVisual,64);
        };
        animateVisual();
      }else{
        await lcd.ready;
        if(version!==revision)return;
        delete canvas.dataset.frame;
        lcd.draw(context,id,0,0,240);
      }
      canvas.dataset.loaded=id;
    }catch(error){
      if(version!==revision)return;
      $('#screenError').hidden=false;
      pause.hidden=true;
    }
  }
  function show(g,i,frameId){
    if(!book[g]?.[2][i])return;
    const [key,title,entries]=book[g];
    if(groupIndex!==g || !list.length){
      list.replaceChildren(...entries.map((entry,j)=>new Option(entry[1],String(j))));
    }
    groupIndex=g;item=i;
    group.value=key;
    list.selectedIndex=i;
    const [id,name,info,how]=entries[i];
    canvas.setAttribute('aria-label',title+', '+name);
    $('#screenText').innerHTML='<p>'+markup(info)+'</p><p>'+markup(how)+'</p>';
    $('#screenCount').textContent=pad(i+1)+' / '+pad(entries.length);
    prev.disabled=!g&&!i;
    next.disabled=g===book.length-1&&i===entries.length-1;
    render(frameId||id);
  }
  function open(id){
    const current=$('#panel').dataset.screen;
    const fromPanel=id==='LCD'||!id;
    const drumPage=scene.track===4&&(id==='SEQ'||id==='EDIT');
    const key=fromPanel?(fix>=0?'help':'guide'):drumPage?'drums':shortcuts[id];
    let i=0;
    if(key==='guide')i=position(step,gesture)-1;
    if(key==='help')i=fixes.slice(0,fix).reduce((sum,s)=>sum+s.cues.length,0)+gesture;
    showMenu(false);
    sloopAudio.stop();
    dialog.showModal();
    show(book.findIndex(([k])=>k===key),i,id==='LCD'?current:null);
  }
  group.onchange=()=>show(group.selectedIndex,0);
  list.onchange=()=>show(groupIndex,list.selectedIndex);
  next.onclick=()=>move(1);
  prev.onclick=()=>move(-1);
  pause.onclick=()=>{
    isPaused=!isPaused;
    setPause();
    if(isPaused)clearTimeout(timer);
    else animateVisual?.();
  };
  $('#screens').onclick=()=>open();
  $('#closeViewer').onclick=()=>dialog.close();
  dialog.addEventListener('close',stop);
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      move(e.key==='ArrowRight'?1:-1);
    }
  });
  // Published shortcuts can open a group without moving the lesson.
  const link=new URL(location.href);
  const target=book.findIndex(([key])=>key===link.searchParams.get('schermate'));
  if(target>=0){
    dialog.showModal();
    const requested=link.searchParams.get('schermo');
    const entry=book[target][2].findIndex(row=>row[0]===requested);
    show(target,Math.max(0,entry));
    dialog.addEventListener('close',()=>{
      const current=new URL(location.href);
      current.searchParams.delete('schermate');
      current.searchParams.delete('schermo');
      history.replaceState(null,'',current);
    },{once:true});
  }
  return {open};
})();
