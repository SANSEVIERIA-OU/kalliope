# Le parole proposte mentre si scrive: il banco (#35, 1/12/2026)

La ricerca (`design/lavoro/ricerca/predizione-cronologia.md`) ha scelto il metodo: tutto in locale, deterministico, senza
modelli neurali in memoria (proprietario, 1/12/2026: «Dev'essere qualcosa in locale e deterministico, non voglio occupare
ram per un modello LLM»). Qui le misure che dicono quali pezzi del metodo valgono, e quanto.

Il codice è `crates/predict` (nessuna dipendenza), il banco `crates/predict/examples/banco.rs`:

    cargo run --release -p kalliope-predict --example banco -- ita_sentences.tsv

## Come si misura

- **Dati.** Le frasi italiane di Tatoeba (CC BY 2.0 FR, esportazione del 1/12/2026, 996 358 frasi). Una frase su cinquanta
  (per numero) resta fuori dal conteggio; fra quelle, 1000 frasi fisse di 3–15 parole che non compaiono tali e quali fra le
  frasi contate sono le frasi da scrivere.
- **Chi scrive.** Una persona simulata scrive ogni frase lettera per lettera; dopo ogni lettera guarda le **3 parole
  proposte** e, se c'è quella che vuole, la sceglie con un tasto (la parola e lo spazio dopo). Si contano i tasti premuti
  contro le lettere della frase: **tasti risparmiati** (in inglese KSR, la misura usuale della letteratura).
- **Errori.** Nella seconda tabella di ogni prova il 30 % delle parole è scritto con un errore, nelle proporzioni misurate
  sulle persone con afasia (Johansson-Malmeling 2021: sostituzioni, omissioni, inserzioni, scambi, accenti). **Parole
  giuste** dice quante parole della frase finita sono quelle volute, cioè quanto la proposta ripara l'errore.
- **La persona che ripete.** Chi usa Kalliope ripete le sue frasi: 600 frasi pescate da 150 frasi sue con una legge di Zipf
  (poche spesso, molte di rado), con il modello della persona che impara da ciò che dice.
- **Deterministico.** Errori e frasi vengono da un generatore con seme fisso: ogni giro dà gli stessi numeri.

## I risultati

Esiti completi in `esiti/parole.md` (peso della persona 0,3 e mezza strada a 500 parole, i valori scelti).

| Che cosa propone | Frasi nuove | Frasi nuove, 30 % di errori (parole giuste) | La persona che ripete |
|---|---|---|---|
| le parole più comuni che cominciano così | 36,0 % | 33,5 % (90,9 %) | — |
| + le due parole prima (trigramma, Kneser-Ney modificato) | **60,1 %** | 58,8 % (97,0 %) | 61,5 % |
| + gli errori accettati (distanza pesata dai tasti vicini, accenti, doppie) | 59,2 % | **58,8 % (99,4 %)** | 61,5 % |
| + le parole della persona | 58,5 % | 58,1 % (99,3 %) | **74,9 %** |
| + le sue frasi passate offerte intere | — | — | **89,5 %** |

- **Il contesto vale più di tutto il resto**: da 36 a 60 %. È quello che fanno le tastiere dei telefoni senza rete neurale.
- **Accettare gli errori costa un punto** sulle frasi scritte giuste e **ripara quasi tutte le parole sbagliate**: dal 97,0 al
  99,4 % di parole giuste.
- **Le parole della persona** costano poco su frasi che non sono sue (−0,7) e valgono **+13 punti** su quelle che ripete;
  le sue frasi intere ne aggiungono altri 15.
- **Tempi**: 1–2 ms per proposta in media, il caso più lento 8–13 ms, su questa macchina.

### Il peso delle parole della persona

Frasi nuove / frasi nuove con errori / la persona che ripete / con errori (`esiti/peso-*.md`):

| Peso massimo, mezza strada | | | | |
|---|---|---|---|---|
| 0,5, 200 parole | 57,5 % | 57,1 % | 75,7 % | 75,6 % |
| **0,3, 500 parole** | 58,5 % | 58,1 % | 74,9 % | 74,8 % |
| 0,2, 1000 parole | 58,8 % | 58,4 % | 73,2 % | 73,1 % |
| 0,4, 2000 parole | 58,5 % | 58,1 % | 74,3 % | 74,2 % |

0,3 e 500 è il compromesso: perde meno di un punto contro il migliore in entrambe le prove.

### Un modello di lettere invece che di parole

Il modello di lettere (Witten-Bell, alla PPM, come nei programmi di comunicazione aumentativa) prevede la parola lettera
dopo lettera e sa proporre anche parole mai viste (`esiti/lettere-*.md`):

| Ordine | Frasi nuove | Con errori | La persona che ripete | Tempo per proposta |
|---|---|---|---|---|
| 6 | 46,8 % | 46,4 % | 45,3 % | 3,5 ms |
| 10, 1500 candidati | 56,0 % | 55,7 % | 68,3 % | 7,6 ms |

Le parole vincono ovunque, e costano meno.

### Con la Wikipedia

La Wikipedia italiana (CC BY-SA 4.0, dump del 1/11/2026, i primi 3 milioni di frasi, `scripts/wiki_frasi.py`):

| Dati | Frasi nuove | Con errori (parole giuste) | Parole | Tempo per proposta |
|---|---|---|---|---|
| solo Tatoeba | 59,2 % | 58,8 % (99,4 %) | 48 000 | ~1 ms |
| Tatoeba e Wikipedia contate insieme | 56,2 % | 55,8 % (99,1 %) | 403 000 | ~10 ms |
| Tatoeba mescolata con la Wikipedia al 15 % | 59,4 % | 59,1 % (99,4 %) | 393 000 in più | ~10 ms |
| idem, della Wikipedia solo le parole viste almeno 20 volte | **59,4 %** | **59,0 % (99,4 %)** | 93 000 in più | **~4 ms** |
| idem, almeno 100 volte | 59,2 % | 58,9 % (99,4 %) | 35 000 in più | ~2,5 ms |
| solo Wikipedia | 39,7 % | 39,2 % (96,8 %) | 393 000 | ~11 ms |

**Per le proposte conta la lingua parlata**: la Wikipedia da sola risparmia 20 punti in meno, e contata insieme alle frasi di
conversazione le peggiora. Mescolata con un peso piccolo e ridotta alle parole viste almeno 20 volte tiene lo stesso guadagno con un quarto delle
parole e un tempo che resta sotto i 5 ms: porta le parole meno comuni (nomi, luoghi, termini) che le frasi di conversazione
non hanno.

### Con le frasi di Common Voice

Le frasi da leggere di Common Voice (CC0, `common-voice/common-voice`, `server/data/it`, 1 000 208 frasi) sono in gran parte
prese dalla Wikipedia, e lo si vede (`esiti/miscela-common-voice.md`): da sole 39,2 % (38,7 % con errori), mescolate al 15 %
59,3 % (58,9 %). Non aggiungono niente alla Wikipedia.

### Una lingua con poche frasi di conversazione

Per maltese, irlandese, urdu, sloveno, estone, croato e le altre lingue in cui Tatoeba ha poche migliaia di frasi, la stessa
prova con una frase di Tatoeba su 199 (4853 frasi, 2076 parole), mescolata con la Wikipedia ridotta
(`esiti/lingua-piccola.md`):

| Peso della Wikipedia | Frasi nuove | Con errori (parole giuste) |
|---|---|---|
| 0 (solo le poche frasi) | 40,1 % | 39,8 % (97,7 %) |
| 0,15 | 47,1 % | 46,7 % (98,3 %) |
| **0,3** | 47,7 % | 47,3 % (98,3 %) |
| **0,5** | **47,8 %** | **47,3 % (98,4 %)** |
| 0,8 | 46,4 % | 46,0 % (98,2 %) |

Con poche frasi la Wikipedia conta di più: il peso giusto sale da 0,15 a 0,3–0,5, e il risultato (circa 48 %) sta fra la sola
Wikipedia (40 %) e una lingua con tante frasi (59 %). Le parole e le frasi della persona valgono in ogni lingua.

## Che cosa ne segue per le 30 lingue

- **I dati.** Per ogni lingua le frasi di Tatoeba (CC BY 2.0 FR) mescolate con la Wikipedia della lingua (CC BY-SA 4.0)
  ridotta alle parole viste almeno 20 volte; peso 0,15 dove Tatoeba ha molte frasi, 0,4 dove ne ha poche. Le tabelle si
  ridistribuiscono citando le due fonti, e quelle ricavate dalla Wikipedia restano CC BY-SA.
- **Fonti scartate.** OpenSubtitles: OPUS non dichiara una licenza per il testo dei sottotitoli. Common Voice: niente di più
  della Wikipedia. Leipzig: non commerciale. Web 1T: solo ricerca. Reddit: vietato senza contratto. I corpora del web (OSCAR,
  FineWeb-2, MADLAD): il testo non è di chi li distribuisce.
- **In memoria una sola lingua**, quella delle proposte (la lingua della finestra, che si può cambiare).
