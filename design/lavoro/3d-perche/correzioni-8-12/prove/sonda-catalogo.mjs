// Il riquadro vivo «che cosa conta» al telefono nel catalogo, in WebKit: premuto «Nessuna promessa», che cosa dice l'osservatore dei punti (istante vero e di consegna, rispetto al clic).
const {servi} = await import(process.env.SKILL + '/scripts/lib/servi.mjs');
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [cartella, motore = 'webkit'] = process.argv.slice(2);
const server = await servi(cartella, {porta: +process.env.PORTA || 0, fresco: true}), base = `http://127.0.0.1:${server.address().port}/`;
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: 1440, height: 900}});
await ctx.addInitScript(() => { if (!location.pathname.includes('/it/perche')) return; window.__log = []; const O = window.IntersectionObserver; window.IntersectionObserver = class extends O { constructor(cb, o) { super((es, ob) => { for (const e of es) window.__log.push(['oss', Math.round(e.time), (e.target.dataset && e.target.dataset.stato) || '?', e.isIntersecting, 'consegna', Math.round(performance.now())]); cb(es, ob); }, o); } };
  addEventListener('click', e => window.__log.push(['click', Math.round(performance.now()), e.target.className && String(e.target.className).slice(0, 20)]), true); addEventListener('scroll', () => window.__log.push(['scroll', Math.round(performance.now()), Math.round(scrollY)]), {passive: true}); });
const p = pagina(await ctx.newPage(), []);
await p.goto(base + 'design-system/catalogo/', {waitUntil: 'load'});
await p.waitForFunction(() => window.__catalogoPerche, null, {timeout: 90000}); await p.waitForTimeout(1500);
const quadri = p.locator('#pagina-perche .cat-prova.intero').filter({has: p.locator('iframe')});
const tel = quadri.filter({hasText: 'al telefono la scena sta ferma'});
await tel.scrollIntoViewIfNeeded(); await p.waitForTimeout(3000);
const fr = await (await tel.locator('iframe').elementHandle()).contentFrame();
await fr.evaluate(() => { window.__log.length = 0; });
await tel.getByRole('button', {name: '«Nessuna promessa»'}).click(); await p.waitForTimeout(2500);
const log = await fr.evaluate(() => window.__log), stato = await fr.evaluate(() => document.querySelector('.conta-scena').dataset.stato);
const c = (log.find(x => x[0] === 'click') || [0, 0])[1];
for (const x of log) { const y = [...x]; y[1] -= c; if (y[0] === 'oss') y[5] -= c; console.log(JSON.stringify(y)); }
console.log('stato finale', stato);
await b.close(); server.close();
