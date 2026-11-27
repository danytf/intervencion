// Todos los campos ida y vuelta, código malicioso en todas las vistas, importación estricta, almacenamiento lleno, dos pestañas
// Ejecutar desde tests/: node 08_datos_seguridad.js
const { pw, URL, RAIZ } = require('./_comun');
const fs = require('fs');
let ok = 0, fail = 0; const t = (c, m) => { c ? ok++ : (fail++, console.log('FALLA', m)); };
const XSS = `<img src=x onerror="window.__xss=1">'");window.__xss=2;//<svg onload=window.__xss=3>{{7*7}}\${7*7}`;

(async () => {
  for (const eng of ['chromium', 'firefox', 'webkit']) {
    const b = await pw[eng].launch();
    const nueva = async () => {
      const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 390, height: 844 } });
      const p = await ctx.newPage(); p._errs = []; p._dlg = [];
      p.on('pageerror', e => p._errs.push(e.message)); p.on('dialog', d => { p._dlg.push(d.message()); d.accept(); });
      p.on('console', m => { if (m.type() === 'error') p._errs.push('console: ' + m.text()); });
      return { ctx, p };
    };
    // ── Capa 4: sesión con TODOS los campos, ida y vuelta por guardado, recarga y copia ──
    {
      const { ctx, p } = await nueva(); await p.goto(URL); await p.waitForTimeout(600);
      const completa = await p.evaluate((XSS) => {
        const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return aISO(x); };
        const f = { captador: 'Persona ' + XSS.slice(0, 60), nip: 'T-001', responsable: 'Resp ' + XSS, provincia: 'Madrid ' + XSS,
          fecha: d(0), fechainicio: d(50), estado: 'estancado' };
        modeloFicha().textos.forEach((k, i) => { if (!(k in f) && !NOTAS_ANTERIORES.some(n => n.k === k)) f[k] = 'Texto ' + k + ' ' + XSS + ' ñ «» — ' + i; });
        modeloFicha().puntuaciones.forEach((k, i) => f[k] = 1 + (i % 5));
        f.reg_foco = 't_2'; f.reg_fecha_revision = d(-7); f.revisionAnterior = 'ajustar';
        f.decisionMatrix = { esfuerzo: false, aprendizaje: false, proceso: false, resultado: false };
        f.checklistDespido = casillasChecklist().map((_, i) => i % 2 === 0);
        f.senales = SENALES_POR_FASE.f5.senales.slice(0, 3);
        f.faseSelected = 'f5';
        return f;
      }, XSS);
      // Una sesión previa para que haya revisión anterior e historial
      await p.evaluate(f => { const prev = Object.assign({}, f, { _id: 'prev1', fecha: f.fechainicio.replace(/..$/, '01'), _savedAt: new Date(Date.now() - 864e5 * 10).toISOString(), senales: [] }); delete prev.revisionAnterior; prev.fecha = (() => { const x = new Date(); x.setDate(x.getDate() - 10); return aISO(x); })(); localStorage.setItem('wesser_fichas_v2', JSON.stringify([prev])); invalidarCache(); }, completa);
      await p.reload(); await p.waitForTimeout(700);
      await p.evaluate(f => { nuevaSesionDe('prev1'); }, completa); await p.waitForTimeout(300);
      await p.evaluate(f => { cargarDatos(f); }, completa); await p.waitForTimeout(120);
      await p.evaluate(() => { calcMatriz(); actualizarChecklist && actualizarChecklist(); });
      await p.evaluate(f => { restaurarDecision(f); AppState.revisionAnterior = f.revisionAnterior; guardarFicha(); }, completa); await p.waitForTimeout(400);
      const guardada = await p.evaluate(() => JSON.parse(localStorage.getItem('wesser_fichas_v2')).find(x => x._id !== 'prev1'));
      const claves = Object.keys(completa).filter(k => k !== 'captador' && k !== 'antiguedad');   // la antigüedad se recalcula siempre desde la fecha de comienzo
      const distintas = claves.filter(k => JSON.stringify(guardada[k]) !== JSON.stringify(completa[k]));
      t(!distintas.length, eng + ' C4 todos los campos se guardan: ' + distintas.map(k => k + '=' + JSON.stringify(guardada[k]).slice(0, 40)).join(' | '));
      t(guardada.captador === completa.captador.trim(), eng + ' C4 nombre');
      // recargar y abrir: el formulario devuelve lo mismo
      await p.reload(); await p.waitForTimeout(700);
      await p.evaluate(id => cargarFichaEnFormulario(id), guardada._id); await p.waitForTimeout(200);
      const form = await p.evaluate(() => recopilarDatos());
      const dif2 = claves.filter(k => JSON.stringify(form[k]) !== JSON.stringify(guardada[k]));
      t(!dif2.length, eng + ' C4 recargar y abrir: ' + dif2.join(','));
      // XSS en todas las vistas
      for (const k of [0, 1, 3, 2, 5, 4]) { await p.evaluate(k => goTab(k), k); await p.waitForTimeout(250); }
      await p.evaluate(() => { switchSubtab('historial'); document.querySelectorAll('#subtab-historial button[aria-expanded="false"]').forEach(b => b.click()); });
      await p.waitForTimeout(300);
      await p.evaluate(() => { switchSubtab('evolucion'); const s = document.getElementById('evoSelect'); if (s.options.length > 1) { s.selectedIndex = 1; s.dispatchEvent(new Event('change', { bubbles: true })); } });
      await p.waitForTimeout(300);
      await p.evaluate(() => { abrirRecursosDesdeMenu(); }); await p.waitForTimeout(200); await p.evaluate(() => cerrarRecursos());
      // copia: exportar, borrar, importar
      const antes = await p.evaluate(() => localStorage.getItem('wesser_fichas_v2'));
      const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => exportarJSON())]); await dl.saveAs('sa_copia.json');
      await p.evaluate(() => { localStorage.removeItem('wesser_fichas_v2'); invalidarCache(); abrirJsonModal(); switchJsonTab('import'); document.getElementById('jsonMerge').checked = true; });
      await p.setInputFiles('#jsonFileInput', 'sa_copia.json'); await p.waitForTimeout(800);
      const despues = await p.evaluate(() => localStorage.getItem('wesser_fichas_v2'));
      const norm = x => JSON.stringify(JSON.parse(x).map(o => { const s = {}; Object.keys(o).sort().forEach(k => s[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? Object.fromEntries(Object.entries(o[k]).sort()) : o[k]); return s; }).sort((a, b) => a._id < b._id ? -1 : 1));
      t(despues && norm(antes) === norm(despues), eng + ' C4 exportar-borrar-importar idéntico');
      t(await p.evaluate(() => window.__xss === undefined), eng + ' C2 XSS no se ejecuta en formulario, historial, Equipo, evolución, recursos ni importación');
      // PDF con la sesión hostil
      await p.evaluate(id => { cerrarJsonModal(); cargarFichaEnFormulario(id); abrirPdfModal(); }, guardada._id);
      const [pdf] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.evaluate(() => generarPDF())]); await pdf.saveAs('sa_hostil_' + eng + '.pdf');
      t(await p.evaluate(() => window.__xss === undefined), eng + ' C2 XSS no se ejecuta al generar el PDF');
      t(p._errs.length === 0, eng + ' C4 consola ' + p._errs.join(' / '));
      await ctx.close();
    }
    // ── Capa 4: importación estricta, versiones antiguas y límites exactos ──
    {
      const { ctx, p } = await nueva(); await p.goto(URL); await p.waitForTimeout(500);
      const imp = async (obj, merge = true) => { fs.writeFileSync('sa_imp.json', typeof obj === 'string' ? obj : JSON.stringify(obj));
        await p.evaluate(m => { abrirJsonModal(); switchJsonTab('import'); document.getElementById('jsonMerge').checked = m; }, merge);
        await p.setInputFiles('#jsonFileInput', 'sa_imp.json'); await p.waitForTimeout(500);
        const r = await p.evaluate(() => document.getElementById('jsonImportResult').textContent); await p.evaluate(() => cerrarJsonModal()); return r; };
      const n = () => p.evaluate(() => JSON.parse(localStorage.getItem('wesser_fichas_v2') || '[]').length);
      t(/1 sesión importada/.test(await imp({ version: 1, fichas: [{ captador: 'Uno Ficticio', _id: 'v1', nota_sesion: 'antigua' }] })), eng + ' C4 v1');
      t(/1 sesión importada/.test(await imp({ version: 2, fichas: [{ captador: 'Dos Ficticio', _id: 'v2', t_0: 3 }] })), eng + ' C4 v2');
      t(/1 sesión importada/.test(await imp([{ captador: 'Lista Ficticia', _id: 'arr' }])), eng + ' C4 formato lista antiguo');
      t(/1 sesión importada/.test(await imp({ version: 4, fichas: [{ captador: 'Límite Ficticio', _id: 'lim', reg_observe: 'x'.repeat(10000) }] })), eng + ' C4 10.000 caracteres se aceptan');
      t(/más de 10.000 caracteres/.test(await imp({ version: 4, fichas: [{ captador: 'Largo Ficticio', _id: 'lar', reg_observe: 'x'.repeat(10001) }] })), eng + ' C4 10.001 se rechazan');
      const malos = [['t_0', 6], ['t_0', 2.5], ['estado', 'otro'], ['faseSelected', 'f9'], ['fecha', '2026-02-30'], ['reg_foco', 'z_1'], ['decisionMatrix', { esfuerzo: 'si' }], ['checklistDespido', [1]], ['nip', 'x'.repeat(31)], ['captador', 'x'.repeat(101)], ['_savedAt', 'ayer'], ['senales', ['a', 'a']]];
      for (const [k, v] of malos) { const f = { captador: 'Mala Ficticia', _id: 'm_' + k }; f[k] = v; t(/rechazada|no tiene ninguna sesión válida/.test(await imp({ version: 4, fichas: [f] })), eng + ' C4 rechaza ' + k); }
      t(/campo no reconocido: inventado/.test(await imp({ version: 4, fichas: [{ captador: 'Extra Ficticia', _id: 'ext', inventado: 1 }] })), eng + ' C4 avisa de campos ignorados');
      t(/más nueva/.test(await imp({ version: 99, fichas: [] })), eng + ' C4 versión futura');
      const n0 = await n();
      t(/no es una copia de seguridad/.test(await imp('{no es json')), eng + ' C4 archivo dañado');
      t(await n() === n0, eng + ' C4 archivo dañado no toca nada');
      t(p._errs.length === 0, eng + ' C4 consola importar ' + p._errs.join(' / '));
      await ctx.close();
    }
    // ── Capa 5: almacenamiento lleno, no disponible y varias pestañas ──
    {
      const { ctx, p } = await nueva(); await p.goto(URL); await p.waitForTimeout(500);
      await p.evaluate(() => { const s = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; s('d_captador', 'Lleno Ficticio'); });
      await p.evaluate(() => { window._orig = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'wesser_fichas_v2') { const e = new Error('lleno'); e.name = 'QuotaExceededError'; throw e; } return window._orig.call(this, k, v); }; guardarFicha(); });
      await p.waitForTimeout(200);
      const r = await p.evaluate(() => [localStorage.getItem('wesser_fichas_v2'), _hasUnsavedChanges, document.getElementById('toastMsg').textContent]);
      t(r[0] === null && r[1] === true && /NO se han guardado/.test(r[2]), eng + ' C5 almacenamiento lleno: no confirma y avisa');
      await p.evaluate(() => { Storage.prototype.setItem = window._orig; guardarFicha(); }); await p.waitForTimeout(200);
      t(await p.evaluate(() => JSON.parse(localStorage.getItem('wesser_fichas_v2')).length === 1), eng + ' C5 al liberar, guarda');
      // dos pestañas
      const p2 = await ctx.newPage(); p2.on('dialog', d => d.accept()); await p2.goto(URL); await p2.waitForTimeout(700);
      await p2.evaluate(() => { const e = document.getElementById('d_captador'); e.value = 'Otra Pestaña Ficticia'; e.dispatchEvent(new Event('input', { bubbles: true })); guardarFicha(); });
      await p.evaluate(() => { nuevaSesion(true); guardarFicha(); }); await p.waitForTimeout(300);
      const nombres = await p.evaluate(() => JSON.parse(localStorage.getItem('wesser_fichas_v2')).map(f => f.captador).sort().join('|'));
      t(nombres === 'Lleno Ficticio|Lleno Ficticio|Otra Pestaña Ficticia', eng + ' C5 dos pestañas conservan ambas altas: ' + nombres);
      await ctx.close();
      // sin localStorage: la app abre y avisa
      const ctx3 = await b.newContext({ viewport: { width: 390, height: 844 } }); const p3 = await ctx3.newPage(); const e3 = []; p3.on('pageerror', e => e3.push(e.message));
      await p3.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } }); });
      await p3.goto(URL); await p3.waitForTimeout(900);
      const vis = await p3.evaluate(() => !!document.getElementById('tab0') && document.getElementById('tab0').classList.contains('active'));
      t(vis && e3.length === 0, eng + ' C5 sin localStorage la app abre sin errores: ' + e3.join(' / '));
      await ctx3.close();
    }
    await b.close();
  }
  console.log('OK', ok, 'FALLAS', fail);
})();
