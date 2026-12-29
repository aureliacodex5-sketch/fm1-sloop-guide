// One set of titles and search terms for the FAQ and the main menu.
const faqTopics=[
  ['audio','mute',i18n('Non sento niente'),i18n('Audio della guida, volume e cuffie'),i18n('silenzio suono browser altoparlante master volume sento nulla muto')],
  ['traccia','sliders',i18n('Una traccia non suona'),i18n('Mute, Solo e volume di T1–T4'),i18n('mixer glo non si sente manca basso lead batteria spenta muta')],
  ['play','play',i18n('Il sequencer non parte'),i18n('PLAY, registrazione e tempo MIDI'),i18n('fermo bloccato non gira clock sync parte beat')],
  ['recupero','undo',i18n('Ho cancellato una registrazione'),i18n('Annulla l’ultima modifica o cerca una copia'),i18n('perso traccia errore cancellata note cancella loop undo redo edit sbaglio')],
  ['luci','lights',i18n('I tasti non si illuminano'),i18n('Luce fissa o note che si accendono'),i18n('led spenti illuminazione lights keys notes tastiera non si accendono')],
  ['suono','wave',i18n('Il suono è diverso dalla guida'),i18n('Preset, note e GATE del Lead 1'),i18n('synth diverso suono fat lead 55% suona male stacco fx touch in the night')],
  ['salvataggio','open',i18n('Non trovo il giro salvato'),i18n('Sezioni A–D e file sul computer'),i18n('salvare caricare caricamento save empty file ripristinare salvata canzone backup sloopsong')]
];
function topicLinks(prefix){
  return faqTopics.map(([id,glyph,title,hint,terms])=>
    '<a href="'+prefix+'#'+id+'" data-keywords="faq help troubleshooting помощь справка ayuda ヘルプ トラブル 解決 faq guidate aiuto pronto soccorso '+terms+'">'+
      icon(glyph)+'<div><h3>'+title+'</h3><p>'+hint+'</p></div></a>').join('');
}
