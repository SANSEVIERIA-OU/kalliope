// La misura della fila (pareggiaFila) cambia la classe «dentro» e la rimette: la bolla «in chat» fa un lampo di «dentro» (transizione di colore) quando la misura gira in «fuori»?
// Uso: node lampo-misura.mjs <indirizzo-pagina> <motore> <LxA>   Campiona colore e bordo della bolla e l'opacità della coda a ogni fotogramma dopo un evento di ridimensionamento nello stato «in chat».
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore, misura] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: W, height: H}});
const errori = []; const p = pagina(await ctx.newPage(), errori);
await p.goto(url, {waitUntil: 'load'});
await p.waitForTimeout(800);   // «fuori»: Paola non parla ancora, Invio dopo 3,9 s
const r = await p.evaluate(() => new Promise(res => {
  const c = document.querySelector('.bolla-fuori .bolla-corpo'), coda = document.querySelector('.bolla-fuori .coda'), palco = document.querySelector('.palco-fuori');
  const stato = palco.classList.contains('dentro');
  const letti = [];
  const leggi = () => { const s = getComputedStyle(c); letti.push({fondo: s.backgroundColor, bordo: s.borderTopColor, coda: getComputedStyle(coda).opacity, testo: getComputedStyle(document.querySelector('.bolla-fuori .bolla-testo')).color}); };
  leggi();
  window.dispatchEvent(new Event('resize'));
  let n = 0;
  const giro = () => { leggi(); if (++n < 30) requestAnimationFrame(giro); else res({dentro: stato, letti}); };
  requestAnimationFrame(giro);
}));
const unici = new Set(r.letti.map(x => JSON.stringify(x)));
console.log(`${motore} ${misura}: «in chat» al momento della misura: ${!r.dentro}; stati diversi della bolla in 30 fotogrammi: ${unici.size}`);
if (unici.size > 1) console.log(' ', [...unici].map(s => s.slice(0, 140)).join('\n  '));
await b.close();
