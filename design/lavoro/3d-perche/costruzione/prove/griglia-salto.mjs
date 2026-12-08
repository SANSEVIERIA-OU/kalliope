// I due comandi del primo schermo passando da «con Kalliope» a «in chat»: di quanto si spostano (cima della fila dei comandi nei due stati) e quanto escono dallo schermo in ognuno, sul piano larghezza × altezza.
// Con --barra la finestra perde 15 px di larghezza come con la barra di scorrimento classica (le prove senza finestra non ce l'hanno: le soglie di larghezza restano quelle dello schermo intero).
// Uso: node griglia-salto.mjs <indirizzo-pagina> <motore> [--barra]     (LARGHEZZE=…, ALTEZZE=… per cambiare la griglia)
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore, ...opz] = process.argv.slice(2);
const barra = opz.includes('--barra');
const b = await avvia(motore);
const larghezze = process.env.LARGHEZZE ? process.env.LARGHEZZE.split(',').map(Number) : [761, 1000, 1100, 1180, 1181, 1200, 1250, 1300, 1366, 1400, 1440, 1600];
const altezze = process.env.ALTEZZE ? process.env.ALTEZZE.split(',').map(Number) : [600, 640, 700, 720, 768, 800, 900];
let peggio = 0, fuori = 0, celle = 0;
const righe = [];
for (const H of altezze) {
  let r = String(H).padStart(5) + ' | ';
  for (const W of larghezze) {
    const ctx = await b.newContext({viewport: {width: W, height: H}, reducedMotion: 'reduce'});
    const p = pagina(await ctx.newPage(), []);
    if (barra) await p.addInitScript(() => { addEventListener('DOMContentLoaded', () => { document.documentElement.style.width = (innerWidth - 15) + 'px'; }); });
    await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(500);
    const leggi = () => p.evaluate(() => { const m = document.querySelector('.due-modi').getBoundingClientRect(); return {top: m.top, sotto: m.bottom - innerHeight}; });
    await p.evaluate(() => scrollTo(0, 0));
    const d = await leggi();
    await p.evaluate(() => document.querySelector('.modo[data-modo=chat]').click()); await p.waitForTimeout(250);
    const c = await leggi();
    const salto = Math.round(Math.abs(c.top - d.top)), s = Math.round(Math.max(d.sotto, c.sotto));
    celle++; peggio = Math.max(peggio, salto); if (s > 0 && W >= 1000) fuori++;
    r += (`${salto}${s > 0 ? '/+' + s : ''}`).padEnd(8);
    await ctx.close();
  }
  righe.push(r);
}
console.log(`${barra ? 'con la barra di scorrimento (−15 px)' : 'senza barra'} · «salto/+fuori»: salto = di quanto si sposta la cima dei comandi, +fuori = px sotto il bordo nello stato peggiore (solo se fuori)`);
console.log('        | ' + larghezze.map(w => String(w).padEnd(8)).join(''));
console.log(righe.join('\n'));
console.log(`salto massimo ${peggio} px; celle con i comandi fuori da 1000 px in su: ${fuori} su ${celle}`);
await b.close();
