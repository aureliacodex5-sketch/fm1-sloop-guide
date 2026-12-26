'use strict';
(()=>{
  const copy=[
    ['Tempo','Conta fino a sette',
     'Premi **Ascolta**. Su un loop nuovo e fermo tocca [HOME], seleziona **T1** con [ALGORITHM] e gira [SELECT] fino a **128 BPM**.',
     'Conta 1 2 3 4, poi 1 2 3. A ogni giro cambia la nota grave del riff di T1. Salva il tuo lavoro prima di iniziare.'],
    ['Preset','Parti da SAW BASS',
     'Su **T1** gira [PRESETS] a destra fino a **SAW BASS** di ANALOG. Con [KNOB 2] porta **LEVEL a 66**.',
     'Lascia OCT a 0. Tieni il tasto bianco [7] per il Mi basso. Il preset abbassa già la tastiera di due ottave.'],
    ['ENV','Tieni ferma la nota',
     'Premi [ENV]. Con [KNOB 3] imposta **SUS 82%**. Gira [SELECT] a destra su **ENV DEST** e porta [KNOB 1] a **FLT 0%**.',
     'Il volume resta alto. Il filtro non riparte più a ogni nota.'],
    ['EDIT','Isola la parte centrale',
     'Premi [EDIT]. Gira [SELECT] fino a **FILTER 3/5**. Con [KNOB 1] scegli **TYPE BP**. Con [KNOB 4] scendi a **KTR 0%**.',
     'BP lascia passare una fascia di frequenze. Azzera KTR per mantenerla ferma anche quando sali di un’ottava.'],
    ['CUT · RES','Trova il timbro nasale',
     'Sempre su **FILTER 3/5**, gira [KNOB 2] fino a **CUT 1.2 kHz**. Porta [KNOB 3] a **RES 83%**.',
     'Alterna SAW BASS e Questo passo. Se il suono fischia troppo sul tuo FM-1, abbassa RES di qualche punto.'],
    ['FX','Allarga il suono',
     'Premi [FX]. Su **FX 1/7** imposta **CHO 24%** con [KNOB 2] e **REV 19%** con [KNOB 4].',
     'Lascia DLY a zero per distinguere bene le due note veloci.'],
    ['FX · FILTER','Togli i bassi',
     'Da FX gira [SELECT] su **FILTER 2/7**. Gira [KNOB 1] a destra fino a **FILT HP73%**.',
     'Questo secondo filtro agisce su tutta la traccia. Ripeti il passaggio anche se hai importato la patch JSON.'],
    ['LFO','Una sola onda lenta',
     'Premi [LFO]. Con [KNOB 2] scegli **WAVE TRI**. Gira [SELECT] su **LFO 2**. Imposta **SYNC 4BAR** con [KNOB 1] e **TRIG FREE** con [KNOB 2].',
     'FREE fa scorrere l’onda tra le note. La sentirai quando la collegherai al filtro.'],
    ['LFO DEST','Muovi il filtro',
     'Con [SELECT] vai a **LFO DEST**. Gira [KNOB 2] fino a **FLT +14%**. Tieni [7] per otto secondi.',
     'Il suono si apre e si richiude senza cambiare nota. La patch è pronta. Prova il riff qui sotto o prosegui per programmarlo.'],
    ['SEQ','Un giro di 28 passi',
     'Premi [HOME]. Con [KNOB 3] imposta **STEPS 28**. Tieni [SEQ], tocca il primo nero [N1] e lascia [SEQ].',
     'Usa il valore iniziale DIV 1/16. Se è diverso, tieni SEQ e regolalo con KNOB 2. Attiva «Ripeti solo il primo giro» per esercitarti.'],
    ...[[7,'Mi2',[1,9,15]],[14,'Mi3',[5,11]],[13,'Re3',[7,13]],
        [13,'Re3',[3,5,11]],[14,'Mi3',[4,9]],[7,'Mi2',[7]]].map(([key,name,slots],i)=>{
      const page=i<3?1:2;
      const intro=i===3?i18n('Tieni [SEQ], tocca [N2] e rilascia.')+' ':'';
      const text=i18n('Tocca [{key}] e rilascia. Tieni [SEQ] e tocca {slots}. Lascia [SEQ].')
        .replace('{key}',key).replace('{slots}',slots.map(n=>'['+n+']').join(' '));
      const hint=i18n('Usa i tasti bianchi. Sul display controlla i passi {steps}.')
        .replace('{steps}',slots.map(n=>n+(page-1)*16).join(', '));
      return ['N'+page+' · '+i18n(name),i18n(name)+' · '+i18n('Pagina')+' '+page,intro+text,hint];
    }),
    ['LEN · 1–9','Allunga le prime note',
     'Tocca [SEQ] e vai su **NOTES**. Scegli il passo con [KNOB 1] e regola **LEN** con [KNOB 3]. Sul passo **1** metti **4**. Su **5, 7, 9** metti **2**.',
     'LEN conta i sedicesimi. Un trattino nella griglia indica che la nota precedente continua.'],
    ['LEN · 11–15','Completa il primo gruppo',
     'Con [KNOB 1] scegli **11**, poi **13**. Per ciascuno porta [KNOB 3] a **LEN 2**. Al passo **15** metti **LEN 4**.',
     'Il Mi basso attraversa il cambio di pagina e dura fino al passo 18 compreso.'],
    ['LEN · 19–27','Il passaggio veloce',
     'Lascia **19 e 20** a **LEN 1**. Scegli **21, 23, 25, 27** con [KNOB 1]. Su ciascuno imposta **LEN 2** con [KNOB 3].',
     'Tra il quinto e il sesto battito senti Re, Mi, Re. Il terzo attacco dura il doppio degli altri due.'],
    ['GATE','Separa gli attacchi',
     'Con [SELECT] passa a **PATTERN**. Gira [KNOB 4] fino a **GATE 95%**.',
     'Resta un piccolo spazio tra le note. Se vuoi più stacco, prova 85%.'],
    ['T1 · 7/4','Prova il synth da solo',
     'Torna su [HOME] e premi [PLAY]. Conta **1 2 3 4, 1 2 3**. Premi di nuovo [PLAY] per fermarti.',
     'Togli la spunta a «Ripeti solo il primo giro» per sentire la batteria dal secondo giro e il basso dal terzo.'],
    ['T2 · FM BASS','Prepara il basso',
     'Scegli **T2** con [ALGORITHM]. Gira [PRESETS] a sinistra fino a **FM BASS**. Imposta [KNOB 2] su **LEVEL 80** e [KNOB 3] su **STEPS 14**.',
     'Tieni [SEQ], gira [KNOB 2] su **DIV 1/8** e rilascia. Per ascoltare l’ingresso che si sente a 1:35 nel video, premi **Batteria → basso** nel mixer.'],
    ['T2 · Mi1','Scrivi il Mi grave',
     'Tocca [OCT−] una volta. Premi e rilascia il bianco [7]. Tieni [SEQ] e tocca [1] [2] [4] [6] [8] [10] [12] [14]. Lascia [SEQ] e tocca [OCT+].',
     'Il primo Mi1 cade con la cassa. Poi suona fra un colpo e il successivo. Conta **uno e due e…**. I passi pari sono tutti gli «e».'],
    ['T2 · Mi2','Tre salti di ottava',
     'Con OCT a 0 tocca di nuovo [7]. Tieni [SEQ], tocca [3] [9] [13] e rilascia [SEQ].',
     'Ora premi e rilascia [SEQ]. Su **PATTERN** porta [KNOB 4] a **GATE 90%**. Lascia vuoti i passi 5, 7 e 11.'],
    ['T2 · Timbro','Dai corpo al Mi',
     'Premi [EDIT]. Con [SELECT] vai a **EDIT 2** e porta [KNOB 1] su **IDX 44%**. Premi [FX]. Su **FILTER** gira [KNOB 1] a sinistra fino a **LP89%**.',
     'IDX rende più incisivo l’attacco. Il filtro ammorbidisce le note alte. Se FX si apre su un’altra pagina, cerca FILTER con SELECT.'],
    ['T2 · GLIDE','Collega i cambi di nota',
     'Premi [EDIT]. Con [SELECT] vai a **VOICE**. Lascia **VCE LEG**. Imposta [KNOB 2] su **GLD 120ms** e [KNOB 3] su **GLMOD TIME**. Torna su [HOME].',
     'Il loop sul dispositivo resta in Mi. Nella demo e nei file SONG ho attivato SLIDE sul passo 14 per passare alla nota del giro successivo.'],
    ['T4 · 909','Prepara la batteria',
     'Con [ALGORITHM] vai su **T4**. Scegli **909** con [PRESETS]. Imposta [KNOB 2] su **LEVEL 28** e [KNOB 3] su **STEPS 14**.',
     'Tieni [SEQ], gira [KNOB 2] su **DIV 1/8** e rilascia. Parti con la batteria bassa per sentire bene il riff.'],
    ['T4 · Cassa','Una cassa per battito',
     'Tocca [1] e rilascia. Tieni [SEQ] e tocca [1] [3] [5] [7] [9] [11] [13]. Rilascia [SEQ].',
     'Hai messo la cassa su tutti e sette i battiti. I passi pari sono ancora liberi.'],
    ['T4 · Clap','Tre battiti accentati',
     'Tocca [4] e rilascia. Tieni [SEQ], tocca [3] [7] [11] e lascia [SEQ].',
     'Il clap si aggiunge alla cassa sui battiti 2, 4 e 6.'],
    ['T4 · Hi-hat','Chiudi il ritmo',
     'Tocca [5] e rilascia. Tieni [SEQ] e tocca [2] [4] [6] [8] [10] [12] [14]. Lascia [SEQ].',
     'Ora il charleston suona tra una cassa e la successiva. T3 resta libera.'],
    ['GLO · MUTE','Parti con il solo synth',
     'Torna su **T1** con [ALGORITHM]. Tieni [GLO], tocca [2] e [4], poi rilascia [GLO]. Premi [PLAY].',
     'T2 e T4 sono in muto. Per il primo giro ascolta solo il synth e conta **1 2 3 4, 1 2 3**.'],
    ['GLO · 4','Fai entrare la batteria',
     'Sul settimo battito del primo giro tieni [GLO]. Poco prima che torni l’**uno**, tocca [4] e rilascia [GLO].',
     'Nel secondo giro senti il synth e la batteria 909. Lascia il basso in muto e conta altri sette battiti.'],
    ['GLO · 2','Fai entrare il basso',
     'Sul settimo battito del secondo giro tieni [GLO]. Poco prima che torni l’**uno**, tocca [2] e rilascia [GLO].',
     'Dal terzo giro suonano tutte e tre le tracce. Per tornare al solo synth, tieni GLO e tocca 2 e 4.'],
    ['Live','Suona tu il lead',
     'Ferma l’FM-1 con [PLAY] e torna su [HOME]. Nella guida scegli **Suona tu** e tieni [7]. Muovi **CUT** e alza **DLY**.',
     'Per suonare sopra il giro di basso, scegli **Batteria → basso**. Dopo sette battiti entra T2. Accendi T1 e scegli **Suona tu**.']

  ].map(row=>row.map(i18n));
  const topics=copy.map((_,n)=>n<21?'T1 · SAW BASS':n<26?'T2 · FM BASS':n<30?'T4 · 909':'T1 · '+(n<33?'MUTE':'LABIRINTO'));
  const groups=[[35,4],[36,5],[40,7],[43,9],[50,13],[52,14]].map(([note,key])=>({note,key}));
  const pitches={35:i18n('Si1'),36:i18n('Do2'),40:i18n('Mi2'),43:i18n('Sol2'),50:i18n('Re3'),52:i18n('Mi3')};
  const {patterns,changes}=study;
  const bassRows=study.backing[1].map((row,i)=>study.early[1][i]??row);
  const bassNotes={28:i18n('Mi1'),31:i18n('Sol1'),47:i18n('Si2'),48:i18n('Do3'),...pitches};
  const sequence=patterns.flatMap(row=>{
    let i;
    return row.map(step=>{
      if(step[4])i=groups.findIndex(g=>g.note===step[0]);
      return {i};
    });
  });
  const cells=[];
  for(let n=1;n<=7;n++){
    const beat=document.createElement('div');
    beat.innerHTML='<b>'+n+'</b>'+'<span></span>'.repeat(4);
    $('#seven').append(beat);
    cells.push(...beat.querySelectorAll('span'));
  }
  const targets=[[1,9,15],[5,11],[7,13],[19,21,27],[20,25],[23],[1,5,7,9],[11,13,15],[19,20,21,23,25,27]];
  function renderBeat(step,current){
    const row=Math.max(0,Math.floor(step/28)),pos=step%28;
    const pattern=patterns[row];
    const bass=$('#bassEntry').getAttribute('aria-pressed')==='true';
    const intro=bass&&$('#seven').classList.contains('countIn');
    $('#seven').classList.toggle('bass',bass);
    $('#riffHelp').hidden=bass;
    $('#bassHelp').hidden=!bass;
    $('#cycle').textContent=i18n('Giro')+' '+(row+1)+' / '+($('#firstOnly').checked?1:4)+' · '+pitches[pattern[0][0]];
    if(bass)$('#cycle').textContent=intro?i18n('Solo batteria'):'T2 · '+bassNotes[bassRows[row][0][0]]+' · '+(row+1)+' / '+($('#firstOnly').checked?1:4);
    cells.forEach((cell,j)=>{
      const low=bassRows[row][0][0],note=bassRows[row][Math.floor(j/2)][0];
      cell.classList.toggle('upper',bass&&note>low);
      if(bass){
        cell.textContent=j%2?'':bassNotes[note]||'–';
        cell.classList.toggle('hit',!!note);
        cell.classList.toggle('now',!intro&&pos>=0&&j===Math.floor(pos/2)*2);
        cell.classList.remove('target');
        cell.parentElement.classList.toggle('beat',pos>=0&&Math.floor(j/4)===Math.floor(pos/4));
        return;
      }
      const hit=pattern[j][4]!==0;
      cell.textContent=hit?groups[sequence[row*28+j].i].key:'–';
      cell.classList.toggle('hit',hit);
      cell.classList.toggle('now',j===pos);
      cell.classList.toggle('target',step<0&&!!targets[current-10]?.includes(j+1));
      cell.parentElement.classList.toggle('beat',pos>=0&&Math.floor(j/4)===Math.floor(pos/4));
    });
  }
  // DLY starts at zero in both patches. Include it for live edits.
  const controls=[...changes,{id:35,base:0,target:0,step:5}];
  patchLesson({copy,groups,controls,sequence,pitches,division:16,topics,renderBeat,makeLive:liveLead});
})();

// Live controls send parameter changes to the same SLOOP voice as the lesson.
function liveLead({pads,controls,hold,release,toggle,restart,setMode,change,reset,refresh}){
  const shortcuts='ASDFGH',down=new Map();
  pads.forEach((pad,i)=>{
    const letter=document.createElement('small');
    letter.textContent=shortcuts[i];
    pad.append(letter);
    pad.setAttribute('aria-keyshortcuts',shortcuts[i]);
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||$('#zoomLCD').open||e.target.matches('select,textarea,[contenteditable=true]'))return;
    const key=e.code.match(/^(?:Digit|Numpad)([124])$/);
    if(key){
      e.preventDefault();
      parts.find(part=>part.k===Number(key[1])-1).button.click();
      return;
    }
    if(!e.code.startsWith('Key'))return;
    const i=shortcuts.indexOf(e.code.slice(3));
    if(i<0)return;
    e.preventDefault();down.set(e.code,i);hold(i);
  });
  document.addEventListener('keyup',e=>{
    if(!down.delete(e.code))return;
    if(down.size)hold([...down.values()].at(-1));
    else release();
  });
  const dials=$$('[data-param]').map(input=>{
    const id=+input.dataset.param;
    input.oninput=()=>change(id,+input.value);
    return {input,index:controls.findIndex(c=>c.id===id),out:input.previousElementSibling};
  });
  // The check box follows the score until the first manual toggle.
  // Keep the all-muted mix (0) distinct from automatic playback (null).
  const automatic=$('#autoMix');
  const schedule=study.patterns.map((_,phrase)=>Object.entries(study.backing).reduce(
    (mask,[k,rows])=>rows[phrase].some(s=>s[0])?mask|(1<<k):mask,1));
  let selection=null,audible=schedule[0];
  const bassEntry=$('#bassEntry');
  let bassDemo=false,counting=false;
  function bassMode(on){
    bassDemo=on;
    counting=on;
    bassEntry.setAttribute('aria-pressed',String(on));
    $('#seven').classList.toggle('countIn',on);
  }
  bassEntry.onclick=()=>{
    if(bassDemo){select(null);return}
    bassMode(true);
    automatic.checked=false;
    selection=10;
    restart();
  };
  function select(mask){
    bassMode(false);
    selection=mask;
    automatic.checked=mask===null;
    refresh();
  }
  automatic.onchange=()=>select(automatic.checked?null:audible);
  $('#allParts').onclick=()=>select(11);
  const parts=$$('[data-part]').map(button=>{
    const k=+button.dataset.part;
    const row=document.createElement('span');
    row.className='pulses';
    row.setAttribute('aria-hidden','true');
    const lights=study.tracks[k].pattern.map(s=>{
      const light=document.createElement('i');
      if(k===3)light.className=s[0]===9?'accent':s[0]===1?'hit':'hat';
      else if(s[4])light.className=s[0]===study.tracks[k].pattern[0][0]+12?'accent':'hit';
      row.append(light);
      return light;
    });
    const symbol=document.createElement('span');
    button.prepend(symbol);button.append(row);
    button.onclick=()=>select(audible^(1<<k));
    return {k,button,lights,symbol};
  });
  const auto=$('#autoLead'),manual=$('#yourLead'),play=$('#livePlay'),status=$('#liveStatus');
  auto.onclick=()=>setMode(false);
  manual.onclick=()=>setMode(true);
  $('.toLive').onclick=e=>{
    e.preventDefault();
    setMode(true);
    $('#phrase').scrollIntoView({block:'start'});
    manual.focus({preventScroll:true});
  };
  play.onclick=toggle;
  $('#resetLead').onclick=reset;
  function pulse(step,live){
    const len=study.patterns[0].length;
    const phase=Math.max(0,Math.floor(step/len));
    audible=counting?8:selection??schedule[phase];
    for(const {k,button,lights,symbol} of parts){
      const on=!!(audible&(1<<k));
      if(button.getAttribute('aria-pressed')!==String(on)){
        button.setAttribute('aria-pressed',on);
        symbol.innerHTML=icon(on?'sound':'mute');
      }
      const slot=step<0||!on||(live&&k===0)?-1:Math.floor((step%len)*lights.length/len);
      lights.forEach((led,i)=>led.classList.toggle('now',i===slot));
    }
  }
  return {
    intro(on){
      counting=bassDemo&&on;
      $('#seven').classList.toggle('countIn',counting);
    },
    pulse,leadMuted:()=>!(audible&1),clear(){down.clear()},
    refresh(values,running,live,beat){
      auto.setAttribute('aria-pressed',!live);
      manual.setAttribute('aria-pressed',live);
      if(play.getAttribute('aria-pressed')!==String(running)){
        play.innerHTML=running?icon('stop')+i18n('Ferma'):icon('play')+i18n('Ascolta');
        play.setAttribute('aria-pressed',running);
      }
      if(!running&&bassDemo)bassMode(true);
      pulse(beat,live);
      let text;
      if(bassDemo)text=i18n('Un giro di sola batteria, poi il basso su Mi, Sol, Do e Si. Tocca T1 per aggiungere il riff.');
      else if(selection===0)text=i18n('Tutte le tracce sono spente. Tocca una traccia per riattivarla.');
      else if(live&&!(audible&1))text=i18n('Il lead è spento. Riattiva T1 per suonare.');
      else {
        const mode=selection!==null?'Mix manuale. Le tracce che hai scelto restano attive anche al giro successivo.':
          $('#firstOnly').checked?'Nel primo giro senti solo il synth. Togli la spunta per ascoltare la base.':
          'Primo giro solo synth, secondo con batteria, terzo e quarto anche con il basso.';
        text=(live?i18n('Suona il lead con A S D F G H o con i sei tasti qui sotto.')+' ':'')+i18n(mode);
      }
      if(status.textContent!==text)status.textContent=text;
      for(const {input,index,out} of dials){
        const value=values[index];
        const shown=input.id==='cut'?study.cutoffs[value]:Math.round(value*100/127)+'%';
        if(out.value!==shown)out.value=shown;
        input.setAttribute('aria-valuetext',shown);
        input.value=value;
      }
      // In auto the DSP schedules the rests even when the tab is hidden.
      return {mask:selection??11,freeMix:selection!==null,countInMask:bassDemo?8:0,gridDivision:bassDemo?8:16};
    }
  };
}
