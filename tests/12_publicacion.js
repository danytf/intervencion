// La web publicada coincide con origin/main y sin conexión la app guarda y el PDF avisa (necesita red y git)
// Ejecutar desde tests/: node 12_publicacion.js
const { pw, URL, RAIZ } = require('./_comun');
const crypto = require('crypto'); const { execSync } = require('child_process');
let ok = 0, fail = 0; const t = (c, m) => { c ? ok++ : (fail++, console.log('FALLA', m)); };
(async () => {
  const b = await pw.chromium.launch();
  // En vivo = commit publicado (origin/main)
  const ctx = await b.newContext(); const p = await ctx.newPage();
  const resp = await p.goto('https://danytf.github.io/intervencion/?v=' + Date.now());
  const vivo = await resp.body();
  const publicado = execSync('git -C "' + RAIZ + '" show origin/main:index.html', { maxBuffer: 1 << 24 });
  const h = x => crypto.createHash('sha256').update(x).digest('hex').slice(0, 12);
  t(h(vivo) === h(publicado), 'C12 Pages sirve exactamente origin/main (' + h(vivo) + ' / ' + h(publicado) + ')');
  const cab = resp.headers();
  console.log('   cabeceras de Pages: https', resp.url().startsWith('https'), '· cache-control:', cab['cache-control'], '· x-frame-options:', cab['x-frame-options'] || '(ninguna)', '· CSP por cabecera:', cab['content-security-policy'] ? 'sí' : 'no (solo meta)');
  await ctx.close();
  // Sin conexión: la app ya cargada funciona; el PDF avisa con un mensaje claro
  for (const eng of ['chromium', 'webkit']) {
    const br = eng === 'chromium' ? b : await pw.webkit.launch();
    const c2 = await br.newContext({ viewport: { width: 390, height: 844 } }); const q = await c2.newPage(); const pe = []; q.on('pageerror', e => pe.push(e.message)); q.on('dialog', d => d.accept());
    await q.goto(URL); await q.waitForTimeout(400);
    await c2.setOffline(true);
    await q.evaluate(() => { const e = document.getElementById('d_captador'); e.value = 'Sin Red Ficticia'; e.dispatchEvent(new Event('input', { bubbles: true })); guardarFicha(); abrirPdfModal(); generarPDF(); });
    await q.waitForTimeout(3500);
    const msg = await q.evaluate(() => document.getElementById('toastMsg').textContent);
    t(/Conéctate a internet/.test(msg) && await q.evaluate(() => JSON.parse(localStorage.getItem('wesser_fichas_v2')).length === 1) && !pe.length, eng + ' C12 sin conexión: guarda y el PDF avisa («' + msg + '»)');
    await c2.close(); if (br !== b) await br.close();
  }
  await b.close();
  console.log('OK', ok, 'FALLAS', fail);
})();
