// Un titolo di «Che cosa conta» mezzo coperto dalla scena appiccicata in fondo (si vede la sua parte alta): premuto lì, la pagina lo porta sopra la scena con lo scorrimento e la scena
// deve restare quella premuta, anche con il processore rallentato (lo scorrimento dura di più e l'osservatore dei punti arriva in ritardo).
// Uso: node sonda-conta2.mjs <indirizzo-pagina> <LxA> <rallenta> [motore] [ritardo-osservatore-ms]     (Chromium: rallenta 1, 4, 6, 10; il ritardo fa arrivare in ritardo le chiamate dell'osservatore dei punti, con il loro istante vero: una macchina lenta)
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, misura, rallenta = '1', motore = 'chromium', ritardo = '0'] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
const b = await avvia(motore);
let rossi = 0;
for (const st of ['voce', 'tuo', 'promessa']) {
  const ctx = await b.newContext({viewport: {width: W, height: H}, ...tocco(motore, W <= 760)});
  const p = pagina(await ctx.newPage(), []);
  if (+ritardo > 0) await p.addInitScript(R => { const O = window.IntersectionObserver; window.IntersectionObserver = class extends O { constructor(cb, o) { super((es, ob) => { const c = es.slice(); setTimeout(() => cb(c, ob), R); }, o); } }; }, +ritardo);
  if (motore === 'chromium' && +rallenta > 1) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', {rate: +rallenta}); }
  await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(1500 * Math.max(1, +rallenta / 3));
  await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start', behavior: 'instant'})); await p.waitForTimeout(800);
  // il titolo con la parte alta sopra la scena e il resto sotto di lei
  await p.evaluate(s => { const e = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`), sc = document.querySelector('.conta-scena').getBoundingClientRect(); const r = e.getBoundingClientRect(); scrollBy(0, r.top - (sc.top - 14)); }, st);
  await p.waitForTimeout(900 * Math.max(1, +rallenta / 3));
  const box = await p.evaluate(s => { const r = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, st);
  const prima = await p.evaluate(() => scrollY);
  await p.mouse.move((box[0] + box[2]) / 2 | 0, box[1] + 5); await p.mouse.down(); await p.mouse.up();
  const t0 = Date.now(), serie = [];
  while (Date.now() - t0 < 3500) { serie.push(await p.evaluate(() => ({t: 0, y: Math.round(scrollY), stato: document.querySelector('.conta-scena').dataset.stato}))); await p.waitForTimeout(80); }
  const fin = await p.evaluate(() => { const sc = document.querySelector('.conta-scena').getBoundingClientRect(), pu = document.querySelector('.conta-punto:has(.conta-voce[aria-pressed=true])').getBoundingClientRect(); return {stato: document.querySelector('.conta-scena').dataset.stato, y: Math.round(scrollY), puntoSotto: Math.round(pu.bottom), scenaSopra: Math.round(sc.top)}; });
  const mossa = fin.y !== Math.round(prima), cambi = [...new Set(serie.map(s => s.stato))];
  const ok = fin.stato === st && cambi.every(c => c === st || c === serie[0].stato) && fin.puntoSotto <= fin.scenaSopra + 1;
  if (!ok) rossi++;
  console.log(`${ok ? 'ok' : 'NO'}  ${W}×${H} ×${rallenta}${+ritardo ? ' osservatore +' + ritardo + ' ms' : ''} «${st}» premuto mezzo coperto: la scena resta «${fin.stato}» (stati visti: ${cambi.join('→')}), scorre ${mossa ? 'sì' : 'no'} (${Math.round(prima)}→${fin.y}), punto sopra la scena: ${fin.puntoSotto <= fin.scenaSopra + 1 ? 'sì' : 'NO'}`);
  await ctx.close();
}
await b.close();
process.exit(rossi ? 1 : 0);
