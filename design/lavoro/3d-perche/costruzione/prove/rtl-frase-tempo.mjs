const {chromium} = await import(process.env.PLAYWRIGHT);
const b = await chromium.launch();
const ctx = await b.newContext({viewport: {width: 1440, height: 900}});
const p = await ctx.newPage();
await p.goto(process.argv[2], {waitUntil: 'load'});
await p.evaluate(() => document.querySelector('.finestra-scrive').scrollIntoView({block: 'center', behavior: 'instant'}));
const leggi = () => p.evaluate(() => { const r = document.querySelector('.f-testo-campo'), a = r.getBoundingClientRect(), sc = document.querySelector('.f-scritto'), n = sc.firstChild; const g = document.createRange(); g.setStart(n, 0); g.setEnd(n, 1); const q = g.getBoundingClientRect(); const e = document.createRange(); e.setStart(n, n.length - 1); e.setEnd(n, n.length); const qe = e.getBoundingClientRect(); return {dir: getComputedStyle(document.documentElement).direction, scroll: Math.round(r.scrollLeft), primaDentro: q.left >= a.left - 1 && q.right <= a.right + 1, ultimaDentro: qe.left >= a.left - 1 && qe.right <= a.right + 1, n: n.length, scrivendo: document.querySelector('.f-campo').classList.contains('scrivendo')}; });
const serie = [];
for (let t = 0; t < 22; t++) { await p.waitForTimeout(1000); serie.push(await leggi()); }
for (const s of serie.filter((_, i) => [3, 8, 12, 16, 19, 21].includes(i))) console.log(JSON.stringify(s));
await p.screenshot({path: process.argv[3]});
await b.close();
