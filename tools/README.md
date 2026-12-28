# Strumenti della guida FM-1

Esegui i comandi dalla cartella principale del progetto. Per aggiornare il sito dopo una modifica a una pagina, agli stili o ai testi bastano Bash e Python 3.

```bash
bash tools/static.sh
python3 tools/check-site.py
```

La build legge [src](../src/) e prepara `public/` mantenendo gli URL delle lezioni. [home.py](home.py) genera i menu localizzati, le anteprime social nell’HTML e la sitemap. Per controllare una lezione nel browser usa Chrome, Playwright e il test indicato nella tabella.

## Quali file aprire

| Parte della guida | Sorgenti e generatori | Verifiche nel browser |
| --- | --- | --- |
| Menu e traduzioni | [index.html](../src/index.html), [menu.js](../src/js/menu.js), [translations.js](../src/js/translations.js), [home.py](home.py) | `check-menu.py`, `check-languages.py` |
| Primo loop | [lessons.js](../src/js/lessons.js), [simulate.sh](simulate.sh), [pack-audio.py](pack-audio.py), [pack-screens.py](pack-screens.py) | `check.py`, `check-audio.py`, `check-screens.py` |
| L’Amour Toujours e laboratorio lead | [dance.py](dance.py), [lead.py](lead.py) | `check-dance.py`, `check-lead.py` |
| Touch in the Night | [night.py](night.py), [song.py](song.py), [advanced.py](advanced.py) | `check-night.py`, `check-song.py`, `check-advanced.py` |
| Tracce dal vivo e FAQ | [live.py](live.py), [faq-steps.js](../src/js/faq-steps.js) | `check-live.py`, `check-faq.py` |
| Children e Smalltown Boy | [studies.py](studies.py), [study.js](../src/js/study.js) | `check-studies.py` |
| Just Dance | [just-dance.py](just-dance.py), [just-dance.js](../src/js/just-dance.js) | `check-studies.py` |
| The Final Countdown | [final-countdown.py](final-countdown.py), [final-countdown.js](../src/js/final-countdown.js) | `check-studies.py` |
| Discolabirinto | [discolabirinto.py](discolabirinto.py), [discolabirinto.js](../src/js/discolabirinto.js) | `check-studies.py` |

Per esempio, dopo la build, `python3 tools/check-studies.py` avvia un server locale temporaneo e verifica le quattro lezioni musicali indicate. Puoi usare un sito già avviato passando l’indirizzo completo, ad esempio `python3 tools/check-studies.py http://127.0.0.1:8000/`.

## Rigenerare i dati musicali

Le procedure nel [README principale](../README.md) indicano quali generatori richiedono il checkout di SLOOP 2.8.5, il compilatore C, Pillow o Node.js. Quando cambi uno spartito o una sequenza di tasti, lavora sul generatore corrispondente. Una nuova esecuzione può sovrascrivere i file in [src/data](../src/data/) e i relativi progetti, display e campioni in [src/assets](../src/assets/).
