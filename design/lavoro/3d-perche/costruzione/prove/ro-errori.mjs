// Quali pagine danno «ResizeObserver loop» nel motore, e dopo quale gesto. Uso: node ro-errori.mjs <base> <motore> <percorso[,percorso…]> [premi]
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [base, motore, percorsi, premi = ''] = process.argv.slice(2);
const b = await avvia(motore);
for (const pc of percorsi.split(',')) {
  const ctx = await b.newContext({viewport: {width: 1440, height: 900}});
  const errori = []; const p = pagina(await ctx.newPage(), errori);
  p.on('pageerror', e => errori.push('pageerror: ' + e.message));
  await p.goto(base + pc, {waitUntil: 'load'}); await p.waitForTimeout(6000);
  if (premi) for (const m of ['chat', 'voce', 'chat', 'voce']) { await p.evaluate(m => document.querySelector(`.modo[data-modo=${m}]`).click(), m); await p.waitForTimeout(250); }
  await p.waitForTimeout(3000);
  console.log(pc.padEnd(24), errori.length ? errori.join(' | ').slice(0, 300) : 'nessun errore');
  await ctx.close();
}
await b.close();
