// Il catalogo vivo, sezione «Pagina «Perché Kalliope»»: si apre senza errori, si contano le schede e le prove, si provano i comandi che premono i comandi veri dei riquadri,
// si fotografano le schede. Uso: node catalogo.mjs <cartella-sito> <uscita> <motore> <WxH>     (PORTA=… per la porta)
const SKILL = process.env.SKILL;
const {servi} = await import(SKILL + '/scripts/lib/servi.mjs');
const {avvia, pagina, assesta, tocco} = await import(SKILL + '/scripts/lib/comune.mjs');
import {mkdirSync} from 'node:fs';
const [cartella, uscita, motore = 'chromium', misura = '1440x900'] = process.argv.slice(2);
const [W, H] = misura.split('x').map(Number);
mkdirSync(uscita, {recursive: true});
const server = await servi(cartella, {porta: +process.env.PORTA || 0, fresco: true}), base = `http://127.0.0.1:${server.address().port}/`;
const b = await avvia(motore);
const ctx = await b.newContext({viewport: {width: W, height: H}, ...tocco(motore, false)});
await ctx.addInitScript(() => { if (!location.pathname.includes('/it/perche')) return; window.__log = []; const O = window.IntersectionObserver; window.IntersectionObserver = class extends O { constructor(cb, o) { super((es, ob) => { for (const e of es) window.__log.push(['oss', Math.round(e.time), (e.target.dataset && e.target.dataset.stato) || '?', e.isIntersecting, 'consegna', Math.round(performance.now())]); cb(es, ob); }, o); } }; addEventListener('click', e => window.__log.push(['click', Math.round(performance.now()), String(e.target.className || '').slice(0, 20)]), true); addEventListener('scroll', () => window.__log.push(['scroll', Math.round(performance.now()), Math.round(scrollY)]), {passive: true}); });
const errori = []; const p = pagina(await ctx.newPage(), errori);
p.on('response', r => { if (r.status() >= 400) errori.push(`${r.status()} ${r.url()}`); });
const ok = (n, v, d = '') => console.log(`${v ? 'ok   ' : 'NO   '}${n}${d ? ' · ' + d : ''}`);
await p.goto(base + 'design-system/catalogo/', {waitUntil: 'load'});
await p.waitForFunction(() => window.__catalogoPerche, null, {timeout: 90000});
await p.waitForTimeout(1500);
const stato = await p.evaluate(() => ({cat: window.__catalogo && window.__catalogo.errori, perche: window.__catalogoPerche, testo: (document.querySelector('#stato-catalogo') || {}).textContent}));
ok('il catalogo principale si costruisce senza errori', stato.cat && stato.cat.length === 0, JSON.stringify(stato.cat));
ok('la sezione «perché» si costruisce senza errori', stato.perche && stato.perche.errori.length === 0, JSON.stringify(stato.perche));
const n = await p.evaluate(() => ({schede: document.querySelectorAll('#pagina-perche .cat-scheda').length, prove: document.querySelectorAll('#pagina-perche .cat-prova').length, viva: document.querySelectorAll('#pagina-perche iframe').length,
  indice: [...document.querySelectorAll('#indice a')].map(a => a.textContent).join(' | '), titoli: [...document.querySelectorAll('#pagina-perche .cat-scheda > h3')].map(h => h.textContent), dopo: document.querySelector('#pagina-installa').nextElementSibling && document.querySelector('#pagina-installa').nextElementSibling.id}));
ok('quattro schede', n.schede === 4, `${n.schede} schede, ${n.prove} prove, ${n.viva} pagine vive: ${n.titoli.join(' | ')}`);
ok('la sezione sta nell\'indice e dopo quella di «installa»', /Perché Kalliope/.test(n.indice) && n.dopo === 'pagina-perche', n.dopo);
const completa = await p.evaluate(() => [...document.querySelectorAll('#pagina-perche .cat-scheda')].map(s => ({dt: [...s.querySelectorAll('dt')].map(x => x.textContent).join(','), prove: s.querySelectorAll('.cat-prova').length})));
ok('ogni scheda ha le sette voci e almeno tre prove', completa.every(c => c.dt === 'Identificatore,Regola d\'uso,Non si usa,Persona e compito,Provenienza,Movimento,Verifica' && c.prove >= 3), JSON.stringify(completa));
await p.locator('#pagina-perche').scrollIntoViewIfNeeded();
const largo = await p.evaluate(() => { const s = document.querySelector('#pagina-perche'); return {sezione: s.scrollWidth, finestra: document.documentElement.clientWidth, sporgono: [...s.querySelectorAll('*')].filter(e => !e.closest('.cap-schermo') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 2).length}; });
ok('la sezione non scorre di lato', largo.sezione <= largo.finestra && largo.sporgono === 0, JSON.stringify(largo));
const vuote = await p.evaluate(() => [...document.querySelectorAll('#pagina-perche .cat-prova:not(.intero) .cat-quadro, #pagina-perche .cat-prova.intero:not(:has(iframe)) .cat-quadro')].filter(q => { const r = q.getBoundingClientRect(); return r.height < 20 || !q.textContent.trim() && !q.querySelector('svg, canvas, img, .riquadro, .bolla, .finestra, .corsie, .conta-scena'); }).map(q => q.previousElementSibling.textContent.slice(0, 60)));
ok('nessun quadro di prova è vuoto', vuote.length === 0, vuote.join(' | '));
const fuori = await p.evaluate(() => [...document.querySelectorAll('#pagina-perche .cat-quadro')].filter(q => q.scrollWidth > q.clientWidth + 2).map(q => q.previousElementSibling.textContent.slice(0, 70)));
ok('nessun contenuto esce dal suo quadro', fuori.length === 0, fuori.join(' | '));
const schede = p.locator('#pagina-perche .cat-scheda');
for (let i = 0; i < await schede.count(); i++) { await schede.nth(i).scrollIntoViewIfNeeded(); await p.waitForTimeout(3500); await assesta(p); await schede.nth(i).screenshot({path: `${uscita}/scheda-${i + 1}-${motore}-${misura}.png`}); }
// i quadri vivi: la pagina vera si apre in ogni riquadro, senza errori, e i comandi del catalogo premono i comandi veri
const quadri = p.locator('#pagina-perche .cat-prova.intero').filter({has: p.locator('iframe')});
const nq = await quadri.count();
ok('i riquadri vivi sono nove (primo schermo a 1440, a 390 e a 1181×720, turni, finestra, che cosa conta a 1440, a 390 e a 1024×768, chiusura)', nq === 9, String(nq));
async function dentro(q, f, arg) { const h = await q.locator('iframe').elementHandle(); const fr = await h.contentFrame(); return fr.evaluate(f, arg); }
const primo = quadri.nth(0); await primo.scrollIntoViewIfNeeded(); await p.waitForTimeout(3500);
await primo.getByRole('button', {name: '«In chat»'}).click(); await p.waitForTimeout(1600);
let s = await dentro(primo, () => ({dentro: document.querySelector('.palco-fuori').classList.contains('dentro'), premuto: [...document.querySelectorAll('.modo')].filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.modo).join()}));
ok('«In chat» del catalogo preme il comando vero nel riquadro', !s.dentro && s.premuto === 'chat', JSON.stringify(s));
await primo.getByRole('button', {name: '«Con Kalliope»'}).click(); await p.waitForTimeout(2200);
s = await dentro(primo, () => ({dentro: document.querySelector('.palco-fuori').classList.contains('dentro'), premuto: [...document.querySelectorAll('.modo')].filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.modo).join()}));
ok('«Con Kalliope» del catalogo preme il comando vero', s.dentro && s.premuto === 'voce', JSON.stringify(s));
// 1181×720: i due comandi premuti nel riquadro non si spostano e restano nello schermo del riquadro (correzione del giudizio dell'8/12)
const stretto = quadri.filter({hasText: 'alla misura più stretta del computer'});
await stretto.scrollIntoViewIfNeeded(); await p.waitForTimeout(8500);
// la cima dei comandi nella pagina (non nello schermo: il comando del catalogo porta il pulsante a metà riquadro prima di premerlo) e, all'inizio, quanto escono dallo schermo del riquadro
const quota = () => dentro(stretto, () => { const m = document.querySelector('.due-modi').getBoundingClientRect(); return {top: Math.round((m.top + scrollY) * 10) / 10, sotto: Math.round(m.bottom - innerHeight), y: Math.round(scrollY)}; });
const q0 = await quota();
await stretto.getByRole('button', {name: '«In chat»'}).click(); await p.waitForTimeout(1600);
const q1 = await quota();
await stretto.getByRole('button', {name: '«Con Kalliope»'}).click(); await p.waitForTimeout(2200);
const q2 = await quota();
ok('a 1181×720 i due comandi premuti nel riquadro non si spostano (nella pagina) e a riposo stanno nello schermo del riquadro', Math.abs(q1.top - q0.top) <= 1 && Math.abs(q2.top - q0.top) <= 1 && q0.sotto <= 0, JSON.stringify({q0, q1, q2}));
const tablet = quadri.filter({hasText: 'sul tablet e nelle finestre da 761 a 1180 px'});
await tablet.scrollIntoViewIfNeeded(); await p.waitForTimeout(3000);
await tablet.getByRole('button', {name: '«Nessuna promessa»'}).click(); await p.waitForTimeout(2200);
s = await dentro(tablet, () => { const sc = document.querySelector('.conta-scena'), r = sc.getBoundingClientRect(); return {stato: sc.dataset.stato, dentro: r.top >= 0 && r.bottom <= innerHeight}; });
ok('a 1024×768 «Nessuna promessa» del catalogo preme il punto vero e la scena si vede nello schermo del riquadro', s.stato === 'promessa' && s.dentro, JSON.stringify(s));
const tel = quadri.filter({hasText: 'al telefono la scena sta ferma'});
await tel.scrollIntoViewIfNeeded(); await p.waitForTimeout(3000);
await (await tel.locator('iframe').elementHandle()).contentFrame().then(f => f.evaluate(() => { window.__log.length = 0; }));
await tel.getByRole('button', {name: '«Nessuna promessa»'}).click(); await p.waitForTimeout(2200);
await (await tel.locator('iframe').elementHandle()).contentFrame().then(f => f.evaluate(() => window.__log)).then(l => { const c = (l.find(x => x[0] === 'click') || [0, 0])[1]; console.log('LOG', JSON.stringify(l.map(x => x[0] === 'oss' ? [x[0], x[1] - c, x[2], x[3], x[4], x[5] - c] : [x[0], x[1] - c, x[2]]))); });
s = await dentro(tel, () => document.querySelector('.conta-scena').dataset.stato);
ok('«Nessuna promessa» del catalogo (al telefono) preme il punto vero: la scena è «promessa»', s === 'promessa', s);
const fin = quadri.filter({hasText: 'la frase si scrive al passo di una persona'});
await fin.scrollIntoViewIfNeeded(); await p.waitForTimeout(3000);
await fin.getByRole('button', {name: '«Rivedi la scrittura»'}).click(); await p.waitForTimeout(800);
s = await dentro(fin, () => document.querySelector('.f-scritto').textContent.length);
ok('«Rivedi la scrittura» del catalogo riparte dal vuoto (poche lettere dopo 0,8 s)', s < 12, String(s));
const err = await p.evaluate(() => (window.__catalogoPerche || {}).errori || []);
ok('nessun errore della sezione dopo i gesti', err.length === 0, JSON.stringify(err));
ok('console pulita', errori.length === 0, errori.join(' | '));
await b.close(); server.close();
