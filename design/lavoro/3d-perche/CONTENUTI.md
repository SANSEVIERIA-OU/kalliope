# «Perché Kalliope» · che cosa dice la pagina (incarico 3d, 1/12/2026)

La fonte dei testi è una sola: `design/lavoro/ricerca/scopo-e-dispositivo-medico.md`, «I testi proposti (strada A)», scelta del
proprietario del 1/12/2026 (`CLAUDE.md`, voce «#38»). I testi sono usati come sono; l'incarico permette di dividerli fra i tratti,
accorciare un titolo o aggiungerne uno che manca, non di aggiungere fatti, condizioni, promesse o numeri. Accanto a ogni voce: il
tratto, la chiave `data-t` e che cosa è cambiato (niente, se non è scritto).

Tratti: **P** primo schermo · **T1** «Perché esiste Kalliope» (notte) · **T2** «A chi serve» (stanza) · **T3** «Che cosa conta per
noi» (chiara) · **C** chiusura (stanza con la luce grande) · **piede**.

## I testi della ricerca, frase per frase

| # | Frase della ricerca | Tratto | Chiave | Note |
|---|---|---|---|---|
| 1 | «Ci sono persone che hanno molto da dire e non possono dirlo con la voce, o la usano con fatica.» | T1 | `pk.perche.chi` | |
| 2 | «Per poco tempo o per sempre.» | T1 | `pk.perche.chi` | stesso paragrafo della 1 |
| 3 | «In una videochiamata chi non parla resta fuori: scrive in chat, e la chat la legge chi se ne accorge.» | P | `pk.apertura.titolo` + `pk.apertura.presentazione` | divisa: la prima metà è il titolo («In chiamata, chi non parla resta fuori.»: «una video-» tolto perché «In videochiamata,» non sta in una riga del titolo e lasciava «In» da solo), la seconda apre la presentazione («Scrive in chat, e la chat la legge chi se ne accorge.») |
| 4 | «Kalliope fa entrare nella chiamata ciò che scrivi, con una voce.» | P | `pk.apertura.presentazione` | seconda frase della presentazione |
| 5 | «Per Zoom, Teams o Meet è un microfono come gli altri: scrivi, premi Invio, e tutti sentono la frase nel momento in cui la vuoi dire.» | T1 | `pk.perche.microfono` | |
| 6 | «Non serve che gli altri installino niente.» | T1 | `pk.perche.microfono` | |
| 7 | «A chi non può parlare o fa fatica, per qualunque motivo, e scrive al computer.» | T2 | `pk.chi.1` | |
| 8 | «A chi vuole intervenire in riunione senza chiedere a qualcuno di leggere al suo posto.» | T2 | `pk.chi.2` | |
| 9 | «Alle persone accanto, in famiglia o al lavoro, che cercano un modo semplice per lasciare la parola a chi non può usare la voce.» | T2 | `pk.chi.3` | |
| 10 | «Kalliope non fa per tutti.» | T2 | `pk.chi.non.titolo` | titolo della seconda metà del tratto |
| 11 | «Chi fa fatica anche a scrivere può trovarlo lento, anche con le parole proposte; allora può servire con qualcuno accanto, o non servire.» | T2 | `pk.chi.non.testo` | |
| 12 | «Provarlo costa poco: è gratuito e si toglie come si installa.» | C | `pk.chiusura.titolo` + `pk.chiusura.testo` | divisa: «Provarlo costa poco.» è il titolo della chiusura, «È gratuito e si toglie come si installa.» la frase sotto. Spostata da «A chi serve» alla chiusura, dove sta la decisione |
| 13 | «**Alla pari.** La frase arriva con una voce naturale, quando la scegli tu. Le frasi pronte servono a non restare indietro.» | T3 | `pk.conta.pari.*` | |
| 14 | «**La tua voce, se vuoi.** Da una registrazione, anche vecchia, Kalliope può parlare con la voce di chi lo usa.» | T3 | `pk.conta.voce.*` | |
| 15 | «**Ciò che dici resta tuo.** Tutto succede sul tuo computer: niente account, niente server, niente registrazioni.» | T3 | `pk.conta.tuo.*` | |
| 16 | «**Nessuna promessa in più.** Kalliope non ascolta, non trascrive e non interpreta: dice ciò che scrivi.» | T3 | `pk.conta.promessa.*` | |
| 17 | Avvertenza: «Kalliope è un programma di comunicazione per uso generale. Non è un dispositivo medico e non serve a diagnosticare, curare o riabilitare.» | C | `chiusura.avvertenza` | la chiave della home, già con questo testo (modifica di chi coordina, non ancora salvata) |

**Titoli.** «Perché esiste Kalliope» (T1, `pk.perche.titolo`), «A chi serve» (T2, `pk.chi.titolo`), «Che cosa conta per noi» (T3,
`pk.conta.titolo`) sono quelli della ricerca. Il titolo della pagina (`<title>`) è «Perché esiste Kalliope»; la voce di menu è «Perché
Kalliope» (`menu.perche`, dall'incarico).

## Testi che non vengono dalla ricerca (nomi di comandi, didascalie, etichette)

Nessuno dice un fatto nuovo; sono comandi, nomi o la descrizione di ciò che la ricostruzione mostra.

| Testo | Dove | Perché |
|---|---|---|
| «Scarica e installa», «Stato e limiti», «Installa», «Perché Kalliope» | P, C, barra, piede | chiavi esistenti (`cta.scarica`, `menu.*`) più la voce nuova `menu.perche` |
| «In chat» / «Con Kalliope» | P, i due comandi della scena | il gesto della pagina: la stessa frase nei due modi; nominano lo stato che mostrano |
| «Ricostruzione · la stessa frase, prima in chat, poi detta con Kalliope · partecipanti di esempio» | P, didascalia | come le altre pagine: la scena non passa per una riunione vera |
| «Tu · in chat», «Tu · microfono «Kalliope»», «Chat», «il tuo posto» | P, nella scena (nascosti ai lettori di schermo, che leggono l'etichetta della scena) | nomi dei riquadri, come nella home |
| «A chi serve, e a chi no» | P, collegamento al tratto T2 | il link nomina la destinazione (`scrittura.md`) |
| «Oggi: versione {{kalliope.version}}, solo per Linux…» | P, stato | chiave esistente della cornice (`apertura.stato-stabile`, `apertura.stato`) |
| Le corsie di T1: «Paola», «Luca», «Anna», «Tu · «Kalliope»», «Invio» | T1 | nomi della riunione e del tasto |
| La frase scritta nella finestra di T2 e nelle scene | P, T2, T3 | `frase.2` (Sono d'accordo con Paola…) e `frase.1`, le frasi vere delle registrazioni; le parole proposte di T2 sono parole di quella frase |
| «Giulia», «La tua voce», le frasi pronte della finestra in T3 | T3 | nomi della finestra; le frasi pronte sono frasi della home |
| «Copia l'indirizzo di questa pagina», «Copiato…», «Non riesco a copiarlo…» | C | chiavi esistenti di «non ancora» (`na.copia.*`): per le persone accanto, che la inoltrano |

## Che cosa dice la pagina, in relazione al prodotto di oggi (1.0) e a `design/progetto.md`

| Voce | Dove | Stato |
|---|---|---|
| Scrivi, Invio, la voce lo dice nella riunione (`progetto.md` §1.1, §1.3) | P, T1 | detta |
| È un microfono per qualunque app di riunione (§3, «Microfono virtuale»; §1.4 «non si integra con una app») | T1 | detta («un microfono come gli altri») |
| Alla pari, quando ha scritto (§1.3) | P, T1, T3 | detta e mostrata (il momento dell'Invio nelle corsie) |
| Le frasi pronte (1.0, #34) | T3 | detta (testo della ricerca); nella finestra disegnata la riga sopra la scrittura |
| Le parole proposte (1.0, #35) | T2 | detta solo come limite («anche con le parole proposte»); la finestra di T2 le mostra |
| La voce propria da una registrazione (0.3–0.9) | T3 | detta |
| Tutto sul computer, niente account (§3) | T3 | detta |
| Non ascolta e non trascrive (§1.4) | T3 | detta |
| Gratuito, si toglie come si installa | C | detta |
| Solo Linux, solo voce italiana | P (riga «Oggi:») | detta come nelle altre pagine; la finestra in 30 lingue è lasciata a «stato» e «installa» |
| Non è provato in una riunione vera | P (riga «Oggi:») | detta come nelle altre pagine |
| Le condizioni dell'elenco F1 di `progetto.md` §4.1 | — | **lasciate fuori**: decisione del proprietario del 1/12/2026 (strada A, `CLAUDE.md` «#38») |
| Chi c'è dietro (SANSEVIERIA OÜ) | piede | già nel piede |
| Prezzo e licenza | piede, C | già nel piede; «gratuito» in C |
| La compatibilità con Zoom, Teams, Meet come promessa | — | non detta: «un microfono come gli altri» descrive il modo, la riga «Oggi:» dice che in riunione non è provato |

## Lasciato fuori, con il motivo

- La parte della ricerca sul regolamento (fonti, strade B e C): è materiale per il proprietario, non per la pagina.
- Una testimonianza, un caso d'uso con un nome, un numero di persone: vietati dall'incarico (nessuna persona reale, nessun numero d'uso).
- Una sezione «Come funziona»: è la home e «In riunione»; qui solo ciò che serve a capire perché.
