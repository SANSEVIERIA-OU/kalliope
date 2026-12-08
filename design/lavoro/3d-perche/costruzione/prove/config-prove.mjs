// La configurazione con cui girano le prove di questo incarico: quella del progetto (design-system/metodo.config.mjs, con gli stati di «Perché Kalliope») dell'albero vivo,
// con l'indirizzo e la cartella dei risultati della corsa. Uso: METODO_CONFIG=…/config-prove.mjs    PAGINE=nome,nome per fare solo quelle (le altre non si guardano)
const base = (await import('/workspace/kalliope/design-system/metodo.config.mjs')).default;
const solo = process.env.PAGINE ? new Set(process.env.PAGINE.split(',')) : null;
export default {...base, base: process.env.ANTEPRIMA, cartella: process.env.QA_CARTELLA || '/tmp/lavoro-3d-costruzione/qa', lavoratori: 2, temi: ['dark'],
  pagine: solo ? base.pagine.filter(p => solo.has(p.nome)) : base.pagine.filter(p => /^perche/.test(p.nome)),
  limiti: (() => { const nomi = new Set((solo ? base.pagine.filter(p => solo.has(p.nome)) : base.pagine.filter(p => /^perche/.test(p.nome))).map(p => p.nome)); return base.limiti.map(l => ({...l, pagina: [].concat(l.pagina).filter(n => nomi.has(n))})).filter(l => l.pagina.length); })()};
