/* =========================================================
   Filo Rosso — catalogo progetti
   Prezzi indicativi in euro, dicembre 2026.
   I corpi dei passi usano @@CODE@@ ... @@END@@ per i blocchi di codice.
   ========================================================= */
window.PROJECTS = [
  {
    id: "ipod-eink",
    number: "01",
    title: "iPod retro con display e-ink",
    tagline: "Un lettore musicale tascabile con schermo e-ink, tre tasti e la tua musica in microSD. Sembra un oggetto di vent'anni fa, ma è nuovo di zecca.",
    category: "Display",
    difficulty: "Intermedio",
    time: "Un weekend lungo (8–10 ore)",
    timeShort: "Weekend",
    visual: "ipod",
    accent: "#FF5A36",
    soft: "#FFE2D8",
    tags: ["musica", "e-ink", "Raspberry Pi", "MPD", "lettore MP3"],
    summary: "Costruisci un lettore MP3/FLAC portatile: il Raspberry Pi Zero 2 W legge i brani dalla microSD, uno schermo e-ink da 2,13 pollici mostra titolo, tempo e avanzamento, tre pulsanti gestiscono precedente, play/pausa e successivo. L'audio esce da un piccolo amplificatore I2S e da un altoparlante da 3 W.",
    intro: [
      "L'iPod originale è entrato nella storia perché bastava il pollice. Qui rifacciamo quella sensazione con materiali diversi: uno schermo e-ink (lo stesso tipo di quello degli e-reader), un Raspberry Pi Zero 2 W e un amplificatore I2S. La musica vive in una cartella della microSD e si gestisce con MPD, il lettore audio standard di Linux.",
      "Aspettati un oggetto lento e calmo: l'e-ink impiega un paio di secondi per cambiare pagina e il Pi si avvia in una trentina di secondi. In cambio hai uno schermo sempre acceso che consuma pochissimo e un lettore che non assomiglia a nessun altro. È il progetto più lungo della raccolta: fallo con calma, un passo alla volta."
    ],
    skills: [
      "Preparare una microSD per un mini computer",
      "Collegare un amplificatore I2S e uno schermo SPI",
      "Muoversi nel terminale e via SSH",
      "Far convivere e-ink, pulsanti e MPD",
      "Costruire una custodia su misura"
    ],
    safety: "L'iPod funziona a 5 V da un power bank: nessuna tensione pericolosa. Le uniche attenzioni sono fisiche: lo schermo e-ink è di vetro, non forzarlo; non piegare i jumper; usa solo alimentatori o power bank da 5 V. Se il power bank va in protezione, scollegalo e riprova.",
    tools: [
      "Computer con lettore microSD (o adattatore USB)",
      "Cacciavite a croce piccolo",
      "Cutter e righello per la custodia",
      "Colla a caldo o biadesivo spesso",
      "Nastro di carta per etichettare i fili",
      "Wi-Fi a 2,4 GHz e un telefono o PC per collegarti via SSH"
    ],
    parts: [
      { name: "Raspberry Pi Zero 2 WH (con header saldato)", qty: 1, price: 24, note: "Se prendi la versione 2 W senza header, aggiungi circa 3 € e saldalo (o fatti aiutare in laboratorio)." },
      { name: "microSD 32 GB classe A1", qty: 1, price: 7, note: "Meglio A1 o A2: il Pi si avvia più in fretta." },
      { name: "Waveshare 2.13\" e-Paper HAT V4 (250 × 122 px)", qty: 1, price: 22, note: "Controlla l'etichetta V4 dietro la scheda: serve il driver epd2in13_V4." },
      { name: "Modulo amplificatore I2S MAX98357A", qty: 1, price: 8, note: "Collega altoparlante e uscita audio: niente saldature obbligatorie." },
      { name: "Altoparlante 3 W, 4 Ω (diametro 28–40 mm)", qty: 1, price: 5, note: "Piccolo ma forte quanto basta dentro una scatola chiusa." },
      { name: "Pulsanti tattili 12 mm (confezione da 5)", qty: 1, price: 3, note: "Servono solo tre pulsanti; gli altri restano di scorta." },
      { name: "Power bank USB 5 V (almeno 1 A) + cavo USB-A → micro-USB", qty: 1, price: 14, note: "Uno da 2 A è più stabile. Evita i modelli che si spengono quando il carico è basso." },
      { name: "Cavi jumper femmina-femmina (40 pezzi)", qty: 1, price: 3, note: "Servono per amplificatore, pulsanti e alimentazione." },
      { name: "Custodia (stampa 3D, cartone rigido o scatolina di legno)", qty: 1, price: 4, note: "Deve avere aperture per schermo, tre pulsanti, altoparlante e cavo di alimentazione." }
    ],
    steps: [
      {
        title: "Prepara la microSD e accendi il Pi",
        meta: "30 min",
        body: `<p>Inserisci la microSD nel computer e apri <strong>Raspberry Pi Imager</strong>. Scegli come sistema <strong>Raspberry Pi OS Lite (64-bit)</strong>: niente grafica, ci serve solo il terminale. Prima di scrivere, apri l'ingranaggio e imposta: nome host <code>ipod</code>, la tua rete Wi-Fi (solo 2,4 GHz se il Pi Zero non vede le reti a 5 GHz), utente e password, e attiva <strong>SSH</strong>.</p><p>Scrivi l'immagine, rimettila nel Pi e collegalo al power bank con un cavo dati/energia nella porta <strong>PWR IN</strong> (quella più vicina al bordo, non la porta OTG). Aspetta 1–2 minuti.</p>`,
        result: "Il LED del Pi lampeggia, poi si ferma qualche secondo e riprende: si sta avviando.",
        tip: "Se non vedi il Pi in rete, riapri Imager e riscrivi la microSD con i dati Wi-Fi: si sbaglia sempre a digitarli la prima volta."
      },
      {
        title: "Entra via SSH e attiva SPI",
        meta: "15 min",
        body: `<p>Dal terminale del computer digita <code>ssh nomeutente@ipod.local</code> e inserisci la password scelta in Imager. Aggiorna il sistema e attiva il bus SPI, quello che parla con lo schermo:</p>@@CODE@@sudo apt update && sudo apt full-upgrade -y
sudo raspi-config nonint do_spi 0
sudo reboot
@@END@@<p>Dopo il riavvio rientra con SSH. Il comando <code>ls /dev/spidev0.*</code> deve mostrare <code>/dev/spidev0.0</code> e <code>/dev/spidev0.1</code>.</p>`,
        result: "Rientri via SSH e vedi i due dispositivi spidev: il Pi è pronto a parlare con il display.",
        tip: "Se <code>ipod.local</code> non risponde, cerca l'indirizzo IP del Pi nella pagina del router e usa quello al posto del nome."
      },
      {
        title: "Monta il display e-ink e accendilo",
        meta: "20 min",
        body: `<p>Spegni il Pi con <code>sudo shutdown -h now</code>, stacca l'alimentazione e infila con delicatezza l'HAT e-Paper sul connettore a 40 pin, con lo schermo rivolto verso l'alto. I fori devono coincidere tutti: se la scheda non scende, non forzare, controlla di non essere spostato di una fila.</p><p>Installa le librerie e copia quella ufficiale Waveshare nella tua cartella di lavoro:</p>@@CODE@@sudo apt install -y git python3-pil python3-numpy python3-spidev python3-gpiozero python3-lgpio
mkdir -p ~/ipod && cd ~/ipod
git clone --depth 1 https://github.com/waveshareteam/e-Paper.git
cp -r e-Paper/RaspberryPi_JetsonNano/python/lib/waveshare_epd ~/ipod/
@@END@@<p>Accendi e prova l'esempio ufficiale del tuo modello:</p>@@CODE@@cd ~/ipod/e-Paper/RaspberryPi_JetsonNano/python/examples
python3 epd_2in13_V4_test.py
@@END@@`,
        result: "Lo schermo lampeggia più volte e mostra scritte e disegni di test in bianco e nero.",
        tip: "Se lo schermo resta bianco, controlla l'etichetta dietro il pannello: V3 e V4 usano driver diversi. Il test dura alcuni minuti: è normale."
      },
      {
        title: "Collega l'amplificatore e prova l'audio",
        meta: "30 min",
        body: `<p>Lascia il Pi spento mentre colleghi. Con i jumper femmina-femmina collega il MAX98357A così:</p><ul><li><strong>VIN</strong> → pin fisico 2 (5 V)</li><li><strong>GND</strong> → pin fisico 6 (GND)</li><li><strong>BCLK</strong> → pin fisico 12 (GPIO 18)</li><li><strong>LRC</strong> → pin fisico 35 (GPIO 19)</li><li><strong>DIN</strong> → pin fisico 40 (GPIO 21)</li><li><strong>GAIN</strong> e <strong>SD</strong> restano scollegati</li></ul><p>Collega i due fili dell'altoparlante ai morsetti a vite <strong>+</strong> e <strong>−</strong>. Poi aggiungi in fondo a <code>/boot/firmware/config.txt</code>:</p>@@CODE@@sudo nano /boot/firmware/config.txt
# aggiungi in fondo:
dtoverlay=max98357a,no-sdmode
dtparam=audio=off
@@END@@<p>Salva con <code>Ctrl+O</code>, invio, poi <code>Ctrl+X</code> e riavvia. Verifica e prova un suono:</p>@@CODE@@sudo reboot
# dopo il riavvio:
aplay -l
speaker-test -t sine -f 440 -c 1
@@END@@<p>Premi <code>Ctrl+C</code> per fermare il test.</p>`,
        result: "In <code>aplay -l</code> compare una scheda MAX98357A e dall'altoparlante esce un tono continuo di 440 Hz.",
        tip: "Se il tono è distorto o assente, controlla di aver usato i pin fisici 12, 35 e 40. Il filo dell'altoparlante non ha polarità obbligatoria: se si sente piano, prova a girarlo."
      },
      {
        title: "Installa MPD e metti la musica sulla microSD",
        meta: "25 min",
        body: `<p>MPD è il programma che suona i file; <code>mpc</code> è il telecomando da terminale. Installali e crea la cartella della musica:</p>@@CODE@@sudo apt install -y mpd mpc
sudo systemctl enable --now mpd
mkdir -p ~/music
@@END@@<p>Copia i tuoi brani MP3 o FLAC dalla chiavetta o dal computer nella cartella <code>~/music</code>. Dal computer puoi usare <code>scp *.mp3 nomeutente@ipod.local:~/music/</code>. Poi aggiorna l'archivio e avvia la riproduzione:</p>@@CODE@@mpc update
mpc add /
mpc play
mpc status
@@END@@<p>Se non senti nulla, controlla le uscite con <code>mpc outputs</code> e abilita quella ALSA con <code>mpc enable 1</code> (il numero può variare). Il file di configurazione è <code>/etc/mpd.conf</code>.</p>`,
        result: "<code>mpc status</code> mostra il brano in riproduzione e la musica esce dall'altoparlante.",
        tip: "Tieni i nomi dei file senza emoji o caratteri strani: l'e-ink li mostra meglio e MPD non fa storie."
      },
      {
        title: "Collega i tre pulsanti alla ghiera",
        meta: "25 min",
        body: `<p>Ogni pulsante collega un pin GPIO a GND quando viene premuto. Usa i pin fisici 29 (GPIO 5), 31 (GPIO 6) e 33 (GPIO 13): un filo va dal pin a un piedino del pulsante, l'altro piedino del pulsante va a un pin GND (per esempio 30, 34 o 39). Non serve alcuna resistenza: il Pi ne attiva una interna.</p><ul><li><strong>GPIO 5</strong> → precedente</li><li><strong>GPIO 6</strong> → play/pausa</li><li><strong>GPIO 13</strong> → successivo</li></ul><p>Prima di chiudere tutto verifica i pulsanti con questo test:</p>@@CODE@@from gpiozero import Button
import time

for pin in (5, 6, 13):
    Button(pin, pull_up=True, bounce_time=0.05).when_pressed = lambda p=pin: print("premuto", p)

while True:
    time.sleep(1)
@@END@@<p>Salva il file come <code>~/ipod/test.py</code>, eseguilo con <code>python3 test.py</code> e premi i tre pulsanti.</p>`,
        result: "A ogni pressione compare «premuto 5», «premuto 6» o «premuto 13» a seconda del tasto.",
        tip: "Se un pulsante non risponde, ruotalo di 90 gradi: i pulsanti tattili hanno quattro piedini e due coppie sono già collegate tra loro."
      },
      {
        title: "Scrivi il piccolo player e-ink",
        meta: "60–90 min",
        body: `<p>Adesso uniamo i pezzi in <code>~/ipod/player.py</code>. Lo script disegna l'interfaccia in bianco e nero (250 × 122 pixel), legge lo stato di MPD e cambia brano quando premi i pulsanti. Copialo tutto:</p>@@CODE@@#!/usr/bin/env python3
import subprocess, time
from PIL import Image, ImageDraw, ImageFont
from gpiozero import Button
from waveshare_epd import epd2in13_V4

W, H = 250, 122
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
font_big = ImageFont.truetype(FONT, 16)
font = ImageFont.truetype(FONT, 13)

def mpc(*args):
    return subprocess.run(["mpc", *args], capture_output=True, text=True).stdout

def info():
    titolo = mpc("current").strip() or "Nessun brano"
    righe = mpc("status").splitlines()
    if len(righe) < 2 or not righe[1].startswith("["):
        return titolo, "Fermo", 0
    stato = righe[1]
    if stato.startswith("[stopped]"):
        return titolo, "Fermo", 0
    parti = stato.split()
    tempo = parti[2] if len(parti) > 2 else "0:00/0:00"
    perc = int(parti[3].strip("()%")) if len(parti) > 3 and "%" in parti[3] else 0
    return titolo, tempo, perc

def disegna(epd):
    titolo, tempo, perc = info()
    img = Image.new("1", (W, H), 255)
    d = ImageDraw.Draw(img)
    d.text((8, 6), "FILO ROSSO", font=font, fill=0)
    d.line((8, 24, W - 8, 24), fill=0, width=1)
    d.text((8, 32), titolo[:21], font=font_big, fill=0)
    d.text((8, 58), tempo, font=font_big, fill=0)
    d.rectangle((8, 86, W - 8, 96), outline=0, width=1)
    if perc:
        d.rectangle((10, 88, 10 + int((W - 20) * perc / 100), 94), fill=0)
    d.text((8, 104), "prec     play     succ", font=font, fill=0)
    epd.displayPartial(epd.getbuffer(img))

epd = epd2in13_V4.EPD()
epd.init()
epd.Clear(0xFF)
base = Image.new("1", (W, H), 255)
epd.displayPartBaseImage(epd.getbuffer(base))

def aggiorna():
    disegna(epd)

def comando(*args):
    mpc(*args)
    aggiorna()

Button(5, pull_up=True, bounce_time=0.05).when_pressed = lambda: comando("prev")
Button(6, pull_up=True, bounce_time=0.05).when_pressed = lambda: comando("toggle")
Button(13, pull_up=True, bounce_time=0.05).when_pressed = lambda: comando("next")

aggiorna()
try:
    while True:
        time.sleep(2)
except KeyboardInterrupt:
    epd.init()
    epd.Clear(0xFF)
    epd.sleep()
@@END@@<p>Installa il font se manca ed esegui:</p>@@CODE@@sudo apt install -y fonts-dejavu-core
cd ~/ipod && python3 player.py
@@END@@`,
        result: "Lo schermo mostra «FILO ROSSO», il titolo del brano, il tempo e una barra di avanzamento. I tre pulsanti cambiano brano e mettono in pausa.",
        tip: "I titoli più lunghi di 21 caratteri vengono tagliati: è voluto, così restano leggibili. Lo schermo si aggiorna solo quando premi un tasto: l'e-ink non ha bisogno di refresh continui."
      },
      {
        title: "Costruisci la custodia e infila tutto dentro",
        meta: "60 min",
        body: `<p>Se usi una custodia stampata in 3D, stampa prima una prova della maschera per lo schermo. Se usi cartone rigido, ritaglia:</p><ul><li>una finestra di 50 × 28 mm per lo schermo e-ink;</li><li>tre fori da 12 mm per i pulsanti, allineati sotto lo schermo;</li><li>una griglia di fori da 3–4 mm davanti all'altoparlante;</li><li>un foro laterale per il cavo micro-USB del power bank.</li></ul><p>Fissa il display, poi l'altoparlante con un anello di biadesivo spesso (deve vibrare senza toccare il cartone), quindi il Pi con distanziali o colla a caldo. Metti i pulsanti nella ghiera e fissali con un punto di colla a caldo sui lati, senza bloccare il movimento.</p>`,
        result: "Il display si vede dalla finestra, i pulsanti scattano, l'altoparlante non tocca la custodia e il cavo di alimentazione entra senza sforzo.",
        tip: "Lascia uno sportellino o una copertina removibile per raggiungere la microSD: prima o poi vorrai aggiungere musica."
      },
      {
        title: "Accendi, ascolta, goditi il silenzio",
        meta: "20 min",
        body: `<p>Collega il power bank, attendi l'avvio e premi play/pausa. Se hai lasciato il setup MPD pronto, dovresti sentire l'ultimo brano usato. Prova la procedura completa: precedente, pausa, successivo.</p><p>Prima di staccare il power bank, spegni sempre il Pi con <code>sudo shutdown -h now</code>: l'e-ink mantiene l'ultima immagine anche da spento, ma la microSD non ama gli spegnimenti bruschi.</p>`,
        result: "Il tuo iPod e-ink suona dalla microSD, mostra il brano sul display e si controlla con tre pulsanti.",
        tip: "Il power bank dura molte ore perché MPD e l'e-ink consumano poco. Porta comunque un cavo di ricarica: la musica consuma più di quanto sembri."
      }
    ],
    failures: [
      { problem: "Lo schermo e-ink resta bianco o mostra solo rumore", cause: "SPI non attivo, HAT montato male o driver sbagliato (V3 contro V4).", fix: "Esegui <code>ls /dev/spidev0.*</code>, ricontrolla che l'HAT sia su tutti i 40 pin e guarda l'etichetta dietro il display. Usa <code>epd_2in13_V4_test.py</code> solo se c'è scritto V4." },
      { problem: "Il test audio parte ma non esce suono", cause: "Amplificatore non riconosciuto, fili sui pin sbagliati o volume di MPD a zero.", fix: "Controlla <code>aplay -l</code>, i pin fisici 12, 35 e 40 e il file config.txt. Alza il volume con <code>alsamixer</code> o <code>mpc volume 70</code>." },
      { problem: "I pulsanti cambiano brano da soli", cause: "Un filo è spostato di una fila oppure il pulsante tocca il telaio.", fix: "Rifai il test <code>test.py</code> con i pulsanti scollegati dal case, poi rimontali senza forzare. Verifica i pin 29, 31 e 33." },
      { problem: "Il Pi si spegne appena parte la musica", cause: "Power bank troppo debole o protezione di corrente scattata.", fix: "Usa un power bank da almeno 2 A, stacca tutto e riavvia. Se il modello ha la modalità a basso consumo, attivala." }
    ],
    finalCheck: [
      "Lo schermo mostra il brano e la barra si aggiorna quando premi i tasti.",
      "Tutti e tre i pulsanti fanno la loro azione senza doverli premere due volte.",
      "Il suono è chiaro al 60–70% del volume, senza distorsione.",
      "Il cavo di alimentazione non tira e il power bank non si spegne da solo.",
      "Sai spegnere il Pi con <code>sudo shutdown -h now</code> prima di staccare la corrente."
    ],
    resources: [
      { label: "Waveshare — 2.13\" e-Paper HAT", url: "https://www.waveshare.com/wiki/2.13inch_e-Paper_HAT_Manual" },
      { label: "Esempi Python e-Paper", url: "https://github.com/waveshareteam/e-Paper/tree/master/RaspberryPi_JetsonNano/python" },
      { label: "MPD — documentazione", url: "https://mpd.readthedocs.io/" },
      { label: "Adafruit — MAX98357A", url: "https://learn.adafruit.com/adafruit-max98357-i2s-class-d-monoclass-audio-amplifier" }
    ]
  },

  {
    id: "assistente-ai-esp32",
    number: "02",
    title: "Assistente AI locale su ESP32-S3",
    tagline: "Un assistente vocale che ascolta, riconosce i comandi e risponde senza internet. Non è ChatGPT: è una rete neurale vera, grande quanto un'unghia, che gira su un chip da pochi euro.",
    category: "AI",
    difficulty: "Avanzato",
    time: "Due o tre serate (6–8 ore)",
    timeShort: "2–3 serate",
    visual: "ai",
    accent: "#3B5BFF",
    soft: "#DFE6FF",
    tags: ["AI", "voce", "ESP32-S3", "ESP-IDF", "TinyML", "offline"],
    summary: "Costruisci un assistente vocale offline basato su ESP32-S3: un microfono I2S INMP441 cattura la voce, il modello WakeNet resta in ascolto della parola di attivazione, MultiNet riconosce alcuni comandi e l'amplificatore MAX98357A risponde con suoni e messaggi vocali. Un OLED e un LED mostrano lo stato.",
    intro: [
      "Su un ESP32 non può girare un modello linguistico come ChatGPT: la memoria è di pochi megabyte. Quello che gira davvero è una rete neurale leggera per il riconoscimento vocale, addestrata a riconoscere una parola di attivazione e un elenco di comandi. Tutto avviene sul chip, senza cloud, senza account e senza connessione.",
      "È il progetto giusto per capire come funziona l'AI «dentro» un oggetto, non per farsi scrivere temi. I comandi ufficiali di MultiNet sono in inglese e cinese; per l'italiano si può addestrare un modello personalizzato (per esempio con Edge Impulse), ma qui partiamo dal percorso ufficiale e stabile. Non è il progetto da cui iniziare: fallo dopo la stazione meteo."
    ],
    skills: [
      "Distinguere AI locale e AI nel cloud",
      "Collegare microfono e amplificatore I2S",
      "Usare ESP-IDF e i suoi menu di configurazione",
      "Flashare un firmware e leggere i log seriali",
      "Collegare un nuovo comando a un'azione"
    ],
    safety: "Alimenta il tutto a 5 V da USB. Non collegare l'altoparlante all'ESP32 senza amplificatore e non alimentare il MAX98357A a più di 5 V. Il microfono INMP441 va alimentato a 3,3 V. Stacca la USB prima di cambiare i fili.",
    tools: [
      "Computer con Linux, macOS o Windows",
      "Cavo USB-C dati (non solo ricarica)",
      "Installazione di ESP-IDF 5.x (circa 2 GB di spazio)",
      "Editor di testo o VS Code con estensione ESP-IDF",
      "Cacciavite piccolo, forbici e biadesivo",
      "Terminale: su Windows va bene il prompt di ESP-IDF"
    ],
    parts: [
      { name: "ESP32-S3-DevKitC-1 N16R8 (16 MB flash, 8 MB PSRAM)", qty: 1, price: 18, note: "N16R8 significa 16 MB di flash e 8 MB di PSRAM: i modelli vocali hanno bisogno di spazio. Evita le schede N4." },
      { name: "Microfono MEMS I2S INMP441", qty: 1, price: 5, note: "Piccolo modulo con foro tondeggiante: quello è il microfono vero." },
      { name: "Amplificatore I2S MAX98357A", qty: 1, price: 8, note: "Pilota l'altoparlante direttamente, senza scheda audio." },
      { name: "Altoparlante 3 W, 4 Ω", qty: 1, price: 5, note: "Piccolo, ma si sente bene in una stanza silenziosa." },
      { name: "OLED SSD1306 0,96\" I2C (128 × 64)", qty: 1, price: 6, note: "Per mostrare lo stato dell'assistente. È un extra: la voce funziona anche senza." },
      { name: "LED verde + resistenza 220 Ω", qty: 1, price: 2, note: "Si accende quando l'assistente ha capito il comando." },
      { name: "Breadboard 830 punti", qty: 1, price: 4, note: "Per distribuire alimentazione e GND senza saldare." },
      { name: "Cavi jumper M-F e F-F (set)", qty: 1, price: 4, note: "M-F per i moduli, F-F per i collegamenti sulla breadboard." },
      { name: "Cavo USB-C dati", qty: 1, price: 5, note: "Deve trasferire dati: molti cavi da telefono ricaricano soltanto." },
      { name: "Custodia in cartoncino rigido o stampa 3D", qty: 1, price: 3, note: "Lascia libero il foro del microfono e l'uscita dell'altoparlante." }
    ],
    steps: [
      {
        title: "Installa ESP-IDF e prendi confidenza con il terminale",
        meta: "60–90 min",
        body: `<p>ESP-IDF è l'ambiente ufficiale Espressif per programmare l'ESP32. Su Linux e macOS apri il terminale e segui la guida ufficiale; in sintesi:</p>@@CODE@@git clone --recursive https://github.com/espressif/esp-idf.git
cd esp-idf
git checkout v5.3.2
./install.sh esp32s3
. $HOME/esp/esp-idf/export.sh
idf.py --version
@@END@@<p>Su Windows scarica l'<strong>ESP-IDF Installer</strong> dal sito Espressif e scegli la versione 5.x: crea da solo il collegamento «ESP-IDF 5.x CMD». Apri quello, non il prompt normale.</p>`,
        result: "<code>idf.py --version</code> risponde con la versione 5.x.",
        tip: "Se <code>idf.py</code> non viene trovato, devi rieseguire <code>. $HOME/esp/esp-idf/export.sh</code> in ogni nuovo terminale."
      },
      {
        title: "Scarica ESP-Skainet e compila l'esempio",
        meta: "40 min",
        body: `<p>ESP-Skainet è la raccolta ufficiale di esempi vocali Espressif. Scaricala e compila l'esempio di riconoscimento comandi in inglese:</p>@@CODE@@cd ~
git clone --recursive https://github.com/espressif/esp-skainet.git
cd esp-skainet/examples/en_speech_commands_recognition
idf.py set-target esp32s3
idf.py menuconfig
idf.py build
@@END@@<p>In <code>menuconfig</code> cerca <strong>ESP Speech Recognition</strong>: scegli un modello WakeNet per la parola «Hi ESP» e MultiNet per i comandi inglesi. In <strong>Component config → ESP32-S3</strong> verifica che la PSRAM Octal sia attiva. Esci salvando e avvia la compilazione.</p>`,
        result: "La compilazione finisce senza errori e crea i file <code>.bin</code> nella cartella <code>build</code>.",
        tip: "La prima compilazione scarica molti componenti e richiede 10–20 minuti. Non è bloccata: sta lavorando."
      },
      {
        title: "Collega microfono, amplificatore, OLED e LED",
        meta: "45 min",
        body: `<p>Lascia l'ESP32 scollegato dal computer. Monta i moduli sulla breadboard e collega con i jumper:</p><ul><li><strong>INMP441</strong>: VDD → 3V3, GND → GND, L/R → GND (canale sinistro), SCK → GPIO 14, WS → GPIO 15, SD → GPIO 16.</li><li><strong>MAX98357A</strong>: VIN → 5V, GND → GND, BCLK → GPIO 5, LRC → GPIO 6, DIN → GPIO 7. Altoparlante sui morsetti + e −. GAIN e SD restano scollegati.</li><li><strong>OLED</strong>: VCC → 3V3, GND → GND, SDA → GPIO 8, SCL → GPIO 9.</li><li><strong>LED</strong>: GPIO 10 → resistenza 220 Ω → anodo del LED; catodo → GND.</li></ul><p>I pin sono stati scelti per non entrare in conflitto con la PSRAM e con la porta USB.</p>`,
        result: "Tutti i moduli sono collegati, il pin L/R del microfono va a GND e nessun filo è lento.",
        tip: "Fotografa il cablaggio prima di accendere: se un comando non funziona, rifare i collegamenti è la prima cosa da controllare."
      },
      {
        title: "Allinea i pin e flasha il firmware",
        meta: "40 min",
        body: `<p>Apri con un editor i file dentro <code>en_speech_commands_recognition/main/</code>. Cerca le definizioni dei pin I2S del microfono e dell'amplificatore e allineale alla tabella del passo precedente: microfono SCK 14, WS 15, SD 16; amplificatore BCLK 5, LRC 6, DIN 7. Se il codice usa nomi diversi, cercalo con la funzione di ricerca dell'editor: sono gli unici pin I2S presenti.</p><p>Collega l'ESP32 con il cavo USB-C dati e flasha:</p>@@CODE@@idf.py -p /dev/ttyUSB0 flash monitor
@@END@@<p>Su Windows la porta è <code>COM3</code> o simile; su macOS <code>/dev/cu.usbmodem...</code>. Se il flash non parte, tieni premuto <strong>BOOT</strong>, premi e rilascia <strong>RST</strong>, poi lascia BOOT.</p>`,
        result: "Il monitor mostra l'avvio del firmware e l'invito a pronunciare la parola di attivazione.",
        tip: "Per uscire dal monitor premi <code>Ctrl+]</code>. Se vedi caratteri stranieri, controlla che il baud rate del monitor sia quello previsto dall'esempio (di solito 115200)."
      },
      {
        title: "Parla con il tuo assistente",
        meta: "20 min",
        body: `<p>Pronuncia chiaramente <strong>«Hi ESP»</strong> a 20–30 cm dal microfono e aspetta il suono di conferma. Poi di' uno dei comandi elencati all'avvio nel log, per esempio «Turn on the light» o «Turn off the light».</p><p>Se il comando viene riconosciuto, il log stampa un numero di comando e dall'altoparlante arriva la risposta. Prova più volte, anche con la televisione accesa: il modello è addestrato per ambienti silenziosi.</p>`,
        result: "La parola di attivazione accende l'ascolto, un comando viene riconosciuto e l'assistente risponde con un suono o un messaggio vocale.",
        tip: "Parla a velocità normale e senza urlare. Se non ti capisce, allontana il microfono di 5 cm: i MEMS si saturano da vicino."
      },
      {
        title: "Collega un'azione a un comando (LED e OLED)",
        meta: "45 min",
        body: `<p>Nel file principale dell'esempio individua il punto in cui viene gestito l'ID del comando riconosciuto (spesso una funzione con <code>switch</code> sul numero del comando). È lì che il firmware decide cosa fare.</p><p>Aggiungi un LED verde su GPIO 10 e un piccolo OLED I2C. Per il primo test basta far lampeggiare il LED quando il comando è giusto. Per l'OLED servono un paio di librerie grafiche: se è il tuo primo progetto I2C, salta questo extra e torna dopo aver fatto la stazione meteo.</p>@@CODE@@// esempio di logica da inserire nel gestore dei comandi
digitalWrite(LED_PIN, HIGH);
Serial.println("Comando riconosciuto!");
@@END@@<p>Ricompila e riflasha con <code>idf.py -p PORTA flash monitor</code>.</p>`,
        result: "Quando pronunci un comando riconosciuto, il LED verde si accende per un istante e il messaggio compare sul monitor.",
        tip: "Non serve capire tutto il firmware: cambia una riga alla volta e riflasha. Se qualcosa smette di funzionare, sai esattamente quale riga hai toccato."
      },
      {
        title: "Costruisci la custodia e fai la prova finale",
        meta: "40 min",
        body: `<p>Ritaglia una scatolina di cartoncino rigido o stampa in 3D un guscio con: un foro da 2–3 mm davanti al microfono, una griglia davanti all'altoparlante, una finestrella per l'OLED e lo spazio per il cavo USB-C. Fissa la breadboard con biadesivo spesso.</p><p>Fai una prova completa: accendi, di' «Hi ESP», aspetta il suono, pronuncia un comando, verifica la risposta. Poi stacca la USB e ripeti: deve funzionare identico, perché non c'è internet di mezzo.</p>`,
        result: "L'assistente vive in una scatolina, risponde ai comandi senza rete e il LED conferma ogni riconoscimento.",
        tip: "Vuoi comandi italiani? Questa è la strada lunga: addestra un modello keyword con Edge Impulse usando la tua voce e sostituisci il blocco di riconoscimento. Tienilo come progetto successivo."
      }
    ],
    failures: [
      { problem: "La compilazione si ferma parlando di PSRAM o memoria insufficiente", cause: "Scheda sbagliata (per esempio N4) o PSRAM non attiva.", fix: "Controlla la sigla N16R8 e riapri <code>menuconfig</code>: attiva la PSRAM Octal e seleziona il target <code>esp32s3</code>." },
      { problem: "Il flash non parte o la porta non esiste", cause: "Cavo solo di ricarica, driver assenti o scheda non in modalità download.", fix: "Prova un altro cavo dati, cambia porta USB e, se serve, tieni premuto BOOT mentre premi RST. Su Linux aggiungi l'utente al gruppo <code>dialout</code>." },
      { problem: "Il microfono non sente nulla", cause: "L/R scollegato, pin I2S diversi da quelli impostati nel firmware o microfono montato al contrario.", fix: "Verifica L/R → GND e i pin 14, 15, 16. Controlla nel codice che le definizioni dei pin siano state davvero modificate." },
      { problem: "Il comando viene riconosciuto ma non esce audio", cause: "Amplificatore non alimentato a 5 V o pin BCLK/LRC/DIN sbagliati.", fix: "Misura 5 V su VIN del MAX98357A, ricontrolla i pin 5, 6, 7 e la polarità dell'altoparlante. Il GAIN lascialo scollegato." }
    ],
    finalCheck: [
      "La parola di attivazione «Hi ESP» viene riconosciuta a 20–30 cm.",
      "Almeno due comandi dell'esempio producono la risposta audio.",
      "Il sistema funziona con il Wi-Fi del telefono spento: è davvero offline.",
      "Il LED verde conferma il comando riconosciuto.",
      "Sai spiegare in una frase la differenza tra questo assistente e un chatbot nel cloud."
    ],
    resources: [
      { label: "ESP-Speech Recognition — guida ufficiale", url: "https://docs.espressif.com/projects/esp-sr/en/latest/esp32s3/getting_started/readme.html" },
      { label: "ESP-Skainet — esempi", url: "https://github.com/espressif/esp-skainet" },
      { label: "ESP-IDF — guida all'installazione", url: "https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/get-started/index.html" },
      { label: "Esempio minimo DevKitC-1 + INMP441", url: "https://github.com/devweirdo/s3-sr" }
    ]
  },

  {
    id: "stazione-meteo",
    number: "03",
    title: "Stazione meteo Wi-Fi da scrivania",
    tagline: "Temperatura, umidità e pressione sempre sotto controllo. Un display locale e una pagina web che apri dal telefono, senza app e senza cloud.",
    category: "Casa",
    difficulty: "Principiante",
    time: "2–3 ore",
    timeShort: "2–3 ore",
    visual: "weather",
    accent: "#0B9AD6",
    soft: "#D6F0FB",
    tags: ["ESP32", "meteo", "BME280", "OLED", "Wi-Fi", "sensori"],
    summary: "Colleghi un sensore BME280 e un piccolo OLED a un ESP32. Il chip legge temperatura, umidità e pressione, le mostra sul display e accende un mini sito web accessibile dal telefono sulla stessa rete Wi-Fi.",
    intro: [
      "Questa è la porta d'ingresso perfetta al mondo dei microcontrollori: pochi fili, un sensore vero e un risultato che puoi mostrare a chiunque. Il BME280 misura tre grandezze in un chip grande come un'unghia; l'ESP32 le legge, le mostra su un OLED e le serve come pagina web.",
      "Non serve alcuna conoscenza di HTML o di reti: lo sketch che carichi contiene già tutto. Ti resta da collegare cinque fili, incollare il codice e trovare l'indirizzo IP nella rete di casa."
    ],
    skills: [
      "Collegare due moduli su un bus I2C condiviso",
      "Installare una scheda ESP32 in Arduino IDE",
      "Leggere un sensore ambientale e un display OLED",
      "Pubblicare una pagina web locale su Wi-Fi",
      "Leggere il monitor seriale per capire cosa succede"
    ],
    safety: "Tutto a 3,3 V e 5 V da USB: nessun rischio elettrico. Alimenta BME280 e OLED a 3,3 V, non a 5 V. Non tenere la stazione in bagno o sotto la pioggia: l'ESP32 non è impermeabile.",
    tools: [
      "Computer con Arduino IDE 2.x installato",
      "Cavo USB dati",
      "Wi-Fi di casa a 2,4 GHz (l'ESP32 non vede le reti a 5 GHz)",
      "Telefono o PC collegato alla stessa rete Wi-Fi",
      "Cacciavite piccolo e biadesivo spesso"
    ],
    parts: [
      { name: "ESP32 DevKit V1 (30 pin, con header saldati)", qty: 1, price: 9, note: "Prendi la versione con i pin già montati: eviti di saldare." },
      { name: "Sensore BME280 (modulo I2C a 3,3 V)", qty: 1, price: 7, note: "Attenzione: alcuni moduli simili sono BMP280 e non misurano l'umidità. Cerca la scritta BME280." },
      { name: "Display OLED SSD1306 0,96\" I2C (128 × 64)", qty: 1, price: 6, note: "Il più comune, con indirizzo 0x3C." },
      { name: "Breadboard 400 punti", qty: 1, price: 3, note: "Basta piccola: i moduli sono quattro." },
      { name: "Cavi jumper femmina-femmina (20 pezzi)", qty: 1, price: 2, note: "Servono collegamenti brevi e ordinati." },
      { name: "Cavo USB-A → micro-USB dati", qty: 1, price: 4, note: "Verifica che sia un cavo dati, non solo di ricarica." },
      { name: "Base in cartone rigido o custodia stampata in 3D", qty: 1, price: 3, note: "Lascia areato il BME280: niente colla sui forellini del sensore." }
    ],
    steps: [
      {
        title: "Installa Arduino IDE e la scheda ESP32",
        meta: "30 min",
        body: `<p>Scarica Arduino IDE 2.x da arduino.cc e installalo. Apri <strong>File → Impostazioni</strong> e incolla questo indirizzo nel campo «URL aggiuntivi per il gestore schede»:</p>@@CODE@@https://espressif.github.io/arduino-esp32/package_esp32_index.json
@@END@@<p>Poi apri il Gestore schede (icona a sinistra), cerca <strong>esp32</strong> di Espressif Systems e installa la versione 2.0.17 o successiva. Installa anche le librerie dal Gestore librerie: <strong>Adafruit BME280 Library</strong>, <strong>Adafruit Unified Sensor</strong>, <strong>Adafruit GFX Library</strong>, <strong>Adafruit SSD1306</strong>. Quando una libreria chiede di installare dipendenze, accetta.</p>`,
        result: "Nel menu Strumenti → Scheda compare la famiglia ESP32 e le librerie sono elencate nel Gestore librerie.",
        tip: "L'installazione della scheda scarica alcune centinaia di MB: ci vuole qualche minuto."
      },
      {
        title: "Collega BME280 e OLED all'ESP32",
        meta: "25 min",
        body: `<p>I due moduli condividono lo stesso bus I2C: due fili di dati e due di alimentazione. Collega tutto a stazione spenta:</p><ul><li><strong>OLED</strong>: VCC → 3V3, GND → GND, SDA → GPIO 21, SCL → GPIO 22.</li><li><strong>BME280</strong>: VIN → 3V3, GND → GND, SDA → GPIO 21, SCL → GPIO 22.</li></ul><p>Se il tuo BME280 ha sei pin invece di quattro, collega anche <strong>CSB → 3V3</strong> e <strong>SDO → GND</strong>: così sceglie il bus I2C e l'indirizzo 0x76.</p>`,
        result: "I due moduli sono in parallelo sugli stessi pin I2C e nessun filo è inserito a metà.",
        tip: "Se hai un solo set di jumper, porta 3V3 e GND sulla breadboard e da lì distribuisci ai due moduli."
      },
      {
        title: "Prepara il file segreto con il Wi-Fi",
        meta: "5 min",
        body: `<p>Crea un nuovo sketch in Arduino IDE e salvalo come <code>stazione_meteo</code>. Poi apri la freccia a destra del titolo della scheda e scegli <strong>Nuova scheda</strong>: chiamala <code>secrets.h</code>. Scrivi solo queste due righe, con i tuoi dati:</p>@@CODE@@const char* WIFI_NAME = "NOME_DELLA_TUA_RETE";
const char* WIFI_PASS = "LA_TUA_PASSWORD";
@@END@@<p>In questo modo la password non finisce nello sketch principale e non rischia di essere pubblicata se condividi il progetto.</p>`,
        result: "Nella finestra di Arduino IDE vedi due schede: <code>stazione_meteo.ino</code> e <code>secrets.h</code>.",
        tip: "La rete deve essere a 2,4 GHz. Se il tuo router ha un'unica rete con lo stesso nome per 2,4 e 5 GHz, di solito funziona lo stesso."
      },
      {
        title: "Scrivi lo sketch completo",
        meta: "15 min",
        body: `<p>Incolla questo codice nella scheda principale <code>stazione_meteo.ino</code>:</p>@@CODE@@#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "secrets.h"

Adafruit_BME280 bme;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
WebServer server(80);

void mostra(float t, float u, float p) {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(1);
  oled.setCursor(0, 0);
  oled.println("Stazione meteo");
  oled.setTextSize(2);
  oled.setCursor(0, 16);
  oled.print(t, 1);
  oled.println(" C");
  oled.setTextSize(1);
  oled.setCursor(0, 40);
  oled.print("Umidita: ");
  oled.print(u, 0);
  oled.println(" %");
  oled.setCursor(0, 52);
  oled.print("Pressione: ");
  oled.print(p, 0);
  oled.println(" hPa");
  oled.display();
}

void pagina() {
  float t = bme.readTemperature();
  float u = bme.readHumidity();
  float p = bme.readPressure() / 100.0F;
  mostra(t, u, p);

  String html = "<!doctype html><html lang='it'><meta charset='utf-8'>";
  html += "<meta name='viewport' content='width=device-width,initial-scale=1'>";
  html += "<title>Stazione meteo</title><style>";
  html += "body{font-family:system-ui;text-align:center;background:#f4efe4;color:#1b1915;padding:2rem}";
  html += "h1{font-size:1.4rem}.t{font-size:4rem;margin:.5rem 0}";
  html += "</style><h1>Stazione meteo</h1><p class='t'>";
  html += String(t, 1) + " &deg;C</p>";
  html += "<p>Umidit&agrave;: " + String(u, 0) + " %<br>Pressione: ";
  html += String(p, 0) + " hPa</p>";
  html += "<p><small>Aggiorna la pagina per una nuova lettura.</small></p></body></html>";
  server.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay();
  oled.display();

  if (!bme.begin(0x76)) {
    Serial.println("BME280 non trovato: controlla i fili");
    while (true) delay(10);
  }

  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Apri nel browser: http://");
  Serial.println(WiFi.localIP());

  server.on("/", pagina);
  server.begin();
}

void loop() {
  server.handleClient();
}
@@END@@`,
        result: "Lo sketch è pronto e la scheda <code>secrets.h</code> contiene i tuoi dati Wi-Fi.",
        tip: "Se il BME280 non viene trovato, prova <code>bme.begin(0x77)</code>: alcuni moduli usano quell'indirizzo."
      },
      {
        title: "Carica il programma e trova l'indirizzo IP",
        meta: "15 min",
        body: `<p>Collega l'ESP32 al computer, scegli <strong>Strumenti → Scheda → ESP32 Arduino → ESP32 Dev Module</strong> e seleziona la porta giusta. Premi il pulsante di caricamento (freccia). Se il caricamento non parte, tieni premuto il pulsante <strong>BOOT</strong> dell'ESP32 finché non inizia il trasferimento.</p><p>Dopo il caricamento apri il <strong>Monitor seriale</strong> a 115200 baud. All'inizio compaiono dei puntini, poi l'indirizzo:</p>@@CODE@@Apri nel browser: http://192.168.1.42
@@END@@<p>Il numero cambierà a seconda della tua rete.</p>`,
        result: "Il monitor seriale mostra un indirizzo IP e l'OLED comincia a mostrare temperatura, umidità e pressione.",
        tip: "Se restano solo puntini, la password Wi-Fi è sbagliata oppure la rete è a 5 GHz. Correggi <code>secrets.h</code> e ricarica."
      },
      {
        title: "Apri la pagina dal telefono e costruisci il supporto",
        meta: "20 min",
        body: `<p>Collega telefono o PC alla stessa rete Wi-Fi e digita l'indirizzo IP nel browser, per esempio <code>http://192.168.1.42</code>. Dovresti vedere temperatura, umidità e pressione, e l'OLED aggiornarsi a ogni ricarica.</p><p>Ritaglia una base di cartone con una fessura per l'OLED e una finestrella laterale per far passare aria al BME280. Fissa tutto con biadesivo spesso, senza coprire i forellini del sensore.</p>`,
        result: "La stazione mostra i dati sul display e sul telefono; sta in piedi da sola sulla scrivania.",
        tip: "Se cambi rete Wi-Fi, dovrai solo aggiornare <code>secrets.h</code> e ricaricare lo sketch. L'indirizzo IP potrebbe cambiare."
      }
    ],
    failures: [
      { problem: "Il monitor seriale mostra solo puntini", cause: "Wi-Fi non raggiungibile, password errata o rete a 5 GHz.", fix: "Controlla nome e password in <code>secrets.h</code>, usa una rete a 2,4 GHz e riavvia l'ESP32." },
      { problem: "L'OLED resta nero", cause: "Indirizzo I2C diverso o fili SDA/SCL invertiti.", fix: "Verifica SDA → 21 e SCL → 22. Se hai un altro display, prova <code>0x3D</code> al posto di <code>0x3C</code>." },
      { problem: "Compare «BME280 non trovato»", cause: "Sensore scollegato, alimentato male o indirizzo 0x77.", fix: "Controlla VIN → 3V3, GND e i fili I2C; se ha sei pin, CSB → 3V3 e SDO → GND. Prova <code>bme.begin(0x77)</code>." },
      { problem: "Il caricamento non parte", cause: "Cavo senza dati, porta errata o scheda non in modalità boot.", fix: "Cambia cavo e porta USB, seleziona la nuova porta in Arduino IDE e tieni premuto BOOT mentre premi e rilasci EN/RST." }
    ],
    finalCheck: [
      "L'OLED mostra temperatura, umidità e pressione.",
      "La pagina web si apre dal telefono sulla stessa rete Wi-Fi.",
      "I valori cambiano se respiri vicino al sensore.",
      "Il cavo USB regge senza sollecitare la porta.",
      "La password Wi-Fi non è scritta nello sketch principale."
    ],
    resources: [
      { label: "Arduino IDE — installazione", url: "https://docs.arduino.cc/software/ide-v2/tutorials/getting-started-ide-v2/" },
      { label: "Adafruit BME280 Library", url: "https://github.com/adafruit/Adafruit_BME280_Library" },
      { label: "Adafruit SSD1306", url: "https://github.com/adafruit/Adafruit_SSD1306" },
      { label: "Espressif — Arduino-ESP32", url: "https://docs.espressif.com/projects/arduino-esp32/en/latest/" }
    ]
  },

  {
    id: "robot-evita-ostacoli",
    number: "04",
    title: "Piccolo robot che evita gli ostacoli",
    tagline: "Un rover a due ruote che vede con gli ultrasuoni, gira la testa, sceglie dove c'è più spazio e riparte. Senza sensori costosi e senza magie.",
    category: "Robotica",
    difficulty: "Intermedio",
    time: "4–5 ore",
    timeShort: "4–5 ore",
    visual: "robot",
    accent: "#F2A100",
    soft: "#FFF0CC",
    tags: ["robot", "Arduino", "HC-SR04", "servo", "motori", "L298N"],
    summary: "Monti un telaio a due ruote con due motorini, un sensore a ultrasuoni su un servo e una scheda L298N per pilotare i motori. Il robot va avanti, misura la distanza, e quando trova un ostacolo gira la testa a destra e a sinistra per scegliere la direzione libera.",
    intro: [
      "Un robot che evita gli ostacoli è il classico primo robot perché mette insieme tutto quello che serve: movimento, sensori, decisioni. Il principio è semplice: il sensore HC-SR04 lancia un suono e ascolta l'eco, come fanno i pipistrelli. Il tempo di ritorno diventa una distanza.",
      "Il servo fa da collo: quando c'è un ostacolo davanti, il robot guarda prima a sinistra e poi a destra, confronta le due distanze e sceglie il lato più libero. I motorini sono alimentati da un pacco di pile separato, perché l'Arduino non può dar loro abbastanza corrente. Questa separazione è il segreto per un robot stabile."
    ],
    skills: [
      "Pilotare due motori in avanti, indietro e in curva",
      "Misurare una distanza con gli ultrasuoni",
      "Muovere un servo e leggere la posizione della testa",
      "Alimentare potenza e logica con due fonti separate",
      "Tarare una soglia e correggere i collegamenti"
    ],
    safety: "I motori funzionano a 6 V con pile stilo: niente tensioni pericolose. Non alimentare mai i motori dal pin 5 V dell'Arduino. Tieni le ruote sollevate durante i primi test, così il robot non cade dal tavolo. Stacca le pile prima di cambiare i fili.",
    tools: [
      "Cacciavite a croce piccolo",
      "Forbici o tronchesine per tagliare fascette e nastro",
      "Nastro isolante o fascette",
      "PC con Arduino IDE",
      "Cavo USB-A → USB-B per l'Arduino Uno",
      "Un metro a nastro o un righello per tarare le distanze"
    ],
    parts: [
      { name: "Arduino Uno R3 compatibile", qty: 1, price: 12, note: "Va benissimo una scheda compatibile con chip CH340: installa il driver se Arduino IDE non la vede." },
      { name: "Kit telaio robot 2WD (2 motori TT + ruote + supporto)", qty: 1, price: 13, note: "Contiene già viti, distanziali e la rotella pazza." },
      { name: "Modulo driver L298N", qty: 1, price: 5, note: "Pilota due motori in modo indipendente. Ha i morsetti a vite: nessuna saldatura." },
      { name: "Portabatterie 4 × AA + 4 pile stilo", qty: 1, price: 5, note: "Alimenta solo i motori. Pile ricaricabili NiMH vanno bene." },
      { name: "Sensore a ultrasuoni HC-SR04", qty: 1, price: 3, note: "Misura da 2 cm a circa 4 m." },
      { name: "Micro servo SG90 (9 g)", qty: 1, price: 4, note: "Fa da collo per il sensore. Controlla che sia nella confezione con le viti." },
      { name: "Breadboard piccola + jumper M-F e F-F", qty: 1, price: 4, note: "Per distribuire 5 V, GND e i segnali." },
      { name: "Power bank USB 5 V (min 1 A) + cavo USB-A → USB-B", qty: 1, price: 12, note: "Alimenta Arduino e servo. Puoi usare anche una presa USB vicino al tavolo per i primi test." },
      { name: "Nastro biadesivo spesso e fascette", qty: 1, price: 2, note: "Per fissare power bank, L298N e sensore." }
    ],
    steps: [
      {
        title: "Monta telaio, motori e ruote",
        meta: "40 min",
        body: `<p>Apri il kit 2WD e monta i due motorini TT sul telaio usando le staffe a L e le viti in dotazione. Infila le ruote sui perni: quella sinistra e quella destra devono essere speculari. Avvita la rotella pazza davanti o dietro, a seconda del kit.</p><p>Fissa il portabatterie sul lato inferiore del telaio, con il cavo che esce dalla parte posteriore. Lascia spazio sopra per Arduino, L298N e breadboard.</p>`,
        result: "Il telaio scorre dritto se lo spingi con un dito e le ruote girano libere senza strisciare.",
        tip: "Non stringere troppo le viti delle ruote: se bloccano il motorino, il robot assorbirà più corrente e andrà peggio."
      },
      {
        title: "Collega i motori al driver L298N",
        meta: "30 min",
        body: `<p>Fissa il modulo L298N sul telaio e collega i due motorini ai morsetti a vite <strong>OUT1/OUT2</strong> (motore sinistro) e <strong>OUT3/OUT4</strong> (motore destro). Togli i due ponticelli gialli su <strong>ENA</strong> ed <strong>ENB</strong>: li useremo per regolare la velocità.</p><p>Collega il portabatterie: <strong>+</strong> rosso al morsetto <strong>12V</strong> del L298N, <strong>−</strong> nero a <strong>GND</strong>. Poi collega un filo dal <strong>GND</strong> del L298N al <strong>GND</strong> dell'Arduino: senza questa massa comune i segnali non funzionano.</p>`,
        result: "Motori, pile e L298N sono collegati, con la massa in comune con Arduino.",
        tip: "Non collegare il polo positivo delle pile al pin 5 V dell'Arduino: sono due alimentazioni diverse. Il positivo delle pile va solo al L298N."
      },
      {
        title: "Collega sensore, servo e segnali di controllo",
        meta: "35 min",
        body: `<p>Fissa il servo davanti al telaio, con la crocetta rivolta in avanti, e monta il sensore HC-SR04 sopra la crocetta. Poi collega:</p><ul><li><strong>L298N</strong>: ENA → D5, IN1 → D2, IN2 → D3, IN3 → D4, IN4 → D7, ENB → D11.</li><li><strong>HC-SR04</strong>: VCC → 5V, GND → GND, TRIG → D9, ECHO → D10.</li><li><strong>Servo</strong>: segnale (arancione) → D6, VCC (rosso) → 5V, GND (marrone) → GND.</li></ul><p>Porta 5 V e GND dalla breadboard per distribuire alimentazione a sensore e servo. Il power bank alimenta Arduino via USB; il servo prende corrente dal pin 5 V dell'Arduino.</p>`,
        result: "Tutti i segnali arrivano ai pin giusti e il sensore guarda dritto davanti a sé.",
        tip: "Se i colori del servo sono diversi, fai fede alla sigla stampata sul connettore: GND, VCC, PWM."
      },
      {
        title: "Carica il programma di prova dei motori",
        meta: "30 min",
        body: `<p>Prima di far correre il robot, verifica che le ruote girino nel verso giusto. Solleva il telaio appoggiandolo su una scatola, in modo che le ruote siano per aria. Apri Arduino IDE, seleziona <strong>Arduino Uno</strong> e la porta, poi carica questo programma:</p>@@CODE@@const int ENA = 5, IN1 = 2, IN2 = 3;
const int IN3 = 4, IN4 = 7, ENB = 11;

void setup() {
  pinMode(ENA, OUTPUT); pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
}

void avanti() {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);  digitalWrite(IN4, HIGH);
  analogWrite(ENA, 170); analogWrite(ENB, 170);
}

void ferma() {
  analogWrite(ENA, 0); analogWrite(ENB, 0);
}

void loop() {
  avanti();
  delay(1500);
  ferma();
  delay(1500);
}
@@END@@`,
        result: "Le ruote girano in avanti per 1,5 secondi, si fermano per 1,5 secondi e ricominciano.",
        tip: "Se una ruota gira al contrario, stacca le pile e inverti i due fili di quel motore sul morsetto del L298N. Non cambiare il codice."
      },
      {
        title: "Aggiungi occhi e collo: il codice completo",
        meta: "35 min",
        body: `<p>Ora carica il programma definitivo. Il servo guarda davanti (90°), a sinistra (35°) e a destra (145°); il robot decide in base alle due distanze.</p>@@CODE@@#include <Servo.h>

const int TRIG = 9, ECHO = 10, SERVO_PIN = 6;
const int ENA = 5, IN1 = 2, IN2 = 3, IN3 = 4, IN4 = 7, ENB = 11;
const int VELOCITA = 170;
const int SOGLIA_CM = 28;

Servo testa;

long misura() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long durata = pulseIn(ECHO, HIGH, 25000);
  if (durata == 0) return 999;
  return durata * 0.0343 / 2;
}

void motori(int a, int b) {
  analogWrite(ENA, a);
  analogWrite(ENB, b);
}

void avanti() {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);  digitalWrite(IN4, HIGH);
  motori(VELOCITA, VELOCITA);
}

void indietro() {
  digitalWrite(IN1, LOW); digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  motori(170, 170);
}

void giraSinistra() {
  digitalWrite(IN1, LOW); digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW); digitalWrite(IN4, HIGH);
  motori(180, 180);
}

void giraDestra() {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  motori(180, 180);
}

void ferma() { motori(0, 0); }

long guarda(int angolo) {
  testa.write(angolo);
  delay(450);
  return misura();
}

void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(ENA, OUTPUT); pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  testa.attach(SERVO_PIN);
  testa.write(90);
  delay(700);
}

void loop() {
  long davanti = misura();
  if (davanti > SOGLIA_CM) {
    avanti();
    delay(60);
    return;
  }

  ferma();
  delay(150);
  long sinistra = guarda(35);
  long destra = guarda(145);
  testa.write(90);
  delay(350);

  indietro();
  delay(350);
  if (sinistra > destra) giraSinistra(); else giraDestra();
  delay(420);
  ferma();
  delay(100);
}
@@END@@`,
        result: "Il robot parte, e quando avvicini la mano al sensore si ferma, guarda a destra e a sinistra e imbocca il lato libero.",
        tip: "Se gira dalla parte sbagliata, aumenta <code>delay(420)</code> nella curva. Se non sterza abbastanza, aumenta la velocità in <code>giraSinistra</code> e <code>giraDestra</code>."
      },
      {
        title: "Prima prova su strada e taratura",
        meta: "30 min",
        body: `<p>Metti il robot a terra in un corridoio, con un muro o una scatola davanti a circa un metro. Accendi il power bank e osserva: deve avanzare, fermarsi prima dell'ostacolo, guardare a destra e a sinistra e ripartire dal lato più libero.</p><p>Se si blocca troppo lontano o troppo vicino, cambia <code>SOGLIA_CM</code> (prova 20, 28, 35). Se le curve sono troppo strette o troppo larghe, regola il <code>delay</code> dopo le funzioni di curva.</p>`,
        result: "Il robot percorre un circuito semplice senza toccare gli ostacoli e senza uscire dal tavolo.",
        tip: "Le superfici molto morbide assorbono gli ultrasuoni e il sensore legge distanze sbagliate. Prova contro un muro o una scatola rigida."
      },
      {
        title: "Sistema i cavi e chiudi il robot",
        meta: "25 min",
        body: `<p>Fissa il power bank sul retro del telaio con biadesivo spesso. Accorcia o piega i jumper in eccesso e fissali con fascette, lasciando un po' di gioco sul servo. Metti un pezzo di nastro isolante sui contatti esposti del L298N e sotto la scheda Arduino, per evitare cortocircuiti con il telaio.</p><p>Fai un'ultima prova completa e, a fine sessione, spegni il power bank e stacca le pile.</p>`,
        result: "Il robot è ordinato, i fili non strisciano a terra e i motori non staccano il collegamento USB.",
        tip: "Non fissare i cavi del servo troppo tesi: quando la testa gira, devono poter accompagnare il movimento."
      }
    ],
    failures: [
      { problem: "Il robot non si muove o emette un ronzio", cause: "Pile scariche, ENA/ENB senza segnale o massa non in comune.", fix: "Controlla che i ponticelli ENA/ENB siano stati tolti, che GND di Arduino e GND del L298N siano collegati e cambia le pile." },
      { problem: "Una ruota gira nel verso opposto", cause: "I fili di quel motore sono invertiti rispetto all'altro.", fix: "Spegni tutto e scambia tra loro i due fili del motore sul morsetto OUT1/OUT2 o OUT3/OUT4." },
      { problem: "Il sensore legge sempre 999 o valori a caso", cause: "TRIG ed ECHO invertiti, sensore alimentato male o eco non ricevuto.", fix: "Controlla TRIG → D9 ed ECHO → D10, VCC → 5 V. Prova il sensore con un ostacolo rigido a 30 cm." },
      { problem: "Il robot si riavvia quando partono i motori", cause: "Assorbimento eccessivo dal pin 5 V o massa disturbata.", fix: "Alimenta il servo da una fonte separata o aggiungi un condensatore da 470 µF tra 5 V e GND. Verifica che i motori siano alimentati solo dalle pile." }
    ],
    finalCheck: [
      "Le due ruote girano in avanti quando il programma lo chiede.",
      "Il sensore misura circa la distanza reale di un ostacolo a 30–50 cm.",
      "Il robot si ferma prima di toccare l'ostacolo e sterza dal lato libero.",
      "I fili non si impigliano nelle ruote.",
      "Sai spegnere tutto staccando pile e power bank."
    ],
    resources: [
      { label: "Arduino — Servo", url: "https://docs.arduino.cc/libraries/servo/" },
      { label: "Arduino — pulseIn", url: "https://docs.arduino.cc/language-reference/en/functions/advanced-io/pulseIn/" },
      { label: "Arduino — analogWrite", url: "https://docs.arduino.cc/language-reference/en/functions/analog-io/analogWrite/" }
    ]
  },

  {
    id: "cassaforte-rfid",
    number: "05",
    title: "Cassaforte RFID per il cassetto",
    tagline: "Una tessera avvicinata al lettore fa scattare il servo e apre il cassetto. Il tuo primo sistema di accesso senza chiave, tutto in miniatura.",
    category: "Casa",
    difficulty: "Intermedio",
    time: "3 ore",
    timeShort: "3 ore",
    visual: "rfid",
    accent: "#4D9E3F",
    soft: "#E0F3D4",
    tags: ["RFID", "ESP32", "servo", "sicurezza", "domotica"],
    summary: "Colleghi un lettore RFID RC522, un micro servo e un buzzer a un ESP32. Il sistema legge l'UID della tessera: se è nella lista delle autorizzate, il servo apre il gancio del cassetto per tre secondi, il LED verde si accende e il buzzer fa un suono di conferma. Altrimenti resta chiuso e il LED rosso lampeggia.",
    intro: [
      "Le serrature RFID sono ovunque: badge dell'ufficio, chiavi elettroniche, abbonamenti. Qui ne costruisci una versione didattica per un cassetto o una scatola. Il lettore RC522 legge un codice univoco (UID) nascosto in ogni tessera o portachiavi; l'ESP32 lo confronta con la lista delle tessere autorizzate e muove un servo.",
      "È un progetto di sicurezza informatica mascherato da lavoretto manuale: capirai che l'UID di molte tessere si può copiare e che un servo si può forzare con un dito. Per questo è un ottimo esperimento da capire, ma non una serratura per proteggere oggetti di valore."
    ],
    skills: [
      "Collegare un lettore RFID su SPI",
      "Leggere e confrontare un UID",
      "Pilotare un servo con ESP32",
      "Gestire LED e buzzer per il feedback",
      "Capire i limiti di sicurezza di un prototipo"
    ],
    safety: "Il lettore RC522 va alimentato a 3,3 V: non collegarlo a 5 V. Il servo e il buzzer usano 5 V da USB. Non usare questo progetto su porte o cassetti con oggetti di valore: è un prototipo didattico, non un sistema di sicurezza. Stacca la USB prima di cambiare i fili.",
    tools: [
      "PC con Arduino IDE e supporto ESP32",
      "Cacciavite piccolo e cutter",
      "Colla a caldo o biadesivo spesso",
      "Elastico o fettuccia per il gancio del servo",
      "Una scatola di cartone o un cassetto di prova"
    ],
    parts: [
      { name: "ESP32 DevKit V1 (30 pin, con header)", qty: 1, price: 9, note: "Logica a 3,3 V: perfetta per il lettore RC522, senza adattatori di livello." },
      { name: "Lettore RFID RC522 + tessera e portachiavi", qty: 1, price: 6, note: "Il kit di solito include due tag. Prendi la versione con pin già saldati." },
      { name: "Micro servo SG90", qty: 1, price: 3, note: "Muove un gancio leggero. Non forzarlo a mano quando è alimentato." },
      { name: "Buzzer attivo 5 V", qty: 1, price: 1, note: "Basta un bip: il buzzer attivo suona da solo appena riceve tensione." },
      { name: "LED rosso e verde + 2 resistenze 220 Ω", qty: 1, price: 2, note: "Uno dice sì, l'altro dice no." },
      { name: "Breadboard 400 punti + jumper M-F e F-F", qty: 1, price: 5, note: "Per distribuire alimentazione e segnali." },
      { name: "Power bank USB 5 V + cavo USB-A → micro-USB", qty: 1, price: 10, note: "Rende il cassetto indipendente dalla presa. Per le prime prove va bene anche il PC." },
      { name: "Scatola di cartone o cassetta di legno con coperchio", qty: 1, price: 3, note: "È il cassetto dimostrativo. Il coperchio deve aprirsi con un gancio." },
      { name: "Elastico, fettuccia e nastro biadesivo", qty: 1, price: 1, note: "Per collegare il servo al gancio del coperchio." }
    ],
    steps: [
      {
        title: "Prepara la scatola e il meccanismo del gancio",
        meta: "25 min",
        body: `<p>Prendi una scatola con coperchio incernierato (o costruiscila con cartone rigido). Fissa il servo sul bordo interno, vicino all'apertura, con biadesivo spesso o colla a caldo. Sulla crocetta del servo avvita una linguetta di cartone o plastica dura: ruotando di 90° deve bloccare il coperchio.</p><p>Fai una prova a mano, con il servo spento: in posizione «chiuso» la linguetta deve impedire l'apertura; in posizione «aperto» il coperchio si solleva libero. Monta il lettore RC522 all'esterno, vicino al bordo, con le due viti o biadesivo.</p>`,
        result: "Il coperchio resta chiuso con la linguetta in basso e si apre liberamente quando la linguetta ruota di 90°.",
        tip: "Lascia un piccolo gioco tra linguetta e coperchio: se il servo spinge contro il cartone, ronza e scalda."
      },
      {
        title: "Collega il lettore RC522",
        meta: "25 min",
        body: `<p>Collega il RC522 all'ESP32 con i jumper. Il lettore usa il bus SPI, quindi i pin sono fissi:</p><ul><li><strong>SDA (SS)</strong> → GPIO 5</li><li><strong>SCK</strong> → GPIO 18</li><li><strong>MOSI</strong> → GPIO 23</li><li><strong>MISO</strong> → GPIO 19</li><li><strong>RST</strong> → GPIO 4</li><li><strong>3.3V</strong> → 3V3, <strong>GND</strong> → GND</li></ul><p>Il pin IRQ resta scollegato. Controlla due volte l'alimentazione: il RC522 vuole 3,3 V, non 5 V.</p>`,
        result: "Il lettore è collegato con i cinque segnali giusti e l'alimentazione a 3,3 V.",
        tip: "I moduli RC522 hanno spesso i pin saldati solo da un lato. Se uno spinotto non entra, non forzare: rifai la saldatura o usa un modulo con header già montato."
      },
      {
        title: "Collega servo, buzzer e LED",
        meta: "20 min",
        body: `<p>Completa il cablaggio:</p><ul><li><strong>Servo</strong>: segnale → GPIO 13, VCC → 5V, GND → GND.</li><li><strong>Buzzer attivo</strong>: + → GPIO 12, − → GND.</li><li><strong>LED verde</strong>: GPIO 14 → resistenza 220 Ω → anodo; catodo → GND.</li><li><strong>LED rosso</strong>: GPIO 27 → resistenza 220 Ω → anodo; catodo → GND.</li></ul>`,
        result: "Servo, buzzer e LED sono collegati; il servo è libero di ruotare senza toccare la scatola.",
        tip: "Se il buzzer ha due piedini di lunghezza diversa, quello più lungo è il positivo. Se non ha polarità, funziona comunque."
      },
      {
        title: "Installa le librerie e carica il programma",
        meta: "20 min",
        body: `<p>In Arduino IDE apri il Gestore librerie e installa <strong>MFRC522</strong> di GithubCommunity e <strong>ESP32Servo</strong> di Kevin Harrington. Poi carica questo sketch:</p>@@CODE@@#include <SPI.h>
#include <MFRC522.h>
#include <ESP32Servo.h>

#define SS_PIN 5
#define RST_PIN 4
#define SERVO_PIN 13
#define BUZZER_PIN 12
#define LED_VERDE 14
#define LED_ROSSO 27

const int CHIUSO = 10;
const int APERTO = 95;

// Metti qui gli UID delle tue tessere autorizzate.
const String AUTORIZZATI[] = { "A1B2C3D4" };
const int NUM_AUTORIZZATI = sizeof(AUTORIZZATI) / sizeof(AUTORIZZATI[0]);

MFRC522 rfid(SS_PIN, RST_PIN);
Servo gancio;

String leggiUID() {
  String uid = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) uid += "0";
    uid += String(rfid.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();
  return uid;
}

bool autorizzato(String uid) {
  for (int i = 0; i < NUM_AUTORIZZATI; i++) {
    if (AUTORIZZATI[i] == uid) return true;
  }
  return false;
}

void apri() {
  digitalWrite(LED_VERDE, HIGH);
  digitalWrite(LED_ROSSO, LOW);
  tone(BUZZER_PIN, 1800, 120);
  gancio.write(APERTO);
  delay(3000);
  gancio.write(CHIUSO);
  digitalWrite(LED_VERDE, LOW);
}

void nega() {
  digitalWrite(LED_ROSSO, HIGH);
  tone(BUZZER_PIN, 300, 450);
  delay(450);
  noTone(BUZZER_PIN);
  digitalWrite(LED_ROSSO, LOW);
}

void setup() {
  Serial.begin(115200);
  SPI.begin(18, 19, 23, 5);
  rfid.PCD_Init();
  gancio.attach(SERVO_PIN);
  gancio.write(CHIUSO);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_VERDE, OUTPUT);
  pinMode(LED_ROSSO, OUTPUT);
  Serial.println("Avvicina una tessera...");
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent()) return;
  if (!rfid.PICC_ReadCardSerial()) return;

  String uid = leggiUID();
  Serial.print("UID letto: ");
  Serial.println(uid);

  if (autorizzato(uid)) apri(); else nega();

  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
  delay(300);
}
@@END@@`,
        result: "Lo sketch compila senza errori e viene caricato sull'ESP32.",
        tip: "Se la compilazione segnala un errore su <code>tone</code>, aggiorna il core ESP32 dal Gestore schede: nelle versioni recenti la funzione è disponibile."
      },
      {
        title: "Registra la tua tessera",
        meta: "20 min",
        body: `<p>Apri il Monitor seriale a 115200 baud. Avvicina una tessera o un portachiavi al lettore (a 1–2 cm) e leggi la riga <code>UID letto: ...</code>. Copia quel codice e sostituiscilo nell'array <code>AUTORIZZATI</code> dello sketch:</p>@@CODE@@const String AUTORIZZATI[] = { "A1B2C3D4", "11223344" };
@@END@@<p>Ricarica lo sketch. Ora la tessera registrata deve aprire, mentre una tessera sconosciuta deve far lampeggiare il LED rosso e suonare il buzzer.</p>`,
        result: "La tessera autorizzata fa scattare il servo e accende il LED verde; una tessera qualsiasi viene rifiutata.",
        tip: "Puoi autorizzare più tessere aggiungendole all'array, separate da virgola. Tieni il codice UID in un posto sicuro: chi lo conosce può clonarlo."
      },
      {
        title: "Monta tutto nella scatola e prova",
        meta: "30 min",
        body: `<p>Fissa breadboard, ESP32 e power bank dentro la scatola (o sul retro), lasciando il lettore all'esterno e il servo libero di muovere il gancio. Fai passare i fili del servo attraverso un foro vicino alla cerniera, senza tenderli.</p><p>Chiudi il coperchio, accendi il power bank e prova: tessera autorizzata → il gancio si apre per 3 secondi e poi si richiude da solo. Tessera sconosciuta → suono basso e LED rosso.</p>`,
        result: "La cassaforte funziona in autonomia: si apre solo con la tessera registrata e si richiude dopo tre secondi.",
        tip: "Se il servo ronza a fine corsa, cambia leggermente <code>CHIUSO</code> o <code>APERTO</code> di 5 gradi. Il ronzio continuo consuma e scalda il servo."
      },
      {
        title: "Ora prova ad attaccarla (per finta)",
        meta: "15 min",
        body: `<p>Metti alla prova i limiti del progetto, senza rompere nulla. Prova ad aprire il coperchio con delicatezza mentre il servo è chiuso: oppure passa una tessera sconosciuta e osserva il LED. Poi leggi la scheda «Se qualcosa non va» e rispondi a voce a questa domanda: perché una serratura RFID vera usa chiavi cifrate e non solo l'UID?</p><p>Questa è la parte più importante del progetto: un prototipo che funziona non è automaticamente un sistema sicuro.</p>`,
        result: "Sai spiegare perché il tuo prototipo è didattico e quali aggiunte servirebbero per un uso reale (cifratura, sensore di posizione, alimentazione tampone).",
        tip: "Se vuoi continuare, cerca «MIFARE Classic security» e «servo lock mechanical weakness»: sono due ottimi punti di partenza."
      }
    ],
    failures: [
      { problem: "Il Monitor seriale non mostra nulla quando avvicino la tessera", cause: "RC522 non inizializzato, fili SPI invertiti o alimentazione sbagliata.", fix: "Controlla 3V3/GND, SDA → 5, SCK → 18, MOSI → 23, MISO → 19, RST → 4. Prova con una tessera a 1 cm dal centro del lettore." },
      { problem: "Il LED rosso lampeggia anche con la tessera giusta", cause: "UID nell'array diverso da quello letto (maiuscole, spazi) o tessera non registrata.", fix: "Copia l'UID esattamente come appare nel Monitor seriale, tra virgolette, senza spazi." },
      { problem: "Il servo vibra o non si muove", cause: "Alimentazione debole, segnale su pin sbagliato o gancio meccanicamente bloccato.", fix: "Alimenta il servo dal pin 5 V con un power bank carico, verifica il collegamento su GPIO 13 e libera il gancio." },
      { problem: "Il servo si muove ma il coperchio non si apre", cause: "Corsa del servo insufficiente o linguetta montata nella posizione sbagliata.", fix: "Stacca il servo dalla crocetta, ruota la crocetta a mano di uno scatto e rimontalo. Regola <code>CHIUSO</code> e <code>APERTO</code> di 5–10 gradi." }
    ],
    finalCheck: [
      "La tessera registrata apre il gancio e il LED verde si accende.",
      "Una tessera non registrata viene rifiutata con LED rosso e buzzer.",
      "Il coperchio si richiude e resta bloccato dopo i tre secondi.",
      "Il servo non ronza in posizione di riposo.",
      "Sai spiegare perché questo sistema non protegge oggetti di valore."
    ],
    resources: [
      { label: "MFRC522 — libreria Arduino", url: "https://github.com/miguelbalboa/rfid" },
      { label: "ESP32Servo — libreria", url: "https://github.com/madhephaestus/ESP32Servo" },
      { label: "NXP — MIFARE Classic", url: "https://www.nxp.com/products/rfid-nfc/mifare/mifare-classic-ic:MIFARE_CLASSIC" }
    ]
  },

  {
    id: "orologio-binario",
    number: "06",
    title: "Orologio binario da scrivania",
    tagline: "Tredici LED, un modulo orologio e un po' di pazienza: impari a leggere l'ora in binario mentre costruisci un oggetto che sta benissimo sulla scrivania.",
    category: "Display",
    difficulty: "Principiante",
    time: "2–3 ore",
    timeShort: "2–3 ore",
    visual: "clock",
    accent: "#7B5CE5",
    soft: "#EAE3FF",
    tags: ["orologio", "LED", "DS3231", "Arduino Nano", "binario"],
    summary: "Un Arduino Nano legge l'ora da un modulo RTC DS3231 e accende 13 LED disposti in quattro colonne: due per le decine di ore, quattro per le unità delle ore, tre per le decine dei minuti e quattro per le unità dei minuti. Ogni LED vale 8, 4, 2 o 1: sommi i valori accesi e hai l'ora.",
    intro: [
      "Un orologio binario non è difficile: è solo un modo diverso di scrivere i numeri. I minuti 47, per esempio, diventano 4 decine (LED da 4 acceso) e 7 unità (LED da 4, 2 e 1 accesi). Con un po' di pratica leggerai l'ora a colpo d'occhio, e nel frattempo avrai imparato a gestire 13 uscite, un sensore I2C e un orologio che non perde il tempo quando manca la corrente.",
      "Il modulo DS3231 ha una batteria a bottone e un cristallo compensato in temperatura: resta preciso per anni. Il Nano si limita a chiedergli l'ora ogni secondo e ad accendere i LED giusti."
    ],
    skills: [
      "Leggere l'ora da un modulo RTC via I2C",
      "Controllare molti LED con pochi pin",
      "Usare gli operatori binari per accendere bit",
      "Calcolare i valori posizionali (8, 4, 2, 1)",
      "Costruire una mascherina ordinata"
    ],
    safety: "Tutto a 5 V da USB: nessun rischio. Non schiacciare la batteria CR2032 del modulo RTC e non ricaricarla: non è ricaricabile. Se il modulo scalda o odora, stacca subito l'alimentazione.",
    tools: [
      "PC con Arduino IDE",
      "Cacciavite piccolo",
      "Forbici, cutter e righello",
      "Colla a caldo o nastro biadesivo",
      "Matita e righello per la mascherina"
    ],
    parts: [
      { name: "Arduino Nano V3 (chip CH340)", qty: 1, price: 7, note: "Compatto e già pronto per breadboard. Installa il driver CH340 se serve." },
      { name: "Modulo RTC DS3231 con batteria CR2032", qty: 1, price: 6, note: "Molto più preciso del vecchio DS1307. Controlla che la batteria sia inclusa." },
      { name: "LED 5 mm: 6 rossi (ore) + 7 gialli (minuti)", qty: 1, price: 3, note: "Puoi usare altri colori, basta che ore e minuti si distinguano." },
      { name: "Resistenze 220 Ω (confezione da 20)", qty: 1, price: 2, note: "Una per ogni LED: non collegare i LED direttamente ai pin." },
      { name: "Breadboard 830 punti", qty: 1, price: 4, note: "Serve spazio per 13 LED e 13 resistenze." },
      { name: "Cavi jumper M-F e F-M (set)", qty: 1, price: 3, note: "Per collegare LED e modulo RTC." },
      { name: "Cavo USB-A → mini-USB dati", qty: 1, price: 4, note: "Alimenta il Nano e serve per caricare il programma." },
      { name: "Cartoncino nero o scatolina di legno + mascherina", qty: 1, price: 4, note: "Copre le resistenze e lascia vedere solo i LED." }
    ],
    steps: [
      {
        title: "Capisci il codice binario a 4 bit",
        meta: "15 min",
        body: `<p>Ogni colonna di LED rappresenta una cifra decimale scritta in binario. Il LED più in basso vale <strong>1</strong>, quello sopra vale <strong>2</strong>, poi <strong>4</strong> e infine <strong>8</strong>. Per ottenere una cifra, accendi i LED la cui somma dà quella cifra.</p><ul><li>3 = 2 + 1 → LED da 2 e da 1 accesi.</li><li>5 = 4 + 1 → LED da 4 e da 1 accesi.</li><li>8 = 8 → solo il LED da 8 acceso.</li><li>0 = nessun LED acceso.</li></ul><p>Le ore usano due colonne: decine (valori 2 e 1, perché le decine arrivano solo a 2) e unità (8, 4, 2, 1). I minuti usano tre LED per le decine (4, 2, 1, perché arrivano a 5) e quattro per le unità.</p>`,
        result: "Sai convertire a mente un numero da 0 a 9 nella combinazione di LED da accendere.",
        tip: "Allenati con l'ora attuale: 21:47 diventa 2 / 1 / 4 / 4+2+1. Se ti viene, il resto è solo cablaggio."
      },
      {
        title: "Disponi i 13 LED sulla breadboard",
        meta: "30 min",
        body: `<p>Inserisci i LED nella breadboard in quattro gruppi separati da uno spazio vuoto, tutti con il piedino più lungo (anodo, +) verso l'alto e il piedino più corto (catodo, −) verso il basso. Dall'alto verso il basso, ogni colonna deve avere:</p><ul><li><strong>Colonna A</strong> (decine ore): 2 LED, valori 2 e 1.</li><li><strong>Colonna B</strong> (unità ore): 4 LED, valori 8, 4, 2, 1.</li><li><strong>Colonna C</strong> (decine minuti): 3 LED, valori 4, 2, 1.</li><li><strong>Colonna D</strong> (unità minuti): 4 LED, valori 8, 4, 2, 1.</li></ul><p>Metti i LED delle ore in una zona e quelli dei minuti in un'altra, così la lettura è più immediata.</p>`,
        result: "I 13 LED sono allineati in quattro colonne e i piedini sono inseriti in fori diversi della breadboard.",
        tip: "Se un LED ha i piedini già piegati, raddrizzali con delicatezza. Il piedino più corto e il lato piatto del bulbo sono il catodo (−)."
      },
      {
        title: "Collega resistenze, LED e modulo RTC",
        meta: "35 min",
        body: `<p>Per ogni LED, collega il catodo a GND (direttamente o tramite la rotaia blu della breadboard) e l'anodo a una resistenza da 220 Ω che va al pin indicato:</p><ul><li><strong>Colonna A</strong>: D2 (valore 2), D3 (1).</li><li><strong>Colonna B</strong>: D4 (8), D5 (4), D6 (2), D7 (1).</li><li><strong>Colonna C</strong>: D8 (4), D9 (2), D10 (1).</li><li><strong>Colonna D</strong>: D11 (8), D12 (4), D13 (2), A0 (1, usato come pin digitale).</li></ul><p>Collega il DS3231: VCC → 5V, GND → GND, SDA → A4, SCL → A5.</p>`,
        result: "Tutti i LED hanno la loro resistenza e il modulo RTC è collegato su A4/A5.",
        tip: "Nella breadboard i fori di una stessa colonna verticale sono collegati tra loro. Controlla di non infilare anodo e catodo nello stesso gruppo di fori."
      },
      {
        title: "Installa RTClib e carica il programma",
        meta: "20 min",
        body: `<p>Dal Gestore librerie di Arduino IDE installa <strong>RTClib</strong> di Adafruit (accetta le dipendenze). Poi carica questo sketch:</p>@@CODE@@#include <Wire.h>
#include <RTClib.h>

RTC_DS3231 rtc;

const int PIN_LED[13] = { 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, A0 };
const byte PESI[13]   = { 2, 1, 8, 4, 2, 1, 4, 2, 1, 8, 4, 2, 1 };

void mostra(byte valore, byte da, byte a) {
  for (byte i = da; i < a; i++) {
    digitalWrite(PIN_LED[i], (valore & PESI[i]) ? HIGH : LOW);
  }
}

void setup() {
  Serial.begin(9600);
  for (byte i = 0; i < 13; i++) pinMode(PIN_LED[i], OUTPUT);

  if (!rtc.begin()) {
    Serial.println("DS3231 non trovato: controlla i fili");
    while (true) delay(10);
  }

  // Al primo avvio, o se la batteria e' scarica, imposta l'ora del computer.
  if (rtc.lostPower()) {
    rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
    Serial.println("Orologio impostato all'ora del computer");
  }
}

void loop() {
  DateTime now = rtc.now();

  mostra(now.hour() / 10,     0, 2);
  mostra(now.hour() % 10,     2, 6);
  mostra(now.minute() / 10,   6, 9);
  mostra(now.minute() % 10,   9, 13);

  delay(200);
}
@@END@@`,
        result: "Lo sketch compila e i LED si accendono secondo l'ora attuale.",
        tip: "L'ora viene impostata con il momento della compilazione. Se dopo la compilazione passa troppo tempo, ricarica lo sketch per riallinearla."
      },
      {
        title: "Impara a leggere l'ora e correggila se serve",
        meta: "15 min",
        body: `<p>Guarda le quattro colonne e somma i valori dei LED accesi. Per esempio, se nella colonna A è acceso il LED da 2, nella B quello da 1, nella C quello da 4 e nella D quelli da 2 e da 1, l'ora è <strong>21:43</strong>.</p><p>Per cambiare ora in un secondo momento, aggiungi temporaneamente in <code>setup()</code>, prima della chiusura, la riga <code>rtc.adjust(DateTime(2026, 12, 26, 20, 45, 0));</code>, carica lo sketch, poi cancella la riga e ricarica. La batteria manterrà l'ora anche senza alimentazione.</p>`,
        result: "Leggi l'ora binaria senza contare troppo a lungo e sai come reimpostarla.",
        tip: "La precisione del DS3231 è di circa un minuto al mese. Se dopo qualche settimana è sfalsato di poco, riallinea con la riga di <code>adjust</code>."
      },
      {
        title: "Costruisci la mascherina e metti in mostra l'orologio",
        meta: "30 min",
        body: `<p>Ritaglia una mascherina di cartoncino nero (o di legno sottile) con 13 fori da 5 mm allineati ai LED. Metti la mascherina sopra la breadboard, sostenuta da qualche strato di biadesivo spesso, e scrivi con un pennarello bianco i valori <strong>8 4 2 1</strong> accanto alle colonne B e D, <strong>2 1</strong> accanto alla A e <strong>4 2 1</strong> accanto alla C.</p><p>Metti tutto in una scatolina con il cavo USB che esce dal retro.</p>`,
        result: "Vedi solo i LED e una piccola legenda: l'orologio sembra un oggetto comprato, non un esperimento.",
        tip: "Non incollare la mascherina in modo definitivo: prima o poi vorrai cambiare la batteria del DS3231 o spostare un LED."
      }
    ],
    failures: [
      { problem: "Tutti i LED restano spenti", cause: "Nano non alimentato, catodi non a GND o sketch non caricato.", fix: "Controlla che il LED di alimentazione del Nano sia acceso, che i catodi arrivino a GND e di aver selezionato «Arduino Nano» con il processore giusto (ATmega328P o Old Bootloader)." },
      { problem: "Il Monitor seriale dice «DS3231 non trovato»", cause: "SDA e SCL invertiti o modulo alimentato male.", fix: "Controlla SDA → A4, SCL → A5, VCC → 5 V e GND. Prova a rallentare il bus con <code>Wire.setClock(100000);</code> dopo <code>Serial.begin</code>." },
      { problem: "Un LED resta sempre acceso", cause: "Anodo e catodo scambiati o resistenza infilata nella colonna sbagliata.", fix: "Spegni il Nano e ricontrolla quel LED: piedino lungo verso la resistenza, piedino corto verso GND." },
      { problem: "L'ora è sbagliata di qualche ora o di qualche minuto", cause: "Ora di compilazione vecchia o fuso orario del computer.", fix: "Usa la riga <code>rtc.adjust(DateTime(2026, 12, 26, 20, 45, 0));</code> con l'ora corretta, carica, poi rimuovila e ricarica." }
    ],
    finalCheck: [
      "Tutti e 13 i LED si accendono nella combinazione giusta per l'ora attuale.",
      "Il Nano ricorda l'ora anche dopo aver staccato la USB.",
      "Sai leggere a voce l'ora mostrata senza usare la legenda.",
      "La mascherina lascia visibili solo i LED e la legenda.",
      "Il cavo USB non tira e la scatola sta stabile sulla scrivania."
    ],
    resources: [
      { label: "RTClib — Adafruit", url: "https://github.com/adafruit/RTClib" },
      { label: "DS3231 — datasheet", url: "https://www.analog.com/en/products/ds3231.html" },
      { label: "Arduino — pinMode e digitalWrite", url: "https://docs.arduino.cc/language-reference/en/functions/digital-io/digitalwrite/" }
    ]
  },

  {
    id: "lampada-arcobaleno",
    number: "07",
    title: "Lampada arcobaleno touch",
    tagline: "Un anello di 12 LED che cambia animazione al tocco: spenta, arancio caldo, arcobaleno, respiro blu e scia luminosa. Tutta la magia sta in una libreria e in un sensore grande come un'unghia.",
    category: "Luce",
    difficulty: "Principiante",
    time: "2 ore",
    timeShort: "2 ore",
    visual: "lamp",
    accent: "#E63B8F",
    soft: "#FDE0ED",
    tags: ["LED", "WS2812B", "FastLED", "TTP223", "lampada", "Arduino"],
    summary: "Un Arduino Nano pilota un anello di 12 LED RGB indirizzabili WS2812B. Un sensore touch TTP223 rileva il dito e fa scorrere cinque modalità: spenta, colore caldo, arcobaleno, respiro blu e scia luminosa. Il diffusore in carta o vetro opaco trasforma 12 puntini in un bagliore morbido.",
    intro: [
      "I LED WS2812B sono particolari: ognuno contiene un microchip che riceve i dati dal precedente e li passa al successivo. Così un solo pin dell'Arduino controlla l'intero anello, con un colore diverso per ogni LED. È il trucco che rende possibili lampade, pannelli e insegne luminose.",
      "Il sensore TTP223 rileva la capacità del tuo dito: basta sfiorarlo. Il codice tiene il conto di quale modalità è attiva e la cambia a ogni tocco. La luminosità è volutamente limitata: 12 LED al massimo consumano 720 mA, troppi per l'alimentazione via USB dell'Arduino."
    ],
    skills: [
      "Collegare una striscia o un anello di LED indirizzabili",
      "Usare un sensore touch capacitivo",
      "Programmare animazioni con FastLED",
      "Capire perché serve una resistenza sul filo dei dati",
      "Costruire un diffusore leggero"
    ],
    safety: "Alimenta il Nano da una porta USB o da un alimentatore 5 V da almeno 1 A. Non aumentare la luminosità oltre 80 con l'alimentazione presa dal pin 5 V dell'Arduino. Non collegare o staccare l'anello mentre è alimentato. Stacca la USB prima di cambiare i fili.",
    tools: [
      "PC con Arduino IDE",
      "Cacciavite piccolo e forbici",
      "Colla a caldo o biadesivo",
      "Vasetto di vetro opaco, carta velina o palloncino bianco per il diffusore",
      "Cavo USB-A → mini-USB dati"
    ],
    parts: [
      { name: "Arduino Nano V3 (CH340)", qty: 1, price: 7, note: "Piccolo abbastanza da stare sotto la base della lampada." },
      { name: "Anello LED WS2812B da 12 LED (5 V)", qty: 1, price: 9, note: "Gli anelli sono già cablati e hanno tre pin: 5V, GND, DIN." },
      { name: "Sensore touch capacitivo TTP223", qty: 1, price: 3, note: "Modulo piccolo con un pad metallico. Uscita alta quando lo tocchi." },
      { name: "Resistenza 470 Ω", qty: 1, price: 1, note: "Va in serie tra il pin dati dell'Arduino e il pin DIN dell'anello." },
      { name: "Condensatore elettrolitico 1000 µF 10 V", qty: 1, price: 1, note: "Tra 5 V e GND, vicino all'anello: assorbe i picchi di corrente." },
      { name: "Breadboard 400 punti + jumper M-F e F-F", qty: 1, price: 5, note: "Per distribuire alimentazione, dati e sensore." },
      { name: "Alimentatore USB 5 V (almeno 1 A) + cavo USB-A → mini-USB", qty: 1, price: 6, note: "Un caricatore da telefono va bene. Con un power bank la lampada diventa portatile." },
      { name: "Base in cartone rigido o vasetto di vetro opaco", qty: 1, price: 3, note: "Il diffusore non deve toccare i LED: lascia almeno 2 cm di aria." }
    ],
    steps: [
      {
        title: "Installa FastLED e prova l'anello da solo",
        meta: "20 min",
        body: `<p>In Arduino IDE apri il Gestore librerie, cerca <strong>FastLED</strong> di Daniel Garcia e installala. Collega l'anello alla breadboard: 5V → 5V, GND → GND, DIN → D6 passando dalla resistenza da 470 Ω. Metti il condensatore tra 5 V e GND, con la striscia chiara (negativo) verso GND.</p><p>Carica uno sketch di prova:</p>@@CODE@@#include <FastLED.h>
#define NUM_LEDS 12
#define DATA_PIN 6
CRGB leds[NUM_LEDS];

void setup() {
  FastLED.addLeds<WS2812B, DATA_PIN, GRB>(leds, NUM_LEDS);
  FastLED.setBrightness(60);
  fill_solid(leds, NUM_LEDS, CRGB::HotPink);
  FastLED.show();
}

void loop() {}
@@END@@`,
        result: "Tutti e 12 i LED si accendono di rosa uniforme e la luce è stabile, senza sfarfallii.",
        tip: "Se l'anello lampeggia in modo casuale, controlla GND e il filo DIN. Se resta spento, il pin DIN potrebbe essere quello sbagliato: guarda le sigle stampate sull'anello."
      },
      {
        title: "Collega il sensore touch",
        meta: "15 min",
        body: `<p>Collega il TTP223: VCC → 5V, GND → GND, I/O → D2. Il pad metallico è il punto sensibile. Se il modulo ha un ponticello per scegliere il comportamento, lascialo come è: di solito l'uscita va alta quando tocchi.</p><p>Carica questo test lampo:</p>@@CODE@@const int TOUCH = 2;
const int LED = 13;

void setup() {
  pinMode(TOUCH, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, digitalRead(TOUCH));
}
@@END@@<p>Tocca il pad: il LED L incorporato nel Nano deve accendersi.</p>`,
        result: "Il LED L del Nano si accende finché tieni il dito sul sensore e si spegne quando lo togli.",
        tip: "Se è sempre acceso o sempre spento, prova a toccare il pad metallico direttamente e ad allontanare i fili dal sensore: a volte il touch rileva anche la mano a 1–2 cm."
      },
      {
        title: "Carica il programma delle cinque modalità",
        meta: "20 min",
        body: `<p>Sostituisci il test con lo sketch completo:</p>@@CODE@@#include <FastLED.h>

#define NUM_LEDS 12
#define DATA_PIN 6
#define TOUCH_PIN 2

CRGB leds[NUM_LEDS];
uint8_t modo = 0;
bool toccatoPrima = false;

void setup() {
  FastLED.addLeds<WS2812B, DATA_PIN, GRB>(leds, NUM_LEDS);
  FastLED.setBrightness(60);
  pinMode(TOUCH_PIN, INPUT);
}

void loop() {
  bool toccato = digitalRead(TOUCH_PIN);
  if (toccato && !toccatoPrima) {
    modo = (modo + 1) % 5;
    delay(220);
  }
  toccatoPrima = toccato;

  if (modo == 0) {
    fill_solid(leds, NUM_LEDS, CRGB::Black);
  } else if (modo == 1) {
    fill_solid(leds, NUM_LEDS, CRGB::OrangeRed);
  } else if (modo == 2) {
    fill_rainbow(leds, NUM_LEDS, millis() / 20, 255);
  } else if (modo == 3) {
    uint8_t b = beatsin8(12, 20, 60);
    fill_solid(leds, NUM_LEDS, CHSV(160, 255, b));
  } else {
    fadeToBlackBy(leds, NUM_LEDS, 20);
    leds[beatsin16(8, 0, NUM_LEDS - 1)] = CHSV(millis() / 30, 255, 255);
  }

  FastLED.show();
  delay(16);
}
@@END@@`,
        result: "A ogni tocco la lampada cambia modalità: spenta, arancio, arcobaleno, respiro blu, scia luminosa.",
        tip: "La modalità arcobaleno cambia continuamente: è normale. Se il sensore si attiva da solo, allontana il modulo dall'anello LED e dai fili di alimentazione."
      },
      {
        title: "Regola luminosità e sensibilità",
        meta: "15 min",
        body: `<p>La riga <code>FastLED.setBrightness(60)</code> imposta la luminosità massima. Con l'alimentazione dal pin 5 V dell'Arduino, tienila tra 30 e 80: oltre, l'anello chiede più corrente di quanta il computer o il caricatore riescano a darne in modo stabile.</p><p>Se vuoi una luce più intensa, alimenta l'anello direttamente da un alimentatore 5 V 2 A separato, unendo comunque i GND. Se il tocco è troppo sensibile, incolla un pezzo di nastro isolante spesso attorno al pad lasciando scoperto solo il centro.</p>`,
        result: "La lampada cambia modalità solo quando vuoi, senza accensioni fantasma, e la luce è stabile.",
        tip: "Con il touch, un piccolo ritardo di 220 ms evita che un singolo tocco venga contato due volte."
      },
      {
        title: "Costruisci il diffusore",
        meta: "20 min",
        body: `<p>Metti l'anello sulla base con i LED rivolti verso l'alto. Coprilo con un diffusore di carta velina bianca, un vasetto di vetro opaco o mezzo palloncino bianco. Deve esserci almeno 2 cm d'aria tra LED e diffusore, e il diffusore non deve bloccare la luce del sensore touch.</p><p>Fissa Nano, breadboard e sensore sotto o dietro la base, lascia il cavo USB accessibile e il pad touch raggiungibile con un dito.</p>`,
        result: "La luce è morbida e uniforme, il sensore si tocca comodamente e l'elettronica non si vede.",
        tip: "Prova due o tre diffusori diversi: carta velina, plastica bianca e vetro smerigliato danno atmosfere molto diverse."
      },
      {
        title: "Accendi la lampada e fai la prova finale",
        meta: "10 min",
        body: `<p>Collega l'alimentazione, tocca il sensore cinque volte e osserva tutte le modalità. Lascia la lampada accesa per qualche minuto nella modalità arcobaleno: l'anello non deve sfarfallare e il cavo USB non deve scaldare.</p><p>Se vuoi che riparta sempre da una modalità precisa, cambia il valore iniziale di <code>modo</code> (0–4) nello sketch.</p>`,
        result: "La tua lampada arcobaleno touch funziona, è stabile e sta bene sulla scrivania.",
        tip: "Per un effetto ancora più bello, prova <code>CRGB::WarmWhite</code> con luminosità 40 nella modalità 1: è una luce da lettura niente male."
      }
    ],
    failures: [
      { problem: "L'anello lampeggia o mostra colori casuali", cause: "Massa instabile, filo DIN lungo o alimentazione insufficiente.", fix: "Accorcia i fili, controlla GND e aggiungi il condensatore da 1000 µF vicino all'anello. Abbassa <code>setBrightness</code> a 40." },
      { problem: "Il sensore cambia modalità da solo", cause: "Il pad è troppo vicino ai LED o ai fili di alimentazione e capta disturbi.", fix: "Allontana il sensore, usa un filo più corto per I/O e copri i lati del pad con nastro isolante spesso." },
      { problem: "Il tocco non viene rilevato", cause: "Modulo alimentato male o uscita configurata in modo opposto.", fix: "Verifica VCC → 5 V, GND → GND, I/O → D2. Prova a toccare direttamente il pad metallico e controlla il LED L del Nano con lo sketch di test." },
      { problem: "L'Arduino si spegne o si riavvia a luminosità alta", cause: "Troppa corrente richiesta dall'USB.", fix: "Tieni la luminosità a 60 o meno, oppure alimenta l'anello con un alimentatore 5 V 2 A separato con GND in comune." }
    ],
    finalCheck: [
      "Toccando il sensore, la lampada passa attraverso tutte e cinque le modalità.",
      "La luce è morbida e non si vedono i singoli LED attraverso il diffusore.",
      "Non ci sono accensioni o cambi di modalità senza tocco.",
      "Dopo dieci minuti il cavo e la breadboard non scaldano.",
      "Il sensore resta raggiungibile con un dito."
    ],
    resources: [
      { label: "FastLED — documentazione", url: "https://fastled.io/docs/" },
      { label: "FastLED — GitHub", url: "https://github.com/FastLED/FastLED" },
      { label: "Arduino — tone e pin digitali", url: "https://docs.arduino.cc/language-reference/" }
    ]
  },

  {
    id: "pianta-che-beve",
    number: "08",
    title: "La pianta che chiede acqua",
    tagline: "Un sensore nel terriccio, una pompa e un display: la tua pianta riceve da bere solo quando serve, senza diari e senza dimenticanze.",
    category: "Casa",
    difficulty: "Intermedio",
    time: "3 ore",
    timeShort: "3 ore",
    visual: "plant",
    accent: "#0E9F8A",
    soft: "#D5F2EC",
    tags: ["piante", "ESP32", "umidità", "pompa", "relè", "giardinaggio"],
    summary: "Un sensore capacitivo misura l'umidità del terriccio. Quando scende sotto una soglia che scegli tu, l'ESP32 chiude un relè per quattro secondi e una mini pompa manda un po' d'acqua nel vaso. L'OLED mostra la percentuale e il diodo protegge il circuito dalla tensione generata dalla pompa.",
    intro: [
      "Le piante non muoiono per cattiveria: muoiono perché ce ne dimentichiamo. Questo sistema misura l'acqua disponibile nel terriccio e attiva una piccola pompa solo quando il valore scende sotto una soglia. Non è un impianto da serra: è un assistente per una o due piante sul balcone o in camera.",
      "Il sensore capacitivo è preferibile a quelli a forcella nudi perché non si corrode a contatto con l'umidità. Va però calibrato: il valore letto in aria asciutta e quello in acqua sono diversi per ogni sensore. Dedicaci cinque minuti e la pompa lavorerà solo quando serve davvero."
    ],
    skills: [
      "Leggere un sensore analogico capacitivo",
      "Pilotare un carico a 5 V con un relè",
      "Usare un diodo di protezione",
      "Calibrare una soglia in percentuale",
      "Proteggere l'elettronica da acqua e terra"
    ],
    safety: "Acqua ed elettronica non vanno d'accordo: tieni ESP32, relè e alimentatore fuori dal vaso e dal raggio degli schizzi. Alimenta la pompa solo attraverso il relè, mai direttamente da un pin dell'ESP32. La pompa non deve mai girare a secco. L'acqua del sistema non è potabile.",
    tools: [
      "PC con Arduino IDE e supporto ESP32",
      "Cacciavite piccolo",
      "Forbici e cutter",
      "Contenitore di plastica o scatola per elettronica",
      "Bicchiere d'acqua per la calibrazione",
      "Nastro isolante o guaina termorestringente"
    ],
    parts: [
      { name: "ESP32 DevKit V1 (30 pin, con header)", qty: 1, price: 9, note: "Ha un convertitore analogico-digitale a 12 bit: perfetto per il sensore." },
      { name: "Sensore di umidità capacitivo v1.2", qty: 1, price: 5, note: "Versione con vernice protettiva sul sensore. Evita i modelli a forcella scoperti." },
      { name: "Mini pompa sommersa 3–6 V", qty: 1, price: 7, note: "Portata 1–2 litri al minuto: basta e avanza. Deve stare in un bicchiere o in una bottiglia." },
      { name: "Modulo relè a 1 canale compatibile con 3,3 V", qty: 1, price: 5, note: "Controlla nella descrizione «3,3 V trigger» oppure «compatibile ESP32»." },
      { name: "Display OLED SSD1306 0,96\" I2C", qty: 1, price: 6, note: "Mostra umidità e stato della pompa." },
      { name: "Tubo silicone trasparente 6–8 mm (30 cm)", qty: 1, price: 2, note: "Misura il diametro sull'uscita della pompa prima di comprarlo." },
      { name: "Diodo 1N4007", qty: 1, price: 1, note: "In parallelo alla pompa: protegge il relè dalla tensione di ritorno." },
      { name: "Breadboard 400 punti + jumper M-F e F-F", qty: 1, price: 5, note: "Per distribuire alimentazione e segnali." },
      { name: "Alimentatore USB 5 V 2 A + cavo USB-A → micro-USB", qty: 1, price: 8, note: "Serve corrente per la pompa: un caricatore da 1 A potrebbe non bastare." },
      { name: "Contenitore di plastica per l'elettronica", qty: 1, price: 4, note: "Protegge ESP32, display e relè da terra e acqua." }
    ],
    steps: [
      {
        title: "Calibra il sensore di umidità",
        meta: "25 min",
        body: `<p>Il sensore restituisce un numero grezzo più alto quando è asciutto e più basso quando è bagnato. Per conoscere i tuoi due estremi, carica questo sketch sul display seriale:</p>@@CODE@@const int SENSORE = 34;

void setup() {
  Serial.begin(115200);
  pinMode(SENSORE, INPUT);
}

void loop() {
  int grezzo = analogRead(SENSORE);
  Serial.print("Grezzo: ");
  Serial.println(grezzo);
  delay(500);
}
@@END@@<p>Leggi il valore con il sensore <strong>all'aria</strong> e annotalo come <code>SECCO</code>. Poi immergi solo la parte verniciata del sensore in un bicchiere d'acqua (senza bagnare i pin) e leggi il valore <code>BAGNATO</code>. Asciugalo bene.</p>`,
        result: "Hai due numeri, per esempio SECCO = 3200 e BAGNATO = 1300, che userai per trasformare la lettura in percentuale.",
        tip: "I valori tipici sono tra 2500–3500 da asciutto e 1000–1600 in acqua, ma ogni sensore è diverso. Fidati delle tue misure."
      },
      {
        title: "Collega sensore e display OLED",
        meta: "25 min",
        body: `<p>Con l'alimentazione scollegata, collega:</p><ul><li><strong>Sensore</strong>: VCC → 3V3, GND → GND, AOUT → GPIO 34.</li><li><strong>OLED</strong>: VCC → 3V3, GND → GND, SDA → GPIO 21, SCL → GPIO 22.</li></ul><p>Il GPIO 34 è solo ingresso e lavora a 3,3 V: perfetto per il segnale del sensore. Non usare GPIO 34 o 35 per pilotare il relè: non possono dare corrente.</p>`,
        result: "Sensore e display sono collegati e il sensore è pronto per essere infilato nel vaso.",
        tip: "Se il display non si accende, prova l'indirizzo 0x3D al posto di 0x3C nel codice."
      },
      {
        title: "Collega relè, pompa e diodo",
        meta: "35 min",
        body: `<p>Collega il relè: VCC → 3V3, GND → GND, IN → GPIO 26. Poi il circuito di potenza:</p><ol><li>Pin <strong>5V</strong> dell'ESP32 → morsetto <strong>COM</strong> del relè.</li><li>Morsetto <strong>NO</strong> (normalmente aperto) → filo <strong>+</strong> della pompa.</li><li>Filo <strong>−</strong> della pompa → <strong>GND</strong> dell'ESP32.</li></ol><p>Collega il diodo 1N4007 in parallelo alla pompa: la banda grigia (catodo) verso il filo <strong>+</strong>, l'altro terminale verso il <strong>−</strong>. Infila il tubo sull'uscita della pompa e fissalo con una fascetta.</p>`,
        result: "La pompa è collegata in serie al relè, con il diodo nella direzione giusta e il tubo ben fissato.",
        tip: "Se la pompa parte subito appena accendi, hai collegato il morsetto NC invece di NO: sposta il filo su NO. Il relè deve chiudere solo quando il codice lo comanda."
      },
      {
        title: "Carica il programma di irrigazione",
        meta: "20 min",
        body: `<p>Installa da Arduino IDE le librerie <strong>Adafruit GFX Library</strong>, <strong>Adafruit SSD1306</strong> e <strong>Adafruit Unified Sensor</strong> se non le hai già. Poi carica:</p>@@CODE@@#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);

const int SENSORE = 34;
const int RELE = 26;
const int SECCO = 3200;     // valore letto all'aria
const int BAGNATO = 1300;   // valore letto in acqua
const int SOGLIA = 55;      // percentuale sotto la quale parte la pompa
const unsigned long ATTESA = 30UL * 60UL * 1000UL; // 30 minuti
const unsigned long POMPA_ON = 4000;               // 4 secondi

unsigned long ultimaIrrigazione = 0;

int umidita() {
  int grezzo = analogRead(SENSORE);
  int perc = map(grezzo, SECCO, BAGNATO, 0, 100);
  return constrain(perc, 0, 100);
}

void pompa(bool accesa) {
  digitalWrite(RELE, accesa ? HIGH : LOW);
}

void mostra(int u, bool attiva) {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(1);
  oled.setCursor(0, 0);
  oled.println("Pianta felice");
  oled.setTextSize(3);
  oled.setCursor(0, 16);
  oled.print(u);
  oled.println("%");
  oled.setTextSize(1);
  oled.setCursor(0, 52);
  oled.print(attiva ? "Sto annaffiando..." : "Umidita del terreno");
  oled.display();
}

void setup() {
  Serial.begin(115200);
  pinMode(RELE, OUTPUT);
  pompa(false);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay();
  oled.display();
}

void loop() {
  int u = umidita();
  Serial.print("Umidita: ");
  Serial.println(u);

  bool ora = millis() - ultimaIrrigazione > ATTESA;
  bool assetata = u < SOGLIA;

  if (assetata && ora) {
    Serial.println("Pompa accesa");
    pompa(true);
    mostra(u, true);
    delay(POMPA_ON);
    pompa(false);
    ultimaIrrigazione = millis();
    delay(2000); // lascia defluire l'acqua
  } else {
    pompa(false);
    mostra(u, false);
  }
  delay(1500);
}
@@END@@`,
        result: "Il display mostra la percentuale di umidità del terriccio e la pompa resta spenta finché il valore è sopra la soglia.",
        tip: "Per una prova veloce, imposta <code>ATTESA</code> a <code>60000</code> (un minuto) e <code>POMPA_ON</code> a 1500 ms. Poi rimetti i valori veri."
      },
      {
        title: "Prova a vuoto, poi con l'acqua",
        meta: "25 min",
        body: `<p>Prima prova senza acqua: il relè deve fare il suo clic e il display deve mostrare «Sto annaffiando...» per quattro secondi. Poi ferma tutto e prepara il bicchiere d'acqua con la pompa sommersa, il tubo che arriva al vaso.</p><p>Fai una prova con il sensore all'aria (o in un vaso asciutto): dopo pochi secondi la pompa deve partire, mandare acqua per quattro secondi e fermarsi. Il display deve mostrare la percentuale aggiornata.</p>`,
        result: "La pompa parte da sola quando il terriccio è sotto la soglia e si ferma dopo il tempo stabilito.",
        tip: "Se il relè scatta ma la pompa non parte, controlla che il filo + passi da COM a NO e che l'alimentatore sia da 2 A."
      },
      {
        title: "Calibra la soglia per la tua pianta",
        meta: "20 min",
        body: `<p>Ogni pianta ha sete diversa. Una pianta grassa vuole terriccio asciutto per giorni, un basilico no. Dopo un'annaffiatura abbondante, annota la percentuale mostrata; poi controlla ogni giorno quando scende. Scegli come <code>SOGLIA</code> un valore un po' più alto di quello in cui la pianta inizia a soffrire, e imposta <code>ATTESA</code> in base a quanto tempo impiega il terreno ad asciugare.</p><p>Per una pianta d'appartamento media, 55–60% e 30 minuti di attesa sono un buon punto di partenza.</p>`,
        result: "La pompa interviene solo quando il terreno è davvero asciutto e non allaga il vaso.",
        tip: "Non tenere il sensore sempre immerso fino ai pin: la parte superiore del modulo non è impermeabile."
      },
      {
        title: "Metti al riparo l'elettronica",
        meta: "25 min",
        body: `<p>Metti ESP32, breadboard, relè e display in una scatola di plastica con coperchio, lasciando uscire solo il cavo del sensore, il tubo e il cavo di alimentazione. Fissa la scatola a lato del vaso o a una mensola, sopra il livello dell'acqua. Metti la pompa in un bicchiere o in una bottiglia con acqua pulita, non nel vaso.</p><p>Fai un ciclo completo e controlla che non ci siano gocce sui contatti. Il display può restare visibile attraverso una finestrella trasparente.</p>`,
        result: "Il sistema è installato, ordinato e al sicuro da schizzi; la pianta riceve acqua solo quando serve.",
        tip: "Aggiungi un promemoria per cambiare l'acqua del serbatoio ogni settimana: l'acqua ferma può diventare un brodo di alghe."
      }
    ],
    failures: [
      { problem: "La pompa non parte", cause: "Relè non alimentato o pilotato sul pin sbagliato, filo su NC invece di NO, alimentatore debole.", fix: "Controlla VCC → 3V3, IN → GPIO 26, filo su COM e NO, e usa un alimentatore 5 V 2 A. Prova il relè con un semplice <code>digitalWrite(26, HIGH)</code>." },
      { problem: "Il relè scatta ma la lettura del sensore è sempre 0% o 100%", cause: "Valori SECCO/BAGNATO invertiti o non calibrati.", fix: "Rifai la calibrazione: da asciutto il valore grezzo è più alto. Inserisci i tuoi numeri in <code>SECCO</code> e <code>BAGNATO</code>." },
      { problem: "La pompa si accende e si spegne in continuazione", cause: "Soglia troppo vicina al valore attuale o attesa troppo breve.", fix: "Alza <code>ATTESA</code>, allontana il sensore dalla zona dove arriva l'acqua e scegli una soglia più bassa." },
      { problem: "L'ESP32 si riavvia quando parte la pompa", cause: "Picco di corrente o disturbi dal relè.", fix: "Usa un alimentatore 5 V 2 A, assicurati che il diodo sia in parallelo alla pompa con la banda verso il +, e accorcia i fili di potenza." }
    ],
    finalCheck: [
      "Il display mostra una percentuale che cambia quando il sensore è in acqua.",
      "La pompa parte solo sotto la soglia e si ferma dopo il tempo impostato.",
      "Il relè non resta mai bloccato chiuso.",
      "Nessun cavo o contatto elettrico può bagnarsi.",
      "Il serbatoio dell'acqua è separato dal vaso e facile da riempire."
    ],
    resources: [
      { label: "Adafruit SSD1306", url: "https://github.com/adafruit/Adafruit_SSD1306" },
      { label: "Arduino-ESP32 — analogRead", url: "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html" },
      { label: "Arduino — map e constrain", url: "https://docs.arduino.cc/language-reference/en/functions/math/map/" }
    ]
  },

  {
    id: "mini-piano",
    number: "09",
    title: "Mini piano a 8 tasti",
    tagline: "Otto pulsanti, un buzzer e un cartoncino: il progetto più semplice della raccolta, e forse il più soddisfacente. Premi un tasto, senti una nota.",
    category: "Musica",
    difficulty: "Principiante",
    time: "2 ore",
    timeShort: "2 ore",
    visual: "piano",
    accent: "#E06C00",
    soft: "#F8E7D2",
    tags: ["musica", "buzzer", "pulsanti", "Arduino Nano", "piano"],
    summary: "Otto pulsanti collegati ai pin digitali dell'Arduino Nano suonano la scala di Do maggiore con un buzzer passivo. Non serve alcuna resistenza: il codice attiva i pull-up interni. Il cartoncino colorato fa da tastiera e da etichetta per le note.",
    intro: [
      "Questo è il progetto che consiglio a chi non ha mai acceso un Arduino. Ci sono solo otto pulsanti, un buzzer e nessuna libreria da installare. Il programma è lungo quanto una ricetta: legge i tasti, sceglie la frequenza e la manda al buzzer.",
      "Le frequenze sono quelle delle note: 262 Hz è il Do centrale, 294 Hz il Re, e così via fino al Do successivo a 523 Hz. Non è un pianoforte accordato come si deve, ma è un ottimo modo per capire come un numero possa diventare un suono."
    ],
    skills: [
      "Collegare pulsanti con INPUT_PULLUP",
      "Usare tone() e noTone()",
      "Leggere più ingressi digitali in un ciclo",
      "Assemblare una tastiera di cartone",
      "Cambiare note e provare variazioni"
    ],
    safety: "Solo 5 V da USB: nessun rischio. Non collegare il buzzer direttamente tra un pin e il positivo 5 V: va tra pin e GND. Stacca la USB prima di spostare i fili.",
    tools: [
      "PC con Arduino IDE",
      "Forbici o cutter",
      "Righello e matita",
      "Colla stick o nastro biadesivo",
      "Pennarelli per colorare i tasti"
    ],
    parts: [
      { name: "Arduino Nano V3 (CH340)", qty: 1, price: 7, note: "Piccolo e perfetto per stare sotto la tastiera." },
      { name: "8 pulsanti tattili 12 mm", qty: 1, price: 3, note: "Meglio quelli con cappuccio colorato, ma vanno bene anche quelli nudi." },
      { name: "Buzzer passivo 5 V", qty: 1, price: 2, note: "Deve essere PASSIVO: se c'è scritto «active», suona sempre alla stessa frequenza." },
      { name: "Breadboard 830 punti + jumper M-F", qty: 1, price: 5, note: "La breadboard fa anche da base per i pulsanti." },
      { name: "Cartoncino rigido colorato", qty: 1, price: 2, note: "Per la tastiera e le etichette delle note." },
      { name: "Cavo USB-A → mini-USB dati", qty: 1, price: 4, note: "Alimenta il Nano e permette di caricare il programma." },
      { name: "Nastro biadesivo o colla", qty: 1, price: 1, note: "Per fissare il cartoncino alla breadboard." }
    ],
    steps: [
      {
        title: "Disponi i pulsanti sulla breadboard",
        meta: "25 min",
        body: `<p>Infila gli 8 pulsanti nella breadboard in fila, con una colonna di spazio tra uno e l'altro. Ogni pulsante ha quattro piedini: due coppie già collegate internamente. Scegli due piedini su lati opposti e usa sempre quelli per i collegamenti.</p><p>Collega un piedino di ogni pulsante a un pin digitale del Nano, nell'ordine: primo tasto → D2, secondo → D3, terzo → D4, quarto → D5, quinto → D6, sesto → D7, settimo → D8, ottavo → D9. Collega l'altro piedino di tutti i pulsanti alla rotaia GND della breadboard, e la rotaia a un pin GND del Nano.</p>`,
        result: "Gli otto pulsanti sono in fila e ognuno collega il proprio pin a GND quando viene premuto.",
        tip: "Non serve nessuna resistenza: nel codice useremo <code>INPUT_PULLUP</code>, che tiene il pin alto finché il pulsante non lo porta a GND."
      },
      {
        title: "Collega il buzzer",
        meta: "10 min",
        body: `<p>Il buzzer passivo ha due piedini. Collega il <strong>+</strong> (spesso il più lungo, o quello segnato) al pin <strong>D10</strong> del Nano e il <strong>−</strong> a GND. Se il buzzer ha due fili, usa un jumper per allungarli fino alla breadboard.</p><p>Non collegarlo tra D10 e 5 V: il pin deve poter pilotare il buzzer rispetto a GND.</p>`,
        result: "Il buzzer è collegato tra D10 e GND e sta in piedi sulla breadboard.",
        tip: "Se il buzzer ha un'etichetta «Active», procurati un passivo: con quello attivo <code>tone()</code> non cambia l'altezza della nota."
      },
      {
        title: "Carica il programma del piano",
        meta: "15 min",
        body: `<p>Apri Arduino IDE, seleziona <strong>Arduino Nano</strong>, scegli il processore giusto (ATmega328P o «Old Bootloader» se il caricamento fallisce) e carica:</p>@@CODE@@const int TASTI[8] = { 2, 3, 4, 5, 6, 7, 8, 9 };
const int NOTE[8]  = { 262, 294, 330, 349, 392, 440, 494, 523 };
const int BUZZER = 10;

void setup() {
  for (int i = 0; i < 8; i++) pinMode(TASTI[i], INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  for (int i = 0; i < 8; i++) {
    if (digitalRead(TASTI[i]) == LOW) {
      tone(BUZZER, NOTE[i]);
      while (digitalRead(TASTI[i]) == LOW) delay(5);
      noTone(BUZZER);
      delay(30);
    }
  }
}
@@END@@`,
        result: "Premendo un pulsante, il buzzer suona la nota corrispondente e si ferma quando lo lasci.",
        tip: "Se il suono è continuo e uguale per tutti i tasti, il buzzer è attivo: sostituiscilo con uno passivo."
      },
      {
        title: "Prova la scala e controlla i tasti",
        meta: "10 min",
        body: `<p>Premi i tasti uno alla volta da sinistra a destra: dovresti sentire Do, Re, Mi, Fa, Sol, La, Si, Do. Se un tasto non suona, premi con più decisione e controlla il jumper di quel pulsante; se suona il tasto sbagliato, hai invertito due jumper.</p><p>Se due pulsanti suonano insieme, non è un problema: il codice dà priorità al primo della lista. Per un effetto più musicale, puoi premere un tasto alla volta.</p>`,
        result: "Gli otto tasti suonano la scala completa e ogni tasto corrisponde alla nota giusta.",
        tip: "Puoi già suonare una melodia semplice: prova «Fra Martino campanaro» con i tasti 1-2-3-1 / 1-2-3-1 / 3-4-5 / 3-4-5."
      },
      {
        title: "Costruisci la tastiera di cartone",
        meta: "30 min",
        body: `<p>Taglia un rettangolo di cartoncino largo quanto la fila di pulsanti più 2 cm per lato. Fai 8 fori da 12 mm in corrispondenza dei pulsanti, oppure ritaglia 8 strisce separate da incollare sopra ogni pulsante come tasti di un pianoforte. Scrivi su ciascun tasto: <strong>DO, RE, MI, FA, SOL, LA, SI, DO</strong>.</p><p>Colorali con due colori alternati o con i colori dell'arcobaleno. Fissa il cartoncino alla breadboard con biadesivo, lasciando che i pulsanti sporgano abbastanza da essere premuti.</p>`,
        result: "La tastiera ha un aspetto ordinato, i tasti sono etichettati e si premono senza sforzo.",
        tip: "Lascia scoperto il pulsante di reset del Nano e l'attacco USB: ti serviranno per ricaricare il programma."
      },
      {
        title: "Suona, modifica, migliora",
        meta: "15 min",
        body: `<p>Ora che funziona, cambia il codice per farlo tuo. Per abbassare di un'ottava basta dividere per 2 tutte le frequenze: <code>{ 131, 147, 165, 175, 196, 220, 247, 262 }</code>. Per un suono più dolce, aggiungi <code>delay(20)</code> dopo <code>tone()</code> o cambia il <code>delay(30)</code> finale.</p><p>Prova anche a sostituire una nota con un'altra: 587 Hz è il Re successivo, 659 Hz è il Mi. Non si rompe nulla.</p>`,
        result: "Hai un mini piano che funziona e sai come cambiarne il suono.",
        tip: "Se vuoi una sfida in più, aggiungi un secondo buzzer per suonare due note insieme: servirà un altro pin e un array di frequenze."
      }
    ],
    failures: [
      { problem: "Nessun suono dal buzzer", cause: "Buzzer collegato tra pin e 5 V, polarità invertita o codice non caricato.", fix: "Controlla che il − vada a GND e il + a D10. Prova con <code>tone(10, 440); delay(500); noTone(10);</code> in un ciclo." },
      { problem: "Tutti i tasti suonano la stessa nota", cause: "Buzzer attivo invece di passivo.", fix: "Sostituisci il buzzer con uno passivo (o un piccolo altoparlante da 8 Ω). Quello attivo produce solo un bip fisso." },
      { problem: "Un tasto non risponde o risponde sempre", cause: "Pulsante infilato nella breadboard in modo che i due piedini siano nella stessa colonna, oppure jumper mancante.", fix: "Ruota il pulsante di 90 gradi, verifica che i due piedini usati non siano collegati internamente e controlla il jumper verso GND." },
      { problem: "Il caricamento fallisce", cause: "Processore sbagliato o driver CH340 mancante.", fix: "In Strumenti → Processore prova «ATmega328P (Old Bootloader)». Se la porta non compare, installa il driver CH340." }
    ],
    finalCheck: [
      "Ogni tasto produce la nota giusta e si ferma quando lo lasci.",
      "I tasti sono tutti premibili senza toccare i vicini.",
      "Le etichette DO–DO sono leggibili e nell'ordine corretto.",
      "Il cavo USB non tira e la tastiera sta piatta sul tavolo.",
      "Sai cambiare almeno una frequenza nel codice e risentire la differenza."
    ],
    resources: [
      { label: "Arduino — tone()", url: "https://docs.arduino.cc/language-reference/en/functions/advanced-io/tone/" },
      { label: "Arduino — INPUT_PULLUP", url: "https://docs.arduino.cc/language-reference/en/functions/digital-io/pinMode/" },
      { label: "Tabella delle frequenze musicali", url: "https://pages.mtu.edu/~suits/notefreqs.html" }
    ]
  },

  {
    id: "cassa-bluetooth",
    number: "10",
    title: "Cassa Bluetooth con ESP32",
    tagline: "Un vecchio altoparlante, una scatola e un ESP32: il telefono si collega, la musica parte. Il modo più diretto per capire come suoni l'audio digitale.",
    category: "Musica",
    difficulty: "Intermedio",
    time: "3 ore",
    timeShort: "3 ore",
    visual: "speaker",
    accent: "#F26A1B",
    soft: "#FFE7D1",
    tags: ["Bluetooth", "musica", "ESP32", "A2DP", "MAX98357A", "cassa"],
    summary: "Un ESP32 riceve l'audio in Bluetooth dal telefono e lo manda a un amplificatore I2S MAX98357A, che pilota un altoparlante da 3 W. Tutto entra in una scatola con una griglia: il risultato è una cassa portatile che si chiama «FiloRosso Cassa».",
    intro: [
      "Le casse Bluetooth sembrano magia, ma dentro fanno tre cose: ricevono un flusso audio via radio, lo decodificano e lo trasformano in un segnale elettrico per l'altoparlante. L'ESP32 si occupa delle prime due; il MAX98357A della terza. A te resta il compito più divertente: trovare una scatola che suoni bene.",
      "La qualità dipende molto dall'altoparlante e dalla cassa acustica. Un altoparlante piccolo in una scatola chiusa produce bassi sorprendenti rispetto a uno appoggiato sul tavolo. Non aspettarti hi-fi: aspettati una cassa vera, costruita da te, che si sente in tutta la stanza."
    ],
    skills: [
      "Collegare un amplificatore I2S all'ESP32",
      "Installare e usare la libreria ESP32-A2DP",
      "Capire la differenza tra segnale audio e potenza",
      "Costruire una cassa acustica semplice",
      "Risolvere problemi di alimentazione e ronzio"
    ],
    safety: "Alimenta tutto a 5 V da power bank o USB. Non collegare l'altoparlante direttamente a un pin dell'ESP32: serve l'amplificatore. Non coprire il modulo con materiale infiammabile e non far funzionare l'amplificatore senza altoparlante collegato per lunghi periodi. Stacca l'alimentazione prima di cambiare i fili.",
    tools: [
      "PC con Arduino IDE e supporto ESP32",
      "Cacciavite piccolo",
      "Cutter, righello e forbici",
      "Colla a caldo o biadesivo spesso",
      "Squadretta o compasso per il foro dell'altoparlante"
    ],
    parts: [
      { name: "ESP32 DevKit V1 (30 pin, con header)", qty: 1, price: 9, note: "Per l'audio Bluetooth A2DP serve un ESP32 «classico»: non vanno bene i modelli S2, S3 o C3." },
      { name: "Amplificatore I2S MAX98357A", qty: 1, price: 8, note: "Amplificatore in classe D da 3 W: pilota l'altoparlante direttamente." },
      { name: "Altoparlante 4 Ω, 3 W (diametro 40–50 mm)", qty: 1, price: 5, note: "Un woofer piccolo con sospensione in gomma dà bassi migliori." },
      { name: "Power bank USB 5 V (almeno 2 A) + cavo USB-A → micro-USB", qty: 1, price: 12, note: "I picchi dei bassi richiedono corrente: un power bank da 1 A potrebbe far riavviare l'ESP32." },
      { name: "Condensatore elettrolitico 470 µF 10 V", qty: 1, price: 1, note: "Tra 5 V e GND vicino all'amplificatore: stabilizza i picchi." },
      { name: "Scatola rigida (legno, plastica o cartone spesso)", qty: 1, price: 5, note: "Deve essere chiusa e rigida: è parte della cassa acustica." },
      { name: "Griglia metallica o rete per altoparlante", qty: 1, price: 2, note: "Protegge la membrana e fa sembrare il tutto un prodotto vero." },
      { name: "Cavi jumper F-F + nastro biadesivo", qty: 1, price: 3, note: "Per i collegamenti tra ESP32 e amplificatore." }
    ],
    steps: [
      {
        title: "Prepara la scatola e il foro dell'altoparlante",
        meta: "35 min",
        body: `<p>Scegli una scatola rigida di legno o plastica, abbastanza grande da contenere power bank, ESP32 e amplificatore. Appoggia l'altoparlante su un lato e traccia il cerchio con la matita; ritaglia un foro leggermente più piccolo del bordo dell'altoparlante, così potrai incollarlo dall'interno.</p><p>Pratica un secondo foro sul lato opposto per il cavo USB del power bank, e una piccola apertura per il passaggio dell'aria se la scatola è completamente sigillata. Incolla l'altoparlante dall'interno con biadesivo spesso o colla a caldo, senza sporcare la membrana.</p>`,
        result: "L'altoparlante è fissato al foro, la membrana è libera di muoversi e il cavo USB passa dal foro posteriore.",
        tip: "Prima di incollare, appoggia la griglia metallica e controlla che copra tutto il bordo. La membrana non deve toccare nulla."
      },
      {
        title: "Collega l'amplificatore all'ESP32",
        meta: "25 min",
        body: `<p>Con l'alimentazione scollegata, collega il MAX98357A:</p><ul><li><strong>VIN</strong> → 5V dell'ESP32</li><li><strong>GND</strong> → GND</li><li><strong>BCLK</strong> → GPIO 26</li><li><strong>LRC</strong> → GPIO 25</li><li><strong>DIN</strong> → GPIO 22</li><li><strong>GAIN</strong> e <strong>SD</strong> restano scollegati</li></ul><p>Collega i due fili dell'altoparlante ai morsetti a vite <strong>+</strong> e <strong>−</strong>. Metti il condensatore da 470 µF tra 5 V e GND vicino all'amplificatore, rispettando la polarità (striscia chiara sul −).</p>`,
        result: "Amplificatore e altoparlante sono collegati, il condensatore è inserito nel verso giusto e i fili sono saldi.",
        tip: "Tieni i fili dell'altoparlante corti (meno di 15 cm): riducono il ronzio e le interferenze."
      },
      {
        title: "Installa la libreria e carica lo sketch",
        meta: "20 min",
        body: `<p>In Arduino IDE apri il Gestore librerie e cerca <strong>ESP32-A2DP</strong> di Phil Schatzmann: installala. Poi carica questo programma:</p>@@CODE@@#include "BluetoothA2DPSink.h"

BluetoothA2DPSink a2dp_sink;

void setup() {
  i2s_pin_config_t pins = {
    .mck_io_num = I2S_PIN_NO_CHANGE,
    .bck_io_num = 26,
    .ws_io_num = 25,
    .data_out_num = 22,
    .data_in_num = I2S_PIN_NO_CHANGE
  };
  a2dp_sink.set_pin_config(pins);
  a2dp_sink.start("FiloRosso Cassa");
}

void loop() {
  delay(1000);
}
@@END@@`,
        result: "Lo sketch compila e viene caricato. Dopo il riavvio, l'ESP32 crea una cassa Bluetooth chiamata «FiloRosso Cassa».",
        tip: "Se la compilazione dà errori, aggiorna il core ESP32 e la libreria all'ultima versione. I nomi dei pin devono essere numeri, non stringhe."
      },
      {
        title: "Collega il telefono e suona la prima canzone",
        meta: "15 min",
        body: `<p>Alimenta l'ESP32 con il power bank. Apri il Bluetooth del telefono, cerca <strong>FiloRosso Cassa</strong> e collegati. Non serve alcun PIN. Apri poi il lettore musicale e avvia un brano con un po' di bassi.</p><p>Regola il volume prima dal telefono al 50–60%: l'amplificatore non ha una manopola ed è già impostato a 9 dB di guadagno.</p>`,
        result: "La musica esce dall'altoparlante in modo chiaro e il telefono mostra la cassa tra i dispositivi connessi.",
        tip: "Se non senti nulla, controlla che il telefono non stia inviando l'audio a cuffie o a un altro dispositivo. Scollega gli altri dispositivi Bluetooth."
      },
      {
        title: "Sistema i componenti nella scatola",
        meta: "25 min",
        body: `<p>Fissa il power bank con biadesivo spesso sul fondo della scatola. Metti ESP32 e amplificatore su un lato, lontani dall'altoparlante e dal power bank, e fermali con un altro pezzo di biadesivo. Fai passare il cavo USB dal foro posteriore e lascia il connettore accessibile per ricaricare il power bank.</p><p>Se la scatola è di legno o plastica, avvita o incolla la griglia metallica davanti all'altoparlante. Controlla che nessun filo tocchi la membrana.</p>`,
        result: "Tutto è fermo dentro la scatola, il cavo di ricarica esce dal foro e la griglia protegge l'altoparlante.",
        tip: "Non chiudere il coperchio con colla definitiva: lascia due viti o del nastro per poter riaprire e sistemare i fili."
      },
      {
        title: "Migliora il suono e riduci i disturbi",
        meta: "25 min",
        body: `<p>Ascolta un brano con voce e uno con molti bassi. Se il suono è distorto, abbassa il volume del telefono; se è troppo piano, alza il volume del telefono o aumenta il guadagno collegando <strong>GAIN</strong> a GND (guadagno 12 dB) o a VIN (15 dB).</p><p>Se senti un ronzio continuo, allontana il cavo dell'altoparlante dall'ESP32 e dal power bank, accorcia i fili e controlla la massa comune. Se l'ESP32 si riavvia sui bassi forti, usa un power bank da 2 A e aggiungi un secondo condensatore da 470 µF.</p>`,
        result: "La cassa suona pulita a volume medio, senza ronzii né riavvii.",
        tip: "Prova a mettere un pezzo di gommapiuma o ovatta dentro la scatola, senza toccare la membrana: può ridurre le risonanze indesiderate."
      },
      {
        title: "Prova finale e nome alla cassa",
        meta: "10 min",
        body: `<p>Fai un test completo: accendi il power bank, collega il telefono, riproduci tre brani di generi diversi, allontanati di qualche metro e controlla la portata (circa 10 metri in casa, meno attraverso i muri). Poi scollega il telefono e verifica che la cassa sia di nuovo visibile.</p><p>Se vuoi cambiarle nome, modifica la stringa in <code>a2dp_sink.start("FiloRosso Cassa")</code> e ricarica.</p>`,
        result: "La tua cassa Bluetooth portatile funziona, si collega in pochi secondi e suona bene per una stanza.",
        tip: "Il Bluetooth classico dell'ESP32 non supporta il vivavoce: questa cassa riproduce audio, non ha microfono."
      }
    ],
    failures: [
      { problem: "Il telefono non trova «FiloRosso Cassa»", cause: "Sketch non caricato, ESP32 senza alimentazione o Bluetooth del telefono già occupato.", fix: "Controlla il monitor seriale a 115200 baud, spegni e riaccendi il Bluetooth del telefono e allontana altre casse o cuffie." },
      { problem: "La cassa si connette ma non esce audio", cause: "Pin I2S sbagliati, amplificatore non alimentato o altoparlante scollegato.", fix: "Controlla BCLK → 26, LRC → 25, DIN → 22, VIN → 5 V e i morsetti dell'altoparlante. Prova ad alzare il volume del telefono." },
      { problem: "Audio distorto o gracchiante", cause: "Volume troppo alto, altoparlante sotto dimensionato o scatola che vibra.", fix: "Abbassa il volume del telefono, collega GAIN a GND per ridurre il guadagno a 12 dB e fissa meglio l'altoparlante alla scatola." },
      { problem: "L'ESP32 si riavvia quando il volume è alto", cause: "Power bank troppo debole o picchi di corrente non filtrati.", fix: "Usa un power bank da 2 A, aggiungi un condensatore da 470 µF vicino all'amplificatore e accorcia i fili di alimentazione." }
    ],
    finalCheck: [
      "Il telefono trova e collega «FiloRosso Cassa» senza PIN.",
      "La musica esce chiara a volume medio, senza ronzio.",
      "L'ESP32 non si riavvia sui bassi più forti.",
      "L'altoparlante è ben fissato e la membrana non tocca nulla.",
      "Il foro del cavo USB permette di ricaricare il power bank senza aprire la cassa."
    ],
    resources: [
      { label: "ESP32-A2DP — documentazione", url: "https://github.com/pschatzmann/ESP32-A2DP" },
      { label: "Adafruit — MAX98357A", url: "https://learn.adafruit.com/adafruit-max98357-i2s-class-d-monoclass-audio-amplifier" },
      { label: "Espressif — Arduino-ESP32", url: "https://docs.espressif.com/projects/arduino-esp32/en/latest/" }
    ]
  }
];
