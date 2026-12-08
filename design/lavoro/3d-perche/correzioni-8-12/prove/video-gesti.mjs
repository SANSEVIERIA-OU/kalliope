// Il video di un gesto, con il puntatore disegnato (il video di Playwright non ha il cursore): i comandi premuti a 1181×720 e la scena di «Che cosa conta» a 1024×768.
// Uso: node video-gesti.mjs <indirizzo-pagina> <cartella-uscita> <gesto: comandi|conta|scrittura> <LxA> <nome> [motore]
// Il gesto è quello di una persona (il puntatore si muove, poi preme). Il puntatore è un cerchio messo dallo script di prova (non fa parte della pagina).
// Scrive <nome>.webm e, se c'è ffmpeg, <nome>.mp4; i tempi sono quelli della macchina.
import {mkdirSync, readdirSync, copyFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const {avvia, pagina, tocco} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [url, out, gesto, misura, nome, motore = 'chromium'] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
mkdirSync(out, {recursive: true});
const tmp = `${process.env.LAV}/video-tmp-${nome}`; mkdirSync(tmp, {recursive: true});
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: W, height: H}, recordVideo: {dir: tmp, size: {width: W, height: H}}, ...tocco(motore, W <= 760)});
const p = pagina(await ctx.newPage(), []);
await p.addInitScript(() => addEventListener('DOMContentLoaded', () => {
  const c = document.createElement('div');
  c.style.cssText = 'position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(255,214,10,.55);border:2px solid #111;z-index:2147483647;pointer-events:none;transition:none;display:none';
  document.body.append(c);
  addEventListener('mousemove', e => { c.style.display = 'block'; c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
  addEventListener('mousedown', () => { c.style.background = 'rgba(255,60,60,.8)'; }, true);
  addEventListener('mouseup', () => { c.style.background = 'rgba(255,214,10,.55)'; }, true);
}));
await p.goto(url, {waitUntil: 'load'});
const centro = async sel => { const r = await p.evaluate(s => { const e = document.querySelector(s).getBoundingClientRect(); return [e.left + e.width / 2, e.top + e.height / 2]; }, sel); return r; };
const vaiA = async (x, y) => { await p.mouse.move(x, y, {steps: 18}); await p.waitForTimeout(250); };
const premi = async sel => { const [x, y] = await centro(sel); await vaiA(x, y); await p.mouse.down(); await p.waitForTimeout(90); await p.mouse.up(); };
if (gesto === 'comandi') {
  await p.waitForTimeout(8000);   // l'arrivo: la frase passa da sola a «con Kalliope»
  for (const m of ['chat', 'voce', 'chat', 'voce']) { await premi(`.modo[data-modo=${m}]`); await p.waitForTimeout(m === 'voce' ? 2600 : 1700); }
  await p.waitForTimeout(800);
}
if (gesto === 'conta') {
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('#conta').scrollIntoView({block: 'start', behavior: 'instant'}));
  await p.waitForTimeout(900);
  await vaiA(W / 2, H / 3);
  for (const st of ['pari', 'voce', 'tuo', 'promessa', 'tuo']) {
    // lo scorrimento con la rotella, come una persona: il titolo si ferma dove capita, anche mezzo sotto la scena; se è coperto per metà si preme dove si vede
    await p.evaluate(s => { const e = document.querySelector(`.conta-punto[data-stato=${s}] .conta-voce`); e.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }, st);
    await p.waitForTimeout(1100);
    await premi(`.conta-punto[data-stato=${st}] .conta-voce`);
    await p.waitForTimeout(2200);
  }
}
if (gesto === 'scrittura') {
  await p.evaluate(() => document.querySelector('.persona-scrive').scrollIntoView({block: 'center', behavior: 'instant'}));
  await p.waitForFunction(() => document.querySelector('.f-pulsante.f-di.attivo') && !document.querySelector('.f-campo').classList.contains('scrivendo'), null, {timeout: 30000});
  await p.waitForTimeout(2500);
}
await ctx.close();   // chiude e scrive il video
await b.close();
const f = readdirSync(tmp).find(x => x.endsWith('.webm'));
copyFileSync(`${tmp}/${f}`, `${out}/${nome}.webm`);
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', `${out}/${nome}.webm`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', `${out}/${nome}.mp4`], {encoding: 'utf8'});
console.log(`${nome}: ${r.status === 0 ? 'webm + mp4' : 'webm (ffmpeg: ' + (r.stderr || '').slice(0, 120) + ')'}`);
