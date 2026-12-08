// Serve una cartella su una porta (per Chrome MCP, che ha bisogno di un server che resta acceso). Uso: node serve-cartella.mjs <cartella> <porta>
const {servi} = await import(process.env.SKILL + '/scripts/lib/servi.mjs');
const [cartella, porta] = process.argv.slice(2);
const s = await servi(cartella, {porta: +porta, fresco: true});
console.log('server su', s.address(), cartella);
