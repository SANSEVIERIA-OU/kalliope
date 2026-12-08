// «Perché Kalliope» messa alla prova come la usa una persona: i due comandi premuti in fretta e a metà del volo, la scheda in secondo piano, «Rivedi la scrittura» premuto più volte,
// «Copia l'indirizzo» che riesce, che non riesce e senza appunti, «riduci movimento», senza JavaScript, senza stili, la tastiera a due ritmi, scorrimento veloce, ancore, ritorno e ricarica.
// Ogni scenario guarda ciò che si vede (posizione, opacità, stato, salti), non solo il testo.
// Uso: node robustezza.mjs <cartella-sito | indirizzo> <uscita> <motore> <WxH> <scenario[,scenario…]> [--percorso=it/perche/] [--rtl]     (PORTA=… per la porta, con una cartella)
// Scenari: primo, rapidi, volo, onde, secondo-piano, rivedi, copia, ridotto, senza-js, senza-stili, senza-token, tastiera, tastiera-veloce, scorrimento, ancore, ritorno, ricarica, a-meta, conta, lettori, tutti
const SKILL = process.env.SKILL;
const {servi} = await import(SKILL + '/scripts/lib/servi.mjs');
const {avvia, pagina, tocco} = await import(SKILL + '/scripts/lib/comune.mjs');
import {mkdirSync, writeFileSync} from 'node:fs';
const [cartella, uscita, motore, misura, elenco, ...opz] = process.argv.slice(2);
const percorso = opz.find(o => o.startsWith('--percorso='))?.split('=')[1] || 'it/perche/';
const rtl = opz.includes('--rtl');
const [W, H] = misura.split('x').map(Number), tel = W <= 760;
mkdirSync(uscita, {recursive: true});
const TUTTI = ['primo', 'scene-aperte', 'senza-tempi', 'scrittura', 'tocco', 'etichette', 'rapidi', 'volo', 'onde', 'secondo-piano', 'rivedi', 'copia', 'ridotto', 'senza-js', 'senza-stili', 'senza-token', 'tastiera', 'tastiera-veloce', 'scorrimento', 'ancore', 'ritorno', 'ricarica', 'a-meta', 'conta', 'conta-basso', 'conta-presto', 'conta-scorri', 'voce-tua', 'comandi-fermi', 'lettori'];
const scenari = elenco === 'tutti' ? TUTTI : elenco.split(',');
const ok = (n, v, d = '') => { console.log(`${v ? 'ok   ' : 'NO   '}${n}${d ? ' · ' + d : ''}`); };
const aSchermo = (n, d = '') => console.log(`--   ${n}${d ? ' · ' + d : ''}`);
let server = null, base;
if (/^https?:\/\//.test(cartella)) base = cartella.endsWith('/') ? cartella : cartella + '/';
else { server = await servi(cartella, {porta: +process.env.PORTA || 0, fresco: true}); base = `http://127.0.0.1:${server.address().port}/`; }
const b = await avvia(motore);
const FINTA_OK = `window.__copiato = []; Object.defineProperty(navigator, 'clipboard', {value: {writeText: t => { window.__copiato.push(t); return Promise.resolve(); }}, configurable: true});`;
const FINTA_NO = `window.__copiato = []; Object.defineProperty(navigator, 'clipboard', {value: {writeText: () => Promise.reject(new Error('no'))}, configurable: true});`;
const SENZA_APPUNTI = `Object.defineProperty(navigator, 'clipboard', {value: undefined, configurable: true});`;
async function apri({ridotto = false, js = true, prima = null, url = null, blocca = null} = {}) {
  const ctx = await b.newContext({viewport: {width: W, height: H}, reducedMotion: ridotto ? 'reduce' : 'no-preference', javaScriptEnabled: js, ...tocco(motore, tel)});
  const errori = []; const p = pagina(await ctx.newPage(), errori);
  p.on('requestfailed', r => { const e = (r.failure() || {}).errorText || ''; if (!/ABORT|cancel|interrupt/i.test(e) && !blocca) errori.push(`richiesta fallita: ${r.url()} ${e}`); });
  p.on('response', r => { if (r.status() >= 400) errori.push(`${r.status()} ${r.url()}`); });
  if (blocca) await ctx.route(blocca, r => r.abort());
  if (prima) await prima(p, ctx);
  await p.goto(base + (url ?? percorso), {waitUntil: 'load'});
  return {ctx, p, errori};
}
const foto = (p, n, o = {}) => p.screenshot({path: `${uscita}/${n}-${motore}-${misura}${rtl ? '-rtl' : ''}.png`, ...o});
const nome = `${motore} ${misura}`;
const tocca = (p, sel) => tel && motore !== 'firefox' ? p.tap(sel) : p.click(sel);
const aspetta = async (p, cond, arg, max = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < max) { if (await p.evaluate(cond, arg)) return Date.now() - t0; await p.waitForTimeout(50); } return -1; };
const FRASE_FUORI = "Sono d'accordo con Paola. Però la consegna del 14/3 mi sembra stretta: possiamo sentirci venerdì alle 15:30?";

// ---------- ciò che si vede della scena del primo schermo ----------
const statoPalco = () => {
  const q = s => document.querySelector(s), qq = s => [...document.querySelectorAll(s)];
  const palco = q('.palco-fuori'), tile = q('.posto-tu > .riquadro.tu'), bolla = q('.bolla-fuori'), tela = q('canvas.onde-fuori');
  let pixel = 0;
  try { const d = tela.getContext('2d').getImageData(0, 0, tela.width, tela.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) pixel++; } catch (e) { pixel = -1; }
  const persone = qq('.chiamata-fuori .riquadro.persona');
  return {
    dentro: palco.classList.contains('dentro'),
    premuto: qq('.due-modi .modo').filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.modo),
    inVolo: tile.classList.contains('in-volo'), parla: tile.classList.contains('parla'),
    animazioniTile: tile.getAnimations().length, animazioniBolla: bolla.getAnimations().length,
    paolaParla: q('.chiamata-fuori .paola').classList.contains('parla'),
    attesa: qq('.bolla-fuori .p.attesa').length, parole: qq('.bolla-fuori .p').length,
    guarda: persone.filter(x => x.classList.contains('guarda')).length, persone: persone.length,
    pixelOnde: pixel,
    alone: (q('.posto-tu .alone') || {style: {}}).style.opacity || '', barre: qq('.posto-tu .barre i').map(x => x.style.transform).filter(Boolean).length,
    tileTrasformata: getComputedStyle(tile).transform, bollaTrasformata: getComputedStyle(bolla).transform,
    testo: q('.bolla-fuori .bolla-testo').textContent.replace(/\s+/g, ' ').trim(),
  };
};
// campiona ogni fotogramma la posizione del riquadro e della bolla (per vedere un salto)
const AVVIA_CAMPIONI = () => {
  window.__camp = []; window.__campOn = true;
  const t = document.querySelector('.posto-tu > .riquadro.tu'), bo = document.querySelector('.bolla-fuori');
  const f = () => { if (!window.__campOn) return; const a = t.getBoundingClientRect(), c = bo.getBoundingClientRect(); window.__camp.push({t: performance.now(), tx: a.left, ty: a.top, tw: a.width, bx: c.left, by: c.top}); requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
const FERMA_CAMPIONI = () => { window.__campOn = false; return window.__camp; };

// ---------- la tastiera ----------
const descrivi = () => {
  const e = document.activeElement; if (!e || e === document.body) return null;
  const r = e.getBoundingClientRect(), barra = document.querySelector('.barra').getBoundingClientRect();
  let op = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) op = Math.min(op, +getComputedStyle(n).opacity);
  const cs = getComputedStyle(e);
  const scena = document.querySelector('.conta-scena'), sc = scena && getComputedStyle(scena).position === 'sticky' ? scena.getBoundingClientRect() : null;
  const sotto = !e.closest('.barra, .salta') && r.top < barra.bottom - 1 && r.bottom > 0;
  const sottoScena = !!sc && r.bottom > sc.top + 1 && r.top < sc.bottom - 1 && r.right > sc.left && r.left < sc.right;
  return {nome: (e.getAttribute('aria-label') || e.textContent || e.tagName).replace(/[⁦-⁩]/g, '').trim().replace(/\s+/g, ' ').slice(0, 40), classe: String(e.className).slice(0, 24), tag: e.tagName.toLowerCase(),
    top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), opacita: op,
    anello: e.matches(':focus-visible') && cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, sotto, sottoScena,
    inSchermo: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, yDoc: Math.round(scrollY + r.top), y: Math.round(scrollY)};
};
async function giro(p, ritmo, max = 60) {
  const soste = [];
  await p.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); scrollTo(0, 0); });
  for (let k = 0; k < max; k++) {
    await p.keyboard.press('Tab');
    await p.waitForTimeout(ritmo > 0 ? ritmo : 15);
    const d = await p.evaluate(descrivi);
    if (!d) break;
    const ult = soste[soste.length - 1];
    if (ult && ult.nome === d.nome && ult.classe === d.classe && ult.yDoc === d.yDoc) break;
    if (soste.length && soste[0].nome === d.nome && soste[0].classe === d.classe && k > 3) break;
    soste.push(d);
  }
  return soste;
}
// il testo che si vede e non si vede (opacità 0 o fuori da tutto)
const INVISIBILI = () => {
  const out = [];
  for (const e of document.querySelectorAll('main *, .piede *')) {
    if (e.closest('.solo-lettori, [aria-hidden=true], [role=img], [hidden], template, svg, canvas, script, style')) continue;
    const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' ');
    if (!t) continue;
    let op = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) op = Math.min(op, +getComputedStyle(n).opacity);
    const cs = getComputedStyle(e);
    if (op < 0.3 || cs.visibility === 'hidden' || cs.display === 'none' || !e.getClientRects().length) out.push(`${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} «${t.slice(0, 40)}» opacità ${op.toFixed(2)}`);
  }
  return out;
};
const orizzontale = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;

for (const sc of scenari) {
  console.log(`\n== ${sc} · ${nome}${rtl ? ' · da destra a sinistra' : ''}`);
  try {
    // =================================================================================================================
    if (sc === 'primo') {
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(800);
      const s0 = await p.evaluate(statoPalco);
      ok('all\'arrivo la frase è in chat (fuori), il comando «In chat» è premuto', !s0.dentro && s0.premuto.join() === 'chat', JSON.stringify({dentro: s0.dentro, premuto: s0.premuto}));
      await p.waitForTimeout(15500);
      const s1 = await p.evaluate(statoPalco);
      ok('dopo l\'arrivo: la frase è detta (dentro), «Con Kalliope» premuto, nessuna parola in attesa, tutti si sono girati, riquadro fermo', s1.dentro && s1.premuto.join() === 'voce' && s1.attesa === 0 && s1.guarda === s1.persone && !s1.parla && s1.animazioniTile === 0 && s1.inVolo === false && s1.pixelOnde === 0, JSON.stringify({d: s1.dentro, p: s1.premuto, a: s1.attesa, g: s1.guarda, pa: s1.parla, an: s1.animazioniTile, v: s1.inVolo, px: s1.pixelOnde}));
      ok('il testo della bolla resta la frase intera', s1.testo === FRASE_FUORI, s1.testo.slice(0, 80));
      const comandi = await p.evaluate(() => { const v = e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }; return {azione: v(document.querySelector('#comandi-apertura .azione')), chat: v(document.querySelector('.modo[data-modo=chat]')), voce: v(document.querySelector('.modo[data-modo=voce]')), h1: v(document.querySelector('h1'))}; });
      ok('nel primo schermo stanno «Scarica e installa», i due comandi e il titolo', comandi.azione && comandi.chat && comandi.voce && comandi.h1, JSON.stringify(comandi));
      ok('la pagina non scorre di lato', (await p.evaluate(orizzontale)) <= 0, String(await p.evaluate(orizzontale)));
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await foto(p, 'primo');
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'rapidi') {
      // i due comandi premuti di fila, a ritmi diversi, in tutte e due le direzioni; alla fine lo stato è quello dell'ultimo comando premuto e non resta niente a metà
      const finale = (s, ultimo, dopo) => {
        const voce = ultimo === 'voce';
        const quanto = voce ? (s.dentro && s.premuto.join() === 'voce' && s.attesa === 0 && s.guarda === s.persone && s.parla === false) : (!s.dentro && s.premuto.join() === 'chat' && s.attesa === 0 && s.guarda === 0 && s.parla === false);
        return quanto && s.animazioniTile === 0 && s.animazioniBolla === 0 && !s.inVolo && s.pixelOnde === 0 && s.alone === '' && s.barre === 0 && s.testo === FRASE_FUORI;
      };
      for (const ritmo of [0, 90, 250, 600]) {
        for (const ultimo of ['voce', 'chat']) {
          const {ctx, p, errori} = await apri();
          await p.waitForTimeout(500);
          const seq = ultimo === 'voce' ? ['voce', 'chat', 'voce', 'chat', 'voce'] : ['chat', 'voce', 'chat', 'voce', 'chat'];
          for (const m of seq) { await p.evaluate(m => document.querySelector(`.modo[data-modo=${m}]`).click(), m); if (ritmo) await p.waitForTimeout(ritmo); }
          // una voce che parte dura 9,3 s; si aspetta di più
          await p.waitForTimeout(ultimo === 'voce' ? 12500 : 2500);
          const s = await p.evaluate(statoPalco);
          ok(`${seq.length} pressioni ogni ${ritmo} ms, l'ultima «${ultimo === 'voce' ? 'Con Kalliope' : 'In chat'}»: la scena è nello stato dell'ultima e non resta niente a metà`, finale(s, ultimo), JSON.stringify({d: s.dentro, p: s.premuto, a: s.attesa, g: s.guarda, pa: s.parla, an: [s.animazioniTile, s.animazioniBolla], v: s.inVolo, px: s.pixelOnde, al: s.alone, ba: s.barre}));
          ok('  console pulita', errori.length === 0, errori.join(' | '));
          await ctx.close();
        }
      }
    }
    // =================================================================================================================
    if (sc === 'volo') {
      // premuto a metà del volo: il riquadro e la bolla devono ripartire da dove sono, non da dove erano (nessun salto)
      for (const [da, dopo] of [['voce', 150], ['chat', 150], ['voce', 60], ['chat', 300], ['voce', 30], ['chat', 30]]) {
        const {ctx, p} = await apri();
        await p.waitForTimeout(500);
        // le due posizioni a riposo (la lunghezza del volo)
        const pos = () => p.evaluate(() => { const a = document.querySelector('.posto-tu > .riquadro.tu').getBoundingClientRect(), c = document.querySelector('.bolla-fuori').getBoundingClientRect(); return {tx: a.left, ty: a.top, bx: c.left}; });
        await p.evaluate(() => document.querySelector('.modo[data-modo=chat]').click()); await p.waitForTimeout(1000);
        const pc = await pos();
        await p.evaluate(() => document.querySelector('.modo[data-modo=voce]').click()); await p.waitForTimeout(1000);
        const pv = await pos();
        const gamba = Math.max(1, Math.hypot(pc.tx - pv.tx, pc.ty - pv.ty)), gambaB = Math.max(1, Math.abs(pc.bx - pv.bx));
        // porta la scena a «da» e falla posare
        await p.evaluate(m => document.querySelector(`.modo[data-modo=${m}]`).click(), da); await p.waitForTimeout(1000);
        await p.evaluate(AVVIA_CAMPIONI);
        const altro = da === 'voce' ? 'chat' : 'voce';
        await p.evaluate(m => { window.__t0 = performance.now(); document.querySelector(`.modo[data-modo=${m}]`).click(); }, altro);
        await p.waitForTimeout(dopo);
        // dove si vede il riquadro nell'istante della seconda pressione (P0) e il posto dove va (T: il posto a riposo di «da»)
        const P0 = await p.evaluate(m => { const a = document.querySelector('.posto-tu > .riquadro.tu').getBoundingClientRect(), c = document.querySelector('.bolla-fuori').getBoundingClientRect(); window.__t1 = performance.now(); document.querySelector(`.modo[data-modo=${m}]`).click(); return {tx: a.left, ty: a.top, bx: c.left}; }, da);
        await p.waitForTimeout(1400);
        const camp = await p.evaluate(FERMA_CAMPIONI), t1 = await p.evaluate(() => window.__t1);
        const T = da === 'voce' ? pv : pc;
        // il primo fotogramma dopo la pressione: deve partire da dove si vedeva (P0) verso T, non dalla fine del volo di prima. In un fotogramma la curva d'entrata fa al più una parte
        // della strada che resta (la prima è la più grande: circa un terzo a 30 fotogrammi al secondo, un sesto a 60): oltre il 40% della strada che resta (più 4 px) è un salto
        let k = camp.findIndex(c => c.t >= t1); if (k < 0) k = camp.length - 1;
        const f1 = camp[k];
        const resta = Math.hypot(T.tx - P0.tx, T.ty - P0.ty), restaB = Math.abs(T.bx - P0.bx);
        const salto = Math.hypot(f1.tx - P0.tx, f1.ty - P0.ty), saltoBolla = Math.abs(f1.bx - P0.bx);
        const ok1 = salto <= 0.4 * resta + 4, ok2 = saltoBolla <= 0.4 * restaB + 5;
        ok(`${da}→${altro}, dopo ${dopo} ms di nuovo ${da}: il riquadro riparte da dov'è (${salto.toFixed(0)} px in un fotogramma, restano ${resta.toFixed(0)} su un volo di ${gamba.toFixed(0)}) e la bolla pure (${saltoBolla.toFixed(0)} su ${restaB.toFixed(0)})`, ok1 && ok2, `riquadro ${salto.toFixed(1)} px (limite ${(0.4 * resta + 4).toFixed(1)}), bolla ${saltoBolla.toFixed(1)} px (limite ${(0.4 * restaB + 5).toFixed(1)}); fotogramma a ${(f1.t - t1).toFixed(0)} ms`);
        await ctx.close();
      }
    }
    // =================================================================================================================
    if (sc === 'onde') {
      // «In chat» premuto mentre le onde partono da «Tu»: nessuno si gira dopo, nessuna onda resta
      const {ctx, p} = await apri();
      await p.waitForTimeout(500);
      await p.evaluate(() => document.querySelector('.modo[data-modo=chat]').click()); await p.waitForTimeout(900);
      await p.evaluate(() => document.querySelector('.modo[data-modo=voce]').click());
      // le onde partono a ogni picco dell'intensità: si cerca un istante in cui ce n'è una in volo
      const t = await aspetta(p, () => { const c = document.querySelector('canvas.onde-fuori'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) return true; return false; }, null, 6000);
      ok('una onda parte mentre la voce dice la frase', t >= 0, `dopo ${t} ms`);
      await p.evaluate(() => document.querySelector('.modo[data-modo=chat]').click());
      await p.waitForTimeout(1800);
      const s = await p.evaluate(statoPalco);
      ok('premuto «In chat» con un\'onda in volo: la scena è «in chat», nessuno si gira, nessuna onda sulla tela', !s.dentro && s.guarda === 0 && s.pixelOnde === 0 && s.attesa === 0, JSON.stringify({d: s.dentro, g: s.guarda, px: s.pixelOnde, a: s.attesa}));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'secondo-piano') {
      const nascondiScheda = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', {get: () => true, configurable: true}); Object.defineProperty(document, 'visibilityState', {get: () => 'hidden', configurable: true}); document.dispatchEvent(new Event('visibilitychange')); });
      const mostraScheda = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', {get: () => false, configurable: true}); Object.defineProperty(document, 'visibilityState', {get: () => 'visible', configurable: true}); document.dispatchEvent(new Event('visibilitychange')); });
      // 1. la scheda va in secondo piano prima di Invio: la scena non avanza finché non torna
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(2600);
      await nascondiScheda(p);
      await p.waitForTimeout(4000);
      const a = await p.evaluate(statoPalco);
      ok('in secondo piano prima di Invio, dopo 4 s la frase è ancora in chat (l\'orologio della scena è fermo)', !a.dentro, JSON.stringify({d: a.dentro}));
      await mostraScheda(p);
      await p.waitForTimeout(2200);
      const a2 = await p.evaluate(statoPalco);
      ok('tornata in primo piano, Invio arriva da dove era: la scena è dentro', a2.dentro, JSON.stringify({d: a2.dentro}));
      // 2. in secondo piano mentre la voce dice la frase: le parole si fermano e riprendono
      await p.waitForTimeout(1800);
      const prima = (await p.evaluate(statoPalco)).attesa;
      await nascondiScheda(p);
      await p.waitForTimeout(4000);
      const durante = (await p.evaluate(statoPalco)).attesa;
      ok('in secondo piano mentre parla: le parole accese non avanzano', durante === prima, `attesa prima ${prima}, dopo ${durante}`);
      await mostraScheda(p);
      await p.waitForTimeout(11000);
      const fine = await p.evaluate(statoPalco);
      ok('tornata in primo piano la voce finisce: nessuna parola in attesa, tutti girati, niente a metà', fine.attesa === 0 && fine.guarda === fine.persone && fine.pixelOnde === 0 && fine.animazioniTile === 0 && !fine.parla, JSON.stringify({a: fine.attesa, g: fine.guarda, px: fine.pixelOnde, an: fine.animazioniTile, pa: fine.parla}));
      // 3. i turni (corsie) e le animazioni CSS: nessuna resta in pausa
      const ferme = await p.evaluate(() => document.getAnimations().filter(x => x.playState === 'paused').map(x => (x.animationName || x.constructor.name)));
      ok('nessuna animazione resta in pausa dopo il ritorno', ferme.length === 0, ferme.join(','));
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'rivedi') {
      const {ctx, p, errori} = await apri();
      await p.evaluate(() => document.querySelector('#a-chi').scrollIntoView({block: 'start'}));
      await p.waitForTimeout(1500);
      const FRASE = 'Buongiorno a tutti! Scrivo invece di parlare, ma vi seguo benissimo.';
      // un campionatore: ogni 40 ms il testo scritto deve essere l'inizio della frase (due scritture insieme lo sporcano)
      await p.evaluate(F => { window.__sporco = []; window.__max = 0; window.__scrittoOn = true; const c = () => { if (!window.__scrittoOn) return; const t = document.querySelector('.f-scritto').textContent; window.__max = Math.max(window.__max, t.length); if (!F.startsWith(t)) window.__sporco.push(t); setTimeout(c, 40); }; c(); }, FRASE);
      // scrive da sola la prima volta; la si ripete a metà, più volte, a ritmi diversi
      await p.waitForTimeout(3500);
      for (const ritardo of [0, 120, 400, 900, 30]) { await p.evaluate(() => document.querySelector('.rivedi').click()); await p.waitForTimeout(ritardo); }
      const t = await aspetta(p, () => document.querySelector('.f-pulsante.f-di').classList.contains('attivo'), null, 20000);
      await p.waitForTimeout(500);
      const fin = await p.evaluate(() => ({testo: document.querySelector('.f-scritto').textContent, presa: document.querySelectorAll('.f-proposta.presa').length, proposte: [...document.querySelectorAll('.f-proposta-parola')].map(x => x.textContent), sporco: window.__sporco.slice(0, 3), max: window.__max}));
      ok('premuto più volte a metà scrittura: la frase finisce intera, una sola volta', t >= 0 && fin.testo === FRASE, JSON.stringify(fin.testo.slice(0, 80)));
      ok('  in nessun momento il testo scritto è mescolato (sempre l\'inizio della frase)', fin.sporco.length === 0, JSON.stringify(fin.sporco));
      ok('  alla fine nessuna proposta resta e nessuna è «presa»', fin.presa === 0 && fin.proposte.every(x => x === ''), JSON.stringify(fin));
      // premuto a scrittura finita: ricomincia vuota e riscrive
      await p.click('.rivedi'); await p.waitForTimeout(700);
      const v = await p.evaluate(() => ({testo: document.querySelector('.f-scritto').textContent, attivo: document.querySelector('.f-pulsante.f-di').classList.contains('attivo')}));
      ok('premuto a frase finita: ricomincia dal vuoto e «Di\'» si spegne', v.testo.length < 12 && !v.attivo, JSON.stringify(v));
      // il fuoco resta sul pulsante
      const f = await p.evaluate(() => document.activeElement.className);
      ok('il fuoco resta sul pulsante', /rivedi/.test(f), f);
      await p.evaluate(() => { window.__scrittoOn = false; });
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'scrittura') {
      // la finestra che scrive: il cursore (la fine di ciò che si è scritto) sta sempre dentro il campo, anche quando la riga è più lunga del campo (da destra a sinistra compreso)
      const {ctx, p, errori} = await apri();
      await p.evaluate(() => document.querySelector('.persona-scrive').scrollIntoView({block: 'center'}));
      await p.waitForTimeout(1500);
      const campioni = [];
      const t0 = Date.now();
      while (Date.now() - t0 < 16000) {
        const c = await p.evaluate(() => { const r = document.querySelector('.f-testo-campo').getBoundingClientRect(), k = document.querySelector('.f-cursore').getBoundingClientRect(), t = document.querySelector('.f-scritto').textContent.length; return {t, dentro: k.width > 0 && k.left >= r.left - 1 && k.right <= r.right + 1, cursore: [Math.round(k.left), Math.round(k.right)], campo: [Math.round(r.left), Math.round(r.right)], largo: document.querySelector('.f-linea').getBoundingClientRect().width, dir: getComputedStyle(document.querySelector('.f-testo-campo')).direction}; });
        campioni.push(c);
        if (c.t >= 68) break;
        await p.waitForTimeout(250);
      }
      const fuori = campioni.filter(c => c.t > 0 && !c.dentro);
      const lungo = campioni.some(c => c.largo > c.campo[1] - c.campo[0]);
      ok(`mentre si scrive il cursore sta nel campo (${campioni.length} letture, riga più lunga del campo: ${lungo ? 'sì' : 'no'}, direzione ${campioni[0].dir})`, fuori.length === 0 && campioni.at(-1).t >= 68, JSON.stringify(fuori.slice(0, 3)));
      // finita la frase: «Di'» si accende, il campo resta sulla fine per --pausa-scrittura-fine (si rilegge), poi torna all'inizio (la fine sfuma)
      {
        const t0 = Date.now(); let tAttivo = null, tTorna = null, scrollPausa = null;
        while (Date.now() - t0 < 9000) {
          const q = await p.evaluate(() => ({attivo: document.querySelector('.f-pulsante.f-di').classList.contains('attivo'), scrivendo: document.querySelector('.f-campo').classList.contains('scrivendo'), scroll: Math.round(document.querySelector('.f-testo-campo').scrollLeft)}));
          const t = Date.now() - t0;
          if (q.attivo && tAttivo === null) tAttivo = t;
          if (q.attivo && q.scrivendo) scrollPausa = q.scroll;
          if (q.attivo && !q.scrivendo && tTorna === null) tTorna = t;
          if (tTorna !== null && t - tTorna > 1800) break;
          await p.waitForTimeout(60);
        }
        const pausa = tAttivo === null || tTorna === null ? -1 : tTorna - tAttivo;
        ok(`finita la frase «Di'» si accende e il campo resta sulla fine per una pausa (${pausa} ms; attesa 900 ms) prima di tornare all'inizio`, pausa >= 700 && pausa <= 1400, JSON.stringify({tAttivo, tTorna, scrollPausa}));
      }
      await p.waitForTimeout(300);
      // a scrittura finita la frase comincia dall'inizio (non «i! Scrivo…» o «arlare, ma…») e la sua fine sfuma sul bordo del campo; mentre si scrive niente maschera (si vede il cursore)
      const riposo = await p.evaluate(() => { const r = document.querySelector('.f-testo-campo'), a = r.getBoundingClientRect(), sc = document.querySelector('.f-scritto'); const n = sc.firstChild; const i0 = [...n.textContent].findIndex(c => !/\p{Cf}/u.test(c)); const g = document.createRange(); g.setStart(n, i0); g.setEnd(n, i0 + 1); const q = g.getBoundingClientRect(); return {primoVisibile: q.left >= a.left - 0.5 && q.right <= a.right + 0.5, primo: n.textContent[i0], maschera: getComputedStyle(r).maskImage || getComputedStyle(r).webkitMaskImage, scrivendo: document.querySelector('.f-campo').classList.contains('scrivendo'), scroll: Math.round(r.scrollLeft), lunga: sc.getBoundingClientRect().width > a.width}; });
      ok(`a scrittura finita la frase comincia dall'inizio («${riposo.primo}» dentro il campo) e la fine sfuma (${riposo.lunga ? 'riga più lunga del campo' : 'riga corta'}; maschera: ${/none/.test(String(riposo.maschera)) ? 'nessuna' : 'sì'})`, riposo.primoVisibile && !riposo.scrivendo && !/none/.test(String(riposo.maschera)), JSON.stringify(riposo));
      await foto(p, 'scrittura-finita');
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'tocco') {
      // con il dito (al telefono un tocco vero dove il motore lo sa fare: Chromium e WebKit; Firefox non ha il contesto con il tocco, lì un clic)
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(900);
      const st = () => p.evaluate(statoPalco);
      await tocca(p, '.modo[data-modo=chat]'); await p.waitForTimeout(900);
      let s0 = await st();
      ok('tocco su «In chat»: la frase torna fuori, «In chat» premuto', !s0.dentro && s0.premuto.join() === 'chat', JSON.stringify({d: s0.dentro, p: s0.premuto}));
      await tocca(p, '.modo[data-modo=voce]'); await p.waitForTimeout(1500);
      s0 = await st();
      ok('tocco su «Con Kalliope»: la frase è detta (dentro), «Con Kalliope» premuto', s0.dentro && s0.premuto.join() === 'voce', JSON.stringify({d: s0.dentro, p: s0.premuto}));
      const misure = await p.evaluate(() => [...document.querySelectorAll('.modo, .rivedi, .conta-voce, .copia-indirizzo')].filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return `${e.textContent.trim().slice(0, 14)} ${Math.round(r.width)}×${Math.round(r.height)}`; }));
      aSchermo('misure dei comandi da toccare', misure.join(' | '));
      await p.evaluate(() => document.querySelector('#a-chi').scrollIntoView({block: 'start'})); await p.waitForTimeout(1500);
      await tocca(p, '.rivedi'); await p.waitForTimeout(700);
      const t = await p.evaluate(() => document.querySelector('.f-scritto').textContent.length);
      ok('tocco su «Rivedi la scrittura»: ricomincia (poche lettere dopo 0,7 s)', t < 12, String(t));
      await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(1200);
      for (const stt of ['promessa', 'tuo', 'voce', 'pari']) {
        await p.evaluate(x => document.querySelector(`.conta-punto[data-stato=${x}] .conta-voce`).scrollIntoView({block: 'center'}), stt); await p.waitForTimeout(300);
        await tocca(p, `.conta-punto[data-stato=${stt}] .conta-voce`); await p.waitForTimeout(500);
        const q = await p.evaluate(() => ({stato: document.querySelector('.conta-scena').dataset.stato, premuti: [...document.querySelectorAll('.conta-voce[aria-pressed=true]')].length}));
        ok(`tocco sul punto «${stt}»: la scena cambia e un punto solo è premuto`, q.stato === stt && q.premuti === 1, JSON.stringify(q));
      }
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'etichette') {
      // l'etichetta del tuo riquadro («Tu · microfono «Kalliope»» dentro, «Tu · in chat» fuori) sta in una riga, in ogni lingua e in tutti e due gli stati (con en-XA: --percorso=en-XA/perche/)
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(1500);
      const righe = () => p.evaluate(() => { const out = {}; for (const n of document.querySelectorAll('.posto-tu .riquadro.tu .nome')) { if (!n.getClientRects().length) continue; const tops = new Set(); for (const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); w.nextNode();) { if (!w.currentNode.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(w.currentNode); for (const q of r.getClientRects()) if (q.width > 1) tops.add(Math.round(q.top)); } out[n.className.replace('nome ', '')] = {righe: tops.size, testo: n.textContent.replace(/\s+/g, ' ').trim(), corto: n.closest('.riquadro').classList.contains('nome-corto')}; } return out; });
      let r = await righe();
      ok('«con Kalliope»: l\'etichetta di «Tu» sta in una riga', Object.values(r).length === 1 && Object.values(r).every(x => x.righe === 1), JSON.stringify(r));
      await p.click('.modo[data-modo=chat]'); await p.waitForTimeout(1200);
      r = await righe();
      ok('«in chat»: l\'etichetta di «Tu» sta in una riga', Object.values(r).length === 1 && Object.values(r).every(x => x.righe === 1), JSON.stringify(r));
      await p.click('.modo[data-modo=voce]'); await p.waitForTimeout(1500);
      r = await righe();
      ok('di nuovo «con Kalliope»: una riga', Object.values(r).length === 1 && Object.values(r).every(x => x.righe === 1), JSON.stringify(r));
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'senza-tempi') {
      // il file dei tempi della voce (voce/tempi.json) non arriva: la scena va avanti con i tempi di riserva e finisce, senza errori della pagina
      const {ctx, p, errori} = await apri({blocca: /voce\/tempi\.json/});
      await p.waitForTimeout(16500);
      const s1 = await p.evaluate(statoPalco);
      ok('senza i tempi della voce la scena arriva a «con Kalliope», le parole si sono accese tutte, chi ascolta è girato, niente a metà', s1.dentro && s1.attesa === 0 && s1.guarda === s1.persone && !s1.parla && s1.pixelOnde === 0 && s1.animazioniTile === 0, JSON.stringify({d: s1.dentro, a: s1.attesa, g: s1.guarda, pa: s1.parla, px: s1.pixelOnde}));
      const veri = errori.filter(e => !/Failed to load resource|ERR_FAILED|net::/.test(e));
      ok('nessun errore della pagina (l\'unica segnalazione è la richiesta bloccata)', veri.length === 0, veri.join(' | '));
      await p.click('.modo[data-modo=chat]'); await p.waitForTimeout(800); await p.click('.modo[data-modo=voce]'); await p.waitForTimeout(13000);
      const s2 = await p.evaluate(statoPalco);
      ok('premuti i comandi, torna a «con Kalliope» e finisce ancora', s2.dentro && s2.attesa === 0 && s2.guarda === s2.persone, JSON.stringify({d: s2.dentro, a: s2.attesa, g: s2.guarda}));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'scene-aperte') {
      // le scene si allargano dai lati mentre entrano (scena-entra, view() da 0% a 35% dell'entrata): quando una scena è entrata (la sua cima nel 55% alto dello schermo) è a tutta larghezza,
      // senza ritaglio ai lati, e quella di prima non si vede accanto. La foto «intera» scattata a pagina ferma in cima mostrava lo stato prima dell'entrata (difetto 1 dell'incarico 3d-b)
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(800);
      for (const id of ['perche', 'a-chi', 'conta', 'prova']) {
        await p.evaluate(id => { const e = document.getElementById(id); scrollTo({top: e.getBoundingClientRect().top + scrollY - innerHeight * 0.45, behavior: 'instant'}); }, id);
        await p.waitForTimeout(1300);
        const r = await p.evaluate(id => { const e = document.getElementById(id), c = getComputedStyle(e), b = e.getBoundingClientRect(); return {clip: c.clipPath, sinistra: Math.round(b.left), destra: Math.round(innerWidth - b.right), alto: Math.round(b.top)}; }, id);
        const lati = /^none$|^inset\(0px( 0px)* round/.test(r.clip) || /^inset\(0px round/.test(r.clip);
        ok(`«${id}» entrato (cima a ${r.alto} px su ${H}): nessun ritaglio ai lati`, lati, JSON.stringify(r));
      }
      // e prima di entrare è ritagliato: la prova vede la differenza (non passa sempre)
      await p.evaluate(() => scrollTo({top: 0, behavior: 'instant'})); await p.waitForTimeout(800);
      const prima = await p.evaluate(() => getComputedStyle(document.getElementById('prova')).clipPath);
      aSchermo('«prova» sotto la piega, con la pagina in cima', prima);
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'copia') {
      const vai = p => p.evaluate(() => document.querySelector('#prova').scrollIntoView({block: 'start'})).then(() => p.waitForTimeout(1300));
      const vedi = () => { const r = e => { if (!e) return null; const x = e.getBoundingClientRect(); return {top: Math.round(x.top), bottom: Math.round(x.bottom), visibile: x.width > 0 && getComputedStyle(e).visibility !== 'hidden'}; }; return {fatto: r([...document.querySelectorAll('.copia-fatto')].find(e => !e.hidden)), errore: r([...document.querySelectorAll('.copia-errore')].find(e => !e.hidden)), pulsante: r(document.querySelector('.copia-indirizzo')), bottoneVisibile: !document.querySelector('.copia-indirizzo').hidden, h: innerHeight, annuncio: document.querySelector('.copia-esito').textContent.trim()}; };
      // appunti che riescono
      let k = await apri({prima: p => p.addInitScript(FINTA_OK)}); let p = k.p;
      await vai(p);
      await p.click('.copia-indirizzo'); await p.waitForTimeout(500);
      let v = await p.evaluate(vedi), c = await p.evaluate(() => window.__copiato);
      ok('appunti che riescono: «Copiato…» sotto il pulsante, tutto nello schermo, e l\'indirizzo copiato è quello della pagina senza ancora', v.fatto && v.fatto.visibile && v.fatto.bottom <= v.h && v.fatto.top >= v.pulsante.bottom - 4 && !v.errore && c.length === 1 && /\/it\/perche\/$/.test(c[0]), JSON.stringify({v, c}));
      await foto(p, 'copia-fatta');
      // due volte di fila: un messaggio solo
      await p.click('.copia-indirizzo'); await p.click('.copia-indirizzo'); await p.waitForTimeout(500);
      v = await p.evaluate(vedi);
      ok('premuto due volte di fila: resta un messaggio solo', v.fatto && !v.errore, JSON.stringify(v));
      ok('  console pulita', k.errori.length === 0, k.errori.join(' | '));
      await k.ctx.close();
      // appunti che non riescono
      k = await apri({prima: p => p.addInitScript(FINTA_NO)}); p = k.p;
      await vai(p);
      await p.click('.copia-indirizzo'); await p.waitForTimeout(500);
      v = await p.evaluate(vedi);
      ok('appunti che non riescono: «Non riesco a copiarlo…» nello schermo sotto il pulsante, nessun «Copiato»', v.errore && v.errore.visibile && v.errore.bottom <= v.h && v.errore.top >= v.pulsante.bottom - 4 && !v.fatto, JSON.stringify(v));
      await foto(p, 'copia-non-riuscita');
      ok('  console pulita (un rifiuto gestito non è un errore)', k.errori.length === 0, k.errori.join(' | '));
      await k.ctx.close();
      // senza appunti (niente navigator.clipboard): il pulsante non c'è e niente si finge
      k = await apri({prima: p => p.addInitScript(SENZA_APPUNTI)}); p = k.p;
      await vai(p);
      v = await p.evaluate(vedi);
      ok('senza appunti: il pulsante resta nascosto (nessun comando che non funziona)', !v.bottoneVisibile && !v.fatto && !v.errore, JSON.stringify(v));
      await foto(p, 'copia-senza-appunti');
      // senza appunti la persona può copiare l'indirizzo dalla barra: gli altri comandi della chiusura ci sono
      const altri = await p.evaluate(() => [...document.querySelectorAll('#prova .comandi a')].map(a => a.textContent.trim()));
      ok('  restano «Scarica e installa» e «Stato e limiti»', altri.length === 2, JSON.stringify(altri));
      await k.ctx.close();
      // un rifiuto dopo un successo: il messaggio cambia
      k = await apri({prima: p => p.addInitScript(FINTA_OK)}); p = k.p;
      await vai(p);
      await p.click('.copia-indirizzo'); await p.waitForTimeout(400);
      await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', {value: {writeText: () => Promise.reject(new Error('no'))}, configurable: true}); });
      await p.click('.copia-indirizzo'); await p.waitForTimeout(500);
      v = await p.evaluate(vedi);
      ok('un rifiuto dopo un successo: resta solo il messaggio d\'errore', v.errore && !v.fatto, JSON.stringify(v));
      await k.ctx.close();
    }
    // =================================================================================================================
    if (sc === 'ridotto') {
      const {ctx, p, errori} = await apri({ridotto: true});
      await p.waitForTimeout(500);
      const s = await p.evaluate(statoPalco);
      ok('movimento ridotto, subito: la scena è «dentro», la frase detta, tutti girati, niente in attesa', s.dentro && s.premuto.join() === 'voce' && s.attesa === 0 && s.guarda === s.persone && s.animazioniTile === 0, JSON.stringify({d: s.dentro, g: s.guarda, a: s.attesa, an: s.animazioniTile}));
      const mov = async () => p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a.effect && a.effect.getTiming().iterations === Infinity)).map(a => (a.animationName || a.transitionProperty || a.constructor.name) + ' ' + ((a.effect && a.effect.target && a.effect.target.className) || '')).slice(0, 8));
      await p.click('.modo[data-modo=chat]'); await p.waitForTimeout(150);
      let m = await mov(); let s2 = await p.evaluate(statoPalco);
      ok('«In chat» con movimento ridotto: cambia subito e senza movimento', !s2.dentro && s2.premuto.join() === 'chat' && s2.animazioniTile === 0 && s2.animazioniBolla === 0, JSON.stringify({m, an: [s2.animazioniTile, s2.animazioniBolla]}));
      await p.click('.modo[data-modo=voce]'); await p.waitForTimeout(150);
      m = await mov(); s2 = await p.evaluate(statoPalco);
      ok('«Con Kalliope» con movimento ridotto: cambia subito, la frase è detta, nessuna voce che si accende parola per parola', s2.dentro && s2.attesa === 0 && s2.guarda === s2.persone && s2.animazioniTile === 0, JSON.stringify({m, a: s2.attesa, g: s2.guarda}));
      // i turni: i pezzi sono tutti disegnati
      await p.evaluate(() => document.querySelector('#perche').scrollIntoView({block: 'center'})); await p.waitForTimeout(600);
      const pz = await p.evaluate(() => [...document.querySelectorAll('.corsie .pezzo, .corsie .corsia-invio')].map(e => getComputedStyle(e).transform + '|' + getComputedStyle(e).opacity));
      ok('turni: tutti i pezzi, il tasto Invio disegnati e fermi', pz.every(x => /^(none|matrix\(1, 0, 0, 1, [-0-9.e]+, [-0-9.e]+\))\|1$/.test(x)), pz.join(' '));
      // la finestra: la frase già scritta, «Di'» attivo
      await p.evaluate(() => document.querySelector('#a-chi').scrollIntoView({block: 'start'})); await p.waitForTimeout(600);
      const f = await p.evaluate(() => ({t: document.querySelector('.f-scritto').textContent, di: document.querySelector('.f-pulsante.f-di').classList.contains('attivo')}));
      ok('la finestra ha la frase scritta e «Di\'» attivo, subito', f.t.length > 60 && f.di, JSON.stringify(f));
      const inizio0 = await p.evaluate(() => { const r = document.querySelector('.f-testo-campo').getBoundingClientRect(), n = document.querySelector('.f-scritto').firstChild, i0 = [...n.textContent].findIndex(c => !/\p{Cf}/u.test(c)), g = document.createRange(); g.setStart(n, i0); g.setEnd(n, i0 + 1); const q = g.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5; });
      ok('  e comincia dall\'inizio della frase (la prima lettera sta nel campo)', inizio0);
      await p.click('.rivedi'); await p.waitForTimeout(200);
      const f2 = await p.evaluate(() => ({t: document.querySelector('.f-scritto').textContent, di: document.querySelector('.f-pulsante.f-di').classList.contains('attivo')}));
      ok('«Rivedi la scrittura» con movimento ridotto: la frase è scritta subito', f2.t.length > 60 && f2.di, JSON.stringify(f2));
      // i quattro punti
      await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(500);
      for (const st of ['voce', 'tuo', 'promessa', 'pari']) {
        await p.evaluate(st => document.querySelector(`.conta-punto[data-stato=${st}] .conta-voce`).scrollIntoView({block: 'center'}), st); await p.waitForTimeout(150);
        await p.click(`.conta-punto[data-stato=${st}] .conta-voce`); await p.waitForTimeout(150);
        const q = await p.evaluate(() => ({stato: document.querySelector('.conta-scena').dataset.stato, anim: document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.conta-scena')).length}));
        ok(`punto «${st}» con movimento ridotto: la scena cambia stato subito, senza impulso`, q.stato === st && q.anim === 0, JSON.stringify(q));
      }
      // la chiusura
      await p.evaluate(() => document.querySelector('#prova').scrollIntoView({block: 'start'})); await p.waitForTimeout(500);
      const c = await p.evaluate(() => ({nata: document.querySelector('.bolla-chiusa').classList.contains('nata'), guarda: document.querySelectorAll('.tavolo .riquadro.persona.guarda').length}));
      ok('la chiusura è già detta e chi ascolta è girato', c.nata && c.guarda === 3, JSON.stringify(c));
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await foto(p, 'ridotto-chiusura');
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'senza-js') {
      const {ctx, p, errori} = await apri({js: false});
      await p.waitForTimeout(1200);
      const inv = await p.evaluate(INVISIBILI);
      ok('senza JavaScript tutto il testo si vede (niente a opacità 0 o nascosto)', inv.length === 0, inv.slice(0, 6).join(' | '));
      const q = await p.evaluate(() => ({
        modi: getComputedStyle(document.querySelector('.due-modi')).display, copia: getComputedStyle(document.querySelector('.copia-indirizzo')).display, rivedi: getComputedStyle(document.querySelector('.rivedi')).display,
        dentro: document.querySelector('.palco-fuori').classList.contains('dentro'), tileAssoluto: getComputedStyle(document.querySelector('.posto-tu > .riquadro.tu')).position,
        coda: getComputedStyle(document.querySelector('.bolla-fuori .coda')).opacity, nomeFuori: getComputedStyle(document.querySelector('.nome-fuori')).display, nomeDentro: getComputedStyle(document.querySelector('.nome-dentro')).display,
        scritto: document.querySelector('.f-scritto').textContent.length, di: document.querySelector('.f-pulsante.f-di').className, stato: document.querySelector('.conta-scena').dataset.stato,
        pezzi: [...document.querySelectorAll('.corsie .pezzo')].map(e => getComputedStyle(e).transform).filter(x => x !== 'none').length, bolla: getComputedStyle(document.querySelector('.bolla-fuori .bolla-corpo')).backgroundColor,
        w: document.documentElement.scrollWidth - document.documentElement.clientWidth, menu: document.querySelector('.pulsante-menu').getAttribute('href')}));
      ok('i comandi che servono a JavaScript non ci sono («In chat», «Con Kalliope», «Rivedi», «Copia»)', q.modi === 'none' && q.copia === 'none' && q.rivedi === 'none', JSON.stringify({modi: q.modi, copia: q.copia, rivedi: q.rivedi}));
      ok('la scena del primo schermo è nello stato finale: il tuo riquadro nel suo posto, la frase detta (coda visibile, fondo pieno, nome «Tu · microfono»)', q.tileAssoluto !== 'absolute' && q.coda === '1' && q.nomeFuori === 'none' && q.nomeDentro !== 'none' && q.bolla !== 'rgba(0, 0, 0, 0)', JSON.stringify({pos: q.tileAssoluto, coda: q.coda, nf: q.nomeFuori, nd: q.nomeDentro, bolla: q.bolla}));
      ok('la finestra ha la frase scritta e «Di\'» attivo; il primo punto in scena; i pezzi dei turni disegnati', q.scritto > 60 && /attivo/.test(q.di) && q.stato === 'pari' && q.pezzi === 0, JSON.stringify({s: q.scritto, di: q.di, stato: q.stato, pezzi: q.pezzi}));
      ok('la pagina non scorre di lato', q.w <= 0, String(q.w));
      ok('il «Menu» porta al piede (un\'ancora, senza script)', q.menu === '#piede-sezioni', q.menu);
      const attivi = await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => !b.disabled && b.getClientRects().length).map(b => b.textContent.trim().slice(0, 30)));
      ok('senza script nessun pulsante si può premere (e nessuno resta nell\'ordine del fuoco senza fare niente)', attivi.length === 0, attivi.join(' | '));
      await p.evaluate(() => { document.activeElement && document.activeElement.blur(); scrollTo(0, 0); });
      const soste = []; for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); const n = await p.evaluate(() => document.activeElement && document.activeElement !== document.body ? (document.activeElement.tagName + ':' + document.activeElement.textContent.trim().slice(0, 24)) : null); if (!n) break; soste.push(n); }
      ok('senza script il fuoco passa solo da collegamenti', soste.length > 8 && soste.every(n => n.startsWith('A:')), soste.filter(n => !n.startsWith('A:')).join(' | '));
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await foto(p, 'senzajs-primo');
      await foto(p, 'senzajs-intera', {fullPage: true});
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'senza-stili' || sc === 'senza-token') {
      const {ctx, p, errori} = await apri({blocca: sc === 'senza-stili' ? /\.css(\?|$)/ : /token\.css(\?|$)/});
      await p.waitForTimeout(2000);
      for (let y = 0; y < await p.evaluate(() => document.documentElement.scrollHeight); y += Math.round(H * 0.7)) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(250); }
      await p.waitForTimeout(1200); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
      const inv = await p.evaluate(INVISIBILI);
      ok(`${sc === 'senza-stili' ? 'senza stili' : 'senza i token'}: il testo si legge tutto`, inv.length === 0, inv.slice(0, 6).join(' | '));
      const t = await p.evaluate(() => document.body.innerText);
      for (const f of ['In chiamata,', 'Perché esiste Kalliope', 'A chi serve', 'Kalliope non fa per tutti', 'Che cosa conta per noi', 'Nessuna promessa in più', 'Provarlo costa poco', 'Non è un dispositivo medico']) ok(`  si legge «${f}»`, t.includes(f));
      const link = await p.evaluate(() => [...document.querySelectorAll('a[href]')].filter(a => a.getClientRects().length).length);
      ok('  i collegamenti ci sono', link >= 10, String(link));
      await foto(p, sc === 'senza-stili' ? 'senzastili-primo' : 'senzatoken-primo');
      aSchermo('errori', errori.join(' | ') || 'nessuno');
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'tastiera' || sc === 'tastiera-veloce') {
      const ritmo = sc === 'tastiera' ? 650 : 20;
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(3000);
      const soste = await giro(p, ritmo);
      writeFileSync(`${uscita}/${sc}-${motore}-${misura}${rtl ? '-rtl' : ''}.json`, JSON.stringify(soste, null, 1));
      const nomi = soste.map(s => s.nome);
      aSchermo('ordine', nomi.join(' › '));
      ok(`${soste.length} soste, l'ultima è nel piede`, soste.length >= 20, String(soste.length));
      const senzaAnello = soste.filter(s => !s.anello);
      ok('ogni sosta ha il fuoco visibile (un contorno)', senzaAnello.length === 0, senzaAnello.map(s => s.nome).join(' | '));
      const sottoBarra = soste.filter(s => s.sotto);
      ok('nessuna sosta finisce sotto la barra', sottoBarra.length === 0, sottoBarra.map(s => `${s.nome} (${s.top})`).join(' | '));
      const sottoScena = soste.filter(s => s.sottoScena);
      ok('nessuna sosta finisce sotto la scena appiccicata di «Che cosa conta»', sottoScena.length === 0, sottoScena.map(s => `${s.nome} (${s.top}-${s.bottom})`).join(' | '));
      const fuori = soste.filter(s => !s.inSchermo);
      ok('ogni sosta sta nello schermo', fuori.length === 0, fuori.map(s => `${s.nome} (${s.top}-${s.bottom} su ${H})`).join(' | '));
      // a ritmo di persona (650 ms) ogni transizione è finita; a ritmo veloce (20 ms) una può essere cominciata da pochi fotogrammi: basta che non parta da meno della metà
      const velati = soste.filter(s => s.opacita < (sc === 'tastiera' ? 0.9 : 0.5));
      ok('nessuna sosta è su qualcosa di velato o non ancora rivelato', velati.length === 0, velati.map(s => `${s.nome} (${s.opacita})`).join(' | '));
      // l'ordine del fuoco segue la pagina dall'alto al basso (salvo il telefono, dove i comandi si spostano dopo la riunione)
      const yd = soste.map(s => s.yDoc); let storto = [];
      for (let i = 1; i < yd.length; i++) if (yd[i] < yd[i - 1] - 4 && !/barra|menu|salta|marchio/i.test(soste[i].classe)) storto.push(`${soste[i - 1].nome}(${yd[i - 1]}) › ${soste[i].nome}(${yd[i]})`);
      ok('l\'ordine del fuoco segue la pagina dall\'alto in basso', storto.length === 0, storto.join(' | '));
      // le cose che servono ci sono, una volta sola
      for (const f of ['Scarica e installa', 'In chat', 'Con Kalliope', 'Rivedi la scrittura', 'Alla pari.', 'La tua voce, se vuoi.', 'Ciò che dici resta tuo.', 'Nessuna promessa in più.', 'Stato e limiti', 'Copia l\'indirizzo di questa pagina']) ok(`  tra le soste: «${f}»`, nomi.some(n => n.startsWith(f.slice(0, 30))), '');
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'scorrimento') {
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(800);
      const Hd = await p.evaluate(() => document.documentElement.scrollHeight);
      // salto in fondo, poi su, poi giù lentamente: a ogni sosta di un secondo e mezzo tutto ciò che si vede deve essere rivelato
      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(250);
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(1800);
      let inv = await p.evaluate(() => { const v = []; for (const e of document.querySelectorAll('.entra')) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && +getComputedStyle(e).opacity < 0.9) v.push(e.className.slice(0, 30)); } return v; });
      ok('dopo un salto in fondo e un secondo e mezzo di sosta, quello che si vede è rivelato', inv.length === 0, inv.join(' | '));
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1800);
      inv = await p.evaluate(() => { const v = []; for (const e of document.querySelectorAll('.entra')) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && +getComputedStyle(e).opacity < 0.9) v.push(e.className.slice(0, 30)); } return v; });
      ok('tornati in cima: quello che si vede è rivelato', inv.length === 0, inv.join(' | '));
      let sbagli = [];
      for (let y = 0; y < Hd; y += Math.round(H * 0.7)) {
        await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(1500);
        const v = await p.evaluate(() => { const o = []; for (const e of document.querySelectorAll('.entra, .tratto-testo > *')) { const r = e.getBoundingClientRect(); if (r.bottom > 80 && r.top < innerHeight - 80) { let op = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) op = Math.min(op, +getComputedStyle(n).opacity); if (op < 0.2 && !e.matches('.conta-punto')) o.push(`${e.tagName}.${String(e.className).slice(0, 20)} ${op.toFixed(2)}`); } } return o; });
        if (v.length) sbagli.push(`y=${y}: ${v.join(', ')}`);
      }
      ok('scorrendo piano, a ogni sosta ciò che occupa lo schermo si vede', sbagli.length === 0, sbagli.join(' | '));
      const ful = await p.evaluate(() => ({visti: document.querySelectorAll('.entra.visto').length, tutti: document.querySelectorAll('.entra').length}));
      ok('alla fine tutti i pezzi che entrano sono rivelati', ful.visti === ful.tutti, JSON.stringify(ful));
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'ancore') {
      for (const [a, sel] of [['a-chi', '#a-chi'], ['conta', '#conta'], ['prova', '#prova'], ['perche', '#perche']]) {
        const {ctx, p, errori} = await apri({url: `${percorso}#${a}`});
        await p.waitForTimeout(2800);
        const r = await p.evaluate(sel => { const e = document.querySelector(sel), t = e.querySelector('h2'), barra = document.querySelector('.barra').getBoundingClientRect(); const rt = t.getBoundingClientRect(); return {y: scrollY, topTratto: Math.round(e.getBoundingClientRect().top), titoloTop: Math.round(rt.top), barra: Math.round(barra.bottom), opTitolo: +getComputedStyle(t).opacity, visto: e.querySelector('.entra').classList.contains('visto')}; }, sel);
        ok(`#${a}: il titolo del tratto arriva sotto la barra e si vede (opacità ${r.opTitolo})`, r.titoloTop >= r.barra - 2 && r.titoloTop < H * 0.6 && r.opTitolo > 0.95 && r.visto, JSON.stringify(r));
        if (a === 'a-chi') { const n = await p.evaluate(() => document.querySelector('.f-scritto').textContent.length); ok('  e la finestra comincia a scrivere', n > 0, `${n} lettere dopo 2,8 s`); }
        if (a === 'conta') { const st = await p.evaluate(() => document.querySelector('.conta-scena').dataset.stato); aSchermo('  stato della scena', st); }
        ok('  console pulita', errori.length === 0, errori.join(' | '));
        await foto(p, `ancora-${a}`);
        await ctx.close();
      }
    }
    // =================================================================================================================
    if (sc === 'ritorno' || sc === 'ricarica') {
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(800);
      await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(1500);
      const nonVisibile = async () => p.evaluate(() => { const v = []; for (const e of document.querySelectorAll('.entra')) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && +getComputedStyle(e).opacity < 0.9) v.push(e.className.slice(0, 30)); } return v; });
      await p.click('.conta-punto[data-stato=tuo] .conta-voce'); await p.waitForTimeout(500);
      const y0 = await p.evaluate(() => Math.round(scrollY));
      if (sc === 'ricarica') await Promise.all([p.waitForEvent('load'), p.evaluate(() => location.reload())]);
      else { await p.goto(base + 'it/stato/', {waitUntil: 'load'}); await p.waitForTimeout(600); await p.goBack({waitUntil: 'load'}); }
      await p.waitForTimeout(2800);
      const r = await p.evaluate(() => ({y: Math.round(scrollY), stato: document.querySelector('.conta-scena').dataset.stato, premuti: [...document.querySelectorAll('.conta-voce[aria-pressed=true]')].length, dentro: document.querySelector('.palco-fuori').classList.contains('dentro')}));
      ok(`${sc === 'ricarica' ? 'dopo la ricarica' : 'tornando indietro'}: la pagina è dove era (${y0} → ${r.y})`, Math.abs(r.y - y0) < 60, JSON.stringify(r));
      ok('  la scena di «Che cosa conta» e i punti premuti sono in pari (uno solo premuto)', r.premuti === 1, JSON.stringify(r));
      const inv = await nonVisibile();
      ok('  ciò che occupa lo schermo si vede', inv.length === 0, inv.join(' | '));
      // risalendo, il primo schermo è nel suo stato finale e funziona
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(13000);
      const s = await p.evaluate(statoPalco);
      ok('  in cima la scena è «dentro», la frase detta, niente a metà', s.dentro && s.attesa === 0 && s.animazioniTile === 0 && s.pixelOnde === 0, JSON.stringify({d: s.dentro, a: s.attesa, an: s.animazioniTile}));
      await p.click('.modo[data-modo=chat]'); await p.waitForTimeout(900);
      ok('  i comandi funzionano ancora', !(await p.evaluate(statoPalco)).dentro);
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'a-meta') {
      // i comandi premuti prima di Paola, mentre Paola parla, prima di Invio e subito dopo
      for (const [quando, m] of [[600, 'chat'], [1300, 'voce'], [2500, 'chat'], [3400, 'voce'], [4300, 'chat'], [5200, 'voce']]) {
        const {ctx, p, errori} = await apri();
        await p.waitForTimeout(quando);
        await p.evaluate(m => document.querySelector(`.modo[data-modo=${m}]`).click(), m);
        await p.waitForTimeout(m === 'voce' ? 12500 : 3500);
        const s = await p.evaluate(statoPalco);
        const voce = m === 'voce';
        ok(`«${m === 'voce' ? 'Con Kalliope' : 'In chat'}» a ${quando} ms dall'arrivo: lo stato è quello premuto e non resta niente a metà`, (voce ? s.dentro && s.attesa === 0 && s.guarda === s.persone : !s.dentro && s.guarda === 0 && s.attesa === 0) && s.animazioniTile === 0 && !s.parla && !s.inVolo && s.pixelOnde === 0 && s.premuto.join() === m, JSON.stringify({d: s.dentro, p: s.premuto, a: s.attesa, g: s.guarda, pa: s.paolaParla}));
        // dopo un tempo lungo non cambia da solo (nessun passo dell'arrivo rimasto in agenda)
        await p.waitForTimeout(4500);
        const s2 = await p.evaluate(statoPalco);
        ok('  dopo altri 4,5 s non è cambiato da solo', s2.dentro === s.dentro && s2.guarda === s.guarda && s2.premuto.join() === s.premuto.join(), JSON.stringify({d: s2.dentro, g: s2.guarda}));
        ok('  console pulita', errori.length === 0, errori.join(' | '));
        await ctx.close();
      }
    }
    // =================================================================================================================
    if (sc === 'conta') {
      const {ctx, p, errori} = await apri();
      await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(1500);
      const stati = [];
      for (const st of ['voce', 'tuo', 'promessa', 'pari']) {
        await p.evaluate(st => document.querySelector(`.conta-punto[data-stato=${st}] .conta-voce`).scrollIntoView({block: 'center'}), st); await p.waitForTimeout(700);
        await p.click(`.conta-punto[data-stato=${st}] .conta-voce`); await p.waitForTimeout(1200);
        const q = await p.evaluate(() => ({stato: document.querySelector('.conta-scena').dataset.stato, premuti: [...document.querySelectorAll('.conta-voce[aria-pressed=true]')].map(b => b.closest('.conta-punto').dataset.stato), giulia: getComputedStyle(document.querySelector('.conta-giulia')).display, tua: getComputedStyle(document.querySelector('.conta-tua')).display, bordo: getComputedStyle(document.querySelector('.conta-computer')).borderColor, lumeP: getComputedStyle(document.querySelector('.conta-altro.paola .lume')).opacity, scena: (() => { const r = document.querySelector('.conta-scena').getBoundingClientRect(); return {top: Math.round(r.top), bottom: Math.round(r.bottom)}; })()}));
        stati.push(q);
        ok(`punto «${st}» premuto: la scena è nel suo stato, un solo punto premuto, la scena sta nello schermo`, q.stato === st && q.premuti.join() === st && q.scena.top >= 0 && q.scena.bottom <= H, JSON.stringify(q));
        await foto(p, `conta-${st}`);
      }
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'voce-tua') {
      // la barra della finestra disegnata di «Che cosa conta»: nei tre stati con «La tua voce» al posto di «Giulia» la pillola sta tutta dentro la finestra (al telefono sporgeva di 11-81 px e la finestra la tagliava)
      const {ctx, p, errori} = await apri({ridotto: true});
      await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(900);
      for (const st of ['pari', 'voce', 'tuo', 'promessa']) {
        await p.evaluate(x => document.querySelector(`.conta-punto[data-stato=${x}] .conta-voce`).click(), st); await p.waitForTimeout(300);
        const r = await p.evaluate(() => { const f = document.querySelector('.finestra-conta').getBoundingClientRect(), vis = [...document.querySelectorAll('.finestra-conta .f-voce')].find(e => e.getClientRects().length), v = vis.getBoundingClientRect(), bar = document.querySelector('.finestra-conta .f-barra'); const nome = document.querySelector('.finestra-conta .f-app'), marchio = document.querySelector('.finestra-conta .f-marchio'); return {pillola: vis.textContent.trim(), sinistra: Math.round(v.left - f.left), destra: Math.round(f.right - v.right), barra: bar.className.replace('f-barra', '').trim() || '-', nome: nome.getClientRects().length > 0, marchio: marchio.getClientRects().length > 0, sporge: bar.scrollWidth - bar.clientWidth}; });
        ok(`stato «${st}», ${W} px: la pillola «${r.pillola}» sta dentro la finestra (a ${r.sinistra} px dal bordo iniziale e ${r.destra} dal finale; barra: ${r.barra})`, r.sinistra >= 0 && r.destra >= 0 && r.sporge <= 0, JSON.stringify(r));
      }
      await foto(p, 'voce-tua');
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'comandi-fermi') {
      // premuti davvero (con la finestra con la barra di scorrimento classica, −15 px, come l'ha vista il giudice), i due comandi non si spostano passando da uno stato all'altro e restano nello schermo
      const {ctx, p, errori} = await apri({prima: async p => { await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { document.documentElement.style.width = (innerWidth - 15) + 'px'; })); }});
      await p.waitForTimeout(15500);
      const quota = () => p.evaluate(() => { const m = document.querySelector('.due-modi').getBoundingClientRect(); return {top: Math.round(m.top * 10) / 10, sotto: Math.round(m.bottom - innerHeight), scritto: document.querySelector('.bolla-fuori .p') ? 1 : 0}; });
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
      const a = await quota();
      const giri = [];
      for (const m of ['chat', 'voce', 'chat', 'voce']) {
        await p.click(`.modo[data-modo=${m}]`); await p.waitForTimeout(m === 'voce' ? 1800 : 1200);
        giri.push({m, ...await quota()});
      }
      const salti = giri.map(g => Math.abs(g.top - a.top));
      ok(`${W}×${H} con la barra: premuti quattro volte, i comandi non si spostano (cima a ${a.top} px, spostamenti ${salti.map(x => x.toFixed(1)).join('/')})`, salti.every(x => x <= 1), JSON.stringify({a, giri}));
      if (W >= 1000 && H >= 600) ok('  e restano nello schermo, in tutti e due gli stati', giri.every(g => g.sotto <= 0) && a.sotto <= 0, JSON.stringify(giri.map(g => g.sotto)));
      ok('  console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'conta-basso') {
      // un punto premuto in basso nello schermo, dove la scena ferma in fondo coprirebbe il suo testo (telefono e tablet): la pagina scorre il minimo perché il punto intero stia sopra la scena,
      // e nel frattempo un altro punto che attraversa la fascia di lettura non prende il posto di quello premuto
      const {ctx, p, errori} = await apri();
      const incolonnato = W <= 1180;
      await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(1200);
      for (const st of ['voce', 'tuo', 'promessa']) {
        await p.evaluate(st => { const b = document.querySelector(`.conta-punto[data-stato=${st}] .conta-voce`).getBoundingClientRect(); scrollBy(0, b.top - innerHeight * 0.74); }, st); await p.waitForTimeout(900);
        await p.click(`.conta-punto[data-stato=${st}] .conta-voce`); await p.waitForTimeout(1800);
        const q = await p.evaluate(() => { const pu = document.querySelector('.conta-punto:has(.conta-voce[aria-pressed=true])').getBoundingClientRect(), sc = document.querySelector('.conta-scena').getBoundingClientRect(); const barra = document.querySelector('.barra') ? document.querySelector('.barra').getBoundingClientRect().bottom : 0; return {stato: document.querySelector('.conta-scena').dataset.stato, premuti: [...document.querySelectorAll('.conta-voce[aria-pressed=true]')].map(b => b.closest('.conta-punto').dataset.stato), puntoSotto: Math.round(pu.bottom), puntoSopra: Math.round(pu.top), scenaSopra: Math.round(sc.top), barra: Math.round(barra)}; });
        ok(`punto «${st}» premuto in basso: la scena resta «${st}», un punto solo è premuto`, q.stato === st && q.premuti.join() === st, JSON.stringify(q));
        if (incolonnato) ok('  e il punto intero sta sopra la scena, sotto la barra', q.puntoSotto <= q.scenaSopra && q.puntoSopra >= q.barra - 1, JSON.stringify(q));
        await foto(p, `conta-basso-${st}`);
      }
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'conta-presto') {
      // due punti premuti di fila: l'impulso del primo non deve far girare chi ascolta dopo che la scena è già nel secondo stato («nessuna promessa»: la voce degli altri non entra, nessuno si gira verso di te)
      for (const [primo, secondo, ritardo] of [['tuo', 'promessa', 250], ['voce', 'promessa', 600], ['voce', 'promessa', 100]]) {
        const {ctx, p, errori} = await apri();
        await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(1500);
        await p.evaluate(x => document.querySelector(`.conta-punto[data-stato=${x}] .conta-voce`).scrollIntoView({block: 'center'}), 'pari'); await p.waitForTimeout(500);
        await p.evaluate(x => document.querySelector(`.conta-punto[data-stato=${x}] .conta-voce`).click(), primo); await p.waitForTimeout(ritardo);
        await p.evaluate(x => document.querySelector(`.conta-punto[data-stato=${x}] .conta-voce`).click(), secondo);
        const guardano = [];
        for (let k = 0; k < 8; k++) { await p.waitForTimeout(250); guardano.push(await p.evaluate(() => [...document.querySelectorAll('.conta-altro.guarda')].length)); }
        const st = await p.evaluate(() => document.querySelector('.conta-scena').dataset.stato);
        ok(`«${primo}» e dopo ${ritardo} ms «${secondo}»: la scena è «${st}» e nessuno si gira (conta ${guardano.join(',')})`, st === secondo && guardano.every(n => n === 0), JSON.stringify({st, guardano}));
        ok('  console pulita', errori.length === 0, errori.join(' | '));
        await ctx.close();
      }
    }
    // =================================================================================================================
    if (sc === 'conta-scorri') {
      // un punto premuto e poi lo scorrimento: la scena resta quella premuta finché uno scorrimento porta un altro punto a metà schermo; allora lo scorrimento torna a comandare
      const {ctx, p, errori} = await apri();
      await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(1500);
      const stato = () => p.evaluate(() => document.querySelector('.conta-scena').dataset.stato);
      const alMezzo = () => p.evaluate(() => { const m = innerHeight / 2; const p = [...document.querySelectorAll('.conta-punto')].find(e => { const r = e.getBoundingClientRect(); return r.top <= m && r.bottom >= m; }); return p ? p.dataset.stato : null; });
      await p.evaluate(() => document.querySelector('.conta-punto[data-stato=pari] .conta-voce').scrollIntoView({block: 'center'})); await p.waitForTimeout(700);
      const m0 = await alMezzo(), s0 = await stato();
      // il punto da premere sta più giù: si porta in vista, si aspetta che lo scorrimento finisca e solo dopo si preme (come una persona; le letture dello scorrimento arrivano a fotogrammi dopo)
      await p.evaluate(() => document.querySelector('.conta-punto[data-stato=promessa] .conta-voce').scrollIntoView({block: 'center', behavior: 'instant'})); await p.waitForTimeout(900);
      const m0b = await alMezzo();
      await p.click('.conta-punto[data-stato=promessa] .conta-voce'); await p.waitForTimeout(500);
      ok(`punto «promessa» premuto con «${m0b}» a metà schermo: la scena è «promessa»`, (await stato()) === 'promessa', `a metà schermo: ${m0b}, prima: ${s0}`);
      await p.evaluate(() => scrollBy(0, 8)); await p.waitForTimeout(600);
      ok('uno scorrimento di 8 px non la cambia (nessun punto ha attraversato il mezzo)', (await stato()) === 'promessa', await stato());
      await p.evaluate(() => scrollBy(0, 400)); await p.waitForTimeout(900);
      const m1 = await alMezzo(), s1 = await stato();
      ok(`uno scorrimento di 400 px porta «${m1}» a metà schermo e la scena lo segue («${s1}»)`, m1 === null || s1 === m1, `a metà schermo ${m1}, scena ${s1}`);
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
    // =================================================================================================================
    if (sc === 'lettori') {
      const {ctx, p, errori} = await apri();
      await p.waitForTimeout(8000);
      let albero = '';
      try { albero = await p.locator('body').ariaSnapshot(); } catch (e) { albero = 'ariaSnapshot non disponibile: ' + e.message; }
      writeFileSync(`${uscita}/albero-${motore}-${misura}.txt`, albero);
      const q = await p.evaluate(() => {
        const nascostiConFuoco = [...document.querySelectorAll('[aria-hidden=true]')].filter(e => e.matches('a,button,input,select,textarea,[tabindex]') || e.querySelector('a,button,input,select,textarea,[tabindex]')).map(e => e.className.slice(0, 30));
        const titoli = [...document.querySelectorAll('h1,h2,h3')].map(h => h.tagName + ' ' + h.textContent.trim().replace(/\s+/g, ' ').slice(0, 40));
        const senzaNome = [...document.querySelectorAll('button,a[href],[role=img]')].filter(e => !e.closest('[aria-hidden=true]') && !(e.getAttribute('aria-label') || e.textContent.trim())).map(e => e.outerHTML.slice(0, 60));
        const regioni = [...document.querySelectorAll('section[aria-label],section[aria-labelledby],[role=img]')].map(e => `${e.tagName.toLowerCase()}${e.getAttribute('role') ? '[' + e.getAttribute('role') + ']' : ''}: ${(e.getAttribute('aria-label') || document.getElementById(e.getAttribute('aria-labelledby'))?.textContent || '').trim().slice(0, 70)}`);
        const live = [...document.querySelectorAll('[aria-live],[role=status]')].map(e => `${e.id || e.className}: «${e.textContent.trim().slice(0, 40)}»`);
        const sole = [...document.querySelectorAll('.solo-lettori')].map(e => e.textContent.trim().slice(0, 40));
        const premuto = [...document.querySelectorAll('[aria-pressed]')].map(e => `${e.textContent.trim().slice(0, 24)}=${e.getAttribute('aria-pressed')}`);
        return {nascostiConFuoco, titoli, senzaNome, regioni, live, sole, premuto};
      });
      ok('nessun comando sta dentro qualcosa di nascosto ai lettori', q.nascostiConFuoco.length === 0, q.nascostiConFuoco.join(' | '));
      ok('ogni comando e ogni disegno con un ruolo ha un nome', q.senzaNome.length === 0, q.senzaNome.join(' | '));
      aSchermo('titoli', q.titoli.join(' › '));
      aSchermo('regioni e disegni con nome', q.regioni.join(' | '));
      aSchermo('zone che annunciano', q.live.join(' | '));
      aSchermo('testo solo per i lettori', q.sole.join(' | '));
      aSchermo('comandi premibili', q.premuto.join(' | '));
      // l'annuncio dei due modi: il testo cambia quando si preme
      await p.click('.modo[data-modo=chat]'); await p.waitForTimeout(400);
      const a1 = await p.evaluate(() => document.querySelector('#annuncio').textContent);
      await p.click('.modo[data-modo=voce]'); await p.waitForTimeout(400);
      const a2 = await p.evaluate(() => document.querySelector('#annuncio').textContent);
      ok('premendo i comandi la zona che annuncia dice dove sta la frase', /chat/i.test(a1) && /riunione|voce/i.test(a2), `«${a1}» → «${a2}»`);
      ok('console pulita', errori.length === 0, errori.join(' | '));
      await ctx.close();
    }
  } catch (e) {
    console.log(`NO   ${sc}: errore dello script · ${e.message.split('\n')[0]}`);
  }
}
await b.close();
if (server) server.close();
