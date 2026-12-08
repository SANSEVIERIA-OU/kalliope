import {pathToFileURL} from 'node:url';
const pw = await import(process.env.PLAYWRIGHT);
const {chromium, firefox, webkit} = pw.default || pw;
for (const [nome, m] of [['chromium', chromium], ['firefox', firefox], ['webkit', webkit]]) {
  try {
    const b = await m.launch({headless: true});
    const p = await b.newPage();
    await p.setContent('<h1>ciao</h1>');
    console.log(nome, 'ok', b.version());
    await b.close();
  } catch (e) { console.log(nome, 'ERRORE', String(e.message).split('\n').slice(0, 6).join(' | ')); }
}
