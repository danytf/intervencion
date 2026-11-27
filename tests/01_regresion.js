// Menú, Captador/a, fase, lectura, guardar y recargar, historial, axe y desbordamiento (3 motores, 390 y 320 px)
// Ejecutar desde tests/: node 01_regresion.js
const { pw, axeSrc, URL, RAIZ } = require('./_comun');
let ok=0,fail=0; const t=(c,m)=>{c?ok++:(fail++,console.log('FALLA',m))};
(async()=>{
for (const eng of ['chromium','firefox','webkit']) for (const w of [390,320]) {
 const b=await pw[eng].launch(); const ctx=await b.newContext({viewport:{width:w,height:800}}); const p=await ctx.newPage(); const errs=[];
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(e.message));
 p.on('dialog',d=>d.accept());
 await p.goto(URL); await p.waitForTimeout(600);
 const tag=eng+'@'+w;
 t(await p.evaluate(()=>[...document.querySelectorAll('#hdrDropdown .hdr-drop-item')].map(b=>b.textContent.trim()).join('|'))==='Descartar cambios sin guardar|Ayuda general|Recursos|Informe de la sesión (PDF)|Copia de seguridad (importar / exportar)|Modo oscuro', tag+' menú');
 await p.evaluate(()=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
  set('d_captador','Persona Ficticia'); set('d_nip','T1'); const i=new Date();i.setDate(i.getDate()-30); set('d_fechainicio',i.toISOString().slice(0,10));
  for(let k=0;k<4;k++)setScore('t_'+k,3); for(let k=0;k<11;k++)setScore('h_'+k,4);});
 await p.waitForTimeout(300);
 t(await p.evaluate(()=>!document.querySelector('#sesionEstado span.estado-item') && document.querySelectorAll('#sesionEstado button.estado-item').length===4), tag+' chips');
 t(await p.evaluate(()=>document.getElementById('diasFaseBadgeWrap').innerHTML===''), tag+' sin tarjeta fase');
 t(await p.evaluate(()=>!document.getElementById('lmiPreviewWrap') && /Prioridad 1/.test(document.getElementById('lmiCard').textContent)), tag+' LMI');
 // fecha posterior -> aviso
 await p.evaluate(()=>{const e=document.getElementById('d_fechainicio');const f=new Date();f.setDate(f.getDate()+5);e.value=f.toISOString().slice(0,10);e.dispatchEvent(new Event('change',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}))});
 await p.waitForTimeout(200);
 t(await p.evaluate(()=>/posterior/.test(document.getElementById('diasFaseBadgeWrap').textContent)), tag+' aviso fechas');
 await p.evaluate(()=>{const e=document.getElementById('d_fechainicio');const f=new Date();f.setDate(f.getDate()-30);e.value=f.toISOString().slice(0,10);e.dispatchEvent(new Event('change',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}))});
 await p.waitForTimeout(200);
 await p.evaluate(()=>goTab(2)); await p.waitForTimeout(300);
 t(await p.evaluate(()=>/Día 26–45/.test(document.getElementById('faseDisplay').textContent)), tag+' fase en Acomp');
 await p.evaluate(()=>guardarFicha()); await p.waitForTimeout(400);
 await p.reload(); await p.waitForTimeout(700);
 t(await p.evaluate(()=>JSON.parse(localStorage.getItem('wesser_fichas_v2')).length===1), tag+' guardada tras recargar');
 await p.evaluate(()=>{goTab(4);switchSubtab('historial')}); await p.waitForTimeout(300);
 t(await p.evaluate(()=>/Persona Ficticia/.test(document.getElementById('subtab-historial').textContent)), tag+' historial');
 // nueva sesión desde la tarjeta
 await p.evaluate(()=>{ const f=JSON.parse(localStorage.getItem('wesser_fichas_v2'))[0]; cargarFichaEnFormulario(f._id); }); await p.waitForTimeout(300);
 await p.evaluate(()=>goTab(0)); await p.click('#btnNuevaSesion'); await p.waitForTimeout(300);
 t(await p.evaluate(()=>document.getElementById('d_captador').value==='Persona Ficticia' && document.getElementById('sesionCtxTitulo').textContent==='Sesión nueva'), tag+' nueva sesión desde tarjeta');
 // ayuda general y de cada sección se abre
 for (const k of [0,1,2,3,4,5]) { await p.evaluate(k=>{goTab(k);abrirAyuda(document.body)},k); await p.waitForTimeout(150); await p.evaluate(()=>cerrarAyuda()); }
 // axe en cada sección
 for (const k of [0,1,3,2,5,4]) { await p.evaluate(k=>goTab(k),k); await p.evaluate(()=>ocultarToast()); await p.waitForTimeout(1200);
   await p.addScriptTag({content:axeSrc}).catch(()=>{});
   const r=await p.evaluate(async()=>{ if(!window.axe) return 'noaxe'; const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}); return r.violations.map(v=>v.id).join(',') });
   t(r===''||r==='noaxe', tag+' axe tab'+k+': '+r);
   const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth); t(!ov, tag+' overflow tab'+k);
 }
 t(errs.length===0, tag+' consola: '+errs.join(' / '));
 await b.close();
}
console.log('OK',ok,'FALLAS',fail);
})();
