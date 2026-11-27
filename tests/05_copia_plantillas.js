// Plantillas propias en la copia de seguridad: exportar, importar sin duplicar, dañadas
// Ejecutar desde tests/: node 05_copia_plantillas.js
const { pw, URL, RAIZ } = require('./_comun');
const fs=require('fs');
let ok=0,fail=0; const t=(c,m)=>{c?ok++:(fail++,console.log('FALLA',m))};
(async()=>{
for (const eng of ['chromium','firefox','webkit']) {
 const b=await pw[eng].launch(); const ctx=await b.newContext({acceptDownloads:true,viewport:{width:390,height:800}}); const p=await ctx.newPage(); const errs=[];
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(e.message));
 let dialogs=[]; p.on('dialog',d=>{dialogs.push(d.message()); d.accept()});
 await p.goto(URL); await p.waitForTimeout(600);
 const res=()=>p.evaluate(()=>document.getElementById('jsonImportResult').textContent);
 const importar=async(obj,merge=true)=>{ fs.writeFileSync('imp.json',JSON.stringify(obj)); await p.evaluate(m=>{abrirJsonModal();switchJsonTab('import');document.getElementById('jsonMerge').checked=m},merge);
   await p.setInputFiles('#jsonFileInput','imp.json'); await p.waitForTimeout(700); const r=await res(); await p.evaluate(()=>cerrarJsonModal()); return r; };
 const prop=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wesser_plantillas_propias_v1')||'[]'));
 // 1) solo plantillas, sin sesiones: export permitido
 await p.evaluate(()=>salvarPlantillasPropias([{_id:'propia_a',label:'Uno',texto:'Texto uno'},{_id:'propia_b',label:'Dos',texto:'Texto dos'}]));
 await p.evaluate(()=>abrirJsonModal());
 t(/2 plantillas propias/.test(await p.evaluate(()=>document.getElementById('jsonExportAlcance').textContent)), eng+' alcance');
 let [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>exportarJSON())]); await dl.saveAs('c1.json');
 let c=JSON.parse(fs.readFileSync('c1.json','utf8'));
 t(c.fichas.length===0 && c.plantillasPropias.length===2, eng+' exporta solo plantillas');
 // 2) borrar e importar: vuelven igual
 await p.evaluate(()=>localStorage.removeItem('wesser_plantillas_propias_v1'));
 let r=await importar(c);
 t(JSON.stringify(await prop())===JSON.stringify(c.plantillasPropias), eng+' ida y vuelta plantillas '+r);
 t(/2 plantillas propias añadidas/.test(r), eng+' mensaje añadidas: '+r);
 // 3) reimportar: no duplica
 r=await importar(c); t((await prop()).length===2 && /2 plantillas propias ya existían/.test(r), eng+' no duplica: '+r);
 // 4) con sesión + plantilla nueva + colisión de id + inválidas
 await p.evaluate(()=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}; set('d_captador','Persona Ficticia'); guardarFicha();});
 await p.waitForTimeout(300);
 [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>exportarJSON())]); await dl.saveAs('c2.json');
 c=JSON.parse(fs.readFileSync('c2.json','utf8'));
 c.plantillasPropias.push({_id:'propia_a',label:'Tres',texto:'Texto tres'},{label:'x',texto:'   '},{texto:'Sin etiqueta'},{label:'L',texto:'y'.repeat(10001)},'basura');
 await p.evaluate(()=>{localStorage.removeItem('wesser_fichas_v2'); invalidarCache();});
 r=await importar(c);
 const pp=await prop();
 t(pp.length===4 && pp.find(x=>x.texto==='Texto tres')._id!=='propia_a' && pp.find(x=>x.texto==='Sin etiqueta').label==='Mi plantilla', eng+' colisión/etiqueta '+JSON.stringify(pp));
 t(/1 sesión importada/.test(r) && /2 plantillas propias añadidas/.test(r) && /3 plantillas propias no válidas/.test(r), eng+' mensaje mixto: '+r);
 // 5) copia antigua sin plantillas: nada cambia en plantillas
 const antes=JSON.stringify(await prop()); delete c.plantillasPropias;
 r=await importar(c); t(JSON.stringify(await prop())===antes && !/plantilla/.test(r), eng+' copia sin plantillas: '+r);
 // 6) plantillasPropias no array
 c.plantillasPropias='hola'; r=await importar(c); t(/1 plantilla propia no válida/.test(r) && JSON.stringify(await prop())===antes, eng+' no array: '+r);
 // 7) reemplazar no borra plantillas propias
 c.plantillasPropias=[]; dialogs=[]; r=await importar(c,false); t(JSON.stringify(await prop())===antes, eng+' reemplazar conserva plantillas');
 // 8) plantillas dañadas en localStorage: export avisa
 await p.evaluate(()=>localStorage.setItem('wesser_plantillas_propias_v1','{roto'));
 dialogs=[]; const dl2=p.waitForEvent('download',{timeout:3000}).catch(()=>null); await p.evaluate(()=>exportarJSON()); const d2=await dl2;
 t(dialogs.some(m=>/plantillas propias/.test(m)) && d2, eng+' aviso plantillas ilegibles '+dialogs.join('|'));
 if(d2){ await d2.saveAs('c3.json'); t(!('plantillasPropias' in JSON.parse(fs.readFileSync('c3.json','utf8'))), eng+' sin plantillas en la copia'); }
 t(await p.evaluate(()=>localStorage.getItem('wesser_plantillas_propias_v1'))!==null, eng+' no se sobrescriben dañadas');
 const real=errs.filter(e=>!/plantillas|almacen|JSON/i.test(e)); t(real.length===0, eng+' consola '+errs.join(' / '));
 await b.close();
}
console.log('OK',ok,'FALLAS',fail);
})();
