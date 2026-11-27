// axe WCAG 2.2 AA en claro y oscuro, 3 motores, 320/390/1280 px, 6 secciones y 4 pantallas (lenta)
// Ejecutar desde tests/: node 07_accesibilidad.js
const { pw, axeSrc, URL, RAIZ } = require('./_comun');
let ok=0,fail=0; const t=(c,m)=>{c?ok++:(fail++,console.log('FALLA',m))};
(async()=>{
for (const eng of ['chromium','firefox','webkit']) for (const w of [320,390,1280]) for (const tema of ['claro','oscuro']) {
 const b=await pw[eng].launch(); const p=await (await b.newContext({viewport:{width:w,height:900}})).newPage(); const errs=[];
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto(URL); await p.waitForTimeout(500);
 await p.evaluate(tema=>{ if(tema==='oscuro' && !document.documentElement.dataset.theme?.includes('dark')) cambiarTema();
   const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.toISOString().slice(0,10)};
   const f={_id:'a1',captador:'Persona Ficticia',nip:'T1',fecha:d(10),fechainicio:d(60),faseSelected:'f5',_savedAt:new Date(Date.now()-5000).toISOString()};
   for(let k=0;k<4;k++)f['t_'+k]=4; for(let k=0;k<11;k++)f['h_'+k]=4;
   localStorage.setItem('wesser_fichas_v2',JSON.stringify([f])); invalidarCache(); nuevaSesionDe('a1');
   for(let k=0;k<4;k++)setScore('t_'+k,2); for(let k=0;k<11;k++)setScore('h_'+k,3);
   const sp=document.querySelector('#senalesGrid .senal-item'); if(sp) toggleSenal(sp); },tema);
 await p.waitForTimeout(300);
 const tag=`${eng}@${w}/${tema}`;
 for (const k of [0,1,3,2,5,4]) { await p.evaluate(k=>{goTab(k);ocultarToast()},k); await p.waitForTimeout(1200);
   if(k===2) await p.evaluate(()=>{document.querySelectorAll('#tab2 .fold-btn[aria-expanded=false]').forEach(b=>b.click())});
   await p.waitForTimeout(k===2?600:0);
   await p.addScriptTag({content:axeSrc});
   const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v=>v.id+'('+v.nodes.length+')').join(','));
   t(v==='', tag+' axe tab'+k+': '+v);
   t(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)), tag+' overflow tab'+k);
 }
 for (const [abrir,cerrar] of [['abrirRecursosDesdeMenu()','cerrarRecursos()'],['abrirJsonModal()','cerrarJsonModal()'],['abrirAyuda(document.body,true)','cerrarAyuda()'],['abrirPdfModal()','cerrarPdfModal()']]) {
   await p.evaluate(a=>eval(a),abrir); await p.waitForTimeout(700); await p.addScriptTag({content:axeSrc});
   const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v=>v.id).join(','));
   t(v==='', tag+' axe '+abrir+': '+v); await p.evaluate(c=>eval(c),cerrar); await p.waitForTimeout(300); }
 t(errs.length===0, tag+' consola '+errs.join(' / '));
 await b.close();
}
console.log('OK',ok,'FALLAS',fail);})();
