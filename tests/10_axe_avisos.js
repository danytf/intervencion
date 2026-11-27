// axe del aviso de iPhone y del panel de datos dañados (WebKit con iPhone simulado, 320 y 390 px, claro y oscuro)
// Ejecutar desde tests/: node 10_axe_avisos.js
const { pw, axeSrc, URL } = require('./_comun');
let ok = 0, fail = 0; const t = (c, m) => { c ? ok++ : (fail++, console.log('FALLA', m)); };
const axe = async p => { await p.addScriptTag({ content: axeSrc }); return p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(v => v.id + ':' + v.nodes.map(n => n.target).join('|')).join(', ')); };
(async () => {
  for (const w of [320, 390]) for (const tema of ['light', 'dark']) {
    const b = await pw.webkit.launch();
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, colorScheme: tema, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
    const p = await ctx.newPage(); p.on('dialog', d => d.accept());
    await p.goto(URL); await p.waitForTimeout(2600);
    const tag = w + 'px ' + tema;
    const banner = await p.evaluate(() => { const b = document.getElementById('pwa-banner'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left, r.right, innerWidth]; });
    t(banner && banner[0] >= 0 && banner[1] <= banner[2], tag + ' aviso de iPhone visible y dentro de la pantalla ' + JSON.stringify(banner));
    const v1 = await axe(p); t(!v1, tag + ' axe con el aviso de iPhone: ' + v1);
    await p.evaluate(() => { document.getElementById('pwa-banner')?.remove(); localStorage.setItem('wesser_fichas_v2', '{roto'); invalidarCache(); abrirJsonModal(); });
    await p.waitForTimeout(700);
    t(await p.evaluate(() => !document.getElementById('jsonDanado').hidden), tag + ' panel de datos dañados visible');
    const v2 = await axe(p); t(!v2, tag + ' axe con el panel de datos dañados: ' + v2);
    if (w === 320 && tema === 'light') await p.screenshot({ path: 'shots/danado_320.png' });
    await b.close();
  }
  console.log('OK', ok, 'FALLAS', fail);
})();
