// Diagnosi: dove si vede il riquadro durante il volo e a metà volo letto con getBoundingClientRect, nei tre motori. Uso: node diag-volo.mjs <indirizzo> <motore>
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, motore] = process.argv.slice(2);
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: 1440, height: 900}});
const p = pagina(await ctx.newPage(), []);
await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(1000);
await p.evaluate(() => document.querySelector('.modo[data-modo=chat]').click()); await p.waitForTimeout(1200);
const r = await p.evaluate(async () => {
  const t = document.querySelector('.posto-tu > .riquadro.tu'), out = [];
  const pos = () => { const a = t.getBoundingClientRect(); return [Math.round(a.left), Math.round(a.top), Math.round(a.width)]; };
  out.push(['riposo-chat', performance.now() | 0, pos()]);
  const t0 = performance.now();
  document.querySelector('.modo[data-modo=voce]').click();
  const anim = t.getAnimations().map(a => [a.constructor.name, a.currentTime | 0, a.playState]);
  out.push(['subito dopo il clic', 0, pos(), JSON.stringify(anim)]);
  await new Promise(r => { const f = () => { const dt = performance.now() - t0; out.push(['fotogramma', dt | 0, pos(), getComputedStyle(t).transform.slice(0, 40)]); if (dt < 700) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); });
  return out;
});
for (const x of r) console.log(x.join(' · '));
await b.close();
