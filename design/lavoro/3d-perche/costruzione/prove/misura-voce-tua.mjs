// La pillola «La tua voce» nella barra della finestra disegnata di «Che cosa conta» (scena in stato «voce», «tuo», «promessa»): quanto sporge dalla barra, a molte larghezze. Uso: node misura-voce-tua.mjs <indirizzo-pagina> <motore> [lingua]
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore] = process.argv.slice(2);
const b = await avvia(motore);
for (const W of [320, 326, 340, 360, 375, 390, 412, 430, 466, 600, 760, 761, 900, 1024, 1180, 1181, 1440]) {
  const ctx = await b.newContext({viewport: {width: W, height: 800}, reducedMotion: 'reduce', ...tocco(motore, W <= 760)});
  const p = pagina(await ctx.newPage(), []);
  await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { document.querySelector('.conta-scena').dataset.stato = 'voce'; const bar = document.querySelector('.finestra-conta .f-barra').getBoundingClientRect(), v = document.querySelector('.finestra-conta .conta-tua'), r = v.getBoundingClientRect(), f = document.querySelector('.finestra-conta').getBoundingClientRect(), app = document.querySelector('.finestra-conta .f-app').getBoundingClientRect(); return {barra: [Math.round(bar.left), Math.round(bar.right)], pillola: [Math.round(r.left), Math.round(r.right)], finestra: [Math.round(f.left), Math.round(f.right)], appFine: Math.round(app.right), sporge: Math.round(r.right - f.right), scrollW: v.scrollWidth - v.clientWidth, barraVis: getComputedStyle(document.querySelector('.finestra-conta .f-barra')).display}; });
  console.log(String(W).padStart(5), 'sporge', String(r.sporge).padStart(4), 'px', JSON.stringify(r));
  await ctx.close();
}
await b.close();
