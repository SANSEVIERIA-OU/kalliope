# Predizione del testo (#35) e cronologia organizzata (#36): ricerca

Ricerca del 1/12/2026: tre raccolte di fonti in parallelo (vibe-next:research, Haiku), il giudizio di chi coordina. Le fonti
sono quelle aperte dalle raccolte; quelle lette solo nei riassunti dei motori di ricerca sono segnate *(snippet)*.

## Che cosa dice lo stato dell'arte

### Predizione sul computer

- **Le tastiere libere usano dizionario, frequenze e n-grammi.** AOSP LatinIME e HeliBoard usano dizionari binari con le
  frequenze e i bigrammi (Apache 2.0 / GPL-3). Presage è un motore libero (GPL) con n-grammi, decadimento per recenza e
  «Dejavu», che ripete le sequenze già viste. Impara mentre predice
  (<http://presage.sourceforge.io/features/>). FlorisBoard nlp usa i trie con n-grammi
  (<https://github.com/florisboard/nlp>).
- **FUTO usa una rete piccola.** FUTO Keyboard affianca al dizionario un piccolo transformer, solo per l'inglese, e
  avverte che sui dispositivi deboli può essere lento (<https://docs.keyboard.futo.tech/print>). Il suo modello di contesto
  per lo swipe ha 1,5 milioni di parametri e occupa 6,25 MB (<https://huggingface.co/futo-org/swipe>). Per l'italiano non
  esiste un modello pronto.
- **Le AAC imparano da chi scrive.** Grid 2 impara mentre si scrive: tiene fino a ~25 000 parole e lascia cadere quelle
  inusate (<https://hub.smartboxaac.com/knowledgebase/prediction-in-the-grid-2/>). Proloquo4Text impara anche le frasi,
  con la possibilità di imparare solo le parole scritte giuste
  (<https://www.assistiveware.com/support/proloquo4text/basics/change-prediction-settings>). Lightkey toglie le parole
  imparate a richiesta (<https://www.lightkey.io/post/how-to-manage-your-vocabulary-using-lightkey>). Clicker propone
  anche parole che suonano simili a ciò che si è scritto
  (<https://www.cricksoft.com/clicker/features/word-processor/intelligent-word-prediction/>).
- **I tasti risparmiati (KSR) sono la misura che conta.**

  | Modello | Tasti risparmiati | Tempo per carattere | Memoria |
  |---|---|---|---|
  | n-gramma AAC (con cinque proposte) | 59,7 % | 0,1 ms | 488 MB compressi |
  | LLM da 331 M parametri, adattato | 65,0 % | 55–120 ms | — |
  | ByGPT5, 289 M | 64,5 % | ~12 ms | — |

  Il meglio dei modelli neurali guadagna 5,5 punti, con centinaia di volte il tempo per carattere
  (Gaines e Vertanen, EMNLP 2025 Findings, <https://arxiv.org/html/2501.10582v3>).

  - **Le frasi proprie valgono più del modello grande.** Personalizzare il modello con le frasi della persona dà +9,9 %
    relativo di tasti risparmiati (Adhikary e Vertanen, Interspeech 2023, <https://www.keithv.com/pub/personalization>).
    Adattare i parametri di un LLM, invece, porta «solo piccoli miglioramenti», e una perplessità più bassa non dà
    altrettanto meno fatica (Bahmani e Vertanen, NeurIPS 2026, <https://neurips.cc/virtual/2026/157943>).
  - **Ritrovare le frasi già dette risparmia di più.** Il recupero delle frasi già dette, guidato dal contesto, toglie dal
    50 al 96 % dei tasti in simulazione (Kristensson e altri, CHI 2020, riportato in
    <https://www.cam.ac.uk/research/news/ai-reduces-communication-gap-for-nonverbal-people-by-as-much-as-half>).
  - **Il modello grande non sta sul computer.** SpeakFaster (Google, LLM da 64 B nel cloud) arriva al 57 % in più di
    movimenti risparmiati, ma con 16 chip TPU e 600–850 ms per chiamata
    (<https://pmc.ncbi.nlm.nih.gov/articles/PMC11530652>). Non si può fare in locale.
- **I modelli piccoli su CPU sono troppo lenti per ogni tasto.** Qwen2.5-0.5B in 4 bit occupa 429 MB e genera ~32
  token/s su un Raspberry Pi 5 (<https://learn.arm.com/learning-paths/cross-platform/llm-decode-roofline/diagnose/>).
  Sono troppi millisecondi e troppa memoria per una proposta a ogni tasto su un computer vecchio.

### Errori di scrittura di chi la usa

- **Nell'afasia è sbagliata una parola su due.** Nell'afasia dopo un ictus il 49,7 % delle parole scritte sotto dettatura
  ha errori. Le parole con ciascun tipo di errore:

  | Errore | Parole |
  |---|---|
  | Omissioni | 21,9 % |
  | Sostituzioni | 17,3 % |
  | Doppie sbagliate | 12,4 % |
  | Inserzioni | 10,0 % |
  | Inversioni | 6,7 % |

  Le doppie sbagliate pesano molto anche in italiano. La lunghezza e la frequenza della parola contano
  (Johansson-Malmeling e altri, IJLCD 2021, <https://pmc.ncbi.nlm.nih.gov/articles/PMC7898650>). Nell'afasia progressiva
  molti errori sono «plausibili a orecchio» (<https://pmc.ncbi.nlm.nih.gov/articles/PMC2889229>). Studi italiani:
  Luzzatti 1998 *(snippet)*.
- **Le difficoltà motorie toccano il tasto vicino.** TrueKeys pesa la distanza di modifica con la distanza fra i tasti
  (Kane e Wobbrock, UIST 2007 *(snippet)*).
- **Gli algoritmi tolleranti agli errori sono maturi.**
  - SymSpell: delezioni simmetriche, MIT, crate `symspell` 0.5.2 del 22/03/2026
    (<https://github.com/wolfgarbe/SymSpell>, <https://docs.rs/crate/symspell/latest>).
  - Automi di Levenshtein (Schulz e Mihov 2002): crate `fst` 0.4.7, fermo al 2021.
  - `strsim` 0.11.1, fermo al 2024.

### Le parole italiane e le loro licenze

| Fonte | Licenza | Nota |
|---|---|---|
| Wikipedia italiana, dump del 1/11/2026 | CC BY-SA 4.0 | lingua scritta; i conteggi si fanno da noi, sempre aggiornabili |
| FrequencyWords (OpenSubtitles 2018) | CC BY-SA 4.0 (le liste) | lingua parlata dei sottotitoli; la licenza dei testi di partenza non è chiarita |
| wordfreq | CC BY-SA 4.0 | dati fermi al ~2021, «difficilmente sarà aggiornato» |
| Hunspell it_IT 5.1.1 | GPL-3 | dizionario ortografico; GPL nel pacchetto |
| Google Books Ngrams | CC BY 3.0 | file italiani non trovati |
| UD ISDT, PAISÀ | CC BY-NC-SA | non commerciale: da escludere |
| SUBTLEX-IT, itWaC, CoLFIS | sconosciuta | da escludere finché non si sa |

Nessuna raccolta libera di bigrammi italiani pronta: i bigrammi si contano da noi (Wikipedia, sottotitoli).

### Cronologia e frasi da ritrovare

- **Le app di oggi.**
  - Proloquo4Text tiene la cronologia 7 giorni, con la ricerca
    (<https://www.assistiveware.com/support/proloquo4text/basics/the-quick-blocks>), e predice le frasi intere dall'uso.
  - Apple Live Speech ha solo le «frasi preferite» da aggiungere e togliere a mano (<https://support.apple.com/en-gb/105018>).
  - Grid 3 propone le frasi già dette secondo il contesto (Chat History, brevettato,
    <https://www.bridges-canada.com/blogs/bridges-news/117102787-grid-3s-chat-history-feature-awarded-patent>).
  - ClaroCom mostra le frasi previste in una riga sopra la tastiera (<https://apps.apple.com/app/id903818521>).
- **Le persone ripetono le stesse frasi.** Chi usa la sintesi vocale ripete molte delle stesse frasi (Kristensson 2020,
  sopra). Nessuno studio trovato confronta recenza e frequenza per le frasi AAC.
- **Gli algoritmi per ordinare i risultati sono noti.**
  - «Frecency» di Firefox: decadimento esponenziale, metà peso ogni 30 giorni
    (<https://firefox-source-docs.mozilla.org/browser/urlbar/ranking.html>).
  - zoxide: +1 a ogni uso; ×4 nell'ultima ora, ×2 nel giorno, ÷2 nella settimana, ÷4 oltre; invecchiamento con un tetto
    (<https://github.com/ajeetdsouza/zoxide/wiki/Algorithm>).
  - fzf: corrispondenza sparsa con premi ai confini di parola e alle lettere consecutive
    (<https://github.com/junegunn/fzf/blob/master/src/algo/algo.go>).

## Le strade

### Predizione (#35)

**A. Lessico, n-grammi, frasi proprie e tolleranza agli errori**, tutto nostro, in Rust.
- Il lessico italiano con le frequenze e i bigrammi, contati da noi da fonti CC BY-SA.
- Le parole e le frasi della persona, prese dalla cronologia, pesano di più e imparano a ogni frase detta.
- La ricerca tollera gli errori: distanza pesata per i tasti vicini, le omissioni, le doppie e le inversioni, più
  poche regole d'italiano «a orecchio» (h, qu/cu, gli/li, accenti).
- Costa pochi MB e meno di un millisecondo, e funziona ovunque. Il limite: non capisce il senso della frase oltre due
  o tre parole.

**B. Un piccolo modello neurale** dentro ONNX Runtime, che è già nel programma.
- Guadagna ~5 punti di tasti risparmiati rispetto all'n-gramma, nelle misure inglesi.
- Costa 10–100 ms per tasto e da decine a centinaia di MB.
- Per l'italiano non esiste un modello piccolo pronto con licenza chiara: andrebbe addestrato da noi.
- Sui computer vecchi non sta nei «pochi millisecondi» chiesti da #35.

**Smontare A, la preferita.** Il guadagno di B è reale, ma piccolo, e costa molto. Contro le frasi proprie (+9,9 %) e il
recupero delle frasi intere (50–96 %), il modello grande pesa poco proprio per chi ripete le sue frasi. La debolezza
vera di A è il lessico: se mancano le parole del parlato, sbaglia le proposte. Va misurato, non creduto. Per questo la
proposta è misurare A e B sulle stesse frasi prima di costruire.

### Cronologia (#36)

**C. Una ricerca sola per le frasi già dette**, che è anche la predizione delle frasi intere.
- Mentre si scrive, le frasi già dette che corrispondono (corrispondenza sparsa e tollerante) compaiono sopra la
  scrittura, ordinate per uso e recenza (alla zoxide).
- La stessa ricerca, aperta da un tasto, sfoglia tutta la cronologia.
- Tenere una frase per sempre vuol dire farne una frase pronta (#34), che esiste già: niente secondo concetto.
- Le prime dieci restano su Alt+numero; le altre si trovano con la ricerca.
- Togliere una frase, svuotare tutto.

**D. Una cronologia a parte, con preferiti e ricerca**, come Proloquo4Text: un pannello con le schede «Recenti»,
«Più usate» e «Preferite». È più familiare, ma aggiunge un concetto (preferite contro frasi pronte) e un posto in più da
aprire, mentre la finestra deve restare semplice accanto alle frasi pronte.

**Smontare C, la preferita.** Se le frasi pronte diventano le «preferite», crescono oltre dieci, e la riga di #34 non le
mostra tutte. Bisogna vedere se la ricerca basta a ritrovarle, o se serve un elenco da sfogliare. Lo dice la direzione
resa, che si mostra al proprietario prima di costruire.

## Che cosa si propone

1. **Banco di misura, senza interfaccia.**
   - Lessico e bigrammi italiani da Wikipedia (dump del 1/11/2026) e dalle liste dei sottotitoli.
   - Le strade A e B, più il recupero delle frasi intere.
   - Le misure: tasti risparmiati su frasi italiane parlate, scritte giuste e con gli errori dell'afasia simulati
     (le proporzioni qui sopra), con i tempi e la memoria.
2. **Due direzioni rese** per la riga delle proposte e la ricerca nella cronologia, accanto alle frasi pronte: il
   proprietario sceglie.
3. **Costruzione, prove, personas, traduzioni con Codex, release.**

Da decidere col proprietario: i dati CC BY-SA (citazione e stessa licenza per il file del lessico, come la citazione del
modello di Kyutai).

## Aggiunta del 1/12/2026: il meglio deterministico di oggi

Il proprietario: «Dev'essere qualcosa in locale e deterministico, non voglio occupare ram per un modello LLM». La strada B
cade. Una seconda ricerca (due raccolte, Haiku) cerca che cosa c'è di meglio senza reti neurali.

### Modello del linguaggio

- **Kneser-Ney modificato con la potatura a entropia.** Il Kneser-Ney modificato resta il riferimento per gli n-grammi.
  La potatura a entropia di Stolcke porta un modello al 26 % della sua dimensione senza perdite
  (<https://arxiv.org/abs/cs/0006025>). Nelle misure AAC il modello potato perde pochissimo: 59,7–60,5 % di tasti
  risparmiati contro 30 GB non potati (<https://arxiv.org/html/2501.10582v3>).
- **Memorizzazione compatta.** I trie con la codifica Elias-Fano occupano ~1,75–2,4 byte per n-gramma e rispondono in
  ~0,4 µs (Pibiri e Venturini, TOIS 2019, <https://arxiv.org/abs/1806.09447>; `tongrams`, MIT, porting in Rust
  `tongrams-rs`).
- **Un modello per la persona, mescolato a quello fisso.** Un modello che si adatta (PPM o cache) mescolato a quello di
  sfondo guadagna +9,9 % relativo di tasti risparmiati (<https://www.keithv.com/pub/personalization>). Le cache classiche
  tolgono l'8–23 % di perplessità.
- **Lettere e parole insieme.** Un modello per lettere e uno per parole, insieme, servono alla tolleranza agli errori e
  alle lingue senza spazi o con molte forme (VelociTap: 12-gramma di lettere più 4-gramma di parole *(snippet)*).
- **infini-gram e infini-gram mini** (2024–2025) sono deterministici ma pensati per corpora di trilioni di parole: non
  servono qui.

### Correzione degli errori

- **Canale rumoroso.** Un modello degli errori (modifiche di sottostringhe, Brill e Moore 2000; pronuncia, Toutanova e
  Moore 2002) moltiplicato per il modello del linguaggio, cercato fra le prime k proposte su un trie mentre si scrive
  (Duan e Hsu, WWW 2011,
  <https://www.microsoft.com/en-us/research/publication/online-spelling-correction-for-query-completion/>; Chaudhuri e
  Kaushik, SIGMOD 2009).
- **Candidati veloci.** SymSpell o automi di Levenshtein sopra un FST. Con candidati SymSpell e regole, Adobe sta sotto
  1 ms con 82–85 % di correzioni giuste, contro il 30–60 % di Aspell (<https://arxiv.org/html/2305.01082v2>; lì ordina i
  candidati una rete minuscola, qui li ordinerebbe il modello del linguaggio).
- **Tasti vicini e regole per lingua.** I pesi dei tasti vicini (TrueKeys: 62,6 % delle parole sbagliate corrette da
  sole *(snippet)*) e le regole proprie di ogni lingua (pinyin n/ng, h/f, n/l; doppie e h in italiano).

### Che cosa cambia nella proposta

La strada A diventa il «canale rumoroso» con questi pezzi:
- un modello di sfondo Kneser-Ney, potato e memorizzato in modo compatto, per ogni lingua;
- un modello della persona che si adatta, mescolato allo sfondo;
- un modello degli errori: omissioni, doppie, inversioni, tasti vicini e regole della lingua.

Tutto è deterministico, con pochi MB per la lingua attiva. Il banco confronta le varianti: solo parole contro parole più
lettere, con o senza la persona, con o senza il modello degli errori. Per il cinese scrive già il metodo d'immissione del
sistema (pinyin): lì servono solo le frasi intere ritrovate.
