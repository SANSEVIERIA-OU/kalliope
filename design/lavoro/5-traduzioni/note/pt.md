# Portoghese di Kalliope

## Variante e tono

Un solo catalogo `pt` per Portogallo e Brasile. Il sito si rivolge a una persona con il **tu**, di solito sottinteso («escreve», «escolhe», «podes»). Nei pulsanti l’azione è all’infinito («Falar», «Parar», «Ouvir»). «Pronta» si riferisce alla voce.

Ho preferito parole comuni ai due paesi, fra cui «computador», «microfone», «gravação», «pasta», «teclado» e «navegador». Dove l’uso diverge ho scelto il portoghese europeo. Vale per «ficheiro», «descarregar», «palavra-passe», «aplicação», «telemóvel», «auscultadores», «altifalantes», «leitor de ecrã» e «terapeuta da fala». Anche «Transferências» per la cartella dei download, «carregar em Enter» e la forma progressiva «Estou a falar» seguono l’uso europeo. Nelle istruzioni uso «definições de áudio». Per il menu del prodotto cito «Configurações» in Zoom e «Sempre no topo» per la finestra.

## Glossario

| Italiano | Portoghese |
| --- | --- |
| voce | voz |
| voce propria | voz própria |
| registrazione | gravação |
| messaggio vocale | mensagem de voz |
| tratto di una registrazione | trecho |
| microfono virtuale | microfone virtual |
| riunione | reunião |
| finestra | janela |
| bolla | balão |
| riga di stato | linha de estado |
| cronologia | histórico |
| Invio | Enter |
| Di’ | Falar |
| Ferma | Parar |
| Altro | Mais |
| Crea la tua voce | Criar a tua voz |
| Senti anche tu la voce | Ouvir também a voz |
| Preparo la voce | Preparo a voz |
| Pronta | Pronta |
| Sto parlando | Estou a falar |
| La voce non parte | A voz não funciona |
| Manca il microfono | Falta o microfone |
| Nessuno ti sente | Ninguém te ouve |
| Attenzione | Atenção |
| Come si risolve | Como resolver |
| Torna a scrivere | Voltar à escrita |
| file | ficheiro |
| archivio da installare | ficheiro compactado |
| impronta SHA-256 | soma de controlo SHA-256 |

## Campioni e messaggi della finestra

Le frasi digitate, i frammenti pronunciati e i testi delle registrazioni restano in italiano. Fra questi c’è anche «Ci sono anch'io, scusate il ritardo.» nella pagina sullo stato. Il brano di `programma.crea.ciao-sono-io-questa` è invece in portoghese perché lo legge la persona al microfono quando registra la propria voce. Il programma continua a parlare solo italiano.

«A voz disse:» introduce le parole pronunciate nella terza registrazione. La spiegazione sotto i campioni usa la stessa etichetta. In `in.stato.voce.detto` compare il messaggio completo di `programma.voce.file-mancanti`. La guida cita la sua apertura «Não encontro os ficheiros da voz» in `ai.testo.21`. In `ai.testo.54` le due citazioni sono «Não consigo preparar a voz: …» e «Não consegui dizer esta frase: …». I puntini occupano il posto della causa che il sistema fornisce.

## Seconda lettura nella finestra

«Voltar à escrita» indica la destinazione del pulsante che chiude i passi della voce. «Expandir» riapre la finestra completa dalla modalità compatta. Per il lettore di schermo, «Diminuir o texto» e «Aumentar o texto» dicono che cosa fanno i due comandi. Negli stati «Preparo a voz» e «Estou a falar» è Kalliope a parlare in prima persona.

| Dove | Scelta e motivo |
| --- | --- |
| `pt_360x320_s1_scuro_2.png`, voce-1 e voce-errore | «Grava a tua voz agora» occupava tre righe nella scheda. «Grava já» conserva l’invito a registrare subito. |
| Stesso foglio, voce-2 e voce-suggerimento | Il conteggio andava su tre righe e il numero di secondi mancanti cadeva sotto il bordo. Con «7,4 s · +6 s», il primo valore indica il tempo registrato e il secondo quanti secondi di voce servono ancora. Ho accorciato anche le indicazioni sul livello e sul microfono. |
| Stesso foglio, voce-3, voce-nome e voce-crea | Tra «Ouvir a gravação» e «Recomeçar» restava una sola barretta della forma d’onda. «Ouvir», «Parar» e «Refazer» lasciano più spazio all’ascolto. «Ouve e dá-lhe nome» accorcia il titolo e «Que nome dás à voz?» la domanda sopra il campo. |
| Stesso foglio, voce-tratti | «Encontrei 3 trechos com voz» evita un giro di parole accanto a «Refazer». «Ouve e escolhe» mantiene esplicito il passo successivo. |

### Osservazioni sulle foto

- In `pt_360x320_s1_scuro_1.png` e `pt_920x640_s1.75_scuro_1.png`, scena «scrive», la riga inferiore del testo digitato si vede solo in parte sopra il pulsante. Le bolle su una sola riga mostrano solo una porzione delle frasi italiane lunghe, anche nella modalità compatta di `pt_920x640_s1_scuro_1.png`.
- In «info» di `pt_360x320_s1_scuro_2.png` il titolo della demo si interrompe dopo poche lettere di «dimostrazione». La parola è intera nei due fogli `pt_920x640_s1_scuro_2.png` e `pt_920x640_s1.75_scuro_2.png`. Il titolo e i nomi dei dispositivi «Cuffia USB» e «Microfono del portatile» arrivano dai dati dimostrativi in `crates/app/src/vista.rs`, come «La voce di Anna» e il nome del file Opus importato.
- In `pt_360x320_s1_scuro_2.png` e `pt_920x640_s1.75_scuro_2.png`, le scene della registrazione inquadrano solo parte del brano e dei comandi. Nei passi del nome e dei tratti, il margine sfumato sopra il pulsante fisso nasconde parte del contenuto nella posizione fotografata. Anche «voce-tratti» in `pt_920x640_s1_scuro_2.png` mostra solo l’inizio del campo del nome. Il pannello prevede lo scorrimento. Le foto documentano la posizione acquisita prima delle modifiche.

## Dubbio residuo

La dicitura del primo menu audio di Zoom può variare con la localizzazione di Zoom. Nel percorso ho usato «Configurações», «Áudio», «Microfone». Non ho verificato la dicitura in una sessione Zoom in portoghese.

## Applications menu

| Campo | Testo del menu | Retrotraduzione inglese |
| --- | --- | --- |
| GenericName | Voz para videochamadas | Voice for video calls |
| Comment | Escreve para que te ouçam nas videochamadas | Type so people can hear you on video calls |
| Keywords | `conversão de texto em voz;síntese de voz;tts;voz;falar;microfone;videochamada;comunicação aumentativa e alternativa;caa;não consigo falar;` | text to speech; speech synthesis; TTS; voice; speak; microphone; video call; augmentative and alternative communication; CAA; I can’t speak |

«Conversão de texto em voz» descrive la funzione. «Síntese de voz» e «tts» coprono le ricerche più tecniche.
«Não consigo falar» segue il modo in cui il sito si rivolge alla persona. Il nome della comunicazione aumentativa e la sigla «caa» permettono di cercare l’ausilio anche per ambito. [Instituto Português da Afasia](https://ipafasia.pt/wp-content/uploads/2021/02/5-Tecnologias-de-apoio-a%CC%80-comunicac%CC%A7a%CC%83o-na-afasia.pdf)

Review: no change. «Escreve para que te ouçam» riprende il tu del programma. «Conversão de texto em voz» e «não consigo falar» permettono di cercare sia la funzione sia il bisogno.

## Personal voices (#30)

Ho scelto *Guardar* per salvare il nome. Nel percorso di creazione della voce, *gravar* indica la registrazione al microfono.

Review: Ho accorciato l’avviso nella finestra minima. «A Giulia volta a falar» rende esplicito il cambio e «de vez» indica che la rimozione è definitiva.

## Windows and macOS suspended (30/11)

«Portagem» segue l’uso portoghese europeo. «Cujo código é público» precisa che il codice del programma è consultabile.

## Licence texts (30/11)

«Cujo código é público» riprende la pagina Windows e macOS. Nel piè di pagina «podes» mantiene il tu del sito.

## Quick phrases (#34)

«Frases prontas» riprende la guida. I pulsanti usano l’infinito, mentre «Escreve em italiano» si rivolge direttamente alla persona.

Review: «Frase em italiano» entra nel campo stretto. «Frase associada a {}» rende esplicita la scorciatoia assegnata al campo per chi usa un lettore di schermo.

## Versions of the voice (#37)

«Versão» identifica la voce creata da un «trecho» della registrazione. «Se te apetecer» lascia a chi registra la scelta di continuare dopo i primi dodici secondi.

Review: Ho accorciato l’invito accanto al timer e la spiegazione «uma por cada trecho». Nell’annuncio «{} em preparação» il nome della versione si sente per primo.

## Proposed words and history (#35, #36)

«Guardar» aggiunge la frase alle «frases prontas». «Guardada» concorda con «frase» e «Frase que já disseste» mantiene il tu usato nella finestra.

Review: no change. «Guardar» e «Guardada» distinguono il comando dallo stato. «Frase que já disseste» mantiene il tu della finestra.

## Perché Kalliope (#38)

Ho mantenuto il «tu» e le forme europee «estou a escrever» e «carregas em Enter». «Frases prontas» e «palavras sugeridas» riprendono la finestra. «Ter a palavra» rende il momento in cui chi scrive interviene nella riunione.

## Text to read, talking pace (V-6)

Rui incontra chi legge sulla porta e invita a pranzo. «Bebi», «peguei» e «saí» raccontano la corsa del mattino senza indicare il genere. «Tens um minuto?» e «Anda daí!» usano il tu del catalogo.
