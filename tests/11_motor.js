// Motor de lectura: índice de atención, seguimiento, lectura (diagnóstico), matriz de decisión, requisitos de salida y fase.
// 6.000 casos aleatorios con semilla fija se comparan con la referencia guardada en referencia/motor.json.
// Si un cambio del motor es intencionado (p. ej., la calibración), se revisan las diferencias y se regenera con:
//   node 11_motor.js --actualizar
// Incluye también un PDF extremo (10.000 caracteres por campo, 30 sesiones, emojis) en los 3 motores.
const { pw, URL } = require('./_comun');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const REF = path.join(__dirname, 'referencia', 'motor.json');
const ACTUALIZAR = process.argv.includes('--actualizar');
let ok = 0, fail = 0; const t = (c, m) => { c ? ok++ : (fail++, console.log('FALLA', m)); };

let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(rnd() * a.length)];
// Fechas relativas a un día fijo: los resultados no dependen del día en que se ejecuta la prueba
const HOY = '2026-11-27T12:00:00';
function casos(n) {
  const out = [], hoy = new Date(HOY), iso = d => d.toISOString().slice(0, 10);
  for (let c = 0; c < n; c++) {
    const nSes = 1 + Math.floor(rnd() * 5), diasInicio = Math.floor(rnd() * 160);
    const ini = new Date(hoy); ini.setDate(ini.getDate() - diasInicio);
    const estado = pick(['', '', 'progreso', 'estancado', 'riesgo', 'baja']);
    const sesiones = []; const gap = Math.floor(rnd() * 40);
    for (let s = 0; s < nSes; s++) {
      const f = new Date(hoy); f.setDate(f.getDate() - gap - (nSes - 1 - s) * (3 + Math.floor(rnd() * 10)));
      const dias = Math.max(1, Math.round((f - ini) / 864e5));
      const fase = dias <= 5 ? 'f1' : dias <= 12 ? 'f2' : dias <= 25 ? 'f3' : dias <= 45 ? 'f4' : dias <= 90 ? 'f5' : 'f6';
      const ses = { _id: 'c' + c + 's' + s, captador: 'Caso ' + c, fecha: iso(f), fechainicio: iso(ini), faseSelected: rnd() < 0.05 ? null : fase, estado,
        _savedAt: new Date(f.getTime() + 3600e3).toISOString() };
      const base = 1 + Math.floor(rnd() * 5);
      for (let k = 0; k < 4; k++) ses['t_' + k] = rnd() < 0.2 ? 0 : Math.max(1, Math.min(5, base + Math.floor(rnd() * 3) - 1));
      for (let k = 0; k < 11; k++) ses['h_' + k] = rnd() < 0.25 ? 0 : Math.max(1, Math.min(5, base + Math.floor(rnd() * 3) - 1));
      for (let k = 1; k <= 5; k++) if (rnd() < 0.2) ses['c' + k] = 'creencia ' + k;
      sesiones.push(ses);
    }
    const matriz = {}; ['esfuerzo', 'aprendizaje', 'proceso', 'resultado'].forEach(k => matriz[k] = pick([null, true, false]));
    out.push({ sesiones, estado, matriz });
  }
  return out;
}
const evaluar = (p, lote) => p.evaluate(lote => {
  const r = [], errores = [];
  lote.forEach((c, i) => {
    try {
      const ses = c.sesiones, last = ses[ses.length - 1];
      const ri = calcRiesgo(ses, c.estado);
      const se = evaluarSemaforo(ses, last.faseSelected, c.estado);
      const dg = diagnosticar(last, ses.slice(0, -1));
      const rm = resultadoMatriz(c.matriz);
      const rs = requisitosSalida(Object.assign({}, last, { decisionMatrix: c.matriz }));
      const fase = calcularFasePorFecha(last.fechainicio, last.fecha);
      r.push(JSON.stringify({ s: ri && ri.score, n: ri && ri.nivel, f: ri && ri.factores.map(x => x.id + ':' + x.puntos).join(','),
        se: se && se.color, sen: se && se.senales.map(x => x.label).join('|'),
        dg: dg && (dg.regla || dg.tipo || dg.id || JSON.stringify(dg).slice(0, 200)), rm: rm && rm.regla, rs: rs.length, fase: fase.fase + ':' + fase.dias }));
      if (ri && ri.score !== null && !(Number.isInteger(ri.score) && ri.score >= 0 && ri.score <= 100)) errores.push('índice fuera de rango en el caso ' + i + ': ' + ri.score);
      if (ri && !RIESGO_NIVELES[ri.nivel]) errores.push('nivel desconocido ' + ri.nivel);
    } catch (e) { errores.push(i + ': ' + e.message); r.push('ERROR'); }
  });
  return { r, errores };
}, lote);
const huella = x => crypto.createHash('sha256').update(x).digest('hex').slice(0, 12);

(async () => {
  const b = await pw.chromium.launch();
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date(HOY) });   // los días sin sesión se cuentan hasta este día fijo
  await p.goto(URL); await p.waitForTimeout(500);
  const N = 6000, todos = casos(N), res = [], errs = [];
  for (let i = 0; i < N; i += 500) { const a = await evaluar(p, todos.slice(i, i + 500)); res.push(...a.r); errs.push(...a.errores); }
  t(!errs.length, 'C6 sin errores ni valores fuera de rango en ' + N + ' casos: ' + errs.slice(0, 5).join(' / '));
  const rep = await evaluar(p, todos.slice(0, 300));
  t(JSON.stringify(rep.r) === JSON.stringify(res.slice(0, 300)), 'C6 determinista');
  const huellas = res.map(huella);
  const niveles = {}; res.forEach(x => { const o = x === 'ERROR' ? {} : JSON.parse(x); niveles[o.n] = (niveles[o.n] || 0) + 1; });
  console.log('   reparto de niveles del índice:', JSON.stringify(niveles));
  if (ACTUALIZAR || !fs.existsSync(REF)) {
    fs.mkdirSync(path.dirname(REF), { recursive: true });
    fs.writeFileSync(REF, JSON.stringify({ casos: N, semilla: 12345, dia: HOY, niveles, huellas }) + '\n');
    console.log('   referencia guardada en tests/referencia/motor.json');
  } else {
    const ref = JSON.parse(fs.readFileSync(REF, 'utf8'));
    const distintos = huellas.map((h, i) => h === ref.huellas[i] ? null : i).filter(i => i !== null);
    t(!distintos.length, 'C6 motor igual a la referencia: ' + (N - distintos.length) + '/' + N +
      (distintos.length ? '\n   primeros casos distintos: ' + distintos.slice(0, 3).map(i => '#' + i + ' ' + res[i]).join('\n   ') +
        '\n   Si el cambio es intencionado, revísalo y ejecuta: node 11_motor.js --actualizar' : ''));
  }
  await b.close();

  // ── PDF extremo en los 3 motores ──
  for (const eng of ['chromium', 'firefox', 'webkit']) {
    const br = await pw[eng].launch();
    const q = await (await br.newContext({ acceptDownloads: true, viewport: { width: 390, height: 844 } })).newPage();
    const pe = []; q.on('pageerror', e => pe.push(e.message)); q.on('dialog', d => d.accept());
    await q.goto(URL); await q.waitForTimeout(500);
    await q.evaluate(() => {
      const L = [], hoy = new Date();
      for (let s = 0; s < 30; s++) { const f = new Date(hoy); f.setDate(f.getDate() - 300 + s * 10); const x = { _id: 'h' + s, captador: 'Historial Ficticio Con Un Nombre Bastante Largo Para Probar El Ajuste', nip: 'T9', fecha: aISO(f), fechainicio: aISO(new Date(hoy.getTime() - 320 * 864e5)), faseSelected: 'f6', _savedAt: f.toISOString() };
        for (let k = 0; k < 4; k++) x['t_' + k] = 1 + (s + k) % 5; for (let k = 0; k < 11; k++) x['h_' + k] = 1 + (s * k) % 5; L.push(x); }
      localStorage.setItem('wesser_fichas_v2', JSON.stringify(L)); invalidarCache();
      nuevaSesionDe('h29');
      const largo = ('Párrafo con acentos ñ «comillas» — guiones… y € ' + String.fromCodePoint(0x1F600) + ' ').repeat(170).slice(0, 10000);
      REGISTRO_CAMPOS.forEach(({ k }) => { document.getElementById(k).value = largo; });
      for (let i = 1; i <= 5; i++) document.getElementById('c' + i).value = 'Creencia larga ' + i + ' ' + largo.slice(0, 300);
      for (let k = 0; k < 4; k++) setScore('t_' + k, 2); for (let k = 0; k < 11; k++) setScore('h_' + k, 2);
      ['esfuerzo', 'aprendizaje', 'proceso', 'resultado'].forEach(k => setMatriz(k, false));
      casillasChecklist().forEach(c => { c.checked = true; });
      autoguardar(); abrirPdfModal();
    });
    const [d] = await Promise.all([q.waitForEvent('download', { timeout: 60000 }), q.evaluate(() => generarPDF())]);
    await d.saveAs('pdf_extremo_' + eng + '.pdf');
    t(/_BORRADOR\.pdf$/.test(d.suggestedFilename()), eng + ' C7 sin guardar: el nombre lleva BORRADOR');
    t(pe.length === 0, eng + ' C7 PDF extremo sin errores ' + pe.join(' / '));
    await br.close();
  }
  console.log('OK', ok, 'FALLAS', fail);
})();
