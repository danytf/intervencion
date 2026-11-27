// Lanza la batería completa y resume el resultado. Uso (desde tests/):
//   node ejecutar.js            todas salvo la de publicación (necesita red)
//   node ejecutar.js --rapido   sin las dos lentas (07 accesibilidad y 09 teclado/visual)
//   node ejecutar.js 03 06      solo las indicadas por su número
//   node ejecutar.js --todas    también 12_publicacion
const { spawnSync } = require('child_process');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const LENTAS = ['07', '09'];
let suites = fs.readdirSync(__dirname).filter(f => /^\d\d_.*\.js$/.test(f)).sort();
const numeros = args.filter(a => /^\d\d$/.test(a));
if (numeros.length) suites = suites.filter(f => numeros.includes(f.slice(0, 2)));
else {
  if (!args.includes('--todas')) suites = suites.filter(f => !f.startsWith('12_'));
  if (args.includes('--rapido')) suites = suites.filter(f => !LENTAS.includes(f.slice(0, 2)));
}
let total = 0, fallos = 0; const resumen = [];
for (const f of suites) {
  const t0 = Date.now();
  process.stdout.write(f.padEnd(36));
  const r = spawnSync(process.execPath, [path.join(__dirname, f)], { encoding: 'utf8', env: process.env, maxBuffer: 1 << 26 });
  const salida = (r.stdout || '') + (r.stderr || '');
  const m = salida.match(/OK (\d+) FALLAS (\d+)\s*$/m);
  const seg = Math.round((Date.now() - t0) / 1000) + ' s';
  if (!m || r.status !== 0) { fallos++; console.log('ERROR (' + seg + ')\n' + salida.split('\n').slice(-12).join('\n')); resumen.push(f + ': error'); continue; }
  const [ok, fa] = [+m[1], +m[2]]; total += ok + fa; fallos += fa;
  console.log((fa ? 'FALLAS ' + fa + ' de ' + (ok + fa) : 'OK ' + ok) + '  (' + seg + ')');
  if (fa) console.log(salida.split('\n').filter(l => l.startsWith('FALLA')).join('\n'));
}
console.log('\n' + (fallos ? 'HAY FALLOS: ' + fallos : 'TODO CORRECTO') + ' · ' + total + ' comprobaciones en ' + suites.length + ' suites');
process.exit(fallos ? 1 : 0);
