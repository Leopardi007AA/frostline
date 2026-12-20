# D — consegna Respond e video

Il repository [Leopardi007AA/frostline](https://github.com/Leopardi007AA/frostline) conteneva già l'app online e le sei funzioni Respond di base. Questa consegna completa e corregge il modulo D; non riscrive il lavoro di A/B/C.

Sito ufficiale: [FROSTLINE su GitHub Pages](https://leopardi007aa.github.io/frostline/).

## Codice e verifiche

I file runtime modificati sono soltanto `js/respond.js` e `css/respond.css`. I nuovi materiali sono nella cartella `docs/`. Una regola nel CSS D nasconde Survive quando la sua scheda è inattiva: corregge la sovrapposizione sopra Respond senza cambiare la vista Survive attiva o i file di C.

| Funzione | Lavoro D |
|---|---|
| Emergency call | Preferenza salvata, numero validato, pulsante aggiornato; aggiunto 118 per l'emergenza sanitaria italiana. Call non attivato nei test. |
| SOS beacon | Morse corretto, avviso fotosensibilità, luce fissa alternativa, audio e vibrazione opzionali. Stop/tocco/Escape, gestione del focus e pulizia delle risorse. |
| Send my status | GPS separato dal meteo Radar; luogo, tempo, cache e simulazione espliciti. Solo l'ultima richiesta può pubblicare il messaggio. WhatsApp segue anche le modifiche al testo. |
| Find help nearby | Centro Radar o GPS distinto, distanze in linea d'aria, risultati ordinati. Timeout, fallback, errori e cache locale con limite di 24 ore. |
| Neighbor Watch | Aggiunta, rimozione e reset. Data completa del controllo, conteggio dei controlli di oggi, messaggi in caso di storage indisponibile. |
| Responder brief | Posizione Radar esplicita, meteo contestualizzato e solo strutture cercate vicino alla stessa posizione. Rapporto copiabile, senza invio automatico. |

Il [report di collaudo](D_TEST_REPORT.md) e il [registro JSON](tests/results.json) documentano la suite Chromium. I test coprono anche dati salvati malformati, permessi GPS negati, richieste simultanee, copia e larghezze mobile. Per riprodurli, installare Playwright in una cartella separata, avviare un server HTTP della PWA e seguire le istruzioni del report.

Le prove automatiche non sostituiscono il collaudo hardware. Su Android/iPhone restano da verificare GPS reale, suono, vibrazione supportata, wake lock, condivisione nativa e installazione/offline della PWA.

## Servizi online

Open-Meteo ha restituito meteo reale per Milano. La ricerca europea Overpass ha restituito 561 elementi; una richiesta misurata ha impiegato circa 14 secondi. Il timeout iniziale troppo breve è stato corretto.

Per le coordinate regionali supportate, il modulo usa dresel Europa/Nord America. Private.coffee è il fallback globale. I tentativi regionali hanno 25 secondi; il fallback ne ha 12, entro un massimo complessivo di 40 secondi. Nessuna richiesta automatica ricorrente. L'endpoint Overpass originario ha restituito HTTP 406; Private.coffee ha restituito un errore runtime durante le verifiche.

La lista e la cache non certificano apertura, riscaldamento o accessibilità. Un `amenity=shelter` può essere una semplice protezione dalle intemperie. Le [fonti D](D_SOURCES_EN.md) spiegano numeri e dati mappati.

## Screenshot e clip D

La cartella [screenshots](screenshots/) contiene due tipi di prove. `D_status.png`, `D_map.png`, `D_brief.png` e `D_sos.png` sono screenshot dei test con dati sintetici. I file `D_live_*.png` provengono dalla registrazione dell'app con meteo e ricerca mappa reali; il GPS è emulato sul centro pubblico di Milano e il vicino è fittizio.

La [clip Respond di 60 secondi](video/D_RESPOND_DEMO_AI_60s.mp4) è una bozza in 1080p con sottotitoli e narrazione AI Charon. L'etichetta del video dichiara browser demo, GPS emulato e voce AI. La singola inquadratura SOS usa luce fissa e dura meno di due secondi. Nessuna chiamata o messaggio è stato inviato. Il video non contiene la voce personale di D e non è il montaggio finale del team.

Il [copione D](D_VIDEO_SCRIPT_EN.txt) e i [sottotitoli della registrazione personale prevista](D_CAPTIONS_EN.srt) sono separati dai sottotitoli della bozza AI in `docs/video/`. Usare l'SRT adatto alla voce registrata. I file `record-demo.cjs` e `render-demo.py` permettono di rifare la bozza; il video grezzo è escluso da Git.

## Cosa manca per chiudere il ruolo al 100%

| Passaggio | Responsabile / materiale necessario |
|---|---|
| Collaudo su telefoni fisici | Un telefono Android e/o iPhone; annotare dispositivo, browser, data ed esiti. Non chiamare numeri di emergenza. |
| Voce personale D | Registrare la scena Respond seguendo il copione da 60 secondi. |
| Clip A/B/C | C: Hook e Survive. B: Radar. A: prova offline e chiusura. |
| Video finale | Montare le sei scene, verificare sottotitoli, audio, nomi e dichiarazione AI. Durata prevista dal copione condiviso: 4:25. |
| YouTube | Accesso all'account richiesto: il browser di questa sessione mostra la pagina di login Google. Caricare il video finale Non in elenco. |
| Handoff ad A | Inviare il link YouTube verificato in incognito e i quattro screenshot selezionati. Nessun invio al gruppo è stato eseguito da questa sessione. |

## Checklist per registrare e pubblicare

Attivare Non disturbare, controllare batteria e registrazione microfono. Non esporre nomi di persone vulnerabili o coordinate personali. Mostrare l'avviso prima del SOS; usare luce fissa quando opportuno e mantenere l'inquadratura entro due secondi. Non premere Call durante le prove.

Ricevere le clip A/B/C con audio e schermo leggibili. Conservare la prova offline reale di A. Montare nell'ordine Hook → Radar → Survive → Respond → Offline → Close. Aggiungere sottotitoli verificati e crediti corretti; non usare musica senza licenza.

Esportare a 1080p. Titolo YouTube previsto: `FROSTLINE - Winter Emergency Co-Pilot (Hackstead Winterfest demo)`. Visibilità: **Non in elenco / Unlisted**. Aprire il link in incognito prima di inviarlo ad A.

Il testo [D_DEVPOST_EN.txt](D_DEVPOST_EN.txt) distingue l'assistenza Manus dalle attività personali. L'attribuzione del codice originale a Claude è riportata dalla guida, non attestata come esperienza diretta.

## Messaggio per A

> D: ho completato le correzioni Respond e preparato test, screenshot, copione e bozza video con voce AI dichiarata. I file runtime modificati sono solo respond.js e respond.css. Per chiudere il video finale servono la mia registrazione con voce, le clip A/B/C, il collaudo su telefono e l'accesso YouTube. La bozza AI non va presentata come video finale o prova hardware.
