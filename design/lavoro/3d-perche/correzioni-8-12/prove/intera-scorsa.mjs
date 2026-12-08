// La pagina intera come la vede chi la scorre: una foto di ogni schermata, a riposo, scorrendo a passi di tre quarti di schermo. Perché serve: la foto «fullPage» di Playwright
// si scatta con la pagina ferma in cima, e ogni tratto sotto la piega è ancora nel suo stato «prima di entrare» (il ritaglio ai lati di scena-entra, tratti.css): la scena
// sembra più stretta e quella di prima «continua dietro». Non è lo stato di chi legge (difetto 1 dell'incarico 3d-b). Uso: node intera-scorsa.mjs <indirizzo> <uscita-senza-estensione> <LxA> [--ridotto]
const {chromium} = await import(process.env.PLAYWRIGHT);
import {execFileSync} from 'node:child_process';
const [url, out, m, ...r] = process.argv.slice(2); const [w, h] = m.split('x').map(Number);
const b = await chromium.launch({executablePath: process.env.CFT});
const p = await b.newPage({viewport: {width: w, height: h}, reducedMotion: r.includes('--ridotto') ? 'reduce' : 'no-preference', hasTouch: w < 761, isMobile: w < 761});
const err = []; p.on('pageerror', e => err.push(String(e)));
await p.goto(url, {waitUntil: 'networkidle'}); await p.waitForTimeout(16000);
const H = await p.evaluate(() => document.documentElement.scrollHeight);
const file = []; let k = 0;
for (let y = 0; y < H; y += Math.round(h * 0.75)) {
  const yy = Math.min(y, H - h);
  await p.evaluate(y => scrollTo({top: y, behavior: 'instant'}), yy); await p.waitForTimeout(1700);
  const f = `${out}-${String(++k).padStart(2, '0')}.png`; await p.screenshot({path: f}); file.push(f);
  if (yy >= H - h) break;
}
console.log(file.length, 'schermate; alto pagina', H, err.length ? 'ERRORI ' + err.join(' | ') : '');
await b.close();
