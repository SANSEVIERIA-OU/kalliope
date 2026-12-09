# Gaeilge · irlandese

Ho usato l’irlandese scritto standard, secondo l’uso del *Caighdeán Oifigiúil*. Mi rivolgo a una persona con *tú* e *do*, e con l’imperativo singolare nei pulsanti e nelle istruzioni (*Scríobh*, *Roghnaigh*, *Éist*). Nel riquadro della persona che scrive uso la forma enfatica *Tusa*. Quando Kalliope riferisce ciò che sta facendo, uso la prima persona. *Táim ag ullmhú an ghutha* significa «Sto preparando la voce» e *Táim ag caint* significa «Sto parlando».

## Glossario

| Italiano | Gaeilge |
| --- | --- |
| voce | guth |
| la tua voce | do ghuth féin |
| voce propria, nel menu | guth pearsanta |
| frase | abairt |
| registrazione | taifeadadh |
| tratto di registrazione | sliocht |
| messaggio vocale | teachtaireacht ghutha |
| microfono | micreafón |
| microfono virtuale | micreafón fíorúil |
| riunione | cruinniú |
| app della riunione | aip an chruinnithe |
| finestra | fuinneog |
| riga di stato | líne stádais |
| cronologia | stair |
| impostazioni audio | socruithe fuaime |
| pacchetto | pacáiste |
| impronta | méarlorg |
| cartella | fillteán |
| scarica | Íoslódáil |
| ascolta | Éist |
| di’ | Abair |
| ferma | Stad |
| pronta | Réidh |
| sto parlando | Táim ag caint |
| nessuno ti sente | Ní chloistear thú |
| come si risolve | An réiteach |
| altro | Eile |

## Casi particolari

- Le tre frasi della dimostrazione, i frammenti sincronizzati, le abbreviazioni e la frase digitata in `st.varco.scritto` restano in italiano. L’etichetta `frase.3.detto-etichetta` è *Ráite:*. La voce `frase.3.detto-frase` contiene la frase italiana esattamente come viene pronunciata, con la punteggiatura dell’originale. Il breve testo di `programma.crea.ciao-sono-io-questa` è in irlandese perché è la persona a leggerlo al microfono per registrare il proprio timbro. Il programma parla solo italiano.
- Per i tasti ho usato *Enter*, *Esc*, *Tab* e *Alt+Space*. Per il comando della finestra ho seguito la dicitura del catalogo irlandese di Mutter, *Ar Barr i gCónaí*. In Zoom le istruzioni descrivono in irlandese i socruithe fuaime e riportano il percorso inglese *Settings → Audio → Microphone*.
- Le guide riportano i messaggi nella lingua della finestra. `in.stato.voce.detto` riproduce per intero il messaggio sui file mancanti e `ai.testo.21` ne cita l’inizio. In `ai.testo.54` i due esempi riprendono alla lettera gli errori del motore e i puntini di sospensione occupano il posto della causa fornita dal sistema.

## Seconda lettura con la finestra

Ho confrontato le 175 voci del programma con l’italiano, le annotazioni disponibili e la funzione del testo. *Fill ar an mbosca téacs* riporta al campo dove si scrive. *Cén guth?* introduce l’elenco delle voci tra cui scegliere. Le citazioni e le ricostruzioni sul sito usano le stesse parole della finestra.

| Dove | Testi accorciati | Motivo |
| --- | --- | --- |
| Barra e messaggi | *Tuilleadh* → *Eile*, *Conas é a réiteach* → *An réiteach*, *I gceann nóiméid.* → *Go luath.* | Nella barra stretta manca spazio a destra per A+. Il pulsante di aiuto deve lasciare posto alla causa del problema. Il segnaposto indica un’attesa breve senza promettere un minuto. |
| Informazioni e scelta della registrazione | *Suíomh Kalliope*, *Má tá guth agat fós*, *Taifead anois* | Il pannello ha una colonna stretta. Sul primo pulsante della procedura si può sottintendere il pronome che indica la voce. |
| Registrazione | *Brúigh an ciorcal agus léigh*, *{0} · {n} s eile* | A 360×320 il conteggio mandava *shoicind eile* su righe diverse fino al bordo. Il simbolo dei secondi è lo stesso usato per il tempo trascorso. Ho ridotto anche le istruzioni sul livello audio e l’avviso del microfono. |
| Ascolto e nome | *Éist agus ainmnigh*, *Éist agus ainmnigh é*, *Éist siar*, *Stad*, *Cén t-ainm atá air?* | Nel terzo passo il nome della tappa usciva a destra. Il pulsante di ascolto comprimeva la forma d’onda e spingeva *Déan arís* fuori dalla finestra. Il titolo e la domanda più brevi lasciano spazio al campo del nome. |
| Scelta del tratto e attesa | *An sliocht is soiléire · {numero}*, *sliocht cainte*, *Ainmnigh an guth* | Nel primo tratto *soiléire* rimaneva da solo sulla riga successiva. Ho accorciato anche il riepilogo dei tratti, la nota sulla ricerca nei primi minuti e il messaggio di attesa per ridurre le righe sopra il pulsante finale. |

### Cosa mostrano i sei fogli

Le osservazioni si riferiscono alle foto fornite, precedenti alle correzioni. Nel codice le viste della procedura e i crediti hanno un’area scorrevole. La posizione raggiungibile con mouse o tastiera richiede una prova nella finestra aggiornata.

- `ga_360x320_s1_scuro_1.png` — La barra termina dopo «100%» e A+ resta fuori dall’immagine. In `scrive` si vede solo parte della bozza. Le bolle della cronologia e del parlato mostrano una sola riga della frase italiana.
- `ga_360x320_s1_scuro_2.png` — In `voce-3`, `voce-nome` e `voce-crea` il comando *Déan arís* esce a destra. Nei primi due riquadri il piè di pagina lascia appena intravedere la domanda sul nome. In `voce-2` e `voce-suggerimento` si vedono la fine del brano da leggere e una parte dei controlli di registrazione. In `voce-1`, `voce-errore` e `voce-tratti` le scelte proseguono oltre il bordo inferiore. In `info` si tronca il titolo dopo il numero di versione. Il suffisso italiano «dimostrazione» viene aggiunto direttamente dalla demo.
- `ga_920x640_s1.75_scuro_1.png` — Nella bozza lunga il margine inferiore attraversa una riga. Nelle due viste compatte la bolla mostra solo una porzione della frase italiana.
- `ga_920x640_s1.75_scuro_2.png` — In `info` l’elenco dei componenti si interrompe sopra *Dún*. In `voce-mic`, `voce-2` e `voce-suggerimento` l’inizio del brano è fuori vista e negli ultimi due casi il consiglio accanto al pulsante di registrazione è tagliato in basso. In `voce-3` e `voce-nome` il piè di pagina è subito sotto il campo e il consenso non compare nello scatto. Si vede solo il primo tratto in `voce-tratti`.
- `ga_920x640_s1_scuro_1.png` — Nella finestra normale i comandi e gli stati sono leggibili. In modalità compatta il testo italiano della bolla continua oltre la singola riga.
- `ga_920x640_s1_scuro_2.png` — Le tre tappe e i comandi di ascolto sono leggibili. In `voce-tratti` la sfumatura del piè di pagina copre gran parte del campo del nome. I nomi dei dispositivi, del file e della voce di esempio sono dati della demo.

## Dubbio residuo

I nomi dei menu audio possono variare con la lingua e la versione di Zoom. Non ho verificato una dicitura ufficiale irlandese per quel percorso.

## Applications menu

| Campo | Testo | Retrotraduzione inglese |
| --- | --- | --- |
| GenericName | `Guth le haghaidh físghlaonna` | `Voice for video calls` |
| Comment | `Scríobh chun go gcloisfear thú ar fhísghlaonna` | `Type to be heard on video calls` |
| Keywords | `téacs-go-caint;téacs-go-hurlabhra;tts;guth;caint;micreafón;físghlao;cumarsáid bhreisitheach agus mhalartach;aac;ní féidir liom labhairt;` | `text to speech;text to speech;tts;voice;speaking;microphone;video call;augmentative and alternative communication;aac;I can’t speak;` |

«Téacs-go-caint» è il nome usato dal servizio irlandese ABAIR. «Téacs-go-hurlabhra» ricorre anche nei materiali didattici. [ABAIR](https://abair.ie/terms) · [COGG](https://cogg.ie/wp-content/uploads/2026/05/Tuiscint-ar-Litriu-na-Gaeilge-1.pdf)
«Ní féidir liom labhairt» esprime il bisogno in prima persona. Il nome irlandese per esteso e la sigla AAC seguono l’uso di Geabaire. [Geabaire](https://abair.ie/geabaire/faq)

Review: Tra le parole chiave «cbm» prende il posto di «téacs-go-hurlabhra». La ricerca per la sintesi vocale era già coperta da «téacs-go-caint» e «tts». Ora trova Kalliope anche chi cerca le iniziali irlandesi di «cumarsáid bhreisitheach agus mhalartach», usate nel curricolo Aistear. [Aistear](https://www.curriculumonline.ie/getmedia/8d15cbf7-a67c-438c-8ca2-bceda418276c/Aistear-FW-GA.pdf)

## Personal voices (#30)

Il comando *Cuir in eagar* accoglie il nome fra il verbo e *in eagar*. La domanda *An guth “{}” a bhaint?* segue la costruzione della conferma per la cronologia.

Review: Ho accorciato l’avviso per la finestra minima. «Labhróidh Giulia ina áit» indica la voce che subentra e «athchruthú ón taifeadadh» evita di ripetere «arís».

## Windows and macOS suspended (30/11)

«Dola» è il pedaggio e «ar fionraí» indica lo stato delle versioni. «Ar fáil don phobal» spiega a chi è accessibile il codice.

## Licence texts (30/11)

«Saor in aisce» indica la gratuità e «tá a chód ar fáil don phobal» riprende la pagina Windows e macOS. «Ar tháille» indica un servizio a pagamento.

## Quick phrases (#34)

«Abairtí réamhdhéanta» riprende la guida. In «Cuir na habairtí réamhdhéanta in eagar» l’oggetto segue «Cuir», come nel comando per modificare una voce.

Review: «Abairt in Iodáilis» sta nel campo stretto. Nel messaggio di elenco vuoto «aon abairt» usa il singolare naturale dopo «aon».

## Versions of the voice (#37)

«Leagan» è la versione del «guth». «Sliocht» indica il tratto da cui nasce. Il pulsante breve usa «Ullmhúchán…», mentre il lettore di schermo annuncia il nome con «Táim ag ullmhú».

Review: Ho legato la voce alle situazioni in cui la persona la usa e reso più colloquiale l’invito al tè. «Má tá tú in ann» lascia proseguire chi se la sente.

## Proposed words and history (#35, #36)

«Coinnigh» e «Bain» usano l’imperativo singolare di «Abair arís». «Coinnithe» segnala che l’abairt è già tra le «Abairtí réamhdhéanta».

Review: Nessuna modifica. «Coinnigh», «Bain» e «Abair arís» si rivolgono alla persona con lo stesso imperativo. «Dada» funziona anche da solo nella lista.

## Perché Kalliope (#38)

Uso «tú» per chi legge e «Tusa» nel riquadro. «Focail mholta» e «abairtí réamhdhéanta» riprendono il programma. «Tá» e «Níl» sono le due risposte brevi della scena. «Ní thaifeadann Kalliope an comhrá» si riferisce alla conversazione durante la chiamata.

## Text to read, talking pace (V-6)

Al cancello la sorella invita chi racconta al pranzo di domenica. «Tiocfaidh mé cinnte!» riprende il verbo dell’invito, come si fa rispondendo di sì in irlandese. «D’ól mé» e «rinne mé» valgono per ogni lettore. «Tar linn!» porta nella scena anche l’amico in ascolto.
