'use strict';
window.lead2=(()=>{
  const topics=[
    [i18n('Chorus'),i18n('Allarga il doppio La'),i18n('Premi Suona e alterna A e B. Il chorus dà corpo alle due note uguali. Per costruire B da zero premi Ripristina, poi Prova a ogni passo.'),
      'FX 1/7'],
    [i18n('Delay'),i18n('Fai rispondere l’eco'),i18n('Ascolta la pausa dopo La La Do La. Aumenta DLY finché senti una risposta più leggera. Se copre il secondo La, scendi un po’.'),
      'FX 1/7'],
    [i18n('Riverbero'),i18n('Dai profondità al lead'),i18n('Attiva «Con base». Il riverbero lascia una coda dietro la risposta acuta. Se il primo lead si confonde con il secondo, riduci REV.'),
      'FX 1/7'],
    [i18n('Mix insert'),i18n('Prepara il phaser'),i18n('Abbassa prima la quantità di effetto. Con INSRT su OFF il suono resta uguale. Al prossimo passo sentirai il phaser senza coprire l’attacco.'),
      'INSERT 2 5/7'],
    [i18n('Phaser'),i18n('Muovi il timbro'),i18n('Con MIX al 18%, passa da OFF a PHASR. Senti come cambia il colore della nota tenuta. Qui puoi fermarti per modificare soltanto la T2.'),
      'INSERT 4/7'],
    [i18n('Tempo eco'),i18n('Sposta l’eco fra le note'),i18n('Da qui gli effetti sono condivisi. Attiva «Con base». Con 1/8D la prima eco cade fra il secondo La e il Do. Con 1/8 si sovrappone al secondo La.'),
      'DLY 6/7'],
    [i18n('Ripetizioni'),i18n('Accorcia la scia'),i18n('Ascolta la pausa prima del doppio Sol. Riduci il feedback per far svanire le ripetizioni prima che inizi la seconda battuta.'),
      'DLY 6/7'],
    [i18n('Colore eco'),i18n('Scurisci le ripetizioni'),i18n('Abbassa COLR per togliere un po’ di acuti alle ripetizioni. Cerca il punto in cui distingui bene la nota suonata dalla sua eco.'),
      'DLY 6/7'],
    [i18n('Spazio'),i18n('Allunga il riverbero'),i18n('Aumenta SIZE di poco. Ascolta il rullante insieme ai due lead. Se il riverbero dura troppo, torna verso il valore iniziale.'),
      'REV/CHO 7/7'],
    [i18n('Smorzamento'),i18n('Ammorbidisci la coda'),i18n('Alza DAMP per smorzare gli acuti del riverbero. Confronta A e B con la base. Se il doppio La resta nitido, prova B nel brano a 0:52.'),
      'REV/CHO 7/7']
  ];
  const {controls}=lab;
  const timeMs=[500,250,125,62.5,500/3,500/6,375,187.5,750];
  const pattern=lab.tracks[lab.track].pattern;
  function opening(previous,i){
    if(previous<0)return tap(i18n('Su **T2 · FM PLUCK** tocca [FX] e rilascia. Vai a **FX 1/7** con [SELECT].'),'FX');
    const diff=controls[i].page-controls[previous].page;
    if(!diff)return null;
    const steps=Math.abs(diff)===1?i18n('uno scatto'):Math.abs(diff)+i18n(' scatti');
    return turn(i18n('Da **')+topics[previous][3]+i18n('** gira [SELECT] di ')+steps+i18n(' a ')+(diff<0?i18n('sinistra'):i18n('destra'))+
      i18n(' fino a **')+topics[i][3]+'**.','SELECT',Math.sign(diff));
  }
  function initClock(cells){
    cells.forEach((s,i)=>s.dataset.note=pattern[i][4]?'on':'off');
    const names={81:i18n('La'),84:i18n('Do')};
    pattern.slice(0,8).forEach(([note,,,,count],step)=>{
      if(!count)return;
      const n=document.createElement('b');
      n.textContent=names[note];
      n.style.left=step*12.5+'%';
      $('#notes').append(n);
    });
  }
  function diagram(values,ab){
    const delay=timeMs[values[5]],label=controls[5].labels[values[5]];
    const taps=$('#taps');
    taps.replaceChildren();
    let level=values[1]/127;
    for(let ms=delay;ms<1999&&level>0.005;ms+=delay){
      const echo=document.createElement('i');
      echo.style.cssText='left:'+ms/20+'%;height:'+(5+level*21)+'px;opacity:'+Math.min(1,.35+level*2);
      taps.append(echo);
      level*=values[6]*230/32768;
    }
    $('#echoTime').textContent=ab+' · '+label+' · '+delay.toLocaleString(i18n.lang,{maximumFractionDigits:1})+' ms';
    $('#echoTip').textContent=!values[1]?i18n('DLY è a zero. Alza la mandata della T2 al passo 2.'):
      values[5]===6?i18n('L’eco del primo La arriva a metà tra il secondo La e il Do.'):
      values[5]===1?i18n('L’eco del primo La arriva insieme al secondo La.'):
      i18n('Cambia TIME al passo 6 per spostare la prima eco. FDBK regola quante ne seguono.');
  }
  function update(i,edited,compareB){
    const shared=controls[i].global;
    $('#category').classList.toggle('shared',shared);
    const values=compareB?edited:controls.map(c=>c.base);
    if(compareB&&i===4&&edited[3]>45)$('#hint').textContent=i18n('Prima di scegliere PHASR, torna al passo 4 e abbassa MIX al 18%. Poi premi Prova qui per sentire il movimento del phaser.');
    else $('#hint').textContent=topics[i][2];
    if(compareB&&edited.some((v,n)=>v!==controls[n].base)){
      $('#tip').textContent=shared?i18n('I passi 6–10 cambiano delay e riverbero per tutte le tracce che li usano. Ascolta anche con la base.'):
        i18n('I passi 1–5 agiscono sul Lead 2. «Esempio solo T2» applica questi cinque valori consigliati e riporta gli effetti globali all’originale.');
    }
    $('#listen').href='night.html'+lead2Patch.query(edited)+'#lead-2';
    for(const a of $$('.liveLinks a,.usbHelp'))a.href='live.html'+lead2Patch.query(edited)+a.hash;
    diagram(values,compareB?'B':'A');
  }
  function bind({change,getValues,save}){
    for(const [index,text] of [[0,i18n('T2 · Solo Lead 2')],[5,i18n('Globale · Tutte le tracce')]]){
      const label=document.createElement('h3');
      label.textContent=text;
      $$('#settings button')[index].before(label);
    }
    $$('#settings button').forEach((el,i)=>el.classList.toggle('shared',controls[i].global));
    $('#localOnly').onclick=()=>change(controls.map(c=>c.global?c.base:c.target));
    $('#export').onclick=save;
    $('#download').onclick=()=>{
      try{
        const file=lead2Patch.makeSong(lab.song,getValues());
        const blob=new Blob([JSON.stringify(file,null,2)+'\n'],{type:'application/json'});
        const a=document.createElement('a');
        a.href=URL.createObjectURL(blob);
        a.download=i18n('touch-in-the-night-fx.sloopsong');
        document.body.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      }catch(err){$('#downloadError').hidden=false;console.error(err)}
    };
  }
  return {topics,opening,restore:()=>lead2Patch.read(location.search),initClock,bind,update,
    next:(i,key)=>key==='FX'?0:({1:4,4:3,5:5,6:8,7:0})[controls[i].page]};
})();
