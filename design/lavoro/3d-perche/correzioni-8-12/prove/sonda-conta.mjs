// Sonda: un punto di «Che cosa conta» premuto con il titolo in basso; ogni 50 ms scorrimento, stato della scena e le chiamate dell'osservatore (con l'istante).
// Uso: node sonda-conta.mjs <indirizzo-pagina> <motore> <LxA> <stato-da-premuto>
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore, misura, st = 'tuo'] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: W, height: H}, ...tocco(motore, W <= 760)});
const p = pagina(await ctx.newPage(), []);
await p.addInitScript(() => { const O = window.IntersectionObserver; window.__oss = []; window.IntersectionObserver = class extends O { constructor(cb, o) { super((es, ob) => { for (const e of es) window.__oss.push({t: Math.round(performance.now()), stato: e.target.dataset && e.target.dataset.stato, dentro: e.isIntersecting}); cb(es, ob); }, o); } }; });
await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(1200);
await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start', behavior: 'instant'})); await p.waitForTimeout(700);
await p.evaluate(s => { const e = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`); const r = e.getBoundingClientRect(); if (r.bottom > innerHeight - 8 || r.top < 80 || (innerWidth <= 1180 && r.bottom > document.querySelector('.conta-scena').getBoundingClientRect().top - 4)) e.scrollIntoView({block: 'nearest', behavior: 'instant'}); }, st);
await p.waitForTimeout(600);
await p.evaluate(() => { window.__oss.length = 0; window.__t0 = Math.round(performance.now()); });
const box = await p.evaluate(s => { const r = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, st);
await p.mouse.move((box[0] + box[2]) / 2, (box[1] + box[3]) / 2); await p.mouse.down(); await p.mouse.up();
const t0 = Date.now(); const righe = [];
while (Date.now() - t0 < 2600) {
  righe.push(await p.evaluate(() => ({t: Math.round(performance.now() - window.__t0), y: Math.round(scrollY), stato: document.querySelector('.conta-scena').dataset.stato})));
  await p.waitForTimeout(60);
}
const oss = await p.evaluate(() => window.__oss.map(o => ({...o, t: o.t - window.__t0})));
console.log('premuto', st, 'a', JSON.stringify(box.map(Math.round)));
let prec = '';
for (const r of righe) { const k = `${r.y}/${r.stato}`; if (k !== prec) { console.log(`  t=${String(r.t).padStart(5)} y=${r.y} stato=${r.stato}`); prec = k; } }
console.log('osservatore:', JSON.stringify(oss));
await b.close();
