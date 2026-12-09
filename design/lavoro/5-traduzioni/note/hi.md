# Hindi (hi)

Ho usato l’hindi standard contemporaneo dell’India, in devanagari. Mi rivolgo a chi legge con आप e con imperativi cortesi come लिखें, चुनें e सुनें. Nei pulsanti il solo verbo basta. Nei testi informatici ho preferito parole d’uso comune come ऐप e फ़ाइल. I numeri usano le cifre 0–9 e il punto decimale.

## Glossario

| Italiano | Hindi |
| --- | --- |
| voce | आवाज़ |
| voce propria | अपनी आवाज़ |
| frase | वाक्य |
| riunione | मीटिंग |
| finestra | विंडो |
| microfono | माइक्रोफ़ोन |
| microfono virtuale | वर्चुअल माइक्रोफ़ोन |
| riga di stato | स्थिति वाली पंक्ति |
| registrazione | रिकॉर्डिंग |
| messaggio vocale | वॉइस मैसेज |
| tratto di una registrazione | रिकॉर्डिंग का हिस्सा |
| cronologia | इतिहास |
| pacchetto | पैकेज |
| cartella | फ़ोल्डर |
| impostazioni audio | ऑडियो सेटिंग |
| Ascolta | सुनें |
| Di' | बोलें |
| Ferma | रोकें |
| Ripeti | दोहराएँ |
| Altro | विकल्प |
| Crea la tua voce | अपनी आवाज़ बनाएँ |
| Pronta | तैयार |
| Preparo la voce | आवाज़ तैयार कर रही हूँ |
| Sto parlando | बोल रही हूँ |
| Nessuno ti sente | कॉल में आवाज़ नहीं जा रही |
| Manca il microfono | माइक्रोफ़ोन नहीं मिला |
| La voce non parte | आवाज़ शुरू नहीं हुई |
| Come si risolve | हल देखें |
| Senti anche tu la voce | खुद भी आवाज़ सुनें |

## Tastiera e voci

Enter, Esc, Tab, Ctrl e Alt+Space riprendono le scritte sui tasti. Per la dimensione del testo ho usato अ− e अ+. Per «Sempre in primo piano» ho usato हमेशा शीर्ष पर, la dicitura hindi di «Always on Top» nel catalogo GTK installato. Per il percorso di Zoom ho affiancato i nomi inglesi a quelli hindi, così chi ha i menu in inglese può seguire gli stessi passi.

I campioni e gli esempi di testo che Kalliope deve pronunciare rimangono in italiano, compresa la frase nella figura sulla privacy. Il breve brano di «Leggi ad alta voce» è in hindi perché lo legge la persona mentre registra la propria voce. Il programma parla solo italiano.

## Seconda lettura

Ho riletto le 529 voci del sito e le 175 del programma. Quando Kalliope parla di sé usa la prima persona femminile, come in बोल रही हूँ. Il pulsante लिखने पर लौटें riporta all’area di scrittura. Lo stato कॉल में आवाज़ नहीं जा रही spiega che l’audio non arriva alla chiamata. La guida riprende ora i messaggi effettivi sulle voci mancanti e sugli errori nel preparare la voce o nel dire una frase. La didascalia आवाज़ ने कहा: introduce le parole italiane della registrazione. Il dubbio sul vecchio esempio è risolto.

## Riscontro nei sei fogli

- In `hi_360x320_s1_scuro_1.png` la barra arriva a «100%» e il comando अ+ cade oltre il bordo destro. Ho accorciato और विकल्प in विकल्प per lasciare più spazio ai comandi di ingrandimento. Nella finestra normale ho ridotto इसे कैसे ठीक करें a हल देखें («vedi la soluzione»), così il pulsante lascia più spazio alla spiegazione del problema. Nelle scene compatte di questo foglio e di `hi_920x640_s1.75_scuro_1.png` si vede soltanto una parte della frase italiana in un fumetto su una riga. In `hi_920x640_s1_scuro_1.png` la stessa frase entra su più righe nella finestra intera.
- In `hi_360x320_s1_scuro_2.png`, scena `voce-1`, la premessa della scheda lasciava हैं da solo sulla seconda riga e il titolo mandava a capo il solo verbo करें. Ho usato अगर बोल सकते हैं e रिकॉर्ड करें. Ho accorciato anche la domanda iniziale in अपनी आवाज़ कैसे बनाएँ?, l’alternativa di importazione in पुरानी रिकॉर्डिंग चुनें e le istruzioni accanto al tasto di registrazione.
- Nelle scene `voce-2` e `voce-suggerimento` dello stesso foglio, il conteggio ripeteva «secondi» e l’ultima parola finiva sotto il bordo. Ora si legge, per esempio, «7.4 सेकंड · 6 बाकी». Ho snellito anche il brano da leggere al microfono, mantenendo le frasi su chi parla, le riunioni e le persone care. Il brano serve alla registrazione.
- In `hi_360x320_s1_scuro_2.png` e `hi_920x640_s1.75_scuro_2.png`, il campo del nome nelle scene `voce-3` e `voce-nome` è visibile solo in parte sopra la barra inferiore. Nei fotogrammi della registrazione restano fuori vista l’inizio del brano o parte dei comandi. In `hi_920x640_s1_scuro_2.png` al 100% il brano, il campo del nome e la casella del consenso sono leggibili nelle rispettive scene. Il programma prevede lo scorrimento dei passi e tiene il pulsante finale a fondo finestra quando lo spazio è ridotto.
- Nella scena `info` di `hi_360x320_s1_scuro_2.png` il titolo si interrompe dopo l’inizio di «dimostrazione». La parola intera si vede nei due fogli `hi_920x640_s1_scuro_2.png` e `hi_920x640_s1.75_scuro_2.png`. Il titolo arriva da `crates/app/src/vista.rs`, che aggiunge la parola italiana alla versione della demo.

Ho confrontato le larghezze delle diciture accorciate per la barra, la prima scheda e il conteggio con il carattere devanagari del progetto. Le foto documentano la versione precedente alle correzioni. La resa finale a 360×320 resta da verificare in una nuova acquisizione, in particolare per अ+. Nessun dubbio linguistico aperto.

## Applications menu

| Campo | Testo nel menu | Back-translation (English) |
| --- | --- | --- |
| GenericName | `वीडियो कॉल के लिए आवाज़` | Voice for video calls |
| Comment | `वीडियो कॉल में अपनी बात लिखकर सुनाएँ` | On video calls, type what you want to say so others can hear it |
| Keywords | `टेक्स्ट टू स्पीच;tts;आवाज़;बोलना;माइक्रोफ़ोन;वीडियो कॉल;संवर्धक और वैकल्पिक संचार;एएसी;aac;बोलने में दिक्कत;` | text to speech; TTS; voice; speak; microphone; video call; augmentative and alternative communication; AAC in Devanagari; AAC; difficulty speaking |

«आवाज़» e «माइक्रोफ़ोन» mantengono la grafia della finestra. «बोलने में दिक्कत» descrive una difficoltà con le parole della home.
Per la CAA ho incluso il nome esteso e la sigla sia in devanagari sia in caratteri latini. [Materiale didattico dell’IGNOU](https://egyankosh.ac.in/bitstream/123456789/119141/1/Unit-19.pdf)

Review: no change. «अपनी बात लिखकर सुनाएँ» riprende l’invito cortese della finestra a farsi sentire scrivendo. «बोलने में दिक्कत» usa le parole della home e le grafie «एएसी» e «aac» consentono di cercare la sigla nelle due scritture.

## Personal voices (#30)

«आवाज़ हटाएँ» conferma la rimozione. «पाई» mantiene il femminile di Kalliope nei due errori. Il ritorno a Giulia indica in quale voce si sentiranno le frasi.

Review: Ho abbreviato la conferma a 360 px usando «हमेशा के लिए» per la cancellazione definitiva. Nei due messaggi finali «नाम की आवाज़» identifica il nome dato alla voce, come nell’avviso di nome già preso.

## Windows and macOS suspended (30/11)

«टोल» richiama il pagamento per passare. «काम रोक दिया है» rende esplicita la decisione di fermare il lavoro sulle due versioni.

## Licence texts (30/11)

«मुफ़्त» e «कोड सार्वजनिक है» riprendono la pagina su Windows e macOS. «बाँट सकते हैं» dice che si può condividere il programma e «बेच» indica la vendita.

## Quick phrases (#34)

«तैयार वाक्य» usa il termine del glossario per «frase». «जो सुनाना है, उसे इतालवी में लिखें» invita a scrivere in italiano ciò che si vuole far sentire e mantiene l’imperativo cortese della finestra.

Review: Ho abbreviato il suggerimento a «इतालवी में लिखें» per il campo stretto. Nell’etichetta accessibile ho esplicitato il legame con la scorciatoia e nella spiegazione ho distinto il numero da premere, il parlato interrotto e il nuovo ascolto.

## Versions of the voice (#37)

«वर्ज़न» indica la versione e «हिस्सा» il tratto della registrazione. Il pulsante breve mostra «तैयारी…». Il brano sulla preparazione del dolce di riso si può leggere senza specificare il genere di chi parla.

Review: «हो सके तो आगे पढ़ें» invita a leggere ancora se se ne ha la possibilità. Il brano sulla खीर si può pronunciare senza indicare il genere di chi legge.

## Proposed words and history (#35, #36)

«सहेजें» e «हटाएँ» usano la forma cortese di «दोहराएँ». «सहेजा गया» concorda con «वाक्य», la frase salvata tra i «तैयार वाक्य».

Review: «आपने पहले कहा था» introduce la frase già pronunciata rivolgendosi direttamente alla persona con «आप», come nel resto della finestra.

## Perché Kalliope (#38)

Uso «आप» e gli imperativi cortesi del sito. «तैयार वाक्य» e «सुझाए गए शब्द» riprendono la finestra. Nella prima frase pronta, «मुझे लिख लेने दें» chiede un momento per finire di scrivere e si può dire senza indicare il proprio genere.

## Text to read, talking pace (V-6)

Ho ripreso la खीर del brano precedente. La sorella arriva con i manghi e chi racconta ricorda il cucchiaio di dolce che sperava di assaggiare. «सुनिए» mantiene il tono cortese. In «मैंने चाय पी» il verbo concorda con il tè, mentre «ले लूँ» e «समझूँ» vanno bene per chiunque legga.
