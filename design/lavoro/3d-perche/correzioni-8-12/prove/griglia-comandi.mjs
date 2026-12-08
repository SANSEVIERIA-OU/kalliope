// Dove i due comandi del primo schermo («In chat» / «Con Kalliope») escono dallo schermo nello stato «in chat», sul piano larghezza × altezza dei computer (movimento ridotto: lo stato subito).
// Uso: node griglia-comandi.mjs <indirizzo-pagina> <motore> [stato=chat|dentro]
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore, stato = 'chat'] = process.argv.slice(2);
const b = await avvia(motore);
const larghezze = process.env.LARGHEZZE ? process.env.LARGHEZZE.split(',').map(Number) : [761, 860, 960, 1000, 1024, 1100, 1180, 1181, 1220, 1280, 1366, 1440, 1600, 1920], altezze = process.env.ALTEZZE ? process.env.ALTEZZE.split(',').map(Number) : [500, 600, 640, 680, 700, 720, 740, 768, 800, 820, 900];
const righe = [];
for (const H of altezze) {
  let r = String(H).padStart(5) + ' | ';
  for (const W of larghezze) {
    const ctx = await b.newContext({viewport: {width: W, height: H}, reducedMotion: 'reduce'});
    const p = pagina(await ctx.newPage(), []);
    await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(500);
    if (stato === 'chat') { await p.evaluate(() => document.querySelector('.modo[data-modo=chat]').click()); await p.waitForTimeout(250); }
    const q = await p.evaluate(() => { const m = document.querySelector('.due-modi').getBoundingClientRect(), a = document.querySelector('#comandi-apertura').getBoundingClientRect(), bo = document.querySelector('.bolla-fuori'); return {sotto: Math.round(m.bottom - innerHeight), azioneSotto: Math.round(a.bottom - innerHeight), righe: Math.round(bo.getBoundingClientRect().height / parseFloat(getComputedStyle(bo.querySelector('.bolla-testo')).lineHeight))}; });
    r += (q.sotto > 0 ? ('+' + q.sotto) : '.').padEnd(5);
    await ctx.close();
  }
  righe.push(r);
}
console.log('altezza | larghezze: ' + larghezze.join(' ').padEnd(0));
console.log('        | ' + larghezze.map(w => String(w).padEnd(5)).join(''));
console.log(righe.join('\n'));
console.log('«+N» = i comandi sono N px sotto il bordo; «.» = nello schermo');
await b.close();
