# SLOOP per FM-1 · Lezioni e mini guide

[Lingua automatica](https://aureliacodex5-sketch.github.io/fm1-sloop-guide/) · [Italiano](https://aureliacodex5-sketch.github.io/fm1-sloop-guide/it.html) · [English](https://aureliacodex5-sketch.github.io/fm1-sloop-guide/en.html) · [Русский](https://aureliacodex5-sketch.github.io/fm1-sloop-guide/ru.html) · [Español](https://aureliacodex5-sketch.github.io/fm1-sloop-guide/es.html) · [日本語](https://aureliacodex5-sketch.github.io/fm1-sloop-guide/ja.html)

[![Pannello della M-VAVE FM-1 con i tasti illuminati](src/assets/og-fm1-it.jpg)](https://aureliacodex5-sketch.github.io/fm1-sloop-guide/)

Segui le animazioni dei tasti, ascolta i loop e prepara una traccia con il firmware SLOOP 2.8.5. Le prove suonano nel browser del telefono o del computer. La guida non invia comandi allo strumento. Puoi usarla anche offline scaricando il progetto e aprendo `src/index.html`.

[Cartelle del progetto](#cartelle-del-progetto) · [Strumenti per lezione](tools/README.md) · [Pubblicazione](#pubblicazione-su-github-pages)


| Lezione | Percorso | Argomento |
| --- | --- | --- |
| Base | [Il tuo primo loop](src/base.html) | Batteria, basso e lead in 28 gesti |
| Intermedio | [L’Amour Toujours](src/intermedio.html) | Fai entrare le quattro tracce o [programma il giro](src/intermedio.html#passo-1) |
| Breve | [Just Dance](src/just-dance.html) | Il synth iniziale con ARP REPEAT in 8 passi |
| Base | [The Final Countdown](src/final-countdown.html) | L’intro degli Europe su due tracce, con le quattro frasi a 118 e 90 BPM |
| Intermedio | [Children](src/children.html) | Piano, note lunghe, delay e basso in levare in 105 gesti |
| Intermedio | [Smalltown Boy](src/smalltown-boy.html) | Intro strumentale in 104 passi e 19 passi finali per il timbro del riff |
| Intermedio | [Discolabirinto](src/discolabirinto.html) | Synth in 7/4, basso, batteria e lead con effetti dal vivo |
| Avanzato | [Touch in the Night](src/night.html) | Segui il brano, [costruisci l’intro](src/night-intro.html#passo-1) e [regola il Lead 2](src/avanzato.html) |

- Al primo accesso la guida usa la prima lingua del browser fra **Italiano, English, Русский, Español e 日本語**. Se nessuna è disponibile, usa l’inglese. Il selettore in alto permette di cambiare lingua e ricordare la scelta. Durante una lezione numerata puoi cambiarla e restare sullo stesso passo. Le etichette dei tasti e del display seguono quelle del firmware.
- Apri [Mini guide](src/index.html#mini-guide) per trovare un comando. Puoi filtrare per attività o cercare un termine come GATE, USB, Mute o LED. Premi **/** per scrivere nella ricerca ed **Esc** per svuotarla.
- Apri le [FAQ guidate](src/faq.html) dal menu o da **Se sbagli**. Scegli il problema e rispondi dopo ciascun controllo. Il blu indica il tasto da tenere premuto, l’arancione quello da toccare o la manopola da girare. Con **Display** puoi confrontare il tuo schermo con l’esempio del simulatore. Da una lezione puoi tornare al passo di partenza.
- Per andare subito a un problema scegli [audio](src/faq.html#audio), [traccia muta](src/faq.html#traccia), [sequencer fermo](src/faq.html#play), [registrazione cancellata](src/faq.html#recupero), [luci dei tasti](src/faq.html#luci), [suono diverso](src/faq.html#suono) o [giro salvato](src/faq.html#salvataggio). La prova audio del browser riproduce due colpi di cassa solo quando la avvii.
- Apri [Schermate](src/base.html?schermate=home) per sfogliare i display del simulatore e leggere la sequenza di tasti.
- Da ogni pagina il pulsante **Menu** in alto a sinistra riporta all’indice. Quando lasci una lezione numerata dal secondo passo in poi, **Riprendi** conserva nel browser il riferimento all’ultimo passo e alla variante del lead. Il segnalibro usa la memoria locale del browser, se disponibile. Per le note e i suoni usa i comandi di salvataggio del dispositivo.
- I collegamenti precedenti come `index.html#passo-12` e `?schermate=mix` continuano ad aprire la guida base al punto richiesto.

## Subsonica · Discolabirinto

[Apri la lezione](src/discolabirinto.html) e premi **Ascolta**. Questo esercizio sull’intro di [Discolabirinto](https://www.youtube.com/watch?v=vUN7mKUQjqs) inizia con il synth ANALOG su T1. Al secondo giro entra la batteria 909 su T4. Al terzo si aggiunge il basso FM su T2. Il quarto mantiene tutte e tre le tracce. Ho adattato la batteria e gli ingressi per l’esercizio. Per la parte di basso ho preso come riferimento [l’ingresso a 1:35 nel video dei Subsonica](https://www.youtube.com/watch?v=2hS51HKWghI&t=95s). T3 resta libera. Confronta **SAW BASS** e **Suono finale**. Al [passo 9](src/discolabirinto.html#passo-9) tieni premuto il tasto 7 e ascolta il filtro che si muove.

Dal [passo 10](src/discolabirinto.html#passo-10) programmi il primo giro su T1. A 128 BPM ogni gruppo di quattro sedicesimi dura un battito. Sette gruppi formano un giro di 28 passi. Nella demo le note gravi del riff di T1 cambiano da Mi a Sol, Do e Si. Sul quarto giro il Mi alto dura due sedicesimi al posto del cambio rapido Re–Mi.

Nel [mixer](src/discolabirinto.html#basso) premi **Batteria → basso**. Dopo sette battiti di sola batteria, T2 suona il giro completo su Mi1, Sol1, Do2 e Si1. La griglia mostra le due note di ciascun battito. Il trattino indica una pausa. Tocca T1 per aggiungere il riff. Per ascoltare soltanto il basso, spegni T4 dopo l’ingresso di T2.

Dal [passo 22](src/discolabirinto.html#passo-22) prepara **FM BASS** su T2 con **14 passi da 1/8**. Scendi di un’ottava e scegli Mi1 col bianco 7. Scrivi i passi **1, 2, 4, 6, 8, 10, 12, 14**. Ripristina l’ottava e scegli Mi2 con lo stesso tasto. Scrivi i passi **3, 9, 13**. Il basso sale di un’ottava sui battiti 2, 5 e 7 e torna subito giù. Lascia vuoti i passi 5, 7 e 11. Imposta **GATE 90%**. Ai passi 25 e 26 regola **IDX 44%**, **FILT LP89%**, **GLD 120ms** e **GLMOD TIME**. La demo e i file SONG usano SLIDE sul passo 14 per approssimare il cambio di nota fra le frasi. Il loop di esercizio resta in Mi.

Al [passo 31](src/discolabirinto.html#passo-31) tieni **GLO**, tocca **2** e **4** per silenziare basso e batteria, poi rilascia **GLO** e premi **PLAY**. Conta sette battiti per giro. Alla fine del primo giro premi **GLO + 4** per far entrare la batteria. Alla fine del secondo premi **GLO + 2** per aggiungere il basso. La demo e il file completo eseguono gli ingressi e i cambi di nota automaticamente.

Nella [sezione interattiva](src/discolabirinto.html#phrase) scegli **Suona tu** per sostituire il riff automatico. Suona da solo il primo giro. La batteria entra al secondo e il basso al terzo. Nel mixer premi **1** (lead), **4** (batteria) o **2** (basso), oppure tocca una traccia. Il primo tocco passa al mix manuale e mantiene la scelta ai cambi di giro. **Tutte attive** abilita i tre strumenti anche dal primo battito. Con **Ingressi automatici** riprendi la scaletta senza fermarti. Suona con i tasti **A S D F G H** oppure con i sei pulsanti a schermo. Tieni premuto **D** mentre muovi **CUT**, poi prova **RES**, **CHO**, **DLY** e **REV**. I controlli funzionano anche sul riff automatico. **Ripristina suono** recupera il timbro finale. Le modifiche nella pagina lasciano invariati i file scaricabili.

- Per il [solo timbro](src/assets/discolabirinto.json), scegli **Library → Import → Audition** in SLOOP Editor. Completa LEVEL 66 e FILT HP73% sul dispositivo ai passi 2 e 7. Audition conserva questi parametri della traccia.
- Per [tre tracce complete](src/assets/discolabirinto-live.sloopsong) esporta prima il tuo lavoro. Anche questo file sostituisce il loop e le sezioni A–D. In LOOP ripeti il giro in Mi con tutte le parti e gestisci i mute con **GLO + 1, 4 o 2**. In SONG suonano tutte le parti in tutti e quattro i giri. Per mantenere la selezione fra sezioni usa **GLO + 5** (lead), **GLO + 8** (batteria) e **GLO + 6** (basso). Sono i tasti SOLO, puoi combinarli. Disattiva tutti i SOLO per tornare alle tre tracce.
- Per [tutta l’intro con ingressi automatici](src/assets/discolabirinto.sloopsong), esporta prima il tuo brano. Il caricamento sostituisce il loop e le sezioni A–D. In modalità SONG le sezioni occupano 2 + 2 + 2 + 1 battute da quattro quarti. I 112 passi seguono le quattro frasi in 7/4 senza aggiungere pause.
- Per rigenerare schermate, patch e file del brano usa `python3 tools/discolabirinto.py /percorso/sloop-fm1` con SLOOP 2.8.5.

## Europe · The Final Countdown

[Apri la lezione](src/final-countdown.html). Premi **T1** per seguire le note basse a OCT −2, **T3** per la melodia a OCT 0 o **T1 + T3** per entrambe. Il timbro di partenza è SYN BRASS su tutte e due le tracce. Sulla melodia alza CUT a 555 Hz, CHO al 36% e REV al 31%.

Al [passo 3](src/final-countdown.html#passo-3) prova la mano sinistra. Dal [passo 7](src/final-countdown.html#passo-7) puoi ripetere una delle quattro frasi e guardare la lunghezza delle note. Ogni frase ricomincia con un attacco della mano sinistra per poterla provare da sola. **Giro completo** collega le quattro frasi. Per esercitarti sullo strumento, scegli **T1** nella guida e suona la melodia sul tuo FM-1.

Il [progetto a due tracce](src/assets/final-countdown.sloopsong) contiene il loop di quattro battute. In SONG MODE la sezione A suona le due parti, B solo la mano sinistra, C solo la destra e D le due parti insieme. Prima di importare il progetto, esporta il tuo lavoro perché il caricamento sostituisce il loop e le sezioni. Per il solo timbro della melodia usa la [patch COUNTDOWN](src/assets/final-countdown.json) in Library → Import.

Il riff è un arrangiamento didattico basato sul [brano](https://music.apple.com/us/song/196480329), sul [MIDI di riferimento](https://www.midiworld.com/search/?q=final+countdown) e sull’[analisi di Hooktheory](https://www.hooktheory.com/theorytab/view/europe/the-final-countdown). Per rigenerare schermate, patch, progetto e anteprima, usa `python3 tools/final-countdown.py /percorso/sloop-fm1`.

## Lady Gaga · Just Dance

[Apri la lezione](src/just-dance.html) e premi **Ascolta** per sentire le due battute a 119 BPM. Con **FAT LEAD**, **Questo passo** e **Suono finale** confronti lo stesso giro mentre cambi GATE, onda, rilascio ed effetti. Il tasto **90 BPM** rallenta la demo. Al [passo 8](src/just-dance.html#passo-8) puoi seguire i tasti illuminati o provare i cinque gruppi tenendo premuti i pulsanti del riff.

Con ARP su **REPEA** e RATE su **1/8**, il firmware ripete l’ultimo tasto premuto. A ottava 0 tieni **7** per quattro colpi, **N7** per quattro, **N5** per tre, **10** per quattro e **N7** per uno. Il simulatore verifica tasti e ripetizioni a sequencer fermo. La demo automatica usa una sequenza equivalente di 16 ottavi. Suonando i pulsanti del riff azioni direttamente l’arpeggiatore di SLOOP.

Scarica la [patch JSON](src/assets/just-dance.json) per provare il timbro. Salva il tuo lavoro, seleziona T3 a 119 BPM e usa **Library → Import → JUST DANCE → Audition** nell’[editor SLOOP](https://isod89.github.io/sloop-fm1/webapp/editor/). Cambia il suono della traccia selezionata. Il tempo, il pattern e le sezioni A–D rimangono invariati.

Per questa interpretazione ho confrontato [l’intro](https://music.apple.com/us/song/1440818653) con [MIDIWorld](https://www.midiworld.com/search/?q=just+dance) e [Hooktheory](https://www.hooktheory.com/theorytab/view/lady-gaga/just-dance). Il suono è generato con SLOOP. Per ricreare schermate, patch e anteprima usa `python3 tools/just-dance.py /percorso/sloop-fm1` con i prerequisiti degli altri esercizi.

## Robert Miles e Bronski Beat · Due esercizi per quattro tracce

Dal menu premi ▶ sulla scheda per sentire un giro oppure apri il titolo per seguire le istruzioni. Con **Avanti** e **Indietro** segui i tasti fisici. Il selettore sopra la barra porta direttamente a una parte. **Ascolta** riproduce il giro, **90 BPM** lo rallenta senza cambiare l’intonazione. Premi **S** per isolare una traccia e premi di nuovo **S** per ripristinare il mix.

- [Children](src/children.html) a 137 BPM riprende il tema della *Dream Version*. Il piano M1 PIANO su T3 dura otto battute. T1 suona in levare, T2 tiene gli accordi di WARM PAD e T4 usa il kit 909. La risalita finale è semplificata in ottavi. Ho confrontato la [parte di piano](https://bitmidi.com/robert_miles-children-mid) e il [giro armonico](https://www.hooktheory.com/theorytab/view/robert-miles/children).
- [Smalltown Boy](src/smalltown-boy.html) a 135 BPM si limita all’intro strumentale. Premi **Ascolta l’intro** per sentire le tracce entrare una alla volta in 16 battute. Ogni sezione dura quattro battute. Dopo la D la riproduzione si ferma prima della strofa. Con **Loop** puoi ripetere la sezione che stai ascoltando. È un adattamento didattico per quattro tracce. [SAW BASS su T1](src/smalltown-boy.html#passo-32) alterna fondamentale e ottava in ottavi. Le note gravi scendono da Do2 a Si♭1, Fa1 e Mi♭1, con un Re1 di passaggio. Sulla seconda pagina usa OCT −1, poi torna a OCT 0. Porta LEVEL a 78, MIX al 20%, CUT a 264 Hz, DEC a 230 ms, SUS al 9% e GATE al 90%. SAW PAD su T2 sostiene il riff di FM PLUCK su T3. T4 usa il kit 80S. La quarta battuta riprende la prima. Il riff lascia una pausa al passo 31 e suona Mi♭5 (D♯5 nella guida) al 32. Riferimenti per il [riff strumentale](https://bitmidi.com/bronsky-beat-smalltown-boys-k-mid) e la [tonalità](https://www.hooktheory.com/theorytab/view/bronski-beat/smalltown-boy).

### [Il synth di Smalltown Boy](src/smalltown-boy.html#tuning)

Costruisci prima il riff, il basso, il pad e la batteria. Al [passo 104](src/smalltown-boy.html#passo-104) salva D e ascolta la versione base. Il [capitolo finale](src/smalltown-boy.html#tuning) occupa i passi 105–123. Se apri direttamente il [file base](src/assets/smalltown-boy-base.sloopsong), richiama D con **SAVE + 4** a loop fermo e seleziona T3 su TRACKS. **Prima** e **Dopo** confrontano lo stesso riff a 135 BPM. **Questo passo** applica le regolazioni fino al gesto corrente. Usa **Mix** per alternare T3 da sola e tutte le tracce. Al passo 123, premi **Intro finale** per riascoltare le 16 battute con il nuovo timbro.

| Pagina | Regolazioni per T3 · DIGITAL · FM PLUCK |
| --- | --- |
| EDIT → OPS | R4 a 1 |
| EDIT → MOD | IDX al 25%, MDEC a 58 ms, FB al 7% |
| ENV | DEC a 476 ms, REL a 411 ms |
| SEQ → PATTERN | GATE all’85% |
| FX | CHO al 13%, DLY al 22%, REV al 37% |
| HOME → TRACKS | LEVEL a 64 |

Se vuoi conservare la base, esportala prima del tuning. Per aggiornare le due sezioni in cui si sente il riff, ferma il loop e salva D con **SAVE + 8**. Spegni la batteria con **GLO + 4** e salva C con **SAVE + 7**. Se appare **AGAIN**, ripremi lo stesso numero entro tre secondi solo per confermare la sostituzione.

Il [file finale](src/assets/smalltown-boy.sloopsong) include il nuovo timbro in A–D. Il timbro è un’interpretazione per FM-1. Per il confronto ho usato [l’anteprima del brano](https://music.apple.com/gb/album/smalltown-boy/1434868714?i=1434868877) e la [descrizione del pizzicato di Imaginando](https://www.imaginando.pt/news/how-to-make-sounds-from-bronski-beat-smalltown-boy).

### Progetti e sezioni

Sono riduzioni strumentali per esercitarsi. Tutto l’audio proviene dal motore di SLOOP. Le schermate sono acquisizioni del simulatore, comprese le pagine del sequencer e la riproduzione a 90 BPM.

| Progetto | A | B | C | D | Scaletta nel file |
| --- | --- | --- | --- | --- | --- |
| [Children](src/assets/children.sloopsong) | Piano | Piano e pad | Aggiungi batteria | Tutte | A → B → C → D → B → D · 48 battute |
| Smalltown Boy · [Base](src/assets/smalltown-boy-base.sloopsong) · [Dopo il tuning](src/assets/smalltown-boy.sloopsong) | Basso | Aggiungi pad | Aggiungi riff | Aggiungi batteria | A → B → C → D · 16 battute |

Nella guida **A–D** cambiano subito il mix. Sul dispositivo, a musica ferma, tieni **SAVE** e tocca **1–4** per richiamare una sezione. Con **SAVE + 13** passa da LOOP a SONG e premi **PLAY** per l’intera scaletta del file. I passi di salvataggio manuale insegnano a memorizzare le quattro sezioni. La scaletta è già programmata nei file scaricabili.

**Prima di caricare un file, esporta il tuo lavoro.** Nell’[editor SLOOP](https://isod89.github.io/sloop-fm1/webapp/editor/) usa **Song & sections → Export this song**. **Load a song file** sostituisce il giro di lavoro, A–D e il loro ordine.

Per rigenerare display, suoni e file usa il checkout SLOOP 2.8.5 con gli header già generati da `tools/simulate.sh`, un compilatore C, Python con Pillow, Node e libmp3lame. Il test nel browser richiede Playwright e Google Chrome.

```sh
python3 tools/studies.py /percorso/sloop-fm1
bash tools/static.sh
python3 tools/check-site.py
python3 tools/check-studies.py
```

## Silent Circle · Touch in the Night · Crash Version

[Guida interattiva](src/night.html) · [Su FM-1](src/night.html#fm1) · [MP3](src/assets/touch-in-the-night.mp3) · [MIDI a quattro tracce](src/assets/fm1-touch-completo.mid)

Ho ricavato gli ingressi e i registri dei due riff dalla [Crash Version indicata](https://www.youtube.com/watch?v=pcI3vfSaCF0) e confrontato le frasi strumentali con la [trascrizione MIDI 72679](https://midifind.com/files/s/s_other/silent_circle_touch_in_the_night/1778-1-0-72679). L’arrangiamento per FM-1 dura 5 minuti e 30 secondi. Ho scelto 120 BPM per far coincidere gli ingressi con i quattro tempi richiesti. Le 165 battute alternano i motivi strumentali con stacchi, variazioni e una coda didattica. Ho lasciato fuori il canto e i pad. L’MP3 contiene solo la sintesi di SLOOP.

| Entra a | Parte | Suono e tasti | Guida |
| --- | --- | --- | --- |
| 0:12 | [Pizzicato](src/night.html#pizzicato) | T2 · FM PLUCK, OCT 0, 32 passi a 1/16 | [Passo 34](src/night-intro.html#passo-34) |
| 0:28 | [Basso](src/night.html#basso) | T1 · FM BASS, ottave alternate a 1/8 | [Passo 13](src/night-intro.html#passo-13) |
| 0:36 | [Lead 1](src/night.html#lead-1) | T3 · FAT LEAD, OCT −1, otto attacchi per battuta | [Passo 55](src/night-intro.html#passo-55) |
| 0:52 | [Lead 2](src/night.html#lead-2) | T2 · FM PLUCK, OCT +1, risposta acuta sopra la T3 | [Passo 78](src/night-intro.html#passo-78) |

1. Tocca uno dei quattro ingressi per ascoltarlo. Con **Solo** isoli la traccia indicata. Con **Riattiva tutte** rientra il gruppo.
2. Segui i numeri nella griglia e sul pannello. La selezione automatica passa da uno strumento all’altro. Scegli manualmente la T3 per seguire il primo lead sotto il secondo.
3. Per studiare prova **90 BPM**, **Ripeti parte** o **Ripeti 2 battute**. Le frecce vicino al trasporto cambiano parte, quelle vicino ai numeri di battuta si spostano di una battuta.
4. **Su FM-1** segue le 16 righe SONG del file. A contiene la batteria, B il pizzicato e il basso dalla quinta battuta di sezione, C il riff principale e D entrambi i lead. T4 usa il kit 80S. B viene ripresa per 4 e poi 8 battute, così il basso entra al punto giusto. La riduzione riutilizza le sezioni mantenendo gli ingressi e la durata, con meno variazioni del brano intero.

**Prima di caricare il file sullo strumento salva il brano attuale.** Il caricamento sostituisce il giro di lavoro, A–D e la scaletta. Nell’[editor SLOOP](https://isod89.github.io/sloop-fm1/webapp/editor/) usa **Song & sections → Export this song**. Conserva la copia, poi con **Load a song file** apri [touch-in-the-night.sloopsong](src/assets/touch-in-the-night.sloopsong). Da TRACKS premi **SAVE** per vedere SONG. Solo se leggi LOOP MODE, premi **OCT−** per passare a SONG MODE. Premi **PLAY**. Vedi il [manuale SLOOP](https://github.com/isod89/sloop-fm1/blob/bac9c05ea7627449405aa10e48da21d75b6c8c56/GUIDE.md#14-song-mode-sections-chains-songs).

### Suona live, salva e carica

[Prova MUTE e SOLO](src/live.html#tracce) · [Cambia sezione](src/live.html#sezioni) · [Salva un giro](src/live.html#salva) · [Richiama un giro](src/live.html#carica) · [Esporta un brano](src/live.html#salva-file) · [Carica un brano](src/live.html#carica-file)

Il [Lead 1](src/night-intro.html#passo-59) usa **T3 · FAT LEAD**. Tocca brevemente **SEQ**, rilascia, cerca **PATTERN 2/2** con SELECT e gira KNOB 4 fino a **GATE 55%**. Con SEQ tenuto premuto KNOB 4 cambia la lunghezza del pattern. Il simulatore verifica il valore 70 sul parametro P_SGATE e la lettura 55% sul display. Per riprodurre questo suono su un file già caricato aggiorna C e D separatamente dopo avere esportato una copia del brano.

| Parte in D | Mute con GLO | Solo con GLO |
| --- | --- | --- |
| T1 · Basso | 1 | 5 |
| T2 · Lead 2 | 2 | 6 |
| T3 · Lead 1 | 3 | 7 |
| T4 · Batteria | 4 | 8 |

Con le quattro tracce attive e nessun SOLO, tieni **GLO** e tocca **1, 2, 4**. Rilascia GLO e premi PLAY. Rimane il primo lead. Con GLO premi poi **4**, **1**, **2** per aggiungere batteria, basso e risposta acuta. Lo stesso tasto riattiva una traccia muta. Per bloccare il mixer tieni GLO e tocca HOME. Esci con HOME.

Nel file della guida, suona A per 6 battute, B per 4 battute, di nuovo B per 8, C per 8 e poi D. Durante l’ultima battuta di ogni parte tieni **SAVE** e premi **1–4** per richiamare A–D alla battuta successiva. Lascia SAVE fra due richiami. In D la T2 passa dal pizzicato alla risposta acuta. La scheda Sezioni simula il cambio a tempo. La scheda Tracce lavora su D. Le regolazioni B del laboratorio si mantengono nei passaggi dalla lezione avanzata a Suona live.

A musica ferma **SAVE + 5/6/7/8** salva il giro rispettivamente in A/B/C/D. Su **AGAIN** lascia il tasto e aspetta più di tre secondi per annullare. Ripremi entro tre secondi solo per sostituire la sezione dopo un backup. **SAVE + 1/2/3/4** da fermo sostituisce il giro di lavoro con la sezione scelta. Il file della guida occupa tutti e quattro i posti.

La guida via USB illustra **Song & sections → Export this song** e **Load a song file**. Il browser della guida non comunica con lo strumento. Salvataggio e caricamento hardware sono illustrati con acquisizioni del simulatore. Per trasferire il file serve l’editor SLOOP.

### Avanzato · Effetti del Lead 2

Apri [Effetti Lead 2](src/avanzato.html) dalla pagina del brano o dall’esercizio. La demo ripete le due battute del Lead 2 sulla T2 a 120 BPM. **A** è FM PLUCK come nella guida. **B** parte con un esempio di suono più ricco. Le lettere del confronto sono indipendenti dalle sezioni della canzone.

1. Premi **Suona**, alterna A e B e poi attiva **Con base** per sentire anche basso, batteria e Lead 1.
2. Per costruire il suono una modifica alla volta premi **Ripristina** e poi **Prova** a ogni passo. **Iniziale** annulla solo il parametro selezionato. **Prepara T2** spiega come richiamare la sezione D.
3. **Esempio solo T2** applica i primi cinque valori e ripristina gli altri. **Esempio completo** cambia anche gli effetti condivisi. Con 1/8D la prima eco arriva dopo 375 ms, tra il secondo La e il Do. Lo schema mostra le ripetizioni del primo La.
4. **Ascolta B nel brano** apre la guida a 0:52. Premi Play, poi **Effetti Lead 2** per tornare ai tuoi valori. Il collegamento contiene i dieci valori delle manopole. I file originali del brano rimangono invariati.

| Passi | Pagina FX | Manopole e valori di esempio | Dove si sente |
| --- | --- | --- | --- |
| 1–3 | FX 1/7 | 2 CHO 30%, 3 DLY 44%, 4 REV 34% | T2 in D |
| 4 | INSERT 2 5/7 | 1 MIX 18% | T2 in D, quando attivi l’effetto |
| 5 | INSERT 4/7 | 1 INSRT PHASR | T2 in D |
| 6–8 | DLY 6/7 | 1 TIME 1/8D, 2 FDBK 40%, 3 COLR 40% | Tutte le tracce che usano il delay |
| 9–10 | REV/CHO 7/7 | 1 SIZE 79%, 2 DAMP 60% | Tutte le tracce che usano il riverbero |

**Salva B** crea una copia della canzone della guida con le regolazioni di B. Il giro di lavoro e le quattro sezioni ricevono gli stessi valori globali. Solo la T2 di D riceve le modifiche locali. **Prima di caricare il file sull’FM-1 usa Song & sections → Export this song** nell’editor. Il caricamento sostituisce giro, A–D e ordine del brano.

Dopo aver rigenerato il brano e l’esercizio, aggiorna i dati con il simulatore SLOOP 2.8.5. Le verifiche usano Chrome con Playwright, Node 22 o successivo e il compilatore C. Il secondo argomento di `check-advanced.py` salva il file scaricato per il confronto con il firmware.

```sh
python3 tools/advanced.py /percorso/sloop-fm1
python3 tools/check-advanced.py "file://$PWD/src/avanzato.html" /tmp/touch-fx.sloopsong
node tools/check-effects.js /percorso/sloop-fm1 /tmp/touch-fx.sloopsong
```

### Rigenerare e verificare il brano

Usa il codice di SLOOP 2.8.5 con gli header generati e l’intro già pronta. Servono un compilatore C, Python con Pillow, Node, libmp3lame e Chrome con Playwright per la verifica nel browser.

```sh
bash tools/simulate.sh /percorso/sloop-fm1 --night
python3 tools/song.py /percorso/sloop-fm1
python3 tools/live.py /percorso/sloop-fm1
node tools/check-cues.js
python3 tools/check-live.py
node tools/verify-song.js /percorso/sloop-fm1
node tools/render-song.js /tmp/song.raw
python3 tools/encode-song.py /tmp/song.raw src/assets/touch-in-the-night.mp3
python3 tools/check-song.py
```

Il simulatore esegue il sequencer fino allo stop, il validatore dell’editor rilegge il file esportato e il test audio verifica la durata e i passi delle due versioni. Il test nel browser accetta anche l’URL della pagina pubblicata come argomento.

### Costruire il giro e suonare il secondo lead

[Ascolta i due lead](src/night-intro.html) · [Segui i 98 gesti](src/night-intro.html#passo-1) · [Prova la risposta acuta](src/night-intro.html#prova) · [MIDI di due battute](src/assets/fm1-touch-in-the-night.mid)

Il giro usa La minore, Fa, Re minore e Sol. Cambia fondamentale ogni due movimenti. La batteria fa quattro colpi di cassa a battuta, rullante sul secondo e quarto movimento e charleston in ottavi.

**T1 · FM BASS** alterna la nota grave sul battere e la stessa nota un’ottava sopra sul levare. Ripeti ogni coppia due volte.

| Passi | Note | Tasti bianchi | OCT |
| --- | --- | --- | --- |
| 1–4 | La1 · La2 | 3, 10, 3, 10 | 0 |
| 5–8 | Fa1 · Fa2 | 1, 8, 1, 8 | 0 |
| 9–12 | Re1 · Re2 | 6, 13, 6, 13 | −1 con un tocco di OCT− |
| 13–16 | Sol1 · Sol2 | 2, 9, 2, 9 | 0 con un tocco di OCT+ |

**T2 · FM PLUCK** comincia con il pizzicato su due pagine da 16 passi. **T3 · FAT LEAD** suona il primo lead con CHO 30% e GATE 55%. Su OCT −1 usa i tasti **10 10 12 10 · 8 8 10 8 · 6 6 8 6 · 9 9 11 9**.

**Salva il giro prima di liberare T2** per la risposta acuta. La T3 resta al suo posto. Ritorna all’ottava 0, seleziona T2, svuota solo il pizzicato e imposta 16 passi a 1/8. Premi OCT+ una volta. Con OCT +1 usa **10 10 12 10** ai passi 1–4 e **9 9 10 9** ai passi 11–14. Allunga i passi 4 e 14 con LEN 2.

Per registrare dal vivo fermati al [passo 84](src/night-intro.html#passo-84) con T2 vuota, FM PLUCK e OCT +1. Tocca REC, imposta START COUNT e QUANT ON, poi premi PLAY. Lascia KNOB 2 invariato. Dopo quattro clic suona gli otto attacchi e concludi con REC. Nel browser puoi provare con i tasti A, S, D oppure toccare i tre pulsanti. La registrazione resta nella pagina.

Per rigenerare il giro usa `bash tools/simulate.sh /percorso/sloop-fm1 --night`. Il simulatore controlla ciascuna traccia, il conto alla rovescia e la durata delle note. Il browser usa il motore SLOOP di Synth e FX per calcolare le quattro parti a entrambe le velocità. Il file MIDI usa suoni General MIDI indicativi. Con Chrome e Playwright, `python3 tools/check-night.py` verifica il mixer, gli otto attacchi, il riascolto, i display e il download. Accetta anche l’URL della pagina pubblicata.

## Dopo il primo salvataggio

[Guarda i quattro gesti sull’FM-1](src/base.html#passo-28-aiuto-4-1) o apri [le istruzioni per il secondo giro](src/intermedio.html#nuovo).

1. Controlla di aver visto **SAVED A**. Se hai usato solo il salvataggio automatico, ferma la musica e salva in una sezione libera. Tieni **SAVE** e tocca **5**, **6**, **7** o **8** per A, B, C o D. Se leggi **AGAIN**, lascia SAVE e scegli un’altra sezione.
2. Per una variazione puoi modificare subito il giro. Per un giro vuoto ferma la musica e da **TRACKS** tocca **ENV**, poi **SAVE**. Con **SELECT** vai a **TOOLS**. Gira **KNOB 4** due scatti a destra entro 1,5 secondi. Attendi **NEW LOOP, A-D KEPT** e tocca **HOME**. Le quattro tracce di lavoro ripartono vuote a 90 BPM.
3. Per salvare il giro successivo in B, se libera, ferma la musica e tieni **SAVE** mentre tocchi **6**. Lascia SAVE e controlla che appaia **SAVED B**.
4. Per richiamare A usa **SAVE + 1**. Per B usa **SAVE + 2**. Salva prima le modifiche che vuoi tenere. Richiamare una sezione sostituisce il giro di lavoro.

L’FM-1 contiene un brano con quattro sezioni. Per conservare più brani completi, apri [l’editor SLOOP](https://isod89.github.io/sloop-fm1/webapp/editor/) e usa **Song & sections → Export this song** prima di riutilizzare le sezioni. Il file `.sloopsong` comprende il giro di lavoro, A–D e il loro ordine. **Load a song file** lo ricarica. Se vuoi conservare anche i suoni utente, i campioni e le impostazioni usa **Backup → Save a backup**. Vedi la [guida SLOOP, sezioni 13 e 24](https://github.com/isod89/sloop-fm1/blob/bac9c05ea7627449405aa10e48da21d75b6c8c56/GUIDE.md#13-undo-clear-save-sections-autosave).

## Livello intermedio · L’Amour Toujours

Apri [Suona live](src/intermedio.html) oppure [Costruisci il loop](src/intermedio.html#passo-1). È uno studio di quattro battute a 139 BPM sul motivo di Gigi D’Agostino. In [Note e MIDI](src/intermedio.html#note) puoi ascoltare il lead da solo, seguire i 32 passi e toccare una nota per passare ai tasti da premere.

Il tema segue la voce superiore di Spoor 1 nel [MIDI di riferimento](https://midifind.com/files/d/d_other/dagostino_gigi_l_amour_toujours/901-1-0-25649), trasposta in Re e alzata di un’ottava. Il giro parte dal Fa♯ sul primo tempo. Sull’FM-1 lascia l’ottava a 0 e usa i tasti N6, 13, N9, 11 e 10.

- **[Semplice](src/intermedio.html?lead=intro#note)**, 78 gesti. Le 18 note delle battute 33–36 tengono il Si4 del passo 27 per due passi. Imposta LEN 2 ai passi 1, 5, 9, 13, 17, 21, 25 e 27. [Scarica il MIDI semplice](src/assets/fm1-intro.mid).
- **[Completo](src/intermedio.html#note)**, 76 gesti. La ripetizione alle battute 37–40 e 41–44 ha 19 note. L’ultimo LEN 2 è al passo 25. I passi 27–32 sono Si–La, Si–La, Si–La, tutti con LEN 1. Al passo 28 entra il La4 aggiuntivo. [Scarica il MIDI completo](src/assets/fm1-tema.mid).
- **[Arpeggio](src/intermedio.html?lead=arpeggio#note)**, 69 gesti. La versione precedente segue le battute 10–13 della [riduzione per pianoforte di Marien Bosch](https://www.pianosolo.it/wp-content/uploads/2019/09/Gigi-D-Agostino-L-Amour-Toujours-pdf.pdf#page=1) con OCT+. [Scarica l’arpeggio MIDI](src/assets/fm1-arpeggio.mid).

I tre MIDI contengono la sola traccia del lead su canale 3. Il basso, il pad e la batteria sono uguali in tutti i giri. Per l’armonia vedi anche gli [accordi per tastiera](https://szschlossmatt.ch/Faecher/Songs/L%27Amour%20Toujours.pdf).

Per [separare i Fa♯ ripetuti](src/intermedio.html#stacco) su un giro già programmato, scegli **T3** con ALGORITHM, tocca **SEQ** e con **SELECT** vai a **PATTERN**. Con **KNOB 4** imposta **GATE 30%** e tocca **HOME**. Mantieni LEN 2 al passo 5 e LEN 1 al passo 7. Il passo 6 è la continuazione del 5. Con questo valore tutte le note di T3 si accorciano un po’. A 139 BPM il primo Fa♯ termina circa 44 ms prima del secondo. I MIDI semplice e completo usano le durate del sequencer, con gli stessi attacchi del tema.

Con **Solo lead** ascolti la versione selezionata. **Inizio · 90 BPM** riproduce la prima battuta e illumina i due attacchi del Fa♯ sui passi 5 e 7. **Finale · 90 BPM** riproduce i passi 21–32 e 1–4 a intonazione invariata, così senti il ritorno al Fa♯. Per trasformare un giro semplice già programmato, segui [gli 11 gesti da B a C](src/intermedio.html?lead=modifica#passo-1). Parti con il giro semplice salvato in B. In T3 porta il passo 27 a LEN 1, scegli il La4 col tasto 10 e su pagina 2/2 premi SEQ + 12. Attiva la batteria, lascia accese solo T3 e T4 e salva in C con SAVE + 7 se è libera.

### Dall’arpeggio al tema

Premi **Suona** con **Entrate automatiche** attive. Il primo giro usa l’arpeggio da solo. A ogni giro di quattro battute cambia la melodia o entra una parte. Dopo il quinto ingresso il mix completo continua a suonare. **Salta intro** parte dal tema semplice e mantiene le entrate automatiche attive. Con i cinque pulsanti scegli manualmente la parte da ripetere.

Sull’FM-1 [prepara le tre sezioni](src/intermedio.html#sezioni). Questo esempio riserva A al giro base. Usa solo sezioni libere e salva le modifiche prima di caricare un altro giro. Verifica che i solo siano disattivati e che le tracce attive corrispondano alla tabella. Se vedi AGAIN, lascia SAVE senza ripremere.

| Sezione | Tracce attive al salvataggio | Tasti per salvare a musica ferma |
| --- | --- | --- |
| [D · Arpeggio](src/intermedio.html?lead=arpeggio#passo-1) | Solo T3 | SAVE + 8 |
| [B · Tema semplice](src/intermedio.html?lead=intro#passo-1) | Solo T3 | SAVE + 6 |
| [C · Tema completo](src/intermedio.html?lead=modifica#passo-1) | T3 e T4 | SAVE + 7 |

In LOOP MODE richiama i giri già salvati. Il cambio di sezione a musica avviata avviene sulla battuta successiva.

| Battute | Cosa senti | Cosa premere sull’FM-1 |
| --- | --- | --- |
| 1–4 | Arpeggio | SAVE + 4 a musica ferma, poi PLAY |
| 5–8 | Lead semplice | SAVE + 2 durante la quarta battuta di D |
| 9–12 | Lead completo e batteria | SAVE + 3 durante la quarta battuta di B |
| 13–16 | Si aggiunge il basso | GLO + 1 sul primo battito del nuovo giro |
| Da 17 | Entra anche il pad | GLO + 2 sul primo battito del giro successivo |

Nel mixer, i tasti 1–4 controllano il mute delle tracce, gli altri quattro il solo. Una traccia spenta rimane muta anche con il solo attivo. **Tutte attive** toglie mute e solo. Toccare un tasto arancione durante la dimostrazione di SAVE ripete il gesto. Sullo strumento puoi tenere GLO e toccare HOME per lasciare aperto il mixer.

| Traccia | Preset | Passi | Durata di un passo |
| --- | --- | --- | --- |
| T1 · Basso | FM BASS | 32 | 1/8 |
| T2 · Pad | WARM PAD | 4 | 1 battuta |
| T3 · Lead | FAT LEAD | 32 | 1/8 |
| T4 · Batteria | 909 | 16 | 1/16 |

Per programmare le quattro tracce usa **Costruisci il loop**. Prima salva il tuo lavoro in una sezione libera. I numeri da 1 a 16 indicano i tasti bianchi in basso. N1–N11 sono i tasti neri della fila alta, da sinistra a destra. Quando il display mostra PAGE 2/2, il tasto 1 controlla il passo 17. I tre tasti degli accordi del pad vanno suonati insieme. **Ascolta** riproduce la parte completa della traccia scelta.

### Verificare il livello intermedio

`bash tools/simulate.sh /percorso/sloop-fm1 --dance` genera i tre giri, la modifica da B a C, le schermate LCD, i MIDI e i file audio. `tools/dance.py` descrive i gesti. `tools/dance.c` li esegue nel simulatore controllando note, accordi, ritmi, mute, solo e la modifica del passo 28 prima di salvare in C. I due lead hanno anche registrazioni separate della prima battuta e del finale a 90 BPM. `python3 tools/check-dance.py` verifica il risultato nel browser, anche con l’URL di `intermedio.html` come argomento.

## Synth e FX

Apri [Synth e FX](src/lead.html) dal livello intermedio. Premi **Suona** e alterna **A Originale** e **B Modificato**. Il giro continua dallo stesso punto. Attiva **Con base** per sentire anche batteria, basso e pad. A e B sono due confronti nella demo, indipendenti dalle sezioni salvate sull’FM-1.

Per ascoltare una sola modifica, scegli **Ripristina** e poi **Prova** sotto il parametro che ti interessa. Sposta il cursore mentre il giro suona. **Esempio completo** ripristina le sei regolazioni proposte. La demo riparte dall’esempio quando ricarichi la pagina. Per conservare il suono sullo strumento, ricopia i valori di B e salva il giro in una sezione libera.

Sull’FM-1 parti da TRACKS, seleziona T3 con **ALGORITHM** e verifica **ANALOG · FAT LEAD**. Tocca brevemente il tasto indicato. Se il display mostra un’altra pagina dello stesso gruppo, usa **SELECT**. Quando sei già sulla pagina giusta, passa alla manopola.

| Controllo | Tasto e pagina | Manopola | Iniziale | Esempio |
| --- | --- | --- | --- | --- |
| DTN · Detune | EDIT → OSC 1/5 | 2 | 8 ct | 15 ct |
| CUT · Filtro | EDIT → FLT 2/5 | 1 | 955 Hz | 1,9 kHz |
| REL · Rilascio | ENV → ENV 1/2 | 4 | 8,8 ms | 20 ms |
| CHO · Chorus | FX → FX 1/7 | 2 | 0% | 30% |
| DLY · Delay | FX → FX 1/7 | 3 | 20% | 27% |
| REV · Riverbero | FX → FX 1/7 | 4 | 16% | 25% |

Il motore WebAssembly è quello dell’[editor SLOOP 2.8.5](https://github.com/isod89/sloop-fm1/tree/bac9c05ea7627449405aa10e48da21d75b6c8c56), distribuito senza modifiche in `src/data/lab-engine.js`. Vedi [sorgente](https://github.com/isod89/sloop-fm1/blob/bac9c05ea7627449405aa10e48da21d75b6c8c56/firmware/host/preview.c), [licenza GPL 3.0](src/assets/sloop-LICENSE.txt) e [crediti](https://github.com/isod89/sloop-fm1/blob/bac9c05ea7627449405aa10e48da21d75b6c8c56/LICENSING.md). Il browser calcola l’audio a 44,1 kHz con AudioWorklet. Se il browser blocca il caricamento del modulo da file locale viene usato il callback Web Audio tradizionale.

Per rigenerare le schermate e il contenuto del giro esegui `bash tools/simulate.sh /percorso/sloop-fm1 --lead`. Il simulatore esegue il tema completo e legge i 128 valori di ciascuna manopola. `tools/lead.py` riunisce in un’immagine le parti variabili dei display. `python3 tools/check-lead.py` verifica il risultato con Chrome e Playwright. Accetta anche l’URL di `lead.html`.

## Livello base

- Usa **Avanti** e **Indietro** oppure le frecce della tastiera. Con **Rivedi** ripeti il gesto.
- Tocca i tasti arancioni in ordine. Tieni premuto il tasto azzurro fino alla fine della sequenza.
- I numeri da 1 a 16 indicano i tasti della fila inferiore, da sinistra a destra. Sullo strumento non sono numerati.
- Con **Se sbagli** puoi rivedere come annullare, togliere una nota, svuotare una traccia o azzerare tutto il loop. Chiudi l’aiuto per riprendere dal gesto precedente.

## Come leggere il display

- Tocca il display dell’FM-1 per ingrandire il fotogramma che hai davanti. Con **Schermate** vedi il risultato del gesto corrente.
- Scegli un **Gruppo** e una **Schermata**, oppure sfoglia le pagine con **Avanti**, **Indietro** e le frecce. Con la **×** o **Esc** torni al punto della guida da cui eri partito.
- Tocca direttamente un tasto funzione disegnato sul pannello per aprire il gruppo corrispondente. **GLO** mostra il mixer. **SEQ** ed **EDIT** aprono la griglia quando è selezionata la batteria. Le indicazioni sotto i menu spiegano come raggiungere la pagina sull’FM-1.
- In **HOME · Visualizzatori** trovi 12 brevi animazioni del giro, riprodotte in silenzio. Puoi metterle in pausa. L’apertura della raccolta ferma l’audio della guida.
- Puoi aprire subito un gruppo aggiungendo `?schermate=mix`, `?schermate=fx`, `?schermate=drums` o `?schermate=vis` all’indirizzo della pagina, prima di un eventuale `#passo-…`.

La raccolta copre le 39 voci di `PAGES` nel firmware, le due pagine EDIT di ogni motore, i comandi tenuti premuti, i menu HOME, i messaggi della lezione e alcune schermate di registrazione e calibrazione. I fotogrammi sono esempi dal simulatore a 240 × 240 pixel. Valori, sezioni occupate e nomi dei preset possono cambiare sul tuo strumento. La guida non emula il firmware in tempo reale e non modifica il dispositivo.

## Come ascoltare

- **Loop completo** e il pulsante **PLAY/STOP** disegnato sul pannello avviano il giro di 16 passi. Premi di nuovo per fermarlo.
- **Fin qui** compare quando hai inserito i primi colpi e finché il giro è incompleto. Riproduce il risultato fino al gesto corrente. Le caselle più chiare sono le parti che aggiungerai dopo.
- **Suoni** attiva o disattiva gli esempi. La pagina si apre in silenzio. Con **Avanti**, **Indietro** e **Rivedi** sentirai le note e i colpi sincronizzati con le animazioni. Puoi anche toccare direttamente i tasti numerati arancioni. Durante l’inserimento con SEQ i suoni seguono la mano della guida. Usa i pulsanti di ascolto per sentirli a tempo.
- Al passo 25 l’esempio avvia il giro completo. Passando al gesto successivo l’ascolto si interrompe.

Gli esempi sono generati dal motore di SLOOP 2.8.5 nel simulatore sul computer. I singoli colpi e le note sono stati suonati attraverso la matrice virtuale dei tasti. Gli otto mix sono riproduzioni del sequencer dopo ogni gruppo di inserimenti. Ogni giro dura due secondi, in stereo a 44,1 kHz. Il risultato sul dispositivo può cambiare in base alle impostazioni e all’altoparlante.

## Prima di iniziare

La guida presuppone SLOOP 2.8.5, modalità LOOP, sincronizzazione interna e un loop vuoto con le impostazioni iniziali. Se vedi SONG MODE, tieni premuto SAVE, tocca il tasto 13 e controlla che appaia LOOP MODE. Se devi ripartire da zero, salva prima il lavoro che vuoi conservare in una sezione libera. NEW conserva le sezioni, ma azzera tutte le tracce di lavoro. Annulla non recupera il loop intero.

## Giro di 16 passi a 120 BPM

Per ogni riga tocca e rilascia il tasto del suono. Tieni premuto SEQ, tocca i tasti della colonna a destra uno alla volta e lascia SEQ.

| Traccia | Preset | Suono | Tasto | Passi con SEQ |
|---|---|---|---:|---|
| 4 | 808 | Cassa | 1 | 1, 5, 9, 13 |
| 4 | 808 | Clap | 4 | 5, 13 |
| 4 | 808 | Charleston | 5 | 3, 7, 11, 15 |
| 1 | FM BASS | La | 10 | 3, 7, 11 |
| 1 | FM BASS | Sol | 9 | 15 |
| 3 | FAT LEAD | Do | 12 | 4, 12 |
| 3 | FAT LEAD | Mi | 14 | 6 |
| 3 | FAT LEAD | La | 10 | 14 |

Con PLAY/STOP avvii o fermi il giro. A musica ferma, tieni SAVE e tocca 5, 6, 7 o 8 per salvare nella sezione A, B, C o D. Se leggi AGAIN, lascia SAVE e scegli una sezione libera. Premere di nuovo lo stesso tasto entro tre secondi confermerebbe la sovrascrittura.

## Crediti

Questa guida indipendente è dedicata alla community della M-VAVE FM-1. Non è un prodotto ufficiale di M-VAVE, Hügelton Instruments o degli sviluppatori del firmware.

- [SLOOP di isod89](https://github.com/isod89/sloop-fm1) e [Felucca di Leo Kuroshita e Hügelton Instruments](https://github.com/isod89/sloop-fm1/blob/bac9c05ea7627449405aa10e48da21d75b6c8c56/LICENSING.md) sono alla base del simulatore e del motore audio. Il repository della guida include il motore WebAssembly in `src/data/lab-engine.js`. Sono disponibili il [sorgente della versione utilizzata e gli strumenti di compilazione](https://github.com/isod89/sloop-fm1/tree/bac9c05ea7627449405aa10e48da21d75b6c8c56), la [GPL 3.0 del motore](src/assets/sloop-LICENSE.txt) e la [licenza Apache 2.0 di msfa](src/assets/Apache-2.0-msfa.txt).
- Le lezioni musicali contengono arrangiamenti didattici di *L’Amour Toujours* di Gigi D’Agostino e *Touch in the Night* dei Silent Circle. I brani appartengono ai rispettivi titolari. Le demo sono generate dal sintetizzatore.
- Il carattere Inter è distribuito con [SIL Open Font License](src/assets/OFL-inter.txt).

## Pubblicazione su GitHub Pages

A ogni push su `main`, [GitHub Actions](https://github.com/aureliacodex5-sketch/fm1-sloop-guide/actions/workflows/pages.yml) genera il sito, verifica i collegamenti e pubblica su Pages il contenuto di `public/`. La cartella si rigenera dai sorgenti ed è esclusa da Git. Il workflow legge l’URL direttamente dalle impostazioni di Pages. È disponibile anche l’avvio manuale da Actions.

Per riprodurre la compilazione in locale con Bash e Python 3.9 o superiore esegui

```bash
bash tools/static.sh
python3 tools/check-site.py
```

Per una destinazione diversa imposta `SITE_URL` prima di entrambi i comandi, ad esempio `export SITE_URL=https://example.org/guida/`. In `public/`, `index.html` sceglie la lingua del visitatore e presenta l’inglese nelle anteprime social e senza JavaScript. Le cinque edizioni con lingua esplicita sono `it.html`, `en.html`, `ru.html`, `es.html` e `ja.html`. I testi, i metadati Open Graph e Twitter, gli URL canonici, le lingue alternative e i dati strutturati sono presenti nell’HTML iniziale. La build genera anche la [sitemap](https://aureliacodex5-sketch.github.io/fm1-sloop-guide/sitemap.xml). Le immagini da 1200 × 630 px si trovano in `src/assets/og-fm1-*.jpg`.

### Cloudflare Web Analytics

Per misurare le visite alla guida su GitHub Pages, aggiungi `aureliacodex5-sketch.github.io` in [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/) come sito esterno. Il sito resta su GitHub Pages e il DNS resta invariato.

In GitHub, apri **Settings → Secrets and variables → Actions → Variables**. Imposta `CLOUDFLARE_WEB_ANALYTICS_TOKEN` con il solo valore pubblico di `token` presente in `data-cf-beacon`. Non inserire chiavi API. Avvia il workflow **GitHub Pages** per applicare la modifica. Per disattivare la raccolta, elimina la variabile e avvia di nuovo il workflow.

La build include lo script nella home automatica, nelle cinque edizioni e in tutte le lezioni e mini guide. L'opzione `spa: false` evita di contare come nuove pagine i singoli passi di una lezione. Per isolare la guida nel pannello, filtra i percorsi che iniziano con `/fm1-sloop-guide/`. La copia offline e le build senza variabile restano prive dello script.

## Lingue e anteprime social

- Modifica le etichette della home e i metadati in `tools/home.py`. Mantieni coerente la sezione SEO di `src/index.html` per la copia sorgente.
- In `src/js/translations.js` ogni riga contiene il testo italiano seguito da inglese, russo, spagnolo e giapponese. Mantieni i nomi dei tasti tra parentesi quadre e gli evidenziatori del testo. Le istruzioni dinamiche usano `i18n()` in `src/js/language.js`.
- Il link generale mantiene la scelta salvata. In sua assenza, la guida segue le preferenze del browser in ordine, riconoscendo anche le varianti regionali come `es-MX` e `ja-JP`. Il rilevamento automatico non scrive una preferenza permanente. Un link con la lingua esplicita ha la precedenza e aggiorna la preferenza.
- Per condividere una lezione in una lingua precisa puoi usare ad esempio `intermedio.html?lead=intro&lang=es#passo-7`. Il selettore memorizza la preferenza in `sloop.guide.language` quando il browser lo consente. La guida è statica e funziona anche offline.
- Dopo la pubblicazione verifica le cinque versioni con `python3 tools/check-languages.py` usando Chrome e Playwright. Il test usa `public/` oppure l’URL della cartella pubblica passato come argomento. Verifica anche le anteprime senza JavaScript, la ricerca, i collegamenti, l’impaginazione e i dati del file SLOOP scaricato.

## Cartelle del progetto

La [mappa degli strumenti](tools/README.md) indica quali file modificare e quali test eseguire per ciascuna lezione.

| Percorso | Contenuto |
| --- | --- |
| `src/index.html` e `src/*.html` | Menu offline e pagine delle lezioni |
| `src/js/` e `src/css/` | Interazioni, traduzioni e stili |
| `src/data/` | Dati delle lezioni, display e motore audio prodotti dai generatori |
| `src/assets/` | Progetti FM-1, MIDI, audio, immagini, font e licenze |
| `tools/` | Generatori, simulatore, build e test |
| `media/` | Materiali locali per brano, esclusi da Git e dalla pubblicazione |
| `public/` | Sito generato con gli URL pubblici delle lezioni |

Modifica i sorgenti in `src/` e lancia i comandi dalla radice del progetto. Per provare le cinque edizioni, esegui `bash tools/static.sh` e poi `python3 -m http.server 8000 --bind 127.0.0.1 --directory public`. Apri [la guida locale](http://127.0.0.1:8000/). Le modifiche dirette alle pagine di `public/` vengono sovrascritte alla compilazione successiva.

## Progetto e verifiche

- Il menu è in `src/index.html`. I collegamenti alle mini guide usano `data-group` per i filtri e `data-keywords` per la ricerca. Stile e comportamento sono in `src/css/menu.css` e `src/js/menu.js`. Le pagine delle lezioni usano `src/js/common.js` per registrare il passo.
- Le sette domande in `src/js/faq-topics.js` alimentano anche la ricerca del menu. `src/js/faq-steps.js` definisce i percorsi e `src/js/faq.js` mostra tasti e display. Per rigenerare le schermate usa `python3 tools/live.py /percorso/sloop-fm1 --faq` con i prerequisiti del simulatore. I display di A–D sono condivisi con la mini guida live.
- Esegui `python3 tools/check-faq.py` con Chrome e Playwright per verificare percorsi, schermate, tasti, audio, collegamenti di ritorno e impaginazione.
- Esegui `python3 tools/check-menu.py` con Chrome e Playwright per controllare i percorsi, le vecchie scorciatoie, il segnalibro e le larghezze da 320 a 1920 px. Puoi passare l’URL del menu come argomento. Per rigenerare la copertina della prima lezione dal pannello usa `python3 tools/menu-panel.py`.

- Modifica le istruzioni in `src/js/lessons.js`, il pannello in `src/js/panel.js`, la navigazione in `src/js/guide.js`, il lettore Web Audio in `src/js/audio.js` e la grafica in `src/css/style.css`.
- Esegui `bash tools/static.sh` per ricopiare i file della guida nella cartella pubblicabile `public/`.
- Esegui `python3 tools/check.py` con Chrome e Playwright per verificare la navigazione, le luci e le dimensioni della pagina. Per misurare il segnale riprodotto e verificare i controlli usa `python3 tools/check-audio.py`. Con `python3 tools/check-screens.py` verifichi le 39 pagine, i selettori, le scorciatoie e i visualizzatori. Tutti e tre i test accettano l’URL della guida come argomento facoltativo.
- Per ripetere la verifica sul firmware usa `bash tools/simulate.sh /percorso/sloop-fm1` con un checkout della versione indicata sotto, compilatore C, Python 3 e Pillow. Aggiungi `--audio` alla fine del comando per rigenerare anche i file in `src/assets/audio/`. Il test usa il simulatore del repository e crea i file di verifica nella sua cartella build. Non serve collegare l’FM-1.

- Per rigenerare il display usa `bash tools/simulate.sh /percorso/sloop-fm1 --screens` con Pillow dotato del codec WebP. Lo script usa una copia temporanea del test di SLOOP per simulare una sezione libera e gli input della calibrazione. `tools/screens.c` genera i fotogrammi. `tools/pack-screens.py` li raccoglie senza perdita in `src/data/lcd.js` e `src/assets/lcd/`. La sequenza dei gesti è in `src/js/display.js` e i testi delle pagine in `src/js/screens.js`.

Le istruzioni seguono la [guida SLOOP 2.8.5](https://github.com/isod89/sloop-fm1/blob/bac9c05ea7627449405aa10e48da21d75b6c8c56/GUIDE.md). Il [simulatore di SLOOP](https://github.com/isod89/sloop-fm1/blob/bac9c05ea7627449405aa10e48da21d75b6c8c56/tests/ui_pages_test.c) permette di verificare i comandi e i pattern. Il disegno del pannello riprende le posizioni dei controlli della [M-VAVE FM-1](https://www.cuvave.com/product?id=fm-1). I fotogrammi provengono da SLOOP 2.8.5, basato su Felucca. [Codice sorgente del firmware e licenza GPL-3.0](https://github.com/isod89/sloop-fm1/tree/bac9c05ea7627449405aa10e48da21d75b6c8c56). Il font Inter è incluso con la [licenza OFL](src/assets/OFL-inter.txt).
