// La finestra che scrive senza JavaScript (la pagina statica): foto e da dove comincia il campo. Uso: node foto-senzajs.mjs <indirizzo> <LxA> <uscita.png>
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, misura, out] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
const b = await avvia('chromium');
const ctx = await b.newContext({viewport: {width: W, height: H}, javaScriptEnabled: false});
const p = pagina(await ctx.newPage(), []);
await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(1200);
const el = await p.$('.finestra-scrive'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
await el.screenshot({path: out});
console.log(JSON.stringify(await p.evaluate(() => { const r = document.querySelector('.f-testo-campo'); return {dir: getComputedStyle(r).direction, scrollLeft: r.scrollLeft, sw: r.scrollWidth, cw: r.clientWidth}; })));
await b.close();
