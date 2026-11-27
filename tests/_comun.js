// Común a todas las pruebas: localiza Playwright y axe-core, apunta a ../index.html y trabaja en tests/salida/
// (descargas, copias y capturas que generan las pruebas; está ignorada en git).
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const RAIZ = path.resolve(__dirname, '..');
const BUSQUEDA = [process.env.PW_NODE_MODULES, path.join(__dirname, 'node_modules')].filter(Boolean);

function resolver(modulo) {
  for (const dir of BUSQUEDA) {
    const ruta = path.join(dir, modulo);
    if (fs.existsSync(ruta)) return ruta;
  }
  try { return path.dirname(require.resolve(modulo + '/package.json')); } catch (e) {}
  console.error('No encuentro «' + modulo + '». Ejecuta «npm install» dentro de tests/ o define PW_NODE_MODULES con la carpeta node_modules que lo tenga.');
  process.exit(2);
}

const pw = require(resolver('playwright'));
const axeSrc = fs.readFileSync(path.join(resolver('axe-core'), 'axe.min.js'), 'utf8');
// PRUEBA_URL permite pasar la misma prueba a otra versión (p. ej., la publicada o una copia anterior)
const URL = process.env.PRUEBA_URL || pathToFileURL(path.join(RAIZ, 'index.html')).href;

const SALIDA = path.join(__dirname, 'salida');
fs.mkdirSync(path.join(SALIDA, 'shots'), { recursive: true });
process.chdir(SALIDA);

module.exports = { pw, axeSrc, URL, RAIZ, SALIDA };
