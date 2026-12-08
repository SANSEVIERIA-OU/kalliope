// «ResizeObserver loop completed with undelivered notifications»: quante volte compare passando 40 volte il tuo riquadro fra «in chat» e «con Kalliope» (a ritmi diversi), in un motore.
// Uso: node ro-prova.mjs <indirizzo-pagina> <motore> [LxA]
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore, misura = '1440x900'] = process.argv.slice(2); const [W, H] = misura.split('x').map(Number);
const b = await avvia(motore);
let conta = 0, tot = 0;
for (let giro = 0; giro < 4; giro++) {
  const ctx = await b.newContext({viewport: {width: W, height: H}});
  const errori = []; const p = pagina(await ctx.newPage(), errori);
  p.on('pageerror', e => errori.push('pageerror: ' + e.message));
  await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(800);
  for (let i = 0; i < 10; i++) { for (const m of ['voce', 'chat']) { await p.evaluate(m => document.querySelector(`.modo[data-modo=${m}]`).click(), m); await p.waitForTimeout([0, 40, 120, 330][giro]); tot++; } }
  await p.waitForTimeout(1500);
  const ro = errori.filter(e => /ResizeObserver/.test(e)); conta += ro.length;
  const altri = errori.filter(e => !/ResizeObserver/.test(e));
  console.log(`giro ${giro + 1} (ritmo ${[0, 40, 120, 330][giro]} ms): ${ro.length} «ResizeObserver loop»${altri.length ? ' · altri: ' + altri.join(' | ') : ''}`);
  await ctx.close();
}
console.log(`${motore} ${misura}: ${conta} segnalazioni in ${tot} passaggi`);
await b.close();
