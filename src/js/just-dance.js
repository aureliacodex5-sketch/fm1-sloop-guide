'use strict';
(()=>{
  const {steps,groups,bpm,changes}=study;
  const copy=[
    ['Tempo','Due battute, una mano',
     'Premi **Ascolta** per sentire il risultato. Sul tuo FM-1 vai su **TRACKS** con [HOME] e gira [SELECT] fino a **119 BPM**.',
     'Parti da un loop vuoto e fermo. Salva prima quello a cui stai lavorando.'],
    ['Preset','Scegli FAT LEAD',
     'Gira [ALGORITHM] fino a **T3**, poi [PRESETS] verso destra fino a **FAT LEAD** di ANALOG.',
     'Lascia l’ottava a 0. Tieni premuto il bianco [7] per sentire il Mi di partenza.'],
    ['ARP','Fai ripetere il Mi',
     'Tocca [ARP]. Su **ARP 1/2** gira [KNOB 1] a destra fino a **REPEA** e [KNOB 2] a sinistra fino a **1/8**.',
     'REPEA è REPEAT sul display. Tieni premuto [7] e conta quattro colpi. Puoi suonare con PLAY fermo.'],
    ['GATE','Lascia un piccolo stacco',
     'Resta su **ARP 1/2** e gira [KNOB 4] a destra fino a **GATE 90%**. Prova di nuovo [7].',
     'Alterna FAT LEAD e Questo passo. Il Mi ora occupa quasi tutto l’ottavo. Devi ancora sentire quattro attacchi.'],
    ['Oscillatori','Passa all’onda quadra',
     'Tocca [EDIT]. Su **OSC 1/5** gira [KNOB 1] a destra da **SAW** a **SQR**. Con [KNOB 2] scendi a **DTN 0 ct**.',
     'L’onda quadra dà al riff quel timbro nasale. Con i due oscillatori accordati, le ripetizioni sono più uniformi.'],
    ['Inviluppo','Taglia la coda',
     'Tocca [ENV]. Su **ENV 1/2** gira [KNOB 4] a sinistra fino a **REL 3.7 ms**.',
     'Ascolta lo spazio fra i quattro Mi. GATE decide quando lasciare la nota, REL quanto dura il suono dopo il rilascio.'],
    ['Effetti','Allarga il synth',
     'Tocca [FX]. Su **FX 1/7** porta [KNOB 2] a **CHO 50%**, [KNOB 3] a **DLY 8%** e [KNOB 4] a **REV 6%**.',
     'Prova in cuffia. Il chorus allarga il suono. L’eco e il riverbero restano bassi per lasciare nitido il cambio di nota.'],
    ['Riff','Segui i cinque cambi',
     'Tocca [ARP] e lascia PLAY fermo. Tieni [7] per **4** colpi, [N7] per **4**, [N5] per **3**, [10] per **4** e [N7] per **1**.',
     'N indica un tasto nero. Il La entra già al passo 12. Prova a 90 BPM, poi torna a 119. Per finire, riporta MODE su OFF con KNOB 1.']
  ].map(row=>row.map(i18n));
  const controls=changes.filter(c=>c.id!==17&&c.id!==18);
  const gate=controls.find(c=>c.label==='GATE');
  controls.push({...gate,id:32}); // mirror the ARP gate on the browser sequence
  const sequence=groups.flatMap((g,i)=>Array.from({length:g.count},(_,pulse)=>({i,pulse})));
  // The repeated G# has two different lengths. Give each occurrence its
  // own pad so the last eighth is visible even on narrow screens.
  const pitches={64:i18n('Mi4'),68:i18n('Sol♯4'),63:i18n('Re♯4'),69:i18n('La4')};
  patchLesson({copy,groups,controls,sequence,pitches,division:8,preset:'FAT LEAD'});
})();
