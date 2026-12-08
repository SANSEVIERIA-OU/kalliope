// Le tre misure del giudizio (8/12/2026) su «Perché Kalliope», in tempo vero (movimento normale), con il gesto di una persona. Rosse sulla copia giudicata (P0), verdi sul sito di adesso.
//   comandi  <url> <motore> <LxA,…> [--barra]   i due comandi «In chat / Con Kalliope»: la cima della fila nei due stati (premuti quattro volte), di quanto salta, quanto esce dallo schermo,
//                                                e se il centro del pulsante premuto resta sotto il puntatore. --barra: la finestra perde 15 px come con la barra di scorrimento classica.
//   conta    <url> <motore> <LxA,…>             un punto di «Che cosa conta» premuto come lo preme una persona (la sezione in cima, il punto portato in vista senza centrarlo, poi il clic):
//                                                la scena intera sta nello schermo sotto la barra? il punto premuto sta sopra la scena?
//   riposo   <url> <motore> <LxA,…> [--rtl]     la finestra che scrive, a scrittura finita: da quale lettera comincia ciò che si vede nel campo (deve essere la prima), e la fascia sotto il campo
// Esce con 1 se una misura è rossa. Uso: node misure.mjs <modo> <url> <motore> <misure> [--barra]
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [modo, url, motore, misure, ...opz] = process.argv.slice(2);
const barra = opz.includes('--barra'), barraTardi = opz.includes('--barra-tardi');   // --barra-tardi: la barra di scorrimento compare 2 s dopo il caricamento, senza che la finestra cambi misura (come quando la pagina cresce oltre l'altezza dello schermo): la fila non si rimisura da sola?
const b = await avvia(motore);
let rossi = 0;
const dice = (ok, testo, dati = '') => { if (!ok) rossi++; console.log(`${ok ? 'ok' : 'NO'}  ${testo}${dati ? ' · ' + dati : ''}`); };

async function apri(W, H, extra = {}) {
  const tel = W <= 760;
  const ctx = await b.newContext({viewport: {width: W, height: H}, reducedMotion: 'no-preference', ...tocco(motore, tel), ...extra});
  const errori = [];
  const p = pagina(await ctx.newPage(), errori);
  if (barra) await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { document.documentElement.style.width = (innerWidth - 15) + 'px'; }));
  await p.goto(url, {waitUntil: 'load'});
  if (barraTardi) { await p.waitForTimeout(2000); await p.evaluate(() => { document.documentElement.style.width = (innerWidth - 15) + 'px'; }); }
  return {ctx, p, errori};
}

for (const m of misure.split(',')) {
  const [W, H] = m.split('x').map(Number);
  if (modo === 'comandi') {
    const {ctx, p, errori} = await apri(W, H);
    await p.waitForTimeout(7500);   // l'arrivo: la riunione entra, la frase passa da «in chat» a «con Kalliope» da sola
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
    const leggi = () => p.evaluate(() => { const r = document.querySelector('.due-modi').getBoundingClientRect(), c = document.querySelector('.modo[data-modo=chat]').getBoundingClientRect(), v = document.querySelector('.modo[data-modo=voce]').getBoundingClientRect(); return {top: r.top, sotto: r.bottom - innerHeight, chat: [c.left, c.top, c.right, c.bottom], voce: [v.left, v.top, v.right, v.bottom], dentro: document.querySelector('.palco-fuori').classList.contains('dentro'), righe: Math.round(document.querySelector('.bolla-fuori').getBoundingClientRect().height)}; });
    const a = await leggi();
    const giri = [{m: 'avvio', ...a}];
    let sotto = 0;
    for (const modoPremuto of ['chat', 'voce', 'chat', 'voce']) {
      const pre = await leggi();
      const box = modoPremuto === 'chat' ? pre.chat : pre.voce, x = (box[0] + box[2]) / 2, y = (box[1] + box[3]) / 2;
      await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up();
      await p.waitForTimeout(modoPremuto === 'voce' ? 1800 : 1300);
      const dopo = await leggi();
      // il puntatore sta ancora sul pulsante che ha premuto? (se i comandi saltano, scappa da sotto il dito)
      const nuovo = modoPremuto === 'chat' ? dopo.chat : dopo.voce;
      const sotto_il_puntatore = x >= nuovo[0] && x <= nuovo[2] && y >= nuovo[1] && y <= nuovo[3];
      giri.push({m: modoPremuto, ...dopo, sotto_il_puntatore});
    }
    const salti = giri.map(g => Math.abs(g.top - a.top));
    const fuori = Math.max(...giri.map(g => g.sotto));
    const salto = Math.max(...salti);
    dice(salto <= 1, `${W}×${H}${barra ? ' con barra' : barraTardi ? ' con barra arrivata dopo' : ''} · i comandi non si spostano in quattro pressioni (cima a ${a.top.toFixed(0)} px; spostamenti ${salti.map(x => x.toFixed(0)).join('/')}; bolla alta ${giri.map(g => g.righe).join('/')} px)`, `salto massimo ${salto.toFixed(1)} px`);
    dice(giri.slice(1).every(g => g.sotto_il_puntatore), `   il pulsante premuto resta sotto il puntatore`, giri.slice(1).map(g => g.sotto_il_puntatore ? 'sì' : 'NO').join('/'));
    if (W >= 1000 && H >= 600) dice(fuori <= 0, `   i comandi interi nello schermo in tutti gli stati`, fuori > 0 ? `${fuori.toFixed(0)} px sotto il bordo` : `${(-fuori).toFixed(0)} px di margine in fondo`);
    dice(errori.length === 0, `   console pulita`, errori.join(' | '));
    await ctx.close();
  }
  if (modo === 'conta') {
    const {ctx, p, errori} = await apri(W, H);
    await p.waitForTimeout(1200);
    for (const st of ['pari', 'voce', 'tuo', 'promessa']) {
      await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start', behavior: 'instant'})); await p.waitForTimeout(500);
      // come una persona: se il titolo del punto è sotto il bordo, lo porta in vista con lo scorrimento minimo; non lo centra
      // (con la scena appiccicata in fondo, W ≤ 1180, la parte di titolo che le sta sotto non si può premere: lo scorrimento minimo, che la pagina sa fare con il margine dei titoli, lo porta sopra di lei)
      await p.evaluate(s => { const e = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`); const r = e.getBoundingClientRect(), sc = document.querySelector('.conta-scena').getBoundingClientRect(), incolonnata = innerWidth <= 1180; if (r.bottom > innerHeight - 8 || r.top < 80 || (incolonnata && r.bottom > sc.top - 4)) e.scrollIntoView({block: 'nearest', behavior: 'instant'}); }, st);
      await p.waitForTimeout(500);
      const box = await p.evaluate(s => { const r = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, st);
      await p.mouse.move((box[0] + box[2]) / 2, (box[1] + box[3]) / 2); await p.mouse.down(); await p.mouse.up();
      await p.waitForTimeout(1800);
      const q = await p.evaluate(() => { const sc = document.querySelector('.conta-scena').getBoundingClientRect(), pu = document.querySelector('.conta-punto:has(.conta-voce[aria-pressed=true])').getBoundingClientRect(), br = document.querySelector('.barra').getBoundingClientRect().bottom; return {stato: document.querySelector('.conta-scena').dataset.stato, scenaSopra: Math.round(sc.top), scenaSotto: Math.round(sc.bottom), puntoSopra: Math.round(pu.top), puntoSotto: Math.round(pu.bottom), barra: Math.round(br), h: innerHeight}; });
      const scenaInVista = q.scenaSopra >= q.barra - 1 && q.scenaSotto <= q.h + 1;
      const puntoSopra = W > 1180 || (q.puntoSotto <= q.scenaSopra + 1 && q.puntoSopra >= q.barra - 1);
      dice(q.stato === st && scenaInVista, `${W}×${H} punto «${st}» premuto: la scena intera sta nello schermo (${q.scenaSopra}–${q.scenaSotto} su ${q.h})`, scenaInVista ? '' : `FUORI: ${q.scenaSotto > q.h ? q.scenaSotto - q.h + ' px sotto il bordo' : 'sotto la barra'}`);
      dice(puntoSopra, `   ${W > 1180 ? 'la scena sta accanto ai punti (non appiccicata in fondo)' : 'e il punto premuto sta intero sopra la scena e sotto la barra'} (${q.puntoSopra}–${q.puntoSotto})`, puntoSopra ? '' : JSON.stringify(q));
    }
    dice(errori.length === 0, `   console pulita`, errori.join(' | '));
    await ctx.close();
  }
  if (modo === 'riposo') {
    const {ctx, p, errori} = await apri(W, H);
    await p.evaluate(() => document.querySelector('.persona-scrive').scrollIntoView({block: 'center', behavior: 'instant'}));
    await p.waitForFunction(() => document.querySelector('.f-pulsante.f-di.attivo') && document.querySelector('.f-scritto').textContent.length >= 60 && !document.querySelector('.f-campo').classList.contains('scrivendo'), null, {timeout: 25000}).catch(() => {});
    const leggi = () => p.evaluate(() => {
      const r = document.querySelector('.f-testo-campo'), a = r.getBoundingClientRect(), sc = document.querySelector('.f-scritto'), n = sc.firstChild, t = n.textContent;
      const cs = getComputedStyle(r), dir = getComputedStyle(sc).direction;
      // la prima lettera visibile: la prima che sta (tutta) dentro il campo dal lato dell'inizio della frase (la frase è italiana: l'inizio sta a sinistra anche da destra a sinistra)
      let primo = -1, k = 0;
      for (let i = 0; i < t.length; i++) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); const q = g.getBoundingClientRect(); if (q.width && q.left >= a.left - 0.5 && q.right <= a.right + 0.5) { primo = i; break; } }
      const visibile = primo < 0 ? '' : t.slice(primo, primo + 14);
      return {primo, visibile, scrollLeft: Math.round(r.scrollLeft), campo: [Math.round(a.left), Math.round(a.right)], largo: Math.round(r.scrollWidth), maschera: cs.maskImage || cs.webkitMaskImage, scrivendo: document.querySelector('.f-campo').classList.contains('scrivendo'), dir};
    });
    await p.waitForTimeout(1800);   // il campo torna all'inizio con lo scorrimento morbido
    const r = await leggi();
    dice(r.primo === 0, `${W}×${H}${opz.includes('--rtl') ? ' (da destra a sinistra)' : ''} · a scrittura finita il campo comincia dall'inizio della frase («${r.visibile}»)`, r.primo === 0 ? '' : `comincia dalla lettera ${r.primo}, campo ${r.campo.join('–')}, scorrimento ${r.scrollLeft}/${r.largo}`);
    const lunga = r.largo > r.campo[1] - r.campo[0] + 1;
    dice(!lunga || (r.maschera && r.maschera !== 'none'), `   la riga è ${lunga ? 'più lunga del campo: la fine sfuma (maschera)' : 'corta: sta intera'}`, `maschera ${String(r.maschera).slice(0, 60)}`);
    const fascia = await p.evaluate(() => { const f = document.querySelector('.finestra-scrive').getBoundingClientRect(), c = document.querySelector('.f-campo').getBoundingClientRect(), ba = document.querySelector('.f-barra'), bb = ba && ba.getClientRects().length ? ba.getBoundingClientRect().bottom : f.top; return {sopra: Math.round(c.top - bb), sotto: Math.round(f.bottom - c.bottom)}; });
    console.log(`        fascia: sopra il campo ${fascia.sopra} px, sotto il campo ${fascia.sotto} px (finestra alta ${'-'})`);
    dice(errori.length === 0, `   console pulita`, errori.join(' | '));
    await ctx.close();
  }
}
await b.close();
process.exit(rossi ? 1 : 0);
