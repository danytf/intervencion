// Teclado y foco, 7 anchos en claro y oscuro, movimiento reducido, 300 sesiones y textos visibles (lenta)
// Ejecutar desde tests/: node 09_teclado_visual_rendimiento.js
const { pw, URL, RAIZ } = require('./_comun');
let ok = 0, fail = 0; const t = (c, m) => { c ? ok++ : (fail++, console.log('FALLA', m)); };
const sembrar = (n, largo) => {
  const L = [], hoy = new Date();
  for (let i = 0; i < n; i++) {
    const f = new Date(hoy); f.setDate(f.getDate() - (i % 60));
    const x = { _id: 's' + i, captador: (largo && i === 0 ? 'Nombre Ficticio Extraordinariamente Largo Con Varios Apellidos Compuestos' : 'Persona Ficticia ' + (i % 40)), nip: 'T' + (i % 40), provincia: 'Provincia ' + (i % 7),
      fecha: aISO(f), fechainicio: aISO(new Date(hoy.getTime() - (70 + i % 30) * 864e5)), faseSelected: 'f5', estado: ['progreso', 'estancado', 'riesgo', ''][i % 4], _savedAt: f.toISOString(),
      reg_observe: 'Observación '.repeat(80), reg_trabajo: 'Trabajo '.repeat(80), senales: [] };
    for (let k = 0; k < 4; k++) x['t_' + k] = 1 + (i + k) % 5; for (let k = 0; k < 11; k++) x['h_' + k] = 1 + (i * k) % 5;
    L.push(x);
  }
  localStorage.setItem('wesser_fichas_v2', JSON.stringify(L)); invalidarCache();
};
(async () => {
  for (const eng of ['chromium', 'firefox', 'webkit']) {
    const b = await pw[eng].launch();
    // ── Capa 8: teclado ──
    {
      const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.on('dialog', d => d.accept());
      await p.goto(URL); await p.waitForTimeout(500);
      // menú: abre con Enter, Escape lo cierra y devuelve el foco
      await p.focus('#hdrMenuBtn'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
      const abierto = await p.evaluate(() => document.getElementById('hdrMenuBtn').getAttribute('aria-expanded') === 'true' && document.getElementById('hdrDropdown').contains(document.activeElement));
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
      const cerrado = await p.evaluate(() => document.getElementById('hdrMenuBtn').getAttribute('aria-expanded') === 'false' && document.activeElement.id === 'hdrMenuBtn');
      t(abierto && cerrado, eng + ' C8 menú con teclado (abre, foco dentro, Escape y foco de vuelta)');
      // pantallas: foco atrapado y Escape
      for (const [abrir, id] of [['abrirAyuda(document.getElementById("hdrMenuBtn"), true)', 'ayudaPanel'], ['abrirJsonModal()', 'jsonModal'], ['abrirRecursosDesdeMenu()', 'recursosModal'], ['abrirPdfModal()', 'pdfModal']]) {
        await p.focus('#hdrMenuBtn'); await p.evaluate(a => eval(a), abrir); await p.waitForTimeout(400);
        let fuera = 0;
        for (let i = 0; i < 25; i++) { await p.keyboard.press('Tab'); if (!(await p.evaluate(id => { const m = document.getElementById(id); return m && m.contains(document.activeElement); }, id))) fuera++; }
        await p.keyboard.press('Escape'); await p.waitForTimeout(400);
        const cerrada = await p.evaluate(id => { const m = document.getElementById(id); return !m || !m.classList.contains('open') || m.hidden; }, id);
        t(fuera === 0 && cerrada, eng + ' C8 ' + id + ': foco atrapado (' + fuera + ' salidas) y Escape cierra (' + cerrada + ')');
      }
      // barra de pestañas y estrellas accesibles con teclado
      const nav = await p.evaluate(() => [...document.querySelectorAll('#tabsBar [data-tab]')].every(b => b.tagName === 'BUTTON'));
      await p.evaluate(() => goTab(1)); await p.waitForTimeout(300);
      const estrella = await p.evaluate(() => { const s = document.querySelector('#tab1 [id^="star_"], #tab1 .star'); return s ? (s.tagName === 'BUTTON' || s.getAttribute('role') === 'radio' || s.tabIndex >= 0) : false; });
      t(nav && estrella, eng + ' C8 pestañas y estrellas manejables con teclado');
    }
    // ── Capa 9: anchos, temas, movimiento reducido, nombre largo ──
    for (const w of [320, 360, 390, 414, 768, 1024, 1440]) for (const esquema of ['light', 'dark']) {
      const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: esquema, reducedMotion: w === 390 ? 'reduce' : 'no-preference' });
      const p = await ctx.newPage(); p.on('dialog', d => d.accept()); const pe = []; p.on('pageerror', e => pe.push(e.message));
      await p.goto(URL); await p.waitForTimeout(400);
      await p.evaluate(sembrar.toString().replace(/^\(n, largo\) => /, '(() => { const n = 12, largo = true; ') + '})()');
      await p.evaluate(() => { nuevaSesionDe('s0'); });
      const ov = [];
      for (const k of [0, 1, 3, 2, 5, 4]) {
        await p.evaluate(k => goTab(k), k); await p.waitForTimeout(150);
        if (k === 4) for (const s of ['equipo', 'historial', 'evolucion']) { await p.evaluate(s => switchSubtab(s), s); await p.waitForTimeout(120); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) ov.push('4/' + s); }
        if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) ov.push(k);
      }
      // la cabecera no se sale con el nombre largo y «Guardar» se ve entero
      const cab = await p.evaluate(() => { const g = document.getElementById('btnGuardar').getBoundingClientRect(); return g.right <= innerWidth && g.left >= 0 && g.width >= 44; });
      const anim = w === 390 ? await p.evaluate(() => getComputedStyle(document.querySelector('.section-card.active')).animationName) : '';
      t(!ov.length && cab && !pe.length, eng + ' C9 ' + w + 'px ' + esquema + ': sin desbordar ' + ov.join(',') + (cab ? '' : ' · Guardar cortado') + pe.join(' / '));
      if (w === 390) t(anim === 'none' || /fade/i.test(anim), eng + ' C9 movimiento reducido: animación «' + anim + '»');
      await ctx.close();
    }
    // ── Capa 10: rendimiento con 300 sesiones ──
    {
      const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.on('dialog', d => d.accept());
      const t0 = Date.now(); await p.goto(URL); await p.waitForFunction(() => typeof goTab === 'function'); const carga = Date.now() - t0;
      await p.evaluate(sembrar.toString().replace(/^\(n, largo\) => /, '(() => { const n = 300, largo = false; ') + '})()');
      await p.reload(); await p.waitForTimeout(500);
      const m = await p.evaluate(() => {
        const ms = f => { const a = performance.now(); f(); return Math.round(performance.now() - a); };
        const tam = Math.round(localStorage.getItem('wesser_fichas_v2').length / 1024);
        return { kb: tam, equipo: ms(() => { goTab(4); switchSubtab('equipo'); }), historial: ms(() => switchSubtab('historial')),
          abrir: ms(() => nuevaSesionDe('s5')), lectura: ms(() => goTab(3)), guardar: ms(() => guardarFicha()), escribir: ms(() => { const e = document.getElementById('reg_observe'); e.value += 'x'; e.dispatchEvent(new Event('input', { bubbles: true })); }) };
      });
      t(m.equipo < 800 && m.guardar < 800 && m.escribir < 300, eng + ' C10 300 sesiones (' + m.kb + ' KB): ' + JSON.stringify(m) + ' · carga ' + carga + ' ms');
      console.log('   ' + eng + ' rendimiento:', JSON.stringify(m), 'carga', carga, 'ms');
    }
    // ── Capa 11: textos visibles sin restos técnicos ──
    if (eng === 'chromium') {
      const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.on('dialog', d => d.accept());
      await p.goto(URL); await p.waitForTimeout(400);
      await p.evaluate(sembrar.toString().replace(/^\(n, largo\) => /, '(() => { const n = 12, largo = false; ') + '})()');
      await p.evaluate(() => nuevaSesionDe('s3')); await p.waitForTimeout(200);
      let textos = '';
      for (const k of [0, 1, 3, 2, 5, 4]) { await p.evaluate(k => goTab(k), k); await p.waitForTimeout(150); if (k === 4) for (const s of ['equipo', 'historial', 'evolucion']) { await p.evaluate(s => switchSubtab(s), s); await p.waitForTimeout(100); textos += await p.evaluate(() => document.body.innerText); } textos += await p.evaluate(() => document.body.innerText); }
      for (const a of ['abrirAyuda(document.body,true)', 'cerrarAyuda();goTab(1);abrirAyuda(document.body)', 'cerrarAyuda();abrirJsonModal()', 'cerrarJsonModal();abrirRecursosDesdeMenu()']) { await p.evaluate(a => eval(a), a); await p.waitForTimeout(250); textos += await p.evaluate(() => document.body.innerText); }
      // TODO en mayúsculas: «todo» es una palabra española
      const restos = (textos.match(/\b(undefined|NaN|null|\[object \w+\]|TODO|FIXME|[Ll]orem ipsum)\b/g) || []);
      t(!restos.length, 'C11 sin restos técnicos en pantalla: ' + [...new Set(restos)].join(', '));
      const ingles = (textos.match(/\b(Loading|Submit|Cancel|Save|Delete|Error:|Click|Select an?|Search\b)/g) || []);
      t(!ingles.length, 'C11 sin textos en inglés: ' + [...new Set(ingles)].join(', '));
      const dobles = (textos.match(/[a-záéíóúñ] {2,}[a-záéíóúñ]/gi) || []).length;
      const repetidas = (textos.match(/\b(\p{L}{3,}) \1\b/giu) || []).filter(x => !/^(\p{L}+) \1$/iu.test('') );
      t(!repetidas.length, 'C11 palabras repetidas seguidas: ' + [...new Set(repetidas)].slice(0, 10).join(' | '));
      console.log('   espacios dobles dentro de frases:', dobles);
    }
    await b.close();
  }
  console.log('OK', ok, 'FALLAS', fail);
})();
