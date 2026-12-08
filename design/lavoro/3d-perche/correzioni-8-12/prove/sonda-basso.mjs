// Lo scenario «conta-basso» (un punto premuto in basso con il clic vero di Playwright) con il registro di clic, scroll, scrollend, ingressi dell'osservatore e cambi di stato della scena.
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, misura, st = 'voce', motore = 'chromium'] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: W, height: H}});
const p = pagina(await ctx.newPage(), []);
await p.addInitScript(() => { window.__log = []; const L = (...a) => window.__log.push([Math.round(performance.now()), ...a]); const O = window.IntersectionObserver; window.IntersectionObserver = class extends O { constructor(cb, o) { super((es, ob) => { for (const e of es) L('oss', e.target.dataset.stato || '?', e.isIntersecting, 'y', Math.round(scrollY)); cb(es, ob); }, o); } };
  addEventListener('scroll', () => L('scroll', Math.round(scrollY)), {passive: true}); addEventListener('scrollend', () => L('scrollend', Math.round(scrollY))); addEventListener('click', () => L('click', Math.round(scrollY)), true);
  addEventListener('DOMContentLoaded', () => new MutationObserver(m => { for (const x of m) L('stato', x.target.dataset.stato); }).observe(document.querySelector('.conta-scena'), {attributes: true, attributeFilter: ['data-stato']})); });
await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(1500);
await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start'})); await p.waitForTimeout(1200);
await p.evaluate(s => { const bb = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`).getBoundingClientRect(); scrollBy(0, bb.top - innerHeight * 0.74); }, st); await p.waitForTimeout(900);
await p.evaluate(() => { window.__log.length = 0; });
await p.click(`.conta-punto[data-stato=${st}] .conta-voce`); await p.waitForTimeout(1800);
const log = await p.evaluate(() => window.__log), c = (log.find(x => x[1] === 'click') || [0])[0];
for (const x of log) console.log(JSON.stringify([x[0] - c, ...x.slice(1)]));
console.log('stato finale', await p.evaluate(() => document.querySelector('.conta-scena').dataset.stato));
await b.close();
