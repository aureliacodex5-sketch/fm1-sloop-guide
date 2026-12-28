'use strict';
(()=>{
  const {groups,changes,phrases,left,practiceFrom,bassStep}=study;
  const last=study.steps.length-1;
  const copy=[
    ['Tempo','Due mani, due tracce',
     'Premi **Ascolta**. Prova **T1** per le note basse, **T3** per la melodia e **T1 + T3** per sentirle insieme. Sul tuo FM-1 parti da un loop vuoto e fermo.',
     'Salva prima il tuo lavoro. Vai su **TRACKS** con [HOME]. Con [SELECT] imposta **118 BPM**. Per avere le due parti già registrate, scarica il progetto in fondo.'],
    ['T1 · SYN BRASS','Prepara la mano sinistra',
     'Su **T1** gira [PRESETS] a destra fino a **SYN BRASS** di ANALOG. Con [KNOB 2] porta **LEVEL a 64**. Da OCT 0 tocca [OCT−] e ancora [OCT−].',
     'Controlla **OCT −2**. N indica un tasto nero. I tasti senza N sono bianchi. Lascia PLAY fermo per provare a mano.'],
    ['T1 · OCT −2','Suona le note basse',
     'Premi **Ascolta** e segui le quattro frasi. Suona [N6] [7] [6] · [6] [11] · [11] [7] · [7] [8] [N6]. Tieni ogni nota fino al cambio.',
     'Riprendi la prima nota di ogni frase, anche se coincide con la precedente. Per esercitarti più lentamente premi **90 BPM** nella guida.'],
    ['T3 · SYN BRASS','Sali alla melodia',
     'Tocca [OCT+] e ancora [OCT+] per tornare a **OCT 0**. Con [ALGORITHM] scegli **T3**. Gira [PRESETS] a destra fino a **SYN BRASS**.',
     'Prova il nero [N9]. È il Do♯ alto che apre il riff. Suona una nota alla volta e lascia ARP su OFF.'],
    ['T3 · CUT','Apri il filtro',
     'Premi [EDIT]. Da **OSC 1/5** gira [SELECT] di uno scatto a destra fino a **FLT 2/5**. Con [KNOB 1] porta **CUT a 555 Hz**.',
     'La mano destra diventa più brillante. T1 conserva il timbro di partenza e lascia spazio alla melodia.'],
    ['T3 · FX','Allarga gli ottoni',
     'Premi [FX]. Su **FX 1/7** porta [KNOB 2] a **CHO 36%** e [KNOB 4] a **REV 31%**. Torna a TRACKS con [HOME].',
     'Il chorus allarga il suono. Lascia il delay com’è per distinguere bene le due note corte iniziali.'],
    ['Frase 1','Due tocchi e una tenuta',
     'Suona [N9] [11] veloci, poi tieni [N9]. Stacca un attimo, scendi al nero [N6] e tienilo. Lascia respirare la fine della frase.',
     'Do♯, Si, Do♯, Fa♯. Premi **Ascolta** per ripetere solo questa frase. Per aggiungere la mano sinistra scegli **T1 + T3**.'],
    ['Frase 2','Parti un tasto più in alto',
     'Parti dal bianco [13]. Scendi al nero [N9] e torna subito su [13]. Tocca ancora [N9] e tieni [11].',
     'Re, Do♯, Re, Do♯, Si. I primi tre attacchi sono ravvicinati. Allunga solo il Si finale.'],
    ['Frase 3','Torna al Fa♯',
     'Ripeti [13] [N9] [13], ma questa volta tieni il secondo Re. Scendi direttamente a [N6] e tienilo.',
     'Re, Do♯, Re, Fa♯. Comincia come la seconda frase e finisce come la prima.'],
    ['Frase 4','Chiudi sul La',
     'Suona [11] [10] [11] vicini. Poi scandisci [10] [N7] [11] e tieni [10].',
     'Si, La, Si, La, Sol♯, Si, La. Il salto dal nero N7 al bianco 11 prepara il La finale.'],
    ['Giro completo','Riunisci le due mani',
     'Premi **Ascolta**. Scegli **T1** e suona la melodia su T3 a **OCT 0**. Poi scegli **T1 + T3** e confronta il tuo giro.',
     'Sul progetto caricato, tieni [GLO] e tocca [3] per togliere o rimettere la melodia. Con [GLO] e [1] fai lo stesso per le note basse.']
  ].map(row=>row.map(i18n));
  const pitches={38:'Re2',40:'Mi2',41:'Fa2',42:'Fa♯2',47:'Si2',66:'Fa♯4',68:'Sol♯4',69:'La4',71:'Si4',73:'Do♯5',74:'Re5'};
  for(const n in pitches)pitches[n]=i18n(pitches[n]);

  // Both voices use the same sixteenth clock. Keep each held key lit up to
  // its release, including a separate label index for a repeated key.
  function timeline(rows,low){
    const hits=new Map();
    return rows.flatMap(row=>{
      if(!low)hits.clear();
      const slots=Array.from({length:16},()=>({}));
      for(const [at,n,len] of row){
        const i=groups.findIndex(g=>g.note===n);
        const occurrence=hits.get(i)??0;
        hits.set(i,occurrence+1);
        slots.fill({i,occurrence},at,at+len);
      }
      return slots;
    });
  }
  const sequence=timeline(phrases,false),lowSequence=timeline(left,true);
  const mixes=$$('[data-mix]');
  let mask=5,pads;
  const hand=()=>mask===1?0:2;
  function selectMix(value){
    mask=value;
    for(const btn of mixes)btn.setAttribute('aria-pressed',+btn.dataset.mix===mask);
    pads.forEach((pad,i)=>pad.hidden=groups[i].track!==hand());
    $('#handLabel').textContent=hand()===0?'T1 · OCT −2':'T3 · OCT 0';
    $('#clips').dataset.mix=mask;
  }
  const practice={
    mask:()=>mask,guideTrack:hand,
    sequence:k=>k===0?lowSequence:sequence,
    screenStep:k=>k===0?bassStep:last,
    timed:n=>n===bassStep||n>=practiceFrom,
    connect(refresh,buttons){
      pads=buttons;
      for(const btn of mixes)btn.onclick=()=>{selectMix(+btn.dataset.mix);refresh()};
    },
    select(n){
      if(n===0||n===last)selectMix(5);
      else if(n<=bassStep)selectMix(1);
      else if(n<practiceFrom)selectMix(4);
      else selectMix(mask);
    }
  };
  function lane(k,row){
    const el=document.createElement('span');
    el.className='lane t'+k;
    el.innerHTML='<b>T'+k+'</b>';
    for(const [at,n,len] of row){
      const cell=document.createElement('span');
      cell.style.gridColumn=(at+2)+' / span '+len;
      cell.textContent=groups.find(g=>g.note===n).key;
      cell.title=pitches[n];
      cell.dataset.at=at;
      cell.dataset.end=at+len;
      el.append(cell);
    }
    return el;
  }
  const clips=phrases.map((row,i)=>{
    const button=document.createElement('button');
    button.dataset.practice=i;
    button.className='clip';
    const title=document.createElement('strong');
    title.textContent=copy[practiceFrom+i][0];
    button.append(title,lane(3,row),lane(1,left[i]));
    $('#clips').append(button);
    return {button,cells:[...button.querySelectorAll('[data-at]')]};
  });
  function renderBeat(step,current,repeat){
    clips.forEach(({button,cells},i)=>{
      const now=step>=0&&Math.floor(step/16)===i;
      button.setAttribute('aria-pressed',i===repeat);
      button.classList.toggle('now',now);
      for(const cell of cells)cell.classList.toggle('hit',now&&step%16>=+cell.dataset.at&&step%16<+cell.dataset.end);
    });
    $('#full').setAttribute('aria-pressed',repeat===null);
  }
  const topics=copy.map((row,n)=>n<=bassStep?'T1 · SYN BRASS':n===last?'T1 + T3':'T3 · SYN BRASS');
  patchLesson({copy,groups,controls:changes,sequence,pitches,practice,division:16,topics,renderBeat});
})();
