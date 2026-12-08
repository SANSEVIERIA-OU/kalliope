// Come sonda-conta2 ma con il registro: istante del clic, dei scroll, di «scrollend», e ogni ingresso dell'osservatore (istante vero e di consegna).
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, misura, st = 'voce', ritardo = '1500'] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
const b = await avvia('chromium');
const ctx = await b.newContext({viewport: {width: W, height: H}});
const p = pagina(await ctx.newPage(), []);
await p.addInitScript(R => { window.__log = []; const O = window.IntersectionObserver; window.IntersectionObserver = class extends O { constructor(cb, o) { super((es, ob) => { const c = es.slice(); setTimeout(() => { for (const e of c) window.__log.push(['oss', Math.round(e.time), e.target.dataset.stato || '?', e.isIntersecting, 'consegna', Math.round(performance.now())]); cb(c, ob); }, R); }, o); } };
  addEventListener('scroll', () => window.__log.push(['scroll', Math.round(performance.now()), Math.round(scrollY)]), {passive: true}); addEventListener('scrollend', () => window.__log.push(['scrollend', Math.round(performance.now()), Math.round(scrollY)])); addEventListener('click', () => window.__log.push(['click', Math.round(performance.now())]), true); }, +ritardo);
await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(2500);
await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start', behavior: 'instant'})); await p.waitForTimeout(800);
await p.evaluate(s => { const e = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`), sc = document.querySelector('.conta-scena').getBoundingClientRect(); const r = e.getBoundingClientRect(); scrollBy(0, r.top - (sc.top - 14)); }, st);
await p.waitForTimeout(900);
await p.evaluate(() => { window.__log.length = 0; });
const box = await p.evaluate(s => { const r = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, st);
await p.mouse.move((box[0] + box[2]) / 2 | 0, box[1] + 5); await p.mouse.down(); await p.mouse.up();
await p.waitForTimeout(3500);
const log = await p.evaluate(() => window.__log);
const t0 = (log.find(x => x[0] === 'click') || [0, 0])[1];
for (const x of log) { const y = [...x]; y[1] = y[1] - t0; if (y[0] === 'oss') y[5] = y[5] - t0; console.log(JSON.stringify(y)); }
console.log('stato finale', await p.evaluate(() => document.querySelector('.conta-scena').dataset.stato));
await b.close();
