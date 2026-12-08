/* SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1 */
// Il catalogo della pagina «Perché Kalliope» (incarico 3d, 1/12/2026): i quattro componenti che ha portato nel sistema, con varianti e stati.
// - fuori-dentro.css: la riunione vista da chi non parla, «in chat» e «con Kalliope», e il passaggio fra i due (con i due comandi);
// - corsie.css: i turni della riunione, disegnati (senza script, con «riduci movimento») e dal vivo, con la testina;
// - finestra-righe.css: le frasi pronte (una detta, le altre quiete) e le parole proposte (Tab, Ctrl 2, Ctrl 3; una frase già detta col filo);
// - perche.css: la scena di «Che cosa conta» nei suoi quattro stati, la finestra che scrive al passo di una persona, la chiusura con l'indirizzo.
// Come catalogo-installa.js copia i pezzi dalla pagina vera (nel sito costruito, in italiano, ../../it/perche/index.html); ciò che fa lo script
// (il riquadro che entra nella riunione, le parole che si accendono, la scrittura, la testina, l'impulso) si guarda nella pagina viva, in un
// riquadro, con «Riproduci» e con i comandi che premono quelli veri. Sta in un file suo e aggiunge la sua sezione dopo quella di «installa».
(async () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, att = {}, ...figli) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(att)) { if (typeof v === 'function') e.addEventListener(k.replace(/^on/, ''), v); else if (k === 'html') e.innerHTML = v; else if (k === 'testo') e.textContent = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); } e.append(...figli.flat().filter(x => x != null)); return e; };
  const errori = [];
  const prova = (nome, f) => { try { return f(); } catch (e) { errori.push(`${nome}: ${e.message}`); return null; } };
  const aspetta = (cond, max = 20000) => new Promise(fine => { const t0 = performance.now(); (function chiedi() { if (cond() || performance.now() - t0 > max) fine(); else setTimeout(chiedi, 40); })(); });
  await aspetta(() => window.__catalogo);
  await aspetta(() => window.__catalogoInstalla || $('#pagina-installa'));
  const PAGINA = '../../it/perche/index.html';
  const doc = await window.CatalogoDocumenti.leggi(PAGINA);
  const tutti = (sel, n = 0) => { const e = doc.querySelectorAll(sel)[n]; if (!e) throw new Error('nella pagina «perché» manca ' + sel); return e; };
  const da = (sel, n = 0) => { const c = tutti(sel, n).cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); return c; };
  const sblocca = n => { n.querySelectorAll('[hidden]').forEach(x => x.removeAttribute('hidden')); return n; };
  const prova1 = (et, nodo, classe = '') => el('div', {class: 'cat-prova' + (classe.includes('largo') ? ' intero' : '')}, el('span', {class: 'cat-et', html: et}), el('div', {class: 'cat-quadro ' + classe}, nodo));
  const scheda = ({nome, id, regola, confine, persona, provenienza, movimento, verifica, prove}) => el('article', {class: 'cat-scheda'}, el('h3', {testo: nome}),
    el('dl', {}, el('dt', {testo: 'Identificatore'}), el('dd', {html: id}), el('dt', {testo: 'Regola d\'uso'}), el('dd', {html: regola}), el('dt', {testo: 'Non si usa'}), el('dd', {html: confine}),
      el('dt', {testo: 'Persona e compito'}), el('dd', {html: persona}), el('dt', {testo: 'Provenienza'}), el('dd', {html: provenienza}),
      el('dt', {testo: 'Movimento'}), el('dd', {html: movimento}), el('dt', {testo: 'Verifica'}), el('dd', {html: verifica})),
    el('div', {class: 'cat-prove'}, prove));
  const conScript = n => el('div', {class: 'js'}, n);
  const controlli = (...bottoni) => el('div', {class: 'cat-controlli'}, bottoni.map(([t, f]) => el('button', {type: 'button', testo: t, onclick: f})));

  // ---------- una pagina viva a una misura, rimpicciolita per starci; i comandi del catalogo premono quelli veri ----------
  const schermi = [];
  function schermo(w, h, src, titolo) {
    const quadro = el('div', {class: 'cap-schermo'}), f = el('iframe', {title: titolo, width: w, height: h, loading: 'lazy', src});
    quadro.append(f);
    const adatta = () => { const sezione = $('#pagina-perche'), k = Math.min(1, ((sezione ? sezione.clientWidth : innerWidth) - 48) / w) || 1; quadro.style.width = `${Math.round(w * k)}px`; quadro.style.height = `${Math.round(h * k)}px`; f.style.transform = `scale(${k})`; };
    schermi.push({adatta, quadro});
    quadro.ricarica = () => { try { f.contentWindow.location.reload(); } catch (e) { f.src = src; } };
    quadro.dentro = fn => { try { return fn(f.contentWindow, f.contentDocument); } catch (e) { errori.push('riquadro: ' + e.message); } };
    return quadro;
  }
  const viva = (w, h, src, titolo, etichetta, anche = []) => {
    const q = schermo(w, h, src, titolo);
    return el('div', {class: 'cat-prova intero'}, el('span', {class: 'cat-et', html: etichetta}), controlli(['Riproduci', () => q.ricarica()], ...anche.map(([t, f]) => [t, () => f(q)])), q);
  };
  const vai = (sel, blocco = 'start') => q => q.dentro((w, d) => { const e = d.querySelector(sel); if (e) e.scrollIntoView({block: blocco, behavior: 'instant'}); });
  // il punto si porta a metà schermo del riquadro e si preme dopo che lo scorrimento ha avuto il tempo di essere letto dalla pagina (nel riquadro la scena segue lo scorrimento: premuto nello stesso istante, il punto che passava a metà schermo la riportava indietro).
  // Si scorre solo il riquadro (scrollTo), non con scrollIntoView: quello porta anche la pagina del catalogo a metà schermo, e per l'osservatore dei punti di un riquadro (la sua finestra è quella di tutta la pagina) il punto si muove di nuovo,
  // in WebKit anche mezzo secondo dopo il clic, e un punto di prima prendeva il posto di quello premuto
  const premi = sel => q => q.dentro((w, d) => { const e = d.querySelector(sel); if (e) { const r = e.getBoundingClientRect(); w.scrollTo({top: Math.max(0, r.top + w.scrollY - (w.innerHeight - r.height) / 2), behavior: 'instant'}); w.setTimeout(() => e.click(), 600); } });
  const appuntiFinti = riesce => q => q.dentro(w => { Object.defineProperty(w.navigator, 'clipboard', {value: {writeText: () => riesce ? Promise.resolve() : Promise.reject(new Error('no'))}, configurable: true}); });

  const radice = $('#cat'), indice = $('#indice');
  const apri = (id, titolo, nota, dopoDi) => {
    const s = el('section', {class: 'cat-sezione', id}); s.append(el('h2', {testo: titolo}));
    if (nota) s.append(el('p', {class: 'cat-nota', html: nota}));
    const ref = dopoDi && $('#' + dopoDi);
    if (ref) ref.after(s); else radice.append(s);
    const li = el('li', {}, el('a', {href: '#' + id, testo: titolo}));
    const rl = dopoDi && indice && $(`a[href="#${dopoDi}"]`, indice);
    if (rl) rl.parentElement.after(li); else if (indice) indice.append(li);
    return s;
  };

  prova('pagina-perche', () => {
    const s = apri('pagina-perche', 'Pagina «Perché Kalliope»: fuori e dentro la riunione, i turni, le righe della finestra, la scena che cambia',
      'Quattro componenti nuovi (<code>fuori-dentro.css</code>, <code>corsie.css</code>, <code>finestra-righe.css</code>, <code>perche.css</code>) sopra la cornice delle pagine interne, con i token del blocco «La pagina «Perché Kalliope»» (in fondo a <code>token.css</code>, tutti nella tabella dei token qui sopra, con la loro fonte). I pezzi sono copiati dalla pagina vera; ciò che fa lo script si prova nella pagina viva. Il piano dei tratti: <code>design/lavoro/3d-perche/PIANO.md</code>; che cosa dice la pagina: <code>design/lavoro/3d-perche/CONTENUTI.md</code>.',
      'pagina-installa');

    // ---------- 1. fuori e dentro ----------
    const palco = (dentro, f = x => x) => { const x = da('.palco-fuori'); x.style.position = 'relative'; sblocca(x); x.classList.toggle('dentro', dentro); $$('.modo', x).forEach(b => b.setAttribute('aria-pressed', String((b.dataset.modo === 'voce') === dentro))); return f(x); };
    s.append(scheda({nome: 'Fuori e dentro la riunione', id: '<code>.palco-fuori</code> (<code>.dentro</code>) <code>.fuori</code> <code>.fuori-posto</code> <code>.bolla-fuori</code> <code>.chiamata-fuori</code> <code>.posto-tu</code> <code>.nome-fuori</code> <code>.nome-dentro</code> <code>.due-modi</code> <code>.modo</code> (<code>aria-pressed</code>) · <code>.riquadro.tu.in-volo</code> (fuori-dentro.css)',
      regola: 'La riunione della home vista da chi non parla. <b>«In chat»</b>: il tuo riquadro, piccolo, sta sopra la riunione accanto alla frase; la frase è una bolla tratteggiata senza coda (il segno del non ancora detto, come nel marchio e in «non ancora»); il tuo posto nella riunione è un tratteggio vuoto; Paola parla e nessuno si gira. <b>«Con Kalliope»</b>: il riquadro scende nel suo posto, la bolla si riempie e mette la coda verso di te, le parole si accendono sui tempi veri della registrazione e chi ascolta si gira. Senza script e prima che lo script scelga la scena è «con Kalliope», la frase già detta.',
      confine: 'Non per dire che una riunione vera è stata provata (la didascalia dice «Ricostruzione»); non per una frase che Kalliope non ha detto davvero con la sua registrazione (i tempi vengono da <code>voce/tempi.json</code>); niente suono: il suono è nella home e in «Ascolta».',
      persona: 'Chi arriva per capire perché Kalliope esiste (chi non parla, la famiglia, un collega che legge dal telefono): in pochi secondi vede la differenza fra la chat che nessuno legge e la voce nella chiamata.',
      provenienza: 'Riquadri, figure, bolla, onde e sguardi: la home (<code>riunione.css</code>, <code>bolla.css</code>, <code>scena.js</code>); il tratteggio: il marchio e «non ancora» (<code>riunione-ferma.css</code>); la frase e i suoi tempi: <code>frase.2</code>, <code>giulia-2</code>; il passaggio fuori → dentro e i due comandi: progettuali (<code>PIANO.md</code>, «Scelte senza una fonte»).',
      movimento: 'All\'arrivo la riunione entra come nella home; da <code>--ritardo-fuori-paola</code> (1,9 s) Paola parla (la sua luce), a <code>--ritardo-fuori-invio</code> (3,9 s) Invio: il riquadro scende in <code>--durata-fuori-sposta</code> (520 ms, curva d\'entrata, FLIP) e la bolla si sposta con lui, fondo e bordo cambiano in <code>--durata-fuori-colore</code> (380 ms; il colore del testo a metà, di colpo, <code>--durata-fuori-scatto</code>); poi le parole sui tempi veri (9,3 s), le barre e l\'alone sull\'intensità, un\'onda a ogni picco (900 ms lineari). «In chat» torna indietro in <code>--durata-fuori-esce</code> (420 ms). Durante il volo il nome del riquadro non si vede (<code>.in-volo</code>). Con «riduci movimento» i comandi cambiano lo stato senza movimento. La bolla cambia posto e larghezza insieme al riquadro (dentro arriva al bordo della riunione, come nella home) e il testo va a capo una volta; la fila sopra la riunione ha l\'altezza della bolla più alta fra i due stati (lo script la misura nei due e scrive <code>--fuori-altezza-reale</code>: fra 1181 e 1400 px la bolla «in chat» sta accanto al riquadro piccolo in 240-350 px e va a capo su sette-otto righe), e la riunione cede lo spazio che serve: i due comandi non si spostano mai passando da uno stato all\'altro, a nessuna misura e in nessuna lingua; premuto un comando a metà del volo, il riquadro e la bolla ripartono da dove si vedono (nessun salto) e le onde in volo spariscono.',
      verifica: 'Chrome MCP a 1440×900 (mouse e tastiera) e 390×844 (tocco emulato): arrivo, «In chat», «Con Kalliope»; misure in <code>design/lavoro/3d-perche/sequenze/misure-*</code> e <code>costruzione/sequenze</code>. Costruzione: gli scenari <code>rapidi</code>, <code>volo</code>, <code>onde</code>, <code>secondo-piano</code>, <code>a-meta</code> in tre motori (<code>costruzione/esiti/robustezza-*</code>). Correzione del giudizio (8/12): <code>correzioni-8-12/prove/misure.mjs comandi</code>, la cima dei comandi premuti quattro volte, a 1000×600 e oltre e al telefono, in tre motori (rossa sulla copia giudicata: 136 px a 1181×720, 68 a 1250×800, 34 a 1366×768).',
      prove: [
        prova1('«in chat» (con lo script, senza <code>.dentro</code>): il tuo riquadro fuori, la frase tratteggiata, il tuo posto vuoto', conScript(palco(false)), 'largo'),
        prova1('«con Kalliope» (<code>.dentro</code>; anche senza script): il riquadro nel suo posto, la bolla piena con la coda', conScript(palco(true)), 'largo'),
        prova1('a metà della frase: le parole già dette piene, le altre al 38% (<code>.p.attesa</code>), chi ascolta girato (<code>.guarda</code>)', conScript(palco(true, x => { const t = $('.bolla-testo', x); const parole = t.textContent.trim().split(' '); t.textContent = ''; parole.forEach((p, i) => { if (i) t.append(' '); t.append(el('span', {class: 'p' + (i > 3 ? ' attesa' : ''), testo: p})); }); $$('.riquadro.persona', x).forEach(r => r.classList.add('guarda')); $('.riquadro.tu', x).classList.add('parla'); return x; })), 'largo'),
        prova1('i due comandi: a riposo, al passaggio (<code>.sim-sopra</code>), premuto (<code>aria-pressed</code>)', (() => { const x = da('.due-modi'); x.hidden = false; $('.modo', x).classList.add('sim-sopra'); return x; })()),
        viva(1440, 900, '../../it/perche/', 'La pagina «Perché Kalliope»: il primo schermo', 'dal vivo, con l\'arrivo: la frase in chat, Paola che parla, poi Invio (Riproduci); i due comandi premono quelli veri', [['«In chat»', premi('.modo[data-modo=chat]')], ['«Con Kalliope»', premi('.modo[data-modo=voce]')]]),
        viva(390, 844, '../../it/perche/', 'La pagina «Perché Kalliope» al telefono: il primo schermo', 'al telefono: il riquadro piccolo accanto alla bolla, la riunione sotto, i due comandi a tutta larghezza', [['«In chat»', premi('.modo[data-modo=chat]')], ['«Con Kalliope»', premi('.modo[data-modo=voce]')]]),
        viva(1181, 720, '../../it/perche/', 'La pagina «Perché Kalliope» a 1181×720: i due comandi restano fermi', 'alla misura più stretta del computer (la bolla «in chat» va a capo su otto righe): premi i due comandi, non si spostano e restano nello schermo', [['«In chat»', premi('.modo[data-modo=chat]')], ['«Con Kalliope»', premi('.modo[data-modo=voce]')]]),
      ]}));

    // ---------- 2. i turni ----------
    s.append(scheda({nome: 'I turni della riunione', id: '<code>.corsie</code> <code>.corsia</code> (<code>.corsia-paola</code> <code>.corsia-luca</code> <code>.corsia-anna</code> <code>.corsia-tu</code>) <code>.corsia-chi</code> <code>.pista</code> <code>.pezzo</code> (<code>.scrive</code> <code>.t1</code>) <code>.corsia-invio</code> <code>.testina</code> (corsie.css)',
      regola: 'Una corsia per ognuno: gli altri con il colore della loro maglia, tu con la voce. Mentre gli altri parlano tu scrivi (il pezzo tratteggiato: la frase non ancora detta); dove premi Invio la tua frase entra nella tua corsia, piena, fra un turno e l\'altro. È l\'immagine di «nel momento in cui la vuoi dire» e di «un microfono come gli altri».',
      confine: 'Non è un grafico di dati: le posizioni sono un esempio (frazioni della corsia, token <code>--corsia-*</code>), non misure di una riunione.',
      persona: 'Chi legge «Perché esiste Kalliope»: capire che la voce entra quando la persona sceglie, e alla pari degli altri.',
      provenienza: 'Le figure e i colori: la riunione della home; il tratteggio: il marchio; la testina e i pezzi che crescono: progettuali.',
      movimento: 'Quando il tratto arriva (classe <code>visto</code> della cornice) la testina attraversa le corsie in <code>--durata-corsie</code> (5,2 s, lineare) e ogni pezzo cresce mentre lei passa; il tasto Invio nasce al suo punto (<code>--durata-corsia-invio</code>, curva d\'entrata); mentre la tua frase passa, le figure si girano. Senza script e con «riduci movimento» tutto è già disegnato.',
      verifica: 'Foto e scorrimento a 1440×900 e 390×844 (<code>sequenze/scorri/</code>).',
      prove: [
        prova1('disegnati (senza script, «riduci movimento»): tutti i pezzi, il tasto Invio', da('.corsie'), 'largo'),
        prova1('prima dell\'arrivo, con lo script: i pezzi non ci sono ancora, le corsie vuote', conScript(da('.corsie')), 'largo'),
        prova1('da destra a sinistra: le corsie partono da destra, la figura e il nome all\'inizio', el('div', {dir: 'rtl'}, da('.corsie')), 'largo'),
        viva(1440, 900, '../../it/perche/#perche', 'La pagina «Perché Kalliope»: i turni', 'dal vivo: la testina passa una volta quando il tratto entra (Riproduci, poi «Porta ai turni»)', [['Porta ai turni', vai('#perche')]]),
      ]}));

    // ---------- 3. le righe della finestra ----------
    const scrive = (f = x => x) => { const x = da('.finestra-scrive'); return f(x); };
    s.append(scheda({nome: 'Le frasi pronte e le parole proposte della finestra', id: '<code>.f-pronte</code> <code>.f-pronta</code> (<code>.detta</code>) · <code>.f-proposte</code> <code>.f-proposta</code> (<code>.prima</code> <code>.frase</code> <code>.vuota</code> <code>.presa</code>) <code>.f-proposta-parola</code> (finestra-righe.css)',
      regola: 'Le due righe che la finestra di Kalliope ha dalla 0.8 e dalla 1.0, con il suo aspetto: le frasi pronte sopra la scrittura (pulsanti piccoli col filo, Alt e il numero; la frase appena detta è piena), le parole proposte sotto la scrittura (parole nude, la prima con Tab, le altre con Ctrl e il numero; una frase già detta col filo).',
      confine: 'È un disegno della finestra (i pezzi sono <code>&lt;span&gt;</code>): non sono comandi, e chi la mette in pagina dice «Ricostruzione». Le frasi pronte sono quelle con cui Kalliope parte (<code>crates/app/src/frasi.rs</code>).',
      persona: 'Chi valuta se Kalliope fa per qualcuno: vedere che la frase va scritta, e che le parole proposte e le frasi pronte tolgono tasti.',
      provenienza: '<code>crates/app/ui/kalliope/frasi.slint</code> e <code>scrittura.slint</code>; colori, raggi, tempi: i <code>--app-*</code> della finestra.',
      movimento: 'Nella pagina la scrittura va a <code>--passo-scrittura-persona</code> (150 ms a lettera, non accelerata); una parola lunga compare fra le proposte, dopo <code>--attesa-proposta</code> (520 ms) Tab la prende (<code>.presa</code>). Mentre si scrive il campo segue la fine della riga (il cursore) e non ha sfumatura (<code>.f-campo.scrivendo</code>); finita la scrittura «Di\'» si accende, il campo resta un attimo sulla fine (<code>--pausa-scrittura-fine</code>, 900 ms: si rilegge) e poi la riga torna all\'inizio della frase e la fine sfuma sul bordo del campo, come la fila delle frasi pronte (la frase è italiana: la fine sta a destra anche da destra a sinistra).',
      verifica: 'Foto a 1440×900 e 390×844; la scrittura nella pagina viva.',
      prove: [
        prova1('le frasi pronte: la prima appena detta (<code>.detta</code>), le altre quiete', (() => { const x = da('.finestra-conta'); $('.conta-tua', x).remove(); return el('div', {class: 'cat-finestra-righe'}, x); })(), 'largo'),
        prova1('le parole proposte: la prima con Tab, una frase già detta col filo (<code>.frase</code>), e la parola presa (<code>.presa</code>)', scrive(x => { $('.f-scritto', x).textContent = 'Buongiorno a tutti! Scr'; $('.f-campo', x).classList.add('pieno'); const p = $$('.f-proposta', x); p.forEach(n => n.classList.remove('vuota')); $('.f-proposta-parola', p[0]).textContent = 'Scrivo'; $('.f-proposta-parola', p[1]).textContent = 'Scusate'; $('.f-proposta-parola', p[2]).textContent = 'Scrivo invece di parlare'; p[2].classList.add('frase'); p[0].classList.add('presa'); return x; }), 'largo'),
        prova1('nessuna proposta (<code>.vuota</code>): la riga tiene il suo posto, la finestra non cambia altezza', scrive(), 'largo'),
        prova1('a scrittura finita: la frase comincia dall\'inizio, la sua fine sfuma sul bordo del campo (senza <code>.scrivendo</code>)', scrive(x => { $('.f-scritto', x).textContent = $('.scrive-frase', x).textContent.trim(); $('.f-campo', x).classList.add('pieno'); $('.f-di', x).classList.add('attivo'); x.style.maxWidth = '340px'; return x; }), 'largo'),
        prova1('mentre si scrive (<code>.scrivendo</code>): niente sfumatura, il campo segue la fine della riga (qui spinta in fondo)', scrive(x => { $('.f-scritto', x).textContent = $('.scrive-frase', x).textContent.trim(); $('.f-campo', x).classList.add('pieno', 'scrivendo'); x.style.maxWidth = '340px'; const r = $('.f-testo-campo', x); requestAnimationFrame(() => { r.scrollLeft = r.scrollWidth; }); return x; }), 'largo'),
        viva(1440, 900, '../../it/perche/#a-chi', 'La pagina «Perché Kalliope»: la finestra che scrive', 'dal vivo: la frase si scrive al passo di una persona, le parole lunghe con Tab', [['Porta alla finestra', vai('#a-chi')], ['«Rivedi la scrittura»', premi('.persona-scrive .rivedi')]]),
      ]}));

    // ---------- 4. la scena che cambia e la chiusura ----------
    const scena = stato => { const x = da('.conta-scena'); x.dataset.stato = stato; x.style.position = 'relative'; x.style.top = 'auto'; return el('div', {class: 'scena-chiara cat-in-chiara'}, x); };
    const manda = f => { const x = sblocca(da('.manda')); $$('.copia-fatto, .copia-errore', x).forEach(n => { n.hidden = true; }); f(x); return el('div', {class: 'cat-in-notte'}, x); };
    s.append(scheda({nome: 'Che cosa conta: una scena, quattro stati; la chiusura', id: '<code>.conta-elenco</code> <code>.conta-punto</code> <code>.conta-voce</code> (<code>aria-pressed</code>) <code>.conta-scena</code> (<code>data-stato</code>: <code>pari</code> <code>voce</code> <code>tuo</code> <code>promessa</code>) <code>.conta-computer</code> <code>.conta-filo</code> <code>.conta-impulso</code> <code>.conta-altri</code> <code>.conta-altro</code> · <code>.a-chi-elenco</code> <code>.a-chi-non</code> <code>.persona-scrive</code> · <code>.manda</code> (perche.css)',
      regola: 'I quattro punti della ricerca stanno in colonna, ognuno con la riga della voce accanto; la scena accanto (ferma mentre si legge; sotto i 1181 px, sul tablet e al telefono, ferma in fondo allo schermo, e il punto premuto in basso si porta sopra di lei) cambia con il punto a metà schermo o premuto: <b>alla pari</b> la frase pronta detta e la voce che arriva agli altri; <b>la tua voce</b> nella barra della finestra al posto di Giulia; <b>resta tuo</b> il bordo del computer acceso, fuori passa solo la voce; <b>nessuna promessa</b> Paola parla e la sua voce si ferma al bordo del computer, la finestra resta com\'era. Nella chiusura l\'indirizzo della pagina si copia per mandarlo a chi può servire.',
      confine: 'Non quattro schede in fila; la scena non aggiunge fatti ai quattro testi: mostra dove stanno nella finestra e nella riunione.',
      persona: 'Chi decide per sé o per un altro: che cosa promette Kalliope e che cosa no, e a chi mandare la pagina.',
      provenienza: 'I testi: <code>design/lavoro/ricerca/scopo-e-dispositivo-medico.md</code>; il computer: «Sul tuo computer» della strada della home; il punto a metà schermo che cambia la scena: il varco di «stato» (<code>varco.css</code>); la copia dell\'indirizzo: «non ancora» e «installa».',
      movimento: 'Cambiando punto la scena cambia in <code>--durata-conta</code> (360 ms) e un impulso percorre il filo in <code>--durata-conta-impulso</code> (900 ms lineari, come le onde della home): verso chi ascolta (che si gira) o, per «nessuna promessa», da Paola fino al bordo del computer, dove si spegne e riparte altre due volte (<code>--pausa-conta-impulso</code>, 700 ms: una sola volta si leggeva poco; il tratteggio è a 3 px e il punto ha il contorno scuro). Con «riduci movimento» lo stato cambia senza impulso. Il punto con il fuoco o il puntatore si legge intero; i titoli dei punti nascono <code>disabled</code> e li accende lo script (senza script sono titoli); al telefono e sotto i 1181 px lo script legge l\'altezza della scena appiccicata (<code>--conta-scena-alto</code>) e i titoli scorrono con quel margine, così il fuoco non finisce sotto di lei; un punto premuto a metà sotto la scena si porta sopra di lei con lo scorrimento minimo e un altro punto che passa dalla fascia di lettura non prende il suo posto: l\'osservatore dei punti conta solo se la pagina si è mossa da dove stava al clic (o da dove l\'ha lasciata il nostro scorrimento), perciò regge anche una macchina lenta, che consegna gli ingressi in ritardo.',
      verifica: 'Chrome MCP a 1440×900: scorrimento e punti premuti; foto a 390×844.',
      prove: [
        ...['pari', 'voce', 'tuo', 'promessa'].map(k => prova1(`la scena in <code>data-stato="${k}"</code>`, scena(k), 'largo')),
        prova1('i quattro punti: con lo script quello in scena pieno, gli altri tenui (si leggono tutti)', conScript(el('div', {class: 'scena-chiara cat-in-chiara conta'}, da('.conta-elenco'))), 'largo'),
        prova1('un punto non in scena con il fuoco (<code>.sim-fuoco</code>) o il puntatore (<code>.sim-sopra</code>): si legge intero', conScript(el('div', {class: 'scena-chiara cat-in-chiara conta'}, (() => { const x = da('.conta-elenco'); $$('.conta-voce', x)[2].classList.add('sim-fuoco'); $$('.conta-voce', x)[1].classList.add('sim-sopra'); return x; })())), 'largo'),
        prova1('senza script: i quattro titoli sono titoli (<code>disabled</code>, nessuna mano), il primo con la sua riga', el('div', {class: 'scena-chiara cat-in-chiara conta'}, da('.conta-elenco')), 'largo'),
        prova1('«nessuna promessa» con l\'impulso a metà filo (ripetuto tre volte): il punto con il contorno scuro sul tratteggio', (() => { const c = scena('promessa'); const i = $('.conta-impulso', c); i.style.opacity = '1'; i.style.insetInlineStart = '45%'; return c; })(), 'largo'),
        prova1('«A chi serve»: le tre persone con la riga della voce, e «Kalliope non fa per tutti»', el('div', {class: 'a-chi'}, da('.a-chi .tratto-testo')), 'largo'),
        prova1('l\'indirizzo: a riposo (con lo script)', conScript(manda(() => {}))),
        prova1('indirizzo copiato (<code>.copia-fatto</code>)', conScript(manda(x => { $('.copia-fatto', x).hidden = false; }))),
        prova1('indirizzo non copiato (<code>.copia-errore</code>)', conScript(manda(x => { $('.copia-errore', x).hidden = false; }))),
        viva(1440, 900, '../../it/perche/#conta', 'La pagina «Perché Kalliope»: che cosa conta', 'dal vivo: scorri nel riquadro o premi un punto; la scena cambia e l\'impulso parte', [['«Alla pari»', premi('.conta-punto[data-stato=pari] .conta-voce')], ['«La tua voce»', premi('.conta-punto[data-stato=voce] .conta-voce')], ['«Resta tuo»', premi('.conta-punto[data-stato=tuo] .conta-voce')], ['«Nessuna promessa»', premi('.conta-punto[data-stato=promessa] .conta-voce')]]),
        viva(390, 844, '../../it/perche/#conta', 'La pagina «Perché Kalliope» al telefono: che cosa conta', 'al telefono la scena sta ferma in fondo allo schermo mentre i punti scorrono sopra', [['«Nessuna promessa»', premi('.conta-punto[data-stato=promessa] .conta-voce')]]),
        viva(1024, 768, '../../it/perche/#conta', 'La pagina «Perché Kalliope» a 1024×768: che cosa conta', 'sul tablet e nelle finestre da 761 a 1180 px la scena sta ferma in fondo allo schermo come al telefono: premi un punto, la scena si vede', [['«La tua voce»', premi('.conta-punto[data-stato=voce] .conta-voce')], ['«Nessuna promessa»', premi('.conta-punto[data-stato=promessa] .conta-voce')]]),
        viva(1440, 900, '../../it/perche/#prova', 'La pagina «Perché Kalliope»: la chiusura', 'la chiusura dal vivo: la bolla nasce e chi ascolta si gira; «Copia l\'indirizzo» copiato o non riuscito', [['Appunti che funzionano', appuntiFinti(true)], ['Appunti che non funzionano', appuntiFinti(false)], ['«Copia l\'indirizzo»', premi('.copia-indirizzo')]]),
      ]}));
    schermi.forEach(x => x.adatta());
  });

  requestAnimationFrame(() => schermi.forEach(x => x.adatta()));
  const osserva = new ResizeObserver(() => schermi.forEach(x => x.adatta())); osserva.observe(document.body);
  window.__catalogoPerche = {errori, schermi: schermi.length};
  const stato = $('#stato-catalogo'); if (stato && errori.length) stato.textContent += ` · pagina «perché»: ${errori.join(' · ')}`;
})();
