// Foto della finestra che scrive a scrittura finita (e dati geometrici). Uso: node foto-riposo.mjs <indirizzo> <motore> <LxA> <uscita.png> [--dopo=ms]
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore, misura, out, ...opz] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: W, height: H}, ...tocco(motore, W <= 760)});
const p = pagina(await ctx.newPage(), []);
await p.goto(url, {waitUntil: 'load'});
await p.evaluate(() => document.querySelector('.persona-scrive').scrollIntoView({block: 'center', behavior: 'instant'}));
await p.waitForFunction(() => document.querySelector('.f-pulsante.f-di.attivo') && document.querySelector('.f-scritto').textContent.length >= 60, null, {timeout: 25000}).catch(() => {});
await p.waitForTimeout(+((opz.find(o => o.startsWith('--dopo=')) || '--dopo=1800').slice(7)));
const el = await p.$('.finestra-scrive');
await el.screenshot({path: out});
console.log(JSON.stringify(await p.evaluate(() => { const r = document.querySelector('.f-testo-campo'); return {dir: getComputedStyle(r).direction, scrollLeft: r.scrollLeft, sw: r.scrollWidth, cw: r.clientWidth, linea: document.querySelector('.f-linea').getBoundingClientRect().toJSON(), campo: r.getBoundingClientRect().toJSON(), scritto: document.querySelector('.f-scritto').getBoundingClientRect().toJSON(), cursore: document.querySelector('.f-cursore').getBoundingClientRect().toJSON(), mask: getComputedStyle(r).maskImage}; })));
await b.close();
