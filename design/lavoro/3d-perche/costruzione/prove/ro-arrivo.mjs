// Come ro-prova.mjs, ma dal caricamento: ogni giro apre la pagina, aspetta un po', preme cinque volte i comandi senza pause e conta «ResizeObserver loop». Uso: node ro-arrivo.mjs <indirizzo-pagina> <motore> <giri> [attesa-ms]
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore, giri = '20', attesa = '500'] = process.argv.slice(2);
const b = await avvia(motore);
let conta = 0;
for (let g = 0; g < +giri; g++) {
  const ctx = await b.newContext({viewport: {width: 1440, height: 900}});
  const errori = []; const p = pagina(await ctx.newPage(), errori);
  p.on('pageerror', e => errori.push('pageerror: ' + e.message));
  await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(+attesa);
  for (const m of ['voce', 'chat', 'voce', 'chat', 'voce']) await p.evaluate(m => document.querySelector(`.modo[data-modo=${m}]`).click(), m);
  await p.waitForTimeout(+(process.env.DOPO || 1800));
  if (errori.some(e => /ResizeObserver/.test(e))) conta++;
  await ctx.close();
}
console.log(`${url} ${motore}: ${conta} giri su ${giri} con «ResizeObserver loop»`);
await b.close();
