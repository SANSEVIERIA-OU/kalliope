// La barra di ogni pagina con la voce «Perché Kalliope» in più, alle larghezze dove cambia forma (componenti.js: «stretta», «raccolta»), in cima e dopo lo scorrimento
// (la home mostra «Scarica e installa» in barra solo dopo aver scorso). Controlla che le forme siano quelle previste e che niente si sovrapponga o esca dallo schermo.
// Uso: node barra.mjs <base> <motore> [lingua=it]
const {avvia, pagina} = await import(process.env.SKILL + '/scripts/lib/comune.mjs');
const [base, motore, lingua = 'it'] = process.argv.slice(2);
const b = await avvia(motore);
const PAGINE = process.env.PAGINE ? process.env.PAGINE.split(',').map(x => x === 'home' ? '' : x) : ['', 'perche/', 'stato/', 'installa/', 'non-ancora/', 'riunione/'];
const LARGHEZZE = process.env.LARGHEZZE ? process.env.LARGHEZZE.split(',').map(Number) : [761, 800, 900, 959, 960, 961, 980, 999, 1000, 1011, 1100, 1180, 1181, 1280, 1440];
let storti = 0;
for (const pg of PAGINE) {
  const righe = [];
  for (const W of LARGHEZZE) {
    const ctx = await b.newContext({viewport: {width: W, height: 800}, reducedMotion: 'reduce'});
    const errori = []; const p = pagina(await ctx.newPage(), errori);
    await p.goto(`${base}${lingua}/${pg}`, {waitUntil: 'load'}); await p.waitForTimeout(700);
    const leggi = () => p.evaluate(() => {
      const barra = document.querySelector('.barra'), cs = barra.classList;
      const vis = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
      const caselle = [...barra.querySelectorAll('.marchio, .menu > ul > li > a, .menu .lingua-voce summary, .barra-azione, .pulsante-menu')].filter(vis).map(e => { const r = e.getBoundingClientRect(); return {n: (e.textContent || '').trim().slice(0, 14), l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom)}; });
      let sovrapposte = []; for (let i = 0; i < caselle.length; i++) for (let j = i + 1; j < caselle.length; j++) { const a = caselle[i], c = caselle[j]; if (a.l < c.r - 1 && c.l < a.r - 1 && a.t < c.b - 1 && c.t < a.b - 1) sovrapposte.push(a.n + '/' + c.n); }
      const fuori = caselle.filter(c => c.l < 0 || c.r > innerWidth).map(c => c.n);
      const altaBarra = Math.round(barra.getBoundingClientRect().height);
      const righeMenu = new Set(caselle.filter(c => !/Kalliope$/.test(c.n) || true).map(c => c.t)).size;
      return {classi: [...cs].filter(c => /stretta|raccolta|compatta|con-azione|azione-a-capo/.test(c)).join('+') || '-', voci: caselle.length, sovrapposte, fuori, altaBarra, scorre: document.documentElement.scrollWidth > innerWidth, righe: righeMenu};
    });
    const a = await leggi();
    await p.evaluate(() => scrollTo(0, 700)); await p.waitForTimeout(900);
    const c = await leggi();
    const male = [a, c].some(x => x.sovrapposte.length || x.fuori.length || x.scorre);
    if (male) storti++;
    righe.push(`${W}: in cima [${a.classi}] ${a.voci} voci, barra ${a.altaBarra}px · scorsa [${c.classi}] ${c.voci} voci, barra ${c.altaBarra}px${male ? ' · NO ' + JSON.stringify({a: [a.sovrapposte, a.fuori, a.scorre], c: [c.sovrapposte, c.fuori, c.scorre]}) : ''}`);
    await ctx.close();
  }
  console.log(`\n== ${pg || 'home'} (${lingua})\n` + righe.join('\n'));
}
console.log(`\n${storti ? 'NO' : 'ok'}: ${storti} larghezze con voci sovrapposte, fuori dallo schermo o con scorrimento di lato`);
await b.close();
