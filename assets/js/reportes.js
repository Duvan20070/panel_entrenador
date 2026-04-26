const DATA = {
  'Juan Pérez':     {perf:85,asis:92,ses:24,errores:8, ejercicios:47,spark:[60,65,70,68,78,82,85]},
  'María González': {perf:78,asis:88,ses:20,errores:12,ejercicios:38,spark:[55,58,62,65,70,75,78]},
  'Carlos Ramírez': {perf:91,asis:96,ses:30,errores:4, ejercicios:60,spark:[75,80,82,85,88,90,91]},
  'Sofía Ortega':   {perf:62,asis:70,ses:12,errores:20,ejercicios:25,spark:[45,48,50,55,57,60,62]},
  'Andrés López':   {perf:80,asis:90,ses:22,errores:9, ejercicios:44,spark:[60,65,68,72,75,78,80]},
};
const RECS = {
  'Juan Pérez':    ['Aumentar series de bloqueo','Reforzar recepción en diagonal','Trabajar posición de ataque Z4'],
  'María González':['Mejorar velocidad de reacción','Consolidar defensa de pipe','Ejercicios de salto vertical'],
  'Carlos Ramírez':['Mantener rutina de fuerza','Explorar variantes de saque float','Liderazgo en sistema 6-2'],
  'Sofía Ortega':  ['Recuperar consistencia en asistencia','Repasar fundamentos de armado','Sesiones de confianza mental'],
  'Andrés López':  ['Mejorar recepción en zona 1','Trabajar coordinación con armadora','Fortalecer tren superior'],
};

let currentStep = 1;
let selectedFmt = 'pdf';

window.addEventListener('DOMContentLoaded',()=>{
  const today = new Date();
  const from  = new Date(today); from.setDate(from.getDate()-17);
  document.getElementById('dateFrom').value = fmt(from);
  document.getElementById('dateTo').value   = fmt(today);
  updatePreview();
});

function fmt(d){ return d.toISOString().split('T')[0] }
function fmtDisp(s){ if(!s) return '—'; const d=new Date(s+'T00:00'); return d.toLocaleDateString('es-CO',{day:'2-digit',month:'2-digit',year:'numeric'}) }

function goStep(n){
  if(n>currentStep && !validateStep(currentStep)) return;
  currentStep = n;
  [1,2,3].forEach(i=>{
    document.getElementById('viewStep'+i).style.display = i===n?'block':'none';
    const tab = document.getElementById('step'+i+'Tab');
    tab.className = 'step'+(i===n?' active':i<n?' done':'');
  });
  if(n===2) buildFullPreview();
  if(n===3) buildExportStep();
}

function validateStep(n){
  if(n===1){
    const from = document.getElementById('dateFrom').value;
    const to   = document.getElementById('dateTo').value;
    if(!from||!to){ toast('Selecciona el rango de fechas','error'); return false }
    if(from>to){ toast('La fecha inicio debe ser antes del fin','error'); return false }
  }
  return true;
}

function updatePreview(){
  const tipo = document.querySelector('input[name=tipo]:checked').value;
  const dep  = document.getElementById('selDeportista').value;
  const from = document.getElementById('dateFrom').value;
  const to   = document.getElementById('dateTo').value;
  const d    = DATA[dep] || DATA['Juan Pérez'];

  document.getElementById('pvTitle').textContent = `Reporte ${tipo}`;
  document.getElementById('pvSub').textContent   = tipo==='Grupal'?'Todos los deportistas':dep;
  document.getElementById('pvDate').textContent  = from&&to?`${fmtDisp(from)} – ${fmtDisp(to)}`:'';

  const isInd = tipo==='Individual';
  document.getElementById('selDeportista').closest('select').style.display = isInd?'':'none';

  const chkRend = document.getElementById('chkRend').checked;
  document.getElementById('pvRendWrap').style.display = chkRend?'flex':'none';
  if(chkRend){
    const circ = 2*Math.PI*54; // 339.3
    const offset = circ*(1 - d.perf/100);
    document.getElementById('donutArc').style.strokeDashoffset = offset;
    document.getElementById('donutPctTxt').textContent = d.perf+'%';
  }

  const chkAsis = document.getElementById('chkAsis').checked;
  document.getElementById('pvAsisCard').style.display = chkAsis?'':'none';
  if(chkAsis){
    const circ2 = 2*Math.PI*22; // 138.2
    document.getElementById('miniArc').style.strokeDashoffset = circ2*(1-d.asis/100);
    document.getElementById('miniAsisTxt').textContent = d.asis+'%';
  }

  document.getElementById('pvSesNum').textContent = d.ses;

  drawSparkline('sparkSvg', d.spark, 220, 56);
}

function drawSparkline(svgId, pts, W, H){
  const svg = document.getElementById(svgId);
  if(!svg) return;
  const pad=4;
  const min=Math.min(...pts), max=Math.max(...pts);
  const x = i => pad + i*(W-pad*2)/(pts.length-1);
  const y = v => H-pad - (v-min)/(max-min||1)*(H-pad*2);

  let d = `M${x(0)},${y(pts[0])}`;
  pts.forEach((v,i)=>{ if(i>0) d+=` L${x(i)},${y(v)}` });
  const areaD = d+` L${x(pts.length-1)},${H} L${x(0)},${H} Z`;

  const labels = ['Pasado','Medio','Hoy'];
  const labelIdxs = [0, Math.floor((pts.length-1)/2), pts.length-1];

  svg.innerHTML = `
    <defs>
      <linearGradient id="sg${svgId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3b82f6" stop-opacity=".4"/>
        <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${areaD}" fill="url(#sg${svgId})"/>
    <path d="${d}" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#60a5fa"/>`).join('')}
    ${labelIdxs.map((li,k)=>`<text x="${x(li)}" y="${H}" text-anchor="middle" font-family="Sora,sans-serif" font-size="8" fill="#475569">${labels[k]||''}</text>`).join('')}
  `;
}

function buildFullPreview(){
  const tipo = document.querySelector('input[name=tipo]:checked').value;
  const dep  = document.getElementById('selDeportista').value;
  const from = document.getElementById('dateFrom').value;
  const to   = document.getElementById('dateTo').value;
  const d    = DATA[dep];

  document.getElementById('fp2Title').textContent = `Reporte ${tipo}`;
  document.getElementById('fp2Sub').textContent   = `${tipo==='Grupal'?'Equipo completo':dep} · ${fmtDisp(from)} – ${fmtDisp(to)}`;

  const grid = document.getElementById('fp2Grid');
  grid.innerHTML = '';
  const cells = [];
  if(document.getElementById('chkRend').checked)
    cells.push({val:d.perf+'%', key:'Rendimiento promedio', color:'var(--green)'});
  if(document.getElementById('chkAsis').checked)
    cells.push({val:d.asis+'%', key:'Asistencia', color:'var(--accent2)'});
  if(document.getElementById('chkEjer').checked)
    cells.push({val:d.ejercicios, key:'Ejercicios completados', color:'var(--purple2)'});
  if(document.getElementById('chkErr').checked)
    cells.push({val:d.errores, key:'Errores registrados', color:'var(--red)'});
  cells.forEach(c=>{
    const art = document.createElement('article');
    art.className='fp-stat';
    art.innerHTML=`<p class="fp-stat-val" style="color:${c.color}">${c.val}</p><p class="fp-stat-key">${c.key}</p>`;
    grid.appendChild(art);
  });

  drawSparkline('spark2Svg', d.spark, 460, 70);

  const recSec = document.getElementById('fp2Recs');
  if(document.getElementById('chkRec').checked){
    recSec.style.display='block';
    const rl = document.getElementById('fp2RecList');
    rl.innerHTML='';
    (RECS[dep]||[]).forEach(r=>{
      const p = document.createElement('p');
      p.style.cssText='font-size:12.5px;color:var(--t1);background:var(--hover);border-radius:8px;padding:9px 12px;display:flex;align-items:center;gap:8px';
      p.innerHTML=`<i class="fa-solid fa-circle-check" style="color:var(--green);font-size:12px"></i>${r}`;
      rl.appendChild(p);
    });
  } else { recSec.style.display='none' }
}

function openFullPreview(){
  const tipo = document.querySelector('input[name=tipo]:checked').value;
  const dep  = document.getElementById('selDeportista').value;
  const d    = DATA[dep];
  document.getElementById('fpModalTitle').textContent = `Reporte ${tipo}`;
  document.getElementById('fpModalSub').textContent   = dep;
  const g = document.getElementById('fpModalGrid');
  g.innerHTML = document.getElementById('fp2Grid').innerHTML;
  drawSparkline('sparkModal', d.spark, 460, 70);
  document.getElementById('fullPreview').classList.add('open');
}
function closeFullPreview(){ document.getElementById('fullPreview').classList.remove('open') }

function buildExportStep(){
  const tipo = document.querySelector('input[name=tipo]:checked').value;
  const dep  = document.getElementById('selDeportista').value;
  const from = document.getElementById('dateFrom').value;
  const to   = document.getElementById('dateTo').value;
  document.getElementById('exportSub').textContent=`${tipo} · ${dep} · ${fmtDisp(from)} – ${fmtDisp(to)}`;
  document.getElementById('progressWrap').classList.remove('show');
  document.getElementById('exportSuccess').style.display='none';
  document.getElementById('btnExport').style.display='flex';
  document.getElementById('btnNewReport').style.display='none';
  document.getElementById('progressFill').style.width='0';
}

function selectFmt(el){
  document.querySelectorAll('.export-opt').forEach(e=>e.classList.remove('selected'));
  el.classList.add('selected');
  selectedFmt = el.dataset.fmt;
}

function doExport(){
  const dep  = document.getElementById('selDeportista').value;
  const tipo = document.querySelector('input[name=tipo]:checked').value;
  const from = document.getElementById('dateFrom').value;
  const to   = document.getElementById('dateTo').value;
  const d    = DATA[dep];

  document.getElementById('btnExport').style.display='none';
  document.getElementById('progressWrap').classList.add('show');
  document.getElementById('exportSuccess').style.display='none';

  const fill = document.getElementById('progressFill');
  const pct  = document.getElementById('progressPct');
  const lbl  = document.getElementById('progressLabel');
  const steps=['Recopilando datos...','Generando estadísticas...','Aplicando formato...','Finalizando...'];
  let p=0, si=0;
  const iv = setInterval(()=>{
    p = Math.min(p + Math.random()*12+3, 100);
    fill.style.width = p+'%';
    pct.textContent  = Math.round(p)+'%';
    const ni = Math.floor(p/25); if(ni!==si&&ni<steps.length){si=ni;lbl.textContent=steps[si]}
    if(p>=100){
      clearInterval(iv);
      setTimeout(()=>{
        // Real CSV/JSON export
        if(selectedFmt==='csv'||selectedFmt==='json') realExport(dep,tipo,from,to,d);
        document.getElementById('progressWrap').classList.remove('show');
        document.getElementById('exportSuccess').style.display='block';
        document.getElementById('exportSuccessMsg').textContent=`reporte_${dep.replace(' ','_').toLowerCase()}.${selectedFmt} listo`;
        document.getElementById('btnNewReport').style.display='flex';
        toast('Reporte exportado exitosamente ✓');
      },400);
    }
  },120);
}

function realExport(dep,tipo,from,to,d){
  let content='', mime='', ext=selectedFmt;
  if(selectedFmt==='csv'){
    content=`Reporte ${tipo},${dep}\nFecha inicio,${from}\nFecha fin,${to}\nRendimiento,${d.perf}%\nAsistencia,${d.asis}%\nSesiones,${d.ses}\nEjercicios,${d.ejercicios}\nErrores,${d.errores}`;
    mime='text/csv';
  } else if(selectedFmt==='json'){
    content=JSON.stringify({tipo,deportista:dep,desde:from,hasta:to,rendimiento:`${d.perf}%`,asistencia:`${d.asis}%`,sesiones:d.ses,ejercicios:d.ejercicios,errores:d.errores,spark:d.spark,recomendaciones:RECS[dep]},null,2);
    mime='application/json';
  }
  if(content){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([content],{type:mime}));
    a.download=`reporte_${dep.replace(' ','_').toLowerCase()}.${ext}`;
    a.click();
  }
}

function newReport(){
  goStep(1);
  document.getElementById('exportSuccess').style.display='none';
  document.getElementById('btnExport').style.display='flex';
  document.getElementById('btnNewReport').style.display='none';
}

function resetFilters(){
  document.querySelectorAll('input[name=tipo]')[0].checked=true;
  document.getElementById('selDeportista').value='Juan Pérez';
  const today=new Date(), from=new Date(today); from.setDate(from.getDate()-17);
  document.getElementById('dateFrom').value=fmt(from);
  document.getElementById('dateTo').value=fmt(today);
  ['chkRend','chkAsis','chkEjer','chkErr','chkRec'].forEach(id=>document.getElementById(id).checked=true);
  updatePreview();
  toast('Filtros restablecidos');
}

function toast(msg,type='success'){
  const t=document.getElementById('toast');
  document.getElementById('toastMsg').textContent=msg;
  const ic=document.getElementById('toastIcon');
  ic.className=type==='error'?'fa-solid fa-circle-xmark':'fa-solid fa-circle-check';
  ic.style.color=type==='error'?'var(--red)':'var(--green)';
  t.className='toast show';
  clearTimeout(t._t);
  t._t=setTimeout(()=>t.classList.remove('show'),3200);
}

document.querySelectorAll('.nav-item').forEach(n=>{
  n.addEventListener('click',e=>{
    document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));
    n.classList.add('active');
  });
});

document.querySelectorAll('input[name=tipo]').forEach(r=>{
  r.addEventListener('change',()=>{
    const v=r.value;
    const wrap=document.getElementById('selDeportista').parentElement.previousElementSibling;
    document.getElementById('selDeportista').style.display=(v==='Individual')?'':'none';
    if(wrap) wrap.style.display=(v==='Individual')?'':'none';
  });
});