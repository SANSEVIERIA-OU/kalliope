# Kalliope su Windows e macOS: il microfono virtuale, la firma, i costi (ricerca del 30/11/2026)

Richiesta del proprietario del 30/11/2026: «fai subito la ricerca su windows e macos» (issue #31, #32). Si citano le pagine ufficiali
lette; ciò che non si è potuto confermare è segnato come tale. Nessuna decisione presa: le scelte e gli eventuali account sono del
proprietario.

## Perché serve un microfono virtuale

Zoom, Teams e Meet prendono il suono solo da un dispositivo d'ingresso. Su Linux PipeWire lascia a un programma normale creare un
microfono mentre gira (è così che nasce «Kalliope»). Su Windows e macOS un programma normale non può: ci vuole un pezzo dentro il
sistema audio.

## Windows

- **Nessuna via senza driver.** Non c'è un'interfaccia documentata con cui un'app crei un microfono visibile alle altre app: le
  interfacce per le app sono Windows.Media.Capture, Media Foundation, WASAPI, XAudio2, e la creazione degli endpoint resta
  interna al sistema («Audio Endpoint Builder»), https://learn.microsoft.com/en-us/windows-hardware/drivers/audio/windows-audio-architecture.
  Le comunità di sviluppatori concordano: serve un driver audio in modalità kernel (per esempio
  https://community.osr.com/t/seeking-assistance-how-to-create-virtual-input-and-output-devices-in-windows-11/59143).
- **Un driver nostro oggi vuol dire certificazione WHCP.** Dall'aggiornamento di aprile 2026 Windows 11 non si fida più per
  impostazione dei driver del vecchio programma «cross-signed»: «Drivers that are not Microsoft WHCP signed or appear on the
  Windows Driver policy will be blocked on in scope, enabled systems», e «Windows requires all new drivers to be submitted and signed
  through the Windows Hardware Compatibility Program (WHCP) process»; nessuna eccezione per un singolo driver,
  https://support.microsoft.com/en-us/windows/hardware/drivers/the-windows-driver-policy.
  - La firma «attestation» (senza i test HLK) è dichiarata «For testing purposes only» e non è certificazione Windows,
    https://learn.microsoft.com/en-us/windows-hardware/drivers/dashboard/driver-signing-offerings. La pagina della politica non la
    nomina: non confermato se un driver firmato così si carichi ancora sui PC dove la politica è attiva.
  - Sia attestation sia WHCP chiedono un account Hardware Dev Center con un **certificato EV** di firma del codice, comprato da
    un'autorità esterna: «your Hardware Dev Center dashboard account must have at least one EV certificate associated with it»,
    https://learn.microsoft.com/en-us/windows-hardware/drivers/dashboard/code-signing-reqs. Prezzo del certificato e costo della
    registrazione: non confermati (variano per venditore; di solito qualche centinaio di euro l'anno).
  - WHCP vuol dire anche passare i test HLK del driver: lavoro e macchine di prova, oltre al costo.
- **Un microfono virtuale gratuito che esiste già: VB-CABLE** (VB-Audio). Donationware: «free to use… you are expected to pay your
  license if you find it useful or if you make any professional use»; in un'azienda o istituzione dove le persone non pagano da sé
  «a license must be paid», https://vb-audio.com/Services/licensing.htm. Il produttore stesso suggerisce, quando serve a un'altra app,
  di «invite the user to install it as a prerequisite» dal suo sito (stessa pagina). Pacchetto aggiornato a novembre 2026 per Windows
  da XP a 11, anche Arm64, https://vb-audio.com/Cable/. Non confermato dalle sue pagine se il driver sia certificato WHCP (cioè se
  resti caricabile con la politica di aprile 2026): da provare su un Windows 11 aggiornato.
- **Il programma Kalliope (non il driver)** si può distribuire senza firma: Smart App Control, dove è acceso, blocca il codice non
  firmato che non conosce, e non ha eccezioni per una singola app («no way to bypass… You can turn Smart App Control off»),
  https://support.microsoft.com/topic/what-is-smart-app-control-285ea03d-fa88-4d56-882e-6698afdb7003. Per firmarlo c'è **Azure
  Artifact Signing**: aperto alle organizzazioni dell'Unione europea (quindi a SANSEVIERIA OÜ), non ai privati fuori da USA e Canada,
  https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart; prezzo del piano Basic non letto sulla pagina (nel 2025 era
  intorno ai 10 $ al mese; da confermare); non firma driver.
- **SignPath Foundation** (firma gratuita per l'open source) non fa per noi: chiede una licenza approvata da OSI, https://signpath.org/terms,
  e la SANSEVIERIA 1.1 dice di sé di non esserlo (`LICENSE`).

## macOS

- **Il microfono virtuale si fa con un plug-in audio del sistema** (AudioServerPlugIn, come BlackHole), installato con la password
  dell'amministratore. Per distribuirlo senza blocchi serve la firma Developer ID e la notarizzazione, quindi l'Apple Developer
  Program: «$99 annual membership», https://developer.apple.com/programs/; Gatekeeper controlla «a Developer ID certificate from apps
  distributed outside the Mac App Store», https://developer.apple.com/support/developer-id/. Non confermato da Apple se coreaudiod
  rifiuti un plug-in non firmato: fonti di sviluppatori lo dicono, nessuna risposta ufficiale trovata.
- **Esenzione dalla quota**: solo per enti senza scopo di lucro, scuole accreditate ed enti pubblici, mai per una persona o una
  ditta individuale, https://developer.apple.com/support/membership-fee-waiver/. SANSEVIERIA OÜ, società a scopo di lucro, non ne ha diritto.
- **AudioDriverKit** non è la strada per un dispositivo solo virtuale (fonti di sviluppatori: Apple non concede l'autorizzazione per i
  dispositivi virtuali); non confermato da Apple.
- **Una possibile via senza driver, da verificare: i «tap» di Core Audio** (macOS 14.2 e successivi). Un'app può catturare il suono di
  un processo e metterlo in un dispositivo «aggregato», che si presenta come un ingresso. Se quel dispositivo può essere **non
  privato**, Zoom lo vedrebbe come microfono, senza installare niente. Nessuna fonte ufficiale letta lo conferma o lo esclude (le
  pagine di Apple sui tap non si sono aperte): si può provare in un'ora o due sui runner macOS gratuiti della CI. Sarebbe la notizia
  migliore: un microfono «Kalliope» senza plug-in e senza firma del plug-in (resterebbe solo la firma dell'app, o «Apri comunque»).
- **Microfoni virtuali gratuiti già pronti**:
  - **BlackHole**, GPL-3.0, installabile dal sito o con Homebrew; l'autore dice che il suo installatore è firmato e notarizzato
    (script nel repository). Per incorporarlo in un'app non GPL chiede una licenza; se è la persona a installarlo da sé e Kalliope
    manda solo il suono a quel dispositivo, il README non lo dice: chiedere a Existential Audio prima di scriverlo nella guida,
    https://github.com/ExistentialAudio/BlackHole.
  - **VB-CABLE per Mac**, donationware come su Windows, ultima versione di maggio 2021 (Intel e Apple silicon), https://vb-audio.com/Cable/.

## Le strade, per sistema

| | Gratis | Microfono «Kalliope» | Lavoro |
|---|---|---|---|
| **Windows · VB-CABLE come prerequisito** | sì (donazione libera; licenza per le organizzazioni) | no, si chiama «CABLE Output» | poco: Kalliope sceglie il cavo, la guida spiega |
| **Windows · driver nostro** | no: certificato EV ogni anno, WHCP | sì | molto: driver kernel, test HLK |
| **macOS · tap di Core Audio** | sì, se funziona | sì | da provare (1–2 h di prova in CI) |
| **macOS · BlackHole o VB-CABLE come prerequisito** | sì (licenza BlackHole da chiarire) | no | poco |
| **macOS · plug-in nostro** | no: 99 $ l'anno | sì | medio |

In tutti i casi il programma Kalliope si può pubblicare senza firma (Windows avvisa e Smart App Control può bloccarlo; macOS chiede
«Apri comunque»); firmarlo costa circa 10 $ al mese su Windows (da confermare) e la stessa quota Apple su macOS.

## Proposta (da decidere con il proprietario)

1. **macOS:** provare subito i tap di Core Audio in CI. Se funzionano, Kalliope su Mac ha il suo microfono senza costi di driver.
   Se no, partire con BlackHole come prerequisito, chiarita la licenza con l'autore.
2. **Windows:** partire con VB-CABLE come prerequisito (la guida lo fa installare dal sito di VB-Audio), dopo averlo provato su un
   Windows 11 aggiornato con la politica di aprile 2026 attiva. Il driver nostro si valuta più avanti, se Kalliope cresce.
3. **Firma dell'app:** rinviabile. Prima si pubblica senza firma, con la guida che mostra «Esegui comunque» e «Apri comunque»; la
   firma (Artifact Signing, Developer Program) è una scelta di spesa del proprietario.
