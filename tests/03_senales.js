// Señales de alarma: marcar, guardar, borrador, cambio de fase, PDF, copia v3/v4 y valores no válidos
// Ejecutar desde tests/: node 03_senales.js
const { pw, URL, RAIZ } = require('./_comun');
const fs=require('fs');
let ok=0,fail=0; const t=(c,m)=>{c?ok++:(fail++,console.log('FALLA',m))};
(async()=>{
for (const eng of ['chromium','firefox','webkit']) {
 const b=await pw[eng].launch(); const ctx=await b.newContext({acceptDownloads:true,viewport:{width:390,height:800}}); const p=await ctx.newPage(); const errs=[];
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto(URL); await p.waitForTimeout(600);
 const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.toISOString().slice(0,10)};
 const set=(id,v)=>p.evaluate(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
 await set('d_captador','Persona Ficticia'); await set('d_fechainicio',d(20)); await p.waitForTimeout(200);
 // Lectura sin señales; Garantizar sin señales
 t(await p.evaluate(()=>!document.querySelector('#tab3 #senalesCard') && !!document.querySelector('#tab2 #senalesCard')), eng+' señales en Acompañamiento');
 await p.evaluate(()=>goTab(2)); await p.waitForTimeout(300);
 t(await p.evaluate(()=>!/señal/i.test(document.getElementById('garantizarPanel').textContent) && !/Señales a observar/.test(document.getElementById('faseGuiaWrap').textContent)), eng+' sin listas duplicadas');
 t(await p.evaluate(()=>document.querySelectorAll('#senalesGrid .senal-item').length===8 && document.getElementById('senalesSub').textContent==='Ninguna marcada'), eng+' lista F3');
 // abrir pliegue y marcar 3 con clic real; foco se mantiene
 await p.click('#senalesCard .fold-btn'); await p.waitForTimeout(350);
 for (const i of [0,2,4]) await p.click(`#senalesGrid .senal-item[data-i="${i}"]`);
 if(eng!=='webkit') t(await p.evaluate(()=>document.activeElement && document.activeElement.dataset.i==='4'), eng+' foco tras marcar');
 if(eng==='chromium'){ await p.evaluate(()=>{ocultarToast();window.scrollTo(0,0)}); await p.waitForTimeout(400); await p.screenshot({path:'shots/acomp_senales.png',fullPage:true}); }
 const marcadas=await p.evaluate(()=>[...document.querySelectorAll('#senalesGrid .senal-item[aria-pressed=true] .senal-texto')].map(x=>x.textContent));
 t(marcadas.length===3 && /3 marcadas/.test(await p.evaluate(()=>document.getElementById('senalesSub').textContent)) && /3 señales activas/.test(await p.evaluate(()=>document.getElementById('senalesResult').textContent)), eng+' 3 marcadas');
 t(await p.evaluate(()=>_hasUnsavedChanges), eng+' marca = cambio sin guardar');
 // borrador: recargar sin guardar -> se ofrece/restaura
 const bor=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('wesser_borrador:')).map(k=>JSON.parse(localStorage.getItem(k))).map(x=>(x.datos||{}).senales));
 t(bor.some(s=>Array.isArray(s)&&s.length===3), eng+' borrador con señales');
 await p.evaluate(()=>guardarFicha()); await p.waitForTimeout(400);
 let saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('wesser_fichas_v2'))[0].senales);
 t(JSON.stringify(saved)===JSON.stringify(marcadas), eng+' guardadas '+JSON.stringify(saved));
 await p.reload(); await p.waitForTimeout(800);
 await p.evaluate(()=>cargarFichaEnFormulario(JSON.parse(localStorage.getItem('wesser_fichas_v2'))[0]._id)); await p.waitForTimeout(300);
 t(await p.evaluate(()=>document.querySelectorAll('#senalesGrid .senal-item[aria-pressed=true]').length===3), eng+' recargadas');
 // cambiar fecha -> otra fase: las marcadas siguen, como extra
 await set('d_fechainicio',d(30)); await p.waitForTimeout(300);
 const n2=await p.evaluate(()=>[document.querySelectorAll('#senalesGrid .senal-item').length, document.querySelectorAll('#senalesGrid .senal-item[aria-pressed=true]').length, senalesMarcadas.size]);
 t(n2[0]===11 && n2[1]===3 && n2[2]===3, eng+' cambio de fase conserva '+n2);
 await set('d_fechainicio',d(20)); await p.waitForTimeout(200);
 // PDF
 await p.evaluate(()=>abrirPdfModal());
 const [pdf]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.evaluate(()=>generarPDF())]); await pdf.saveAs('s2_'+eng+'.pdf');
 // nueva sesión: vacías
 await p.evaluate(()=>nuevaSesion(true)); await p.waitForTimeout(300);
 t(await p.evaluate(()=>senalesMarcadas.size===0 && document.querySelectorAll('#senalesGrid .senal-item[aria-pressed=true]').length===0), eng+' nueva sesión sin señales');
 await p.evaluate(()=>limpiarFormulario()); await p.waitForTimeout(200);
 t(await p.evaluate(()=>document.getElementById('senalesCard').style.display==='none'), eng+' sin fase, oculta');
 // export/import
 const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>exportarJSON())]); await dl.saveAs('c4.json');
 const c=JSON.parse(fs.readFileSync('c4.json','utf8')); t(c.version===4 && c.fichas[0].senales.length===3, eng+' copia v4');
 const imp=async(obj)=>{fs.writeFileSync('imp2.json',JSON.stringify(obj)); await p.evaluate(()=>{abrirJsonModal();switchJsonTab('import');document.getElementById('jsonMerge').checked=true});
   await p.setInputFiles('#jsonFileInput','imp2.json'); await p.waitForTimeout(600); const r=await p.evaluate(()=>document.getElementById('jsonImportResult').textContent); await p.evaluate(()=>cerrarJsonModal()); return r;};
 await p.evaluate(()=>{localStorage.removeItem('wesser_fichas_v2');invalidarCache()});
 let r=await imp(c); t(/1 sesión importada/.test(r) && JSON.stringify(await p.evaluate(()=>JSON.parse(localStorage.getItem('wesser_fichas_v2'))[0].senales))===JSON.stringify(marcadas), eng+' ida y vuelta '+r);
 // v3 sin señales
 const v3={version:3,fichas:[{captador:'Otra Ficticia',_id:'x3',fecha:d(1)}]}; r=await imp(v3); t(/1 sesión importada/.test(r), eng+' v3 '+r);
 // v4 inválidas
 for (const bad of [['a','a'],[1],'x',[''],['y'.repeat(301)]]) { r=await imp({version:4,fichas:[{captador:'Mala',_id:'m'+Math.random().toString(36).slice(2,8),senales:bad}]}); t(/señales de alarma no válidas/.test(r), eng+' inválida '+JSON.stringify(bad).slice(0,20)+' '+r); }
 // v5 rechazada
 r=await imp({version:5,fichas:[]}); t(/versión más nueva/.test(r), eng+' v5');
 t(errs.length===0, eng+' consola '+errs.join(' / '));
 await b.close();
}
console.log('OK',ok,'FALLAS',fail);})();
