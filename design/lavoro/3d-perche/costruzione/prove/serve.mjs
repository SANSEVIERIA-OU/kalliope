// Serve la cartella «corrente» (un collegamento al sito di prova di adesso) sulla porta 8890. Nessuna copia nel browser.
const {servi} = await import(process.env.SKILL + '/scripts/lib/servi.mjs');
const s = await servi('/tmp/lavoro-3d-costruzione/corrente', {porta: 8890, fresco: true});
console.log('server su', s.address());
