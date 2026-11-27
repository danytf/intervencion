// Tarjeta única de atención con el seguimiento desde el Día 46 y una sola columna en Equipo
// Ejecutar desde tests/: node 02_atencion.js
const { pw, URL, RAIZ } = require('./_comun');
let ok=0,fail=0; const t=(c,m)=>{c?ok++:(fail++,console.log('FALLA',m))};
(async()=>{
for (const eng of ['chromium','firefox','webkit']) {
 const b=await pw[eng].launch(); const p=await (await b.newContext({viewport:{width:390,height:800}})).newPage(); const errs=[];
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
 await p.goto(URL); await p.waitForTimeout(600);
 const fill=(dias,fecha,base)=>p.evaluate(([dias,fecha,base])=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
  set('d_captador','Persona Ficticia'); set('d_nip','T1'); const i=new Date();i.setDate(i.getDate()-dias); set('d_fechainicio',i.toISOString().slice(0,10)); set('d_fecha',fecha);
  for(let k=0;k<4;k++)setScore('t_'+k,base); for(let k=0;k<11;k++)setScore('h_'+k,base);},[dias,fecha,base]);
 const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.toISOString().slice(0,10)};
 // F3: sin seguimiento
 await fill(20,d(10),3); await p.evaluate(()=>guardarFicha()); await p.waitForTimeout(300);
 await p.evaluate(()=>nuevaSesion(true)); await fill(20,d(0),3); await p.evaluate(()=>goTab(3)); await p.waitForTimeout(300);
 t(await p.evaluate(()=>document.getElementById('riesgoSeguimiento').hidden && document.getElementById('riesgoCard').classList.contains('visible')), eng+' F3 sin seguimiento');
 await p.evaluate(()=>{localStorage.clear(); location.reload()}); await p.waitForTimeout(800);
 // F5: con bajada -> reforzado/prioritario
 await fill(60,d(10),4); await p.evaluate(()=>guardarFicha()); await p.waitForTimeout(300);
 await p.evaluate(()=>nuevaSesion(true)); await fill(60,d(0),2); await p.evaluate(()=>goTab(3)); await p.waitForTimeout(300);
 const seg=await p.evaluate(()=>{const b=document.getElementById('riesgoSeguimiento');return {h:b.hidden,t:b.textContent}});
 t(!seg.h && /Seguimiento prioritario/.test(seg.t) && /Compara 15 variables/.test(seg.t) && !/Por:/.test(seg.t), eng+' F5 seguimiento '+JSON.stringify(seg));
 await p.evaluate(()=>{ocultarToast();document.getElementById('riesgoCard').scrollIntoView()}); await p.waitForTimeout(500); if(eng==='chromium') await p.locator('#riesgoCard').screenshot({path:'shots/atencion.png'});
 t(await p.evaluate(()=>!document.getElementById('semaforoCard') && [...document.querySelectorAll('#tab3 .indice-bloques button, #tab3 [data-bloque]')].every(x=>!/Semáforo/.test(x.textContent))), eng+' sin semáforo en índice');
 await p.evaluate(()=>{guardarFicha();goTab(4);switchSubtab('equipo')}); await p.waitForTimeout(300);
 const th=await p.evaluate(()=>[...document.querySelectorAll('#dashTable th')].map(x=>x.textContent).join('|')); const td=await p.evaluate(()=>document.querySelector('#dashTbody tr').children.length);
 t(th==='Captador/a|Estado|Técnica|Hábitos|Fase|Atención|Sesiones|Última sesión' && td===8, eng+' tabla '+th+' '+td);
 // estado baja: sin seguimiento
 await p.evaluate(()=>{goTab(0);const e=document.getElementById('d_estado');e.value='baja';e.dispatchEvent(new Event('change',{bubbles:true}));goTab(3)}); await p.waitForTimeout(300);
 t(await p.evaluate(()=>document.getElementById('riesgoSeguimiento').hidden), eng+' baja sin seguimiento');
 t(errs.length===0, eng+' consola '+errs.join(' / '));
 await b.close();
}
console.log('OK',ok,'FALLAS',fail);})();
