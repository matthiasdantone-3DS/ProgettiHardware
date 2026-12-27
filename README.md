# Filo Rosso — Progetti hardware spiegati passo passo

Sito web statico in italiano con **10 progetti hardware da costruire**, pensato per chi non sa nulla di elettronica. Ogni guida contiene:

- riassunto, cosa si impara e avvertenze di sicurezza;
- attrezzi necessari;
- lista dei pezzi con quantità, prezzi indicativi (dicembre 2026) e note;
- calcolo del totale da comprare, escludendo i pezzi segnati come «Ce l'ho già»;
- passi numerati con risultato atteso, consigli e blocchi di codice;
- sezione «Se qualcosa non va» con cause e rimedi;
- checklist finale e link di approfondimento.

## I progetti

| # | Progetto | Categoria | Difficoltà | Costo indicativo |
|---|----------|-----------|------------|------------------|
| 01 | iPod retro con display e-ink | Display | Intermedio | 90 € |
| 02 | Assistente AI locale su ESP32-S3 | AI | Avanzato | 60 € |
| 03 | Stazione meteo Wi-Fi da scrivania | Casa | Principiante | 34 € |
| 04 | Piccolo robot che evita gli ostacoli | Robotica | Intermedio | 60 € |
| 05 | Cassaforte RFID per il cassetto | Casa | Intermedio | 40 € |
| 06 | Orologio binario da scrivania | Display | Principiante | 33 € |
| 07 | Lampada arcobaleno touch | Luce | Principiante | 35 € |
| 08 | La pianta che chiede acqua | Casa | Intermedio | 52 € |
| 09 | Mini piano a 8 tasti | Musica | Principiante | 24 € |
| 10 | Cassa Bluetooth con ESP32 | Musica | Intermedio | 45 € |

I prezzi sono indicativi e non includono gli attrezzi. Le guide sono didattiche: non sono una garanzia di funzionamento e non sostituiscono impianti o serrature reali.

## Funzioni dell'app

- Catalogo con ricerca testuale (titolo, componenti, tag), filtro per categoria e per difficoltà.
- Pagina di dettaglio per ogni progetto, con sezioni «Panoramica», «Pezzi», «Passi», «Problemi» e checklist.
- Spunta dei passi fatti con avanzamento per progetto (anello, barra, contatore) e completamento automatico quando tutti i passi sono segnati.
- Lista della spesa interattiva: «Ce l'ho già» aggiorna il totale da comprare.
- Pannello «I miei progressi» con riepilogo, progetti iniziati/completati e azzeramento con doppia conferma.
- Interfaccia responsive per telefono e computer; stampa della guida formattata; supporto a tastiera, focus visibile e `prefers-reduced-motion`.

## Privacy e sicurezza

- **Nessun account e nessuna password.** Non ci sono registrazioni, login o dati personali.
- I progressi sono salvati solo nel `localStorage` del browser, con la chiave `filorosso.progress.v1`. Non vengono inviati a nessun server.
- Nessuna chiave API, nessun segreto, nessuno script di terze parti, nessun analytics, nessun cookie.
- I contenuti sono statici. La `Content-Security-Policy` nel `<head>` blocca connessioni (`connect-src 'none'`), plugin e form; gli unici URL esterni sono i fogli di stile e i font di Google Fonts.
- Le credenziali Wi-Fi presenti negli sketch didattici sono segnaposto da inserire in locale sul proprio dispositivo, mai nel codice del sito.

## Struttura

```
index.html          pagina unica con home, catalogo, sicurezza e contenitori delle viste
css/styles.css      stili responsive, stampa e movimento ridotto
js/projects.js      dati dei 10 progetti (passi, pezzi, prezzi, problemi, checklist)
js/app.js           routing, ricerca, filtri, progressi, modale, illustrazioni SVG
assets/favicon.svg  icona
.nojekyll           evita l'elaborazione Jekyll su GitHub Pages
```

Non ci sono dipendenze, build o installazioni: il sito funziona aprendo `index.html` o servendolo con un qualsiasi server statico.

## Esecuzione locale

```bash
python3 -m http.server 3000
# poi apri http://localhost:3000
```

## Pubblicazione

Il sito è pubblicato con GitHub Pages dal ramo `main`, cartella radice `/`:

- Repository: https://github.com/MatthiasDantone-3DS/ProgettiHardware
- Sito: https://matthiasdantone-3ds.github.io/ProgettiHardware/

Per aggiornarlo basta modificare i file e ricaricarli sul ramo `main`.

## Crediti

Ideato e scritto per **Matthias Dantone**, Istituto Tecnico Buonarroti di Trento. Le illustrazioni sono SVG originali disegnati per questo sito; i font sono Space Grotesk, DM Sans, Instrument Serif e JetBrains Mono (Google Fonts, licenze aperte).
