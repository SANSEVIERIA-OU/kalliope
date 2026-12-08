// Il primo schermo a molte larghezze, nei due stati («con Kalliope» e «in chat»), con movimento ridotto (lo stato finale subito) per vedere l'impaginazione.
// Uso: node primi.mjs <indirizzo-pagina> <cartella-uscita> <motore> <L1xA1,L2xA2,…> [prefisso] [--chat] [--pieno]
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
import {mkdirSync} from 'node:fs';
const [url, out, motore, misure, prefisso = 'primo', ...opz] = process.argv.slice(2);
mkdirSync(out, {recursive: true});
const b = await avvia(motore);
for (const m of misure.split(',')) {
  const [W, H] = m.split('x').map(Number), tel = W <= 760;
  const ctx = await b.newContext({viewport: {width: W, height: H}, reducedMotion: 'reduce', ...tocco(motore, tel)});
  const errori = []; const p = pagina(await ctx.newPage(), errori);
  await p.goto(url, {waitUntil: 'load'}); await p.waitForTimeout(1500);
  await p.screenshot({path: `${out}/${prefisso}-${m}-dentro.png`, fullPage: opz.includes('--pieno')});
  if (opz.includes('--chat')) { await p.click('.modo[data-modo=chat]'); await p.waitForTimeout(500); await p.screenshot({path: `${out}/${prefisso}-${m}-chat.png`}); }
  console.log(m, errori.length ? 'ERRORI ' + errori.join(' | ') : 'ok');
  await ctx.close();
}
await b.close();
