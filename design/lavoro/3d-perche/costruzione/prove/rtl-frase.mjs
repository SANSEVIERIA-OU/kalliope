const {chromium} = await import(process.env.PLAYWRIGHT);
const b = await chromium.launch();
const ctx = await b.newContext({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'});
const p = await ctx.newPage();
await p.goto(process.argv[2], {waitUntil: 'load'});
await p.evaluate(() => document.querySelector('.finestra-scrive').scrollIntoView({block: 'center', behavior: 'instant'}));
await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(() => { const r = document.querySelector('.f-testo-campo'), a = r.getBoundingClientRect(), sc = document.querySelector('.f-scritto'), n = sc.firstChild; const g = document.createRange(); g.setStart(n, 0); g.setEnd(n, 1); const q = g.getBoundingClientRect(); const e = document.createRange(); e.setStart(n, n.length - 1); e.setEnd(n, n.length); const qe = e.getBoundingClientRect(); return {campo: [Math.round(a.left), Math.round(a.right)], prima: [Math.round(q.left), Math.round(q.right), n.textContent[0]], ultima: [Math.round(qe.left), Math.round(qe.right), n.textContent.slice(-1)], scroll: r.scrollLeft, sw: r.scrollWidth, cw: r.clientWidth}; })));
await b.close();
