# «Perché Kalliope» · giudizio della pagina intera (incarico 3d, 1/12/2026)

Giudice: ruolo design-judge, skill design-system-generator 0.53.1. Non ho reso né costruito la pagina. Ho provato la pagina viva
(http://127.0.0.1:8893/it/perche/) in Chrome MCP con il posto `giudice-perche`: mouse e tastiera a 1440×900, poi a 1366×768,
1250×800, 1181×720 e 1024×768; tocco emulato a 390×844 e 375×667. Le note del costruttore le ho lette solo dopo. Le mie prove sono in
`giudizio/giudice/`: foto in `foto/g-*`, video in `video/`, misure di `movimento-visibile.mjs` in `misure/`, coppie in `coppie/`,
confronto con la home e «stato» di `HEAD` in `confronta-home/` e `confronta-stato/`.

Termine di confronto: la direzione 2 approvata (home, «stato», «installa», «non ancora») e ciò che i giudici di 3b e 3c hanno chiesto.
I riferimenti Webby non li ho rimessi accanto: il brief fissa come termine le pagine approvate. È un limite di questo giudizio.

## Problemi, dal più grave

### Prima di pubblicare

1. **Bloccante per la pubblicazione (non per la pagina): le 54 voci nuove non sono tradotte.** `site.py` non pubblica una lingua a cui
   mancano voci. Il sito costruito su 8893 ha solo l'italiano: non c'è il selettore «Italiano» e mancano le 29 lingue
   (`giudice/confronta-home/`, «MANCA ul.lingue-elenco»). Il sito di `HEAD`, costruito da me nella cartella temporanea, ne ha 30. Se la
   pagina va in linea così, il sito pubblicato perde 29 lingue. Prima vanno le traduzioni di Codex. Sicurezza: alta.

2. **Importante: fra 1181 e circa 1400 px, i due comandi «In chat / Con Kalliope» saltano quando li premi, e a 1181×720 lo stato «in
   chat» li manda fuori dallo schermo.** Ho misurato la cima della fila dei comandi nei due stati:
   - 1181×720: 546 → 682 px, cioè 136 px di salto; in «in chat» il fondo arriva a 728 px su 720, 8 px fuori;
   - 1250×800: 68 px di salto;
   - 1366×768: 34 px;
   - 1440×900: 0 px.

   Il pulsante appena premuto scappa da sotto il puntatore. Foto: `foto/g-1181-in-chat.png`, `g-1366-in-chat.png`. Causa: in «in chat»
   la bolla accanto al piccolo riquadro «Tu · in chat» è larga 240 px e va a capo su 8 righe (308 px di altezza). È questa riga a
   decidere dove stanno la riunione e i comandi; con «Con Kalliope» la bolla è larga e bassa. La correzione 11 (riunione più bassa di
   100 px) non basta: smentisce «nessuna cella fuori fra 1000 e 1920 px» delle note del costruttore. Correzione: la riga della bolla deve
   avere la stessa altezza nei due stati, per esempio la riunione ancorata in basso o un'altezza riservata uguale alla bolla più alta.
   Oppure si allarga la bolla «in chat» a quelle misure (vedi il punto 7 dei pareri). Sicurezza sulla misura: alta. Sul rimedio: media.

3. **Importante: fra 761 e 1180 px, premere un punto di «Che cosa conta» non mostra niente.** A 1024×768, con il titolo della sezione in
   cima, premo «Alla pari.»: la scena sta a 788–1056 px, tutta sotto il bordo (`foto/g-1024x768-conta-pari.png`, misura dallo script).
   La scena è la ragione stessa dei punti come pulsanti: a quelle misure il pulsante sembra rotto. Il costruttore lo dichiara come
   limite. Per me è un difetto: 1024×768 e 1180×820 sono finestre comuni. La strada c'è già: la scena appiccicata in fondo come al
   telefono, dove funziona (`foto/g-390-05-conta.png`). Sicurezza: alta.

4. **Importante: la scena di «Rivedi la scrittura», a riposo, mostra la frase tagliata all'inizio.** A 1440 si legge «i! Scrivo invece
   di parlare, ma vi seguo benissimo.» (`foto/g-1440-03-achi.png`). A 390 si legge «arlare, ma vi seguo benissimo.»
   (`foto/g-390-04-achi.png`). È il campo di una riga che scorre, come nell'app. Ma da ferma, ed è come la vede chi arriva dopo la
   scrittura, sembra un errore di impaginazione: la frase comincia con un «i!» spezzato. Il riquadro ha poi una fascia vuota sotto il
   campo, dove durante la scrittura compaiono le proposte (`foto/g-1440-11-rivedi-meta.png`). Correzione: una sfumatura sul bordo
   d'inizio del campo, perché si capisca che il testo è scorso, oppure la scrittura finita che torna all'inizio della frase. Sicurezza:
   media.

### Può aspettare

5. **Minore: due frasi vicine si contraddicono a chi legge in fretta.** «La tua voce, se vuoi. Da una registrazione…» e, subito sotto,
   «Ciò che dici resta tuo… niente registrazioni». Il senso (nessuno registra ciò che dici) si capisce rileggendo. Il testo è deciso: lo
   segnalo al proprietario, senza riscriverlo. Sicurezza: media.

6. **Minore, da decidere al proprietario: «Per poco, dopo un intervento o un'infiammazione».** Non nomina una malattia né una cura, ed è
   nel testo deciso della ricerca. Però «intervento» e «infiammazione» sono le sole parole di contesto sanitario della pagina. Non
   propongo di nominare altro; dico solo che è la frase più vicina al limite. Le immagini rispettano la regola: partecipanti generici,
   nessun segno clinico. Sicurezza che sia un problema: bassa.

7. **Minore: il primo schermo è molto vicino a quello della home.** Hanno la stessa frase nella bolla («Sono d'accordo con Paola…»), la
   stessa riunione e la stessa impaginazione (`coppie/primo-perche-home-ab.jpg` e `-ba.jpg`, giudizio uguale nei due versi). Chi arriva
   dalla home riconosce la stessa foto. La differenza sta nei due comandi e nel racconto dell'arrivo, che però è buono: si vede il posto
   vuoto e tratteggiato, il tuo riquadro fuori, poi dentro. Una frase diversa nella bolla, che non fa parte dei testi decisi, basterebbe
   a distinguerle. Sicurezza: media.

8. **Minore: in «Che cosa conta» a 1440 i cambi di scena sono piccoli rispetto alla scena.** «Alla pari» accende una pillola, «Resta
   tuo» un alone attorno al computer quasi invisibile sul chiaro (`foto/g-1440-12-conta-tuo.png` contro `g-1440-13-conta-pari.png`).
   Misura del cambio: 300–565 ms, metà salto e metà sfumatura, sul 4–5% dello schermo (`misure/conta-clic-1440`). Sicurezza: media.

9. **Minore: la pillola «Sono d'a…» tagliata di netto sul bordo della fila delle frasi pronte** (`foto/g-1440-04-conta.png`). Va bene
   che la fila scorra, ma senza una sfumatura sembra un taglio.

10. **Minore, da verificare sul dispositivo del proprietario: «Con Kalliope» premuto, a 390×844 con densità 3, mostra un rettangolo dai
    bordi netti dentro la pillola** (`foto/g-390-02-bottone.png`, `-02b`). Non lo copre niente: nessun elemento sopra e nessun filtro.
    Probabilmente è il disegno in software di questa macchina. Sicurezza: bassa.

## La scheda della pagina intera

**Primo schermo: si capisce in pochi secondi perché Kalliope esiste?** Sì. Il titolo «In chiamata, chi non parla resta fuori.» e la scena
dicono la stessa cosa. All'arrivo la riunione si compone in 2,2 s (`misure/arrivo-1440/tratto-1.jpg`). Si vede lo stato «in chat»: il tuo
posto vuoto e tratteggiato, il tuo riquadro fuori, la frase tratteggiata. Poi, da sola, la scena passa a «Con Kalliope» (2,3 s, il 70%
sfuma). Le parole si accendono in 6,2 s e le onde partono da «Tu» verso gli altri (`misure/con-kalliope-1440`). La riga «Oggi: versione
1.0, solo per Linux… Non ancora provata in una riunione vera» resta, come nella home. Il comando principale sta intero anche a 375×667,
dove al telefono basso passa sopra la scena (`foto/g-375x667-01.png`).

**Ogni tratto: serve, è diverso, si muove per capire?**

| Tratto | Serve | Diverso dagli altri | Movimento e prova della rimozione |
|---|---|---|---|
| Primo schermo, fuori e dentro | sì | è il quadro della home con un racconto in più (problema 7) | racconta il passaggio fuori → dentro; togliendolo si perde il significato |
| «Perché esiste», le corsie dei turni | sì | sì: un linguaggio nuovo (corsie, tratteggio mentre scrivi, «Invio») | parte una volta all'entrata, 5,1 s, poi si ferma (`misure/corsie-1440`); togliendolo si perde il «quando lo vuoi tu» |
| «A chi serve», la finestra che scrive | sì | sì | la scrittura al passo di una persona, con le proposte (`g-1440-11-rivedi-meta.png`); togliendola si perde «va scritta»; il riposo è difettoso (problema 4) |
| «Che cosa conta», quattro didascalie di una scena | sì | sì, l'unica scena chiara | lo stato segue lo scorrimento e la pressione; il significato si perde solo in parte, perché i cambi sono piccoli (problema 8) e a 761–1180 px invisibili (problema 3) |
| «Provarlo costa poco», chiusura | sì | riprende la riunione in fila | ferma; va bene per una chiusura |

Niente si muove senza motivo e niente gira in continuazione: a riposo l'unica animazione è il cursore della finestra che lampeggia. Fra i
tratti c'è un cambio di scena (notte, stanza, chiara, stanza, notte), non una fascia vuota: non è una vetrina di sezioni impilate.

**Movimento (D).**
- **D1**: l'arrivo descritto sopra.
- **D2**: rispondono i due comandi (in chat: 0,83 s, il 56% sfuma), «Rivedi» (circa 10 s di scrittura), i punti (0,3–0,57 s), «Copia»
  (risposta istantanea in una riga, `misure/copia-1440`).
- **D5 e D8**, entrata e uscita del riquadro e della bolla: con le misure, ma la sensazione a velocità vera la deve guardare il
  proprietario. Le onde da ferme sembrano archi che tagliano i riquadri (`g-1440-arrivo.png`).
- **D6**: il momento che resta è il riquadro che rientra al suo posto mentre la frase si accende.
- **D7**: il tratteggio come «non ancora detto» lega marchio, chat, posto vuoto e corsia. È la lingua del sistema.
- **D9**: tastiera e mouse fanno le stesse cose. Il Tab arriva ai comandi con il doppio anello (`g-1440-10-tab1.png`), Invio fa ripartire
  la scrittura e lascia il fuoco sul pulsante.

**Coerenza con il sito.** Stesso mondo: grafite, menta, le tinte di Paola, Luca e Anna, la barra, i titoli, le scene arrotondate, il piede.
Al telefono il «Menu» c'è. Nessun pezzo sembra venire da un altro sito. Default (parte E): pillole e fondi alternati vengono dal sistema
approvato; non ci sono schede uguali in fila, numeri 01/02 o spunte.

**Onestà, contro README e CHANGELOG 1.0.** Le frasi pronte (0.8), le parole proposte (1.0), la voce da una registrazione registrata o
importata (0.9), tutto sul computer, niente account: ci sono. «Non serve che gli altri installino niente»: vero, è un microfono. Nessuna
promessa che la 1.0 non mantiene. «Kalliope non fa per tutti» e «Non ancora provata in una riunione vera» sono le frasi più oneste del
sito.

**Regolamento.** Nessuna condizione o cura nominata: l'avvertenza nuova in chiusura è quella decisa. Vedi i punti 5 e 6.

**Il percorso di una persona.**
- **Con la tastiera**: va.
- **Al telefono**: la scena di «Che cosa conta» appiccicata in fondo occupa il 17% dello schermo (22% a 667 px di altezza) e scorre sopra
  i punti. Funziona: il punto che si legge sta sopra (`g-390-06-conta-coperta.png`, `g-390-07-conta-promessa.png`).
- **Senza JavaScript**: la pagina è intera, nello stato «Con Kalliope», senza i comandi (`foto/g-nojs-primo-1440.png`).
- **Senza i fogli di stile**: si legge tutta, nell'ordine giusto (`foto/g-senza-css-1440.png`).
- **Errori**: nessuno in console.
- **Scorrimento orizzontale**: nessuno, a ogni misura provata.

**Il sistema.** I componenti nuovi sono in `design-system/componenti/` e i token nuovi in `token.css`; il catalogo ha la sezione sua. Non
ho rifatto `controlla-sorgenti.mjs` né aperto il catalogo: mi fido degli esiti del costruttore (`h7-*`), ed è un limite di questo
giudizio.

**Primo schermo scelto.** Per questa pagina il proprietario non ha ancora scelto un primo schermo. Per le pagine approvate ho rifatto
`confronta-scelta.mjs` della home e di «stato» contro `HEAD`. Le uniche differenze sono la voce di menu nuova e la mancanza del selettore
delle lingue, cioè il punto 1. Non c'è nessun peggioramento.

## Pareri sulle scelte «da confermare alla direzione»

1. **Bolla larga come la riunione in «Con Kalliope»: sì.** È come nella home ed è più ordinata. L'allargamento durante il volo, con il
   testo che va a capo una volta, lo deve guardare il proprietario a velocità vera.
2. **Impulso ripetuto tre volte in «Nessuna promessa»: sì, con poca convinzione.** Si ferma da solo, quindi non stanca. Ma un impulso
   che va da Paola al computer non spiega «non ascolta, non trascrive». Il proprietario guardi `c1-conta-promessa-1440.mp4`.
3. **Risposta di «Copia» portata in vista: sì.** È un piccolo scorrimento causato da un gesto della persona. A 1440 la risposta compare
   sotto il pulsante senza spostare niente (`g-1440-08-copia.png`).
4. **Barra che lascia andare nome, freccia e logo: sì.** A 390 la pillola «La tua voce» sta intera (`g-390-05-conta.png`).
5. **Riunione più bassa di 100 px fra 1181 e 1310 px: non basta.** Restano il salto dei comandi (34–136 px) e gli 8 px fuori a
   1181×720 (problema 2).
6. **Scena di «Che cosa conta» sotto i punti, sotto i 1181 px: no, da correggere** (problema 3).
7. **Bolla «in chat» a 1181 px su sette righe: no.** A me risulta su otto. È una colonna stretta e alta, ed è la causa del problema 2
   (`g-1181-in-chat.png`).
8. **Punti non in scena al 55%: sì.** Nelle foto a 1440 e a 390 si leggono, e la differenza con il punto in scena orienta. Il contrasto,
   2,9–3,2:1, non è un criterio di questo progetto.

## Correzioni chieste, in ordine

| # | Correzione | Quando | Sicurezza |
|---|---|---|---|
| 1 | Traduzioni Codex delle 54 voci, prima della pubblicazione | prima di pubblicare | alta |
| 2 | Stessa altezza della riga della bolla nei due stati, o bolla «in chat» più larga, a 1181–1400 px | prima di pubblicare | alta (difetto), media (rimedio) |
| 3 | Scena di «Che cosa conta» visibile quando si preme un punto a 761–1180 px (appiccicata come al telefono) | prima di pubblicare | alta |
| 4 | Scrittura finita che non comincia con un frammento («i!», «arlare») | prima di pubblicare | media |
| 5–10 | Frasi da guardare (5, 6), primo schermo meno uguale alla home (7), cambi di scena più visibili (8), sfumatura della fila (9), pillola a densità 3 (10) | può aspettare | bassa–media |

Ordine fra le opere: ne ho giudicata una sola, quindi non c'è un ordine dalla più forte alla più debole. Accanto alle pagine approvate
regge il confronto. È la pagina interna con più idea della direzione 2 (le corsie e il «fuori e dentro»), e solo il primo schermo è troppo
vicino alla home.

## Movimenti da guardare a velocità vera (proprietario)

| Movimento | Video | Misura |
|---|---|---|
| Arrivo a 1440 | `giudice/video/arrivo-1440.mp4` | 2,2 s per comporre la scena; 2,3 s per passare a «Con Kalliope» (il 70% sfuma); 6,2 s di parole e onde |
| Arrivo a 390 | `giudice/video/arrivo-390.mp4` | 2,2 s + 2,3 s + 6,0 s |
| «In chat» | `giudice/video/in-chat-1440.mp4` | 0,83 s; il 56% sfuma, il 26% salta |
| «Con Kalliope» | `giudice/video/con-kalliope-1440.mp4` | 2,3 s + 6,2 s |
| Corsie | `giudice/video/corsie-1440.mp4` | 5,1 s, una volta |
| Punti di «Che cosa conta» | `giudice/video/conta-clic-1440.mp4` | 0,3–0,57 s |

Per il confronto: l'accendersi delle parole nella home è lo stesso gesto, con la stessa durata a vista. Non ho rimisurato i riferimenti
Webby.

**Esito: pubblicabile dopo piccole correzioni** (le 2, 3 e 4), e solo dopo le traduzioni di Codex, altrimenti il sito perde 29 lingue.
