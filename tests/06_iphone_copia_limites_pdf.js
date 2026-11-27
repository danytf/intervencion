// Aviso de iPhone, persistencia, recordatorio de copia, datos dañados, límites de nombre y NIP, PDF y antigüedad
// Ejecutar desde tests/: node 06_iphone_copia_limites_pdf.js
const { pw, URL, RAIZ } = require('./_comun');
const fs = require('fs');
let ok = 0, fail = 0; const t = (c, m) => { c ? ok++ : (fail++, console.log('FALLA', m)); };
const set = (p, id, v) => p.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
const SMILE = String.fromCodePoint(0x1F600), THUMB = String.fromCodePoint(0x1F44D), CHECK = '\u2713', NEQ = '\u2260';
(async () => {
  for (const eng of ['chromium', 'firefox', 'webkit']) {
    const b = await pw[eng].launch();
    const nueva = async (opts = {}) => {
      const ctx = await b.newContext(Object.assign({ acceptDownloads: true, viewport: { width: 390, height: 844 } }, opts));
      const p = await ctx.newPage(); p._errs = []; p._dlg = [];
      p.on('pageerror', e => p._errs.push(e.message));
      p.on('dialog', d => { p._dlg.push(d.message()); d.accept(); });
      return { ctx, p };
    };
    // 1) Aviso iPhone en Safari sin instalar
    if (eng === 'webkit') {
      const { ctx, p } = await nueva({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
      await p.goto(URL); await p.waitForTimeout(2200);
      t(/Instálala antes de empezar/.test(await p.evaluate(() => document.getElementById('pwa-banner')?.textContent || '')), eng + ' aviso iOS');
      await p.click('#pwa-no'); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(2200);
      t(!(await p.evaluate(() => !!document.getElementById('pwa-banner'))), eng + ' aviso descartado 7 días');
      await ctx.close();
    }
    {
      const { ctx, p } = await nueva(); await p.goto(URL); await p.waitForTimeout(2200);
      t(!(await p.evaluate(() => !!document.getElementById('pwa-banner'))), eng + ' sin aviso iOS fuera de iPhone');
      t(await p.evaluate(() => /guarda sus datos aparte de Safari/.test(JSON.stringify(AYUDA_GENERAL))), eng + ' ayuda instalar');
      // 2) persistencia: se pide tras guardar, una vez
      await p.evaluate(() => { window._np = 0; if (navigator.storage) { navigator.storage.persisted = () => Promise.resolve(false); navigator.storage.persist = () => { window._np++; return Promise.resolve(true); }; } });
      await set(p, 'd_captador', 'Persona Ficticia'); await p.evaluate(() => { guardarFicha(); nuevaSesion(true); guardarFicha(); }); await p.waitForTimeout(300);
      t(await p.evaluate(() => !navigator.storage || window._np === 1), eng + ' persist una vez ' + await p.evaluate(() => window._np));
      // 5) límites de nombre y NIP
      await p.evaluate(() => limpiarFormulario());
      await p.fill('#d_captador', 'N'.repeat(150)); await p.fill('#d_nip', '9'.repeat(45)); await p.waitForTimeout(200);
      t(await p.evaluate(() => document.getElementById('d_captador').value.length === 100 && document.getElementById('d_nip').value.length === 30), eng + ' maxLength');
      t(/admite como máximo 30 caracteres/.test(await p.evaluate(() => document.getElementById('toastMsg').textContent)), eng + ' aviso límite');
      const antes = await p.evaluate(() => JSON.parse(localStorage.getItem('wesser_fichas_v2')).length);
      await p.evaluate(() => { document.getElementById('d_captador').value = 'M'.repeat(120); guardarFicha(); }); await p.waitForTimeout(200);
      t(await p.evaluate(a => JSON.parse(localStorage.getItem('wesser_fichas_v2')).length === a && /tiene 120 caracteres y el máximo es 100/.test(document.getElementById('toastMsg').textContent), antes), eng + ' no recorta al guardar');
      // 6) PDF con emojis y decimales
      await p.evaluate(() => limpiarFormulario()); await set(p, 'd_captador', 'Persona Ficticia');
      await set(p, 'reg_observe', 'Bien ' + SMILE + THUMB + ' ' + CHECK + ' hecho ' + NEQ + ' antes');
      await p.evaluate(() => { setScore('t_0', 2); setScore('t_1', 3); setScore('h_0', 3); setScore('h_1', 4); abrirPdfModal(); });
      const [pdf] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.evaluate(() => generarPDF())]); await pdf.saveAs('t101_' + eng + '.pdf'); await p.waitForTimeout(300);
      const msg = await p.evaluate(() => document.getElementById('toastMsg').textContent);
      t(msg.includes(SMILE) && msg.includes(THUMB) && !msg.includes(CHECK), eng + ' aviso símbolos: ' + msg);
      t(p._errs.length === 0, eng + ' consola ' + p._errs.join('/'));
      await ctx.close();
    }
    // 3) recordatorio de copia
    {
      const { ctx, p } = await nueva(); await p.goto(URL); await p.waitForTimeout(300);
      await p.evaluate(() => { const v = new Date(Date.now() - 20 * 86400000).toISOString(); localStorage.setItem('wesser_fichas_v2', JSON.stringify([{ _id: 'a', captador: 'Persona Ficticia', _savedAt: v, fecha: v.slice(0, 10) }])); });
      await p.reload(); await p.waitForTimeout(4600);
      const m = await p.evaluate(() => [document.getElementById('toastMsg').textContent, !!document.querySelector('#toast .toast-action')]);
      t(/1 sesión lleva más de 14 días sin copia/.test(m[0]) && m[1], eng + ' recordatorio ' + m[0]);
      await p.click('#toast .toast-action'); await p.waitForTimeout(400);
      t(await p.evaluate(() => document.getElementById('jsonModal').classList.contains('open') && /aún no has hecho ninguna copia/.test(document.getElementById('jsonExportAlcance').textContent)), eng + ' botón abre copia');
      const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => exportarJSON())]); await dl.saveAs('t101c.json');
      await p.evaluate(() => localStorage.removeItem('wesser_recordatorio_copia')); await p.reload(); await p.waitForTimeout(4600);
      t(!/sin copia/.test(await p.evaluate(() => document.getElementById('toastMsg').textContent)), eng + ' tras copiar no recuerda');
      await p.evaluate(() => abrirJsonModal());
      t(/última copia: /.test(await p.evaluate(() => document.getElementById('jsonExportAlcance').textContent)), eng + ' muestra última copia');
      // una vez al día
      await p.evaluate(() => { localStorage.removeItem('wesser_ultima_copia'); cerrarJsonModal(); }); await p.reload(); await p.waitForTimeout(4600);
      t(/sin copia/.test(await p.evaluate(() => document.getElementById('toastMsg').textContent)), eng + ' recuerda de nuevo sin copia');
      await p.evaluate(() => ocultarToast()); await p.reload(); await p.waitForTimeout(4600);
      t(!(await p.evaluate(() => document.getElementById('toast').classList.contains('show'))), eng + ' una vez al día');
      t(p._errs.length === 0, eng + ' consola rec ' + p._errs.join('/'));
      await ctx.close();
    }
    // 4) datos dañados
    {
      const { ctx, p } = await nueva(); await p.goto(URL); await p.waitForTimeout(300);
      await p.evaluate(() => localStorage.setItem('wesser_fichas_v2', '{roto')); await p.reload(); await p.waitForTimeout(700);
      await p.evaluate(() => abrirJsonModal()); await p.waitForTimeout(300);
      t(await p.evaluate(() => !document.getElementById('jsonDanado').hidden && /sesiones guardadas en este navegador están dañadas/.test(document.getElementById('jsonDanadoTxt').textContent)), eng + ' panel dañado');
      const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#jsonDanado .btn-secondary')]); await dl.saveAs('t101d.txt');
      t(/\{roto/.test(fs.readFileSync('t101d.txt', 'utf8')), eng + ' descarga lo guardado');
      p._dlg = []; await p.click('#jsonDanado .btn-quiet'); await p.waitForTimeout(400);
      t(p._dlg.length === 2 && await p.evaluate(() => localStorage.getItem('wesser_fichas_v2') === null && document.getElementById('jsonDanado').hidden), eng + ' empezar de cero ' + p._dlg.length);
      await p.evaluate(() => cerrarJsonModal()); await set(p, 'd_captador', 'Persona Ficticia'); await p.evaluate(() => guardarFicha()); await p.waitForTimeout(300);
      t(await p.evaluate(() => JSON.parse(localStorage.getItem('wesser_fichas_v2')).length === 1), eng + ' vuelve a guardar');
      await p.evaluate(() => abrirJsonModal());
      t(await p.evaluate(() => document.getElementById('jsonDanado').hidden), eng + ' panel oculto normal');
      t(p._errs.length === 0, eng + ' consola dañado ' + p._errs.join('/'));
      await ctx.close();
    }
    // 7) antigüedad a las 00:30 en Madrid
    {
      const { ctx, p } = await nueva({ timezoneId: 'Europe/Madrid' });
      await p.clock.install({ time: new Date('2026-11-27T00:30:00+01:00') }); await p.goto(URL); await p.waitForTimeout(300);
      const r = await p.evaluate(() => [calcAntiguedad('2026-11-27'), calcAntiguedad('2026-11-26'), calcAntiguedad('2026-11-20'), calcAntiguedad('2026-11-28'), calcAntiguedad('2026-10-01', '2026-11-27')]);
      t(JSON.stringify(r) === JSON.stringify(['Hoy', '1 día', '1 semana', 'Fecha futura', '1 mes']), eng + ' antigüedad ' + JSON.stringify(r));
      await ctx.close();
    }
    await b.close();
  }
  console.log('OK', ok, 'FALLAS', fail);
})();
