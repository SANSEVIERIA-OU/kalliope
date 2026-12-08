// Foto di uno stato a una misura, con il gesto come lo fa l'esame (clic del comando: Playwright porta il comando nello schermo) e altre azioni.
// Uso: node scatta.mjs <indirizzo-pagina> <uscita.png> <motore> <WxH> <azione[,azione…]> [attesa-ms]
// Azioni: chat, voce, nulla, promessa, tuo, voce-tua, giu=<px> (scorre), ancora=<#id>, ridotto, senzajs, pieno (foto intera)
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, out, motore, misura, azioni = 'nulla', attesa = '1500'] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number), tel = W <= 760;
const az = azioni.split(',');
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: W, height: H}, reducedMotion: az.includes('ridotto') ? 'reduce' : 'no-preference', javaScriptEnabled: !az.includes('senzajs'), ...tocco(motore, tel)});
const errori = []; const p = pagina(await ctx.newPage(), errori);
await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(az.includes('ridotto') || az.includes('senzajs') ? 1000 : 15500);
for (const a of az) {
  if (a === 'chat') await p.click('.modo[data-modo=chat]');
  else if (a === 'voce') { await p.click('.modo[data-modo=chat]'); await p.waitForTimeout(700); await p.click('.modo[data-modo=voce]'); }
  else if (['promessa', 'tuo', 'pari'].includes(a)) { await p.locator(`.conta-punto[data-stato=${a}] .conta-voce`).scrollIntoViewIfNeeded(); await p.click(`.conta-punto[data-stato=${a}] .conta-voce`); }
  else if (a === 'voce-tua') { await p.locator('.conta-punto[data-stato=voce] .conta-voce').scrollIntoViewIfNeeded(); await p.click('.conta-punto[data-stato=voce] .conta-voce'); }
  else if (a.startsWith('giu=')) await p.evaluate(y => scrollTo(0, +y), a.slice(4));
  else if (a.startsWith('ancora=')) await p.evaluate(s => document.querySelector(s).scrollIntoView({block: 'start'}), a.slice(7));
  await p.waitForTimeout(+attesa);
}
await p.screenshot({path: out, fullPage: az.includes('pieno')});
const m = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const x = e.getBoundingClientRect(); return [Math.round(x.top), Math.round(x.bottom), Math.round(x.left), Math.round(x.right)]; }; return {y: Math.round(scrollY), h: innerHeight, palco: r('.palco-fuori'), fuori: r('.fuori'), bolla: r('.bolla-fuori'), chiamata: r('.chiamata-fuori'), modi: r('.due-modi'), h1: r('h1'), comandi: r('#comandi-apertura')}; });
console.log(out.split('/').pop(), JSON.stringify(m), errori.length ? 'ERRORI ' + errori.join(' | ') : '');
await b.close();
