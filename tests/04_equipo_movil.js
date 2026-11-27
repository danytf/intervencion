// Equipo como tarjetas por debajo de 600 px y tabla en tableta y escritorio
// Ejecutar desde tests/: node 04_equipo_movil.js
const { pw, axeSrc, URL, RAIZ } = require('./_comun');
let ok=0,fail=0; const t=(c,m)=>{c?ok++:(fail++,console.log('FALLA',m))};
(async()=>{
for (const eng of ['chromium','firefox','webkit']) for (const w of [320,390,768,1280]) {
 const b=await pw[eng].launch(); const p=await (await b.newContext({viewport:{width:w,height:900}})).newPage(); const errs=[];
 p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto(URL); await p.waitForTimeout(500);
 await p.evaluate(()=>{const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.toISOString().slice(0,10)};
   const L=[];['Ana Ficticia Larguísima de Apellidos Compuestos','Bruno Ficticio','Carla Ficticia'].forEach((n,j)=>{for(let s=0;s<2;s++){const f={_id:'id'+j+s,captador:n,nip:'T'+j,provincia:'Madrid',fecha:d(10-s*5),fechainicio:d(60),faseSelected:'f5',estado:['progreso','estancado',''][j],_savedAt:new Date(Date.now()-s*1000).toISOString()};for(let k=0;k<4;k++)f['t_'+k]=2+j;for(let k=0;k<11;k++)f['h_'+k]=3;L.push(f)}});
   localStorage.setItem('wesser_fichas_v2',JSON.stringify(L)); invalidarCache(); goTab(4); switchSubtab('equipo');});
 await p.waitForTimeout(500);
 const tag=eng+'@'+w;
 const r=await p.evaluate(()=>{const wrap=document.querySelector('.dash-table-wrap');const tr=document.querySelector('#dashTbody tr');return {sw:wrap.scrollWidth,cw:wrap.clientWidth,disp:getComputedStyle(tr).display,ov:document.documentElement.scrollWidth>innerWidth,filas:document.querySelectorAll('#dashTbody tr').length}});
 if (w<600) t(r.sw<=r.cw+1 && r.disp==='grid', tag+' tarjetas sin scroll lateral '+JSON.stringify(r));
 else t(r.disp==='table-row', tag+' tabla '+JSON.stringify(r));
 t(!r.ov && r.filas===3, tag+' sin desbordar página');
 if (eng==='chromium' && (w===390||w===320)) { await p.evaluate(()=>ocultarToast()); await p.waitForTimeout(300); await p.locator('.dash-table-wrap').screenshot({path:`shots/equipo_cards_${w}.png`}); }
 // pulsar la tarjeta abre sesión nueva de esa persona
 await p.click('#dashTbody tr:nth-child(2) td[data-label="Sesiones"]'); await p.waitForTimeout(300);
 t(await p.evaluate(()=>document.getElementById('d_captador').value==='Bruno Ficticio'), tag+' clic en tarjeta');
 await p.evaluate(()=>{goTab(4);switchSubtab('equipo')}); await p.waitForTimeout(1200);
 await p.addScriptTag({content:axeSrc});
 const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v=>v.id).join(','));
 t(v==='', tag+' axe '+v);
 t(errs.length===0, tag+' consola '+errs.join('/'));
 await b.close();
}
console.log('OK',ok,'FALLAS',fail);})();
