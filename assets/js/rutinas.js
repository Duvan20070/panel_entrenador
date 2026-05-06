
/* ═══════════════════════════════════════════
   DATA
═══════════════════════════════════════════ */
const EXERCISES = {
  Técnico:       ['Saque flotante','Recepción pasiva','Colocación','Remate cruzado','Bloqueo doble','Defensa en W','Saque potencia','Pase de dedos'],
  Físico:        ['Saltos de cajón','Sentadillas','Plancha lateral','Sprint 20m','Escaladores','Flexiones explosivas','Zancadas','Banda elástica'],
  Táctico:       ['Sistema 6-2','Rotación posicional','Contraataque','Lectura del bloqueo','Defensa zona','Ataque en diagonal','Finta de remate'],
  Potencia:      ['Salto vertical','Remate con carga','Arranque','Kettlebell swing','Drop jump','Banded sprint','Cargada olímpica'],
  Resistencia:   ['Carrera continua','Circuito funcional','Remo ergómetro','Bicicleta HIIT','Natación técnica','Escalera de agilidad'],
  Recuperación:  ['Foam roller','Estiramientos activos','Yoga deportivo','Movilidad de hombro','Crioterapia','Respiración diafragmática'],
  Precompetencia:['Activación neuromuscular','Tiro libre','Recepción simulada','Formación táctica','Calentamiento dinámico','Visualización'],
};

const TYPE_COLORS = {
  Técnico: '#7c5cfc', Físico: '#00d4ff', Táctico: '#f7b731',
  Potencia: '#ff6b6b', Resistencia: '#26de81', Recuperación: '#ff9f43', Precompetencia: '#e056fd',
};

const PRESETS = [
  { emoji:'', name:'Saque Explosivo', type:'Técnico', desc:'Dominio del saque flotante y de potencia para presionar al rival.', dur:'60 min', intensity:8, exs:['Saque flotante','Saque potencia','Recepción pasiva','Colocación'] },
  { emoji:'', name:'Fuerza & Salto', type:'Físico', desc:'Circuito de potencia para maximizar el salto vertical y velocidad.', dur:'90 min', intensity:9, exs:['Saltos de cajón','Sentadillas','Sprint 20m','Drop jump'] },
  { emoji:'', name:'Juego Táctico 6-2', type:'Táctico', desc:'Implementación del sistema 6-2 con rotaciones y contraataques.', dur:'60 min', intensity:6, exs:['Sistema 6-2','Rotación posicional','Contraataque','Lectura del bloqueo'] },
  { emoji:'', name:'HIIT Voleibol', type:'Potencia', desc:'Alta intensidad intervalada aplicada al gesto deportivo.', dur:'45 min', intensity:10, exs:['Sprint 20m','Remate con carga','Drop jump','Escaladores'] },
  { emoji:'', name:'Regeneración Activa', type:'Recuperación', desc:'Sesión post-partido para acelerar la recuperación muscular.', dur:'30 min', intensity:3, exs:['Foam roller','Estiramientos activos','Movilidad de hombro','Respiración diafragmática'] },
  { emoji:'', name:'Pre-Partido', type:'Precompetencia', desc:'Protocolo de activación 2 horas antes de la competencia.', dur:'45 min', intensity:5, exs:['Activación neuromuscular','Calentamiento dinámico','Tiro libre','Visualización'] },
];

const AI_TIPS = [
  '🏐 <strong>Juan García</strong> lleva 3 sesiones consecutivas de alta intensidad. Considera agregar una rutina de recuperación activa mañana.',
  '📈 El equipo mejoró el <strong>saque flotante un 12%</strong> esta semana. Refuerza con más repeticiones en la próxima sesión técnica.',
  '⚠️ <strong>Sofía Mendez</strong> ha faltado a 2 sesiones. Revisa disponibilidad antes de asignar rutinas de precompetencia.',
  '💡 Semana de partido el viernes — Reduce la intensidad física al <strong>máximo 60%</strong> desde el miércoles.',
  '🎯 El sistema táctico <strong>6-2</strong> muestra baja efectividad en el tercer set. Refuerza lectura de bloqueo esta semana.',
];

let routines = [];
let selectedExs = [];
let selectedDur = '60 min';
let activeFilter = 'Todas';
let editingId = null;

/* ═══════════════════════════════════════════
   INIT
═══════════════════════════════════════════ */
function init() {
  seedRoutines();
  renderStats();
  renderWeekCal();
  renderPresets();
  renderProgressRings();
  renderAITip();
  renderFilterPills();
  renderRoutines();
  updateExTags();
  updateIntensity();
}

/* ═══════════════════════════════════════════
   SEED DATA
═══════════════════════════════════════════ */
function seedRoutines() {
  routines = [
    { id: uid(), name:'Saque Explosivo Matutino', athlete:'Juan García', type:'Técnico', hour:'08:00', dur:'60 min', intensity:8, exs:['Saque flotante','Saque potencia','Recepción pasiva'], notes:'Enfocarse en la posición del pie derecho.', date: daysAgo(0), done:false },
    { id: uid(), name:'Fuerza & Explosividad', athlete:'María López', type:'Físico', hour:'10:00', dur:'90 min', intensity:9, exs:['Saltos de cajón','Sentadillas','Drop jump'], notes:'', date: daysAgo(1), done:true },
    { id: uid(), name:'Juego Táctico 6-2', athlete:'Todo el equipo', type:'Táctico', hour:'16:00', dur:'60 min', intensity:6, exs:['Sistema 6-2','Rotación posicional','Contraataque'], notes:'Llevar pizarrón para diagramar rotaciones.', date: daysAgo(1), done:false },
    { id: uid(), name:'Regeneración Post-Partido', athlete:'Carlos Ruiz', type:'Recuperación', hour:'07:00', dur:'30 min', intensity:3, exs:['Foam roller','Estiramientos activos'], notes:'', date: daysAgo(2), done:true },
    { id: uid(), name:'Pre-Partido vs Cóndores', athlete:'Todo el equipo', type:'Precompetencia', hour:'14:00', dur:'45 min', intensity:5, exs:['Activación neuromuscular','Tiro libre','Visualización'], notes:'Partido el viernes 16:00.', date: daysAgo(3), done:false },
    { id: uid(), name:'HIIT Voleibol Intensivo', athlete:'Andrés Mora', type:'Potencia', hour:'09:00', dur:'45 min', intensity:10, exs:['Sprint 20m','Remate con carga','Drop jump'], notes:'', date: daysAgo(4), done:true },
  ];
}

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function daysAgo(n) { const d = new Date(); d.setDate(d.getDate()-n); return d.toISOString().slice(0,10); }

/* ═══════════════════════════════════════════
   STATS ROW
═══════════════════════════════════════════ */
function renderStats() {
  const total = routines.length;
  const done  = routines.filter(r => r.done).length;
  const today = routines.filter(r => r.date === new Date().toISOString().slice(0,10)).length;
  const pct   = total ? Math.round((done/total)*100) : 0;

  document.getElementById('stats-row').innerHTML = [
    { label:'Total rutinas', val: total, sub:'registradas', color:'var(--accent)', delay:'.05s' },
    { label:'Completadas', val: done, sub:`${pct}% del total`, color:'var(--accent5)', delay:'.1s' },
    { label:'Hoy programadas', val: today, sub:'sesiones', color:'var(--accent2)', delay:'.15s' },
    { label:'Deportistas activos', val: 5, sub:'en el sistema', color:'var(--accent4)', delay:'.2s' },
  ].map(s => `
    <div class="stat-mini" style="animation-delay:${s.delay}">
      <div class="stat-mini-label">${s.label}</div>
      <div class="stat-mini-val" style="color:${s.color}">${s.val}</div>
      <div class="stat-mini-sub">${s.sub}</div>
    </div>
  `).join('');
}

/* ═══════════════════════════════════════════
   WEEK CALENDAR
═══════════════════════════════════════════ */
function renderWeekCal() {
  const days = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  const today = new Date();
  const dow = today.getDay(); // 0=Sun
  const mondayOffset = (dow === 0 ? -6 : 1 - dow);

  const el = document.getElementById('week-cal');
  el.innerHTML = days.map((d, i) => {
    const dd = new Date(today);
    dd.setDate(today.getDate() + mondayOffset + i);
    const iso = dd.toISOString().slice(0,10);
    const hasR = routines.some(r => r.date === iso);
    const isToday = iso === today.toISOString().slice(0,10);
    return `
      <div class="day-col">
        <div class="day-name">${d}</div>
        <div class="day-dot ${hasR?'has-routine':''} ${isToday?'today':''}"></div>
        <div style="font-size:10px;color:var(--muted)">${dd.getDate()}</div>
      </div>
    `;
  }).join('');
}

/* ═══════════════════════════════════════════
   PRESETS
═══════════════════════════════════════════ */
function renderPresets() {
  document.getElementById('presets-scroll').innerHTML = PRESETS.map((p,i) => `
    <div class="preset-card" onclick="loadPreset(${i})" id="preset-${i}">
      <div class="preset-emoji">${p.emoji}</div>
      <div class="preset-name">${p.name}</div>
      <div class="preset-desc">${p.desc}</div>
      <div class="preset-tags">
        <span class="preset-tag" style="color:${TYPE_COLORS[p.type]};border-color:${TYPE_COLORS[p.type]}40">${p.type}</span>
        <span class="preset-tag">${p.dur}</span>
        <span class="preset-tag"> ${p.intensity}/10</span>
      </div>
    </div>
  `).join('');
}

function loadPreset(i) {
  document.querySelectorAll('.preset-card').forEach(c => c.classList.remove('active'));
  document.getElementById('preset-'+i).classList.add('active');
  const p = PRESETS[i];
  document.getElementById('f-type').value = p.type;
  document.getElementById('f-name').value = p.name;
  document.getElementById('f-intensity').value = p.intensity;
  updateIntensity();
  // duration
  document.querySelectorAll('.dur-pill').forEach(pill => {
    pill.classList.toggle('selected', pill.textContent === p.dur);
    if(pill.textContent === p.dur) selectedDur = p.dur;
  });
  updateExTags(p.exs);
  toast('', `Rutina "${p.name}" cargada`, 'var(--accent5)');
}

/* ═══════════════════════════════════════════
   PROGRESS RINGS
═══════════════════════════════════════════ */
function renderProgressRings() {
  const types = ['Técnico','Físico','Táctico','Recuperación'];
  const pcts  = [75, 60, 45, 90];
  const colors = types.map(t => TYPE_COLORS[t]);
  const r=28, cx=35, cy=35, sw=7, circ=2*Math.PI*r;

  document.getElementById('progress-rings').innerHTML = types.map((t,i) => {
    const filled = circ*(pcts[i]/100);
    return `
      <div class="ring-wrap">
        <svg class="ring-svg" viewBox="0 0 70 70">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="${sw}"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
            stroke="${colors[i]}" stroke-width="${sw}"
            stroke-dasharray="${filled} ${circ-filled}"
            stroke-dashoffset="${circ*0.25}"
            stroke-linecap="round"/>
          <text x="${cx}" y="${cy+5}" fill="${colors[i]}" font-size="13" font-family="Rajdhani,sans-serif" font-weight="700" text-anchor="middle">${pcts[i]}%</text>
        </svg>
        <div class="ring-label">${t}</div>
      </div>
    `;
  }).join('');
}

/* ═══════════════════════════════════════════
   AI TIP
═══════════════════════════════════════════ */
function renderAITip() {
  const tip = AI_TIPS[Math.floor(Math.random()*AI_TIPS.length)];
  document.getElementById('ai-tip').innerHTML = tip;
}

/* ═══════════════════════════════════════════
   FORM HELPERS
═══════════════════════════════════════════ */
function updateExTags(preselected) {
  const type = document.getElementById('f-type').value;
  const pool = EXERCISES[type] || Object.values(EXERCISES).flat().slice(0,8);
  selectedExs = preselected || [];

  document.getElementById('ex-tags').innerHTML = pool.map(ex => `
    <div class="ex-tag ${selectedExs.includes(ex)?'selected':''}" onclick="toggleEx(this,'${ex.replace(/'/,"\\'")}')">
      ${ex}
    </div>
  `).join('');
}

function toggleEx(el, ex) {
  const idx = selectedExs.indexOf(ex);
  if (idx === -1) { selectedExs.push(ex); el.classList.add('selected'); }
  else { selectedExs.splice(idx,1); el.classList.remove('selected'); }
}

function updateFormByType() { updateExTags(); }

function selectDur(el, val) {
  document.querySelectorAll('.dur-pill').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected');
  selectedDur = val;
}

function updateIntensity() {
  const v = parseInt(document.getElementById('f-intensity').value);
  const el = document.getElementById('intensity-val');
  el.textContent = v + ' / 10';
  if (v <= 3) el.style.color = 'var(--accent5)';
  else if (v <= 6) el.style.color = 'var(--accent4)';
  else if (v <= 8) el.style.color = 'var(--accent6)';
  else el.style.color = 'var(--accent3)';
}

/* ═══════════════════════════════════════════
   SAVE ROUTINE
═══════════════════════════════════════════ */
function saveRoutine() {
  const athlete = document.getElementById('f-athlete').value;
  const type    = document.getElementById('f-type').value;
  const name    = document.getElementById('f-name').value.trim();
  const hour    = pad(document.getElementById('f-hour').value) + ':' + pad(document.getElementById('f-min').value);
  const intensity = parseInt(document.getElementById('f-intensity').value);
  const notes   = document.getElementById('f-notes').value.trim();

  if (!athlete || !type || !name) {
    toast('', 'Completa deportista, tipo y nombre', 'var(--accent3)');
    return;
  }

  const routine = {
    id: editingId || uid(),
    name, athlete, type, hour, dur: selectedDur,
    intensity, exs: [...selectedExs], notes,
    date: new Date().toISOString().slice(0,10), done: false,
  };

  if (editingId) {
    const idx = routines.findIndex(r => r.id === editingId);
    routines[idx] = routine;
    editingId = null;
    document.querySelector('.btn-primary').textContent = '⚡ GUARDAR RUTINA';
    toast('', `Rutina "${name}" actualizada`, 'var(--accent2)');
  } else {
    routines.unshift(routine);
    toast('', `Rutina "${name}" guardada`, 'var(--accent5)');
  }

  resetForm();
  renderAll();
}

function resetForm() {
  ['f-athlete','f-type','f-name','f-notes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('f-hour').value = '08';
  document.getElementById('f-min').value = '00';
  document.getElementById('f-intensity').value = 6;
  updateIntensity();
  selectDur(document.querySelectorAll('.dur-pill')[2], '60 min');
  selectedExs = [];
  updateExTags();
  editingId = null;
  document.querySelectorAll('.preset-card').forEach(c => c.classList.remove('active'));
}

function pad(v) { return String(v).padStart(2,'0'); }

/* ═══════════════════════════════════════════
   ROUTINE CARDS
═══════════════════════════════════════════ */
function renderFilterPills() {
  const types = ['Todas', ...Object.keys(TYPE_COLORS)];
  document.getElementById('filter-pills').innerHTML = types.map(t => `
    <button class="fpill ${t===activeFilter?'active':''}" onclick="setFilter('${t}')">${t}</button>
  `).join('');
}

function setFilter(t) {
  activeFilter = t;
  renderFilterPills();
  renderRoutines();
}

function renderRoutines() {
  const list = activeFilter === 'Todas' ? routines : routines.filter(r => r.type === activeFilter);
  document.getElementById('r-count').textContent = list.length;

  const grid = document.getElementById('routines-grid');
  if (!list.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-state-icon"></div><div class="empty-state-text">Sin rutinas registradas</div></div>`;
    return;
  }

  grid.innerHTML = list.map((r,i) => {
    const col  = TYPE_COLORS[r.type] || 'var(--accent)';
    const iCol = r.intensity <= 3 ? 'var(--accent5)' : r.intensity <= 6 ? 'var(--accent4)' : r.intensity <= 8 ? 'var(--accent6)' : 'var(--accent3)';
    const ipct = (r.intensity/10)*100;
    return `
      <div class="routine-card ${r.done?'':''}">
        <div class="routine-stripe" style="background:linear-gradient(90deg,${col},transparent)"></div>
        <div class="routine-top">
          <div class="routine-badge" style="background:${col}18;border:1px solid ${col}40;color:${col}">
            ${r.type}
          </div>
          ${r.done ? `<div style="font-size:11px;color:var(--accent5);display:flex;align-items:center;gap:4px">✔ Completada</div>` : `<div style="font-size:11px;color:var(--muted)">${r.date}</div>`}
        </div>
        <div class="routine-name">${r.name}</div>
        <div class="routine-athlete"> ${r.athlete}</div>
        <div class="routine-meta">
          <div class="meta-item"><span class="meta-icon"></span>${r.hour}</div>
          <div class="meta-item"><span class="meta-icon"></span>${r.dur}</div>
          <div class="meta-item"><span class="meta-icon"></span>${r.intensity}/10</div>
          ${r.notes ? `<div class="meta-item"><span class="meta-icon">📝</span>Notas</div>` : ''}
        </div>
        <div class="routine-exercises">
          ${r.exs.slice(0,4).map(e => `<span class="re-tag">${e}</span>`).join('')}
          ${r.exs.length > 4 ? `<span class="re-tag">+${r.exs.length-4}</span>` : ''}
        </div>
        <div class="routine-footer">
          <div class="intensity-bar-wrap">
            <div class="intensity-bar-label">Intensidad</div>
            <div class="intensity-bar-track">
              <div class="intensity-bar-fill" style="width:${ipct}%;background:${iCol}"></div>
            </div>
          </div>
          <div class="routine-actions">
            <button class="act-btn done" title="Marcar completada" onclick="toggleDone('${r.id}')">✔</button>
            <button class="act-btn edit" title="Ver detalles" onclick="openModal('${r.id}')">👁</button>
            <button class="act-btn edit" title="Editar" onclick="editRoutine('${r.id}')">✏️</button>
            <button class="act-btn del" title="Eliminar" onclick="deleteRoutine('${r.id}')">🗑</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function toggleDone(id) {
  const r = routines.find(r => r.id === id);
  if (r) { r.done = !r.done; renderAll(); toast(r.done?'✅':'↩️', r.done?'Marcada como completada':'Desmarcada', r.done?'var(--accent5)':'var(--muted)'); }
}

function deleteRoutine(id) {
  const r = routines.find(r => r.id === id);
  routines = routines.filter(r => r.id !== id);
  renderAll();
  toast('🗑️', `"${r?.name}" eliminada`, 'var(--accent3)');
}

function editRoutine(id) {
  const r = routines.find(r => r.id === id);
  if (!r) return;
  editingId = id;
  document.getElementById('f-athlete').value = r.athlete;
  document.getElementById('f-type').value = r.type;
  document.getElementById('f-name').value = r.name;
  const [hh,mm] = r.hour.split(':');
  document.getElementById('f-hour').value = hh;
  document.getElementById('f-min').value = mm;
  document.getElementById('f-intensity').value = r.intensity;
  document.getElementById('f-notes').value = r.notes;
  updateIntensity();
  // duration
  document.querySelectorAll('.dur-pill').forEach(pill => {
    pill.classList.toggle('selected', pill.textContent === r.dur);
    if (pill.textContent === r.dur) selectedDur = r.dur;
  });
  updateExTags(r.exs);
  document.querySelector('.btn-primary').textContent = '✏️ ACTUALIZAR RUTINA';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  toast('✏️', `Editando "${r.name}"`, 'var(--accent2)');
}

/* ═══════════════════════════════════════════
   MODAL
═══════════════════════════════════════════ */
function openModal(id) {
  const r = routines.find(r => r.id === id);
  if (!r) return;
  const col = TYPE_COLORS[r.type] || 'var(--accent)';
  const iCol = r.intensity <= 3 ? 'var(--accent5)' : r.intensity <= 6 ? 'var(--accent4)' : r.intensity <= 8 ? 'var(--accent6)' : 'var(--accent3)';

  document.getElementById('modal-title').textContent = r.name;
  document.getElementById('modal-content').innerHTML = `
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
      <div style="padding:5px 12px;border-radius:10px;background:${col}20;border:1px solid ${col}40;color:${col};font-size:12px;font-family:Rajdhani,sans-serif;letter-spacing:1px">${r.type}</div>
      ${r.done ? `<div style="padding:5px 12px;border-radius:10px;background:rgba(38,222,129,0.15);border:1px solid rgba(38,222,129,0.4);color:var(--accent5);font-size:12px">✔ Completada</div>` : ''}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
      <div style="background:var(--panel3);border-radius:10px;padding:12px">
        <div style="font-size:10px;color:var(--muted);margin-bottom:4px">DEPORTISTA</div>
        <div style="font-size:14px">👤 ${r.athlete}</div>
      </div>
      <div style="background:var(--panel3);border-radius:10px;padding:12px">
        <div style="font-size:10px;color:var(--muted);margin-bottom:4px">HORARIO</div>
        <div style="font-family:Rajdhani,sans-serif;font-size:22px;font-weight:700;color:var(--accent)">${r.hour}</div>
      </div>
      <div style="background:var(--panel3);border-radius:10px;padding:12px">
        <div style="font-size:10px;color:var(--muted);margin-bottom:4px">DURACIÓN</div>
        <div style="font-size:14px">⏱ ${r.dur}</div>
      </div>
      <div style="background:var(--panel3);border-radius:10px;padding:12px">
        <div style="font-size:10px;color:var(--muted);margin-bottom:4px">INTENSIDAD</div>
        <div style="font-family:Rajdhani,sans-serif;font-size:22px;font-weight:700;color:${iCol}">${r.intensity}/10</div>
      </div>
    </div>
    <div style="margin-bottom:12px">
      <div style="font-size:11px;color:var(--muted);margin-bottom:8px;letter-spacing:1px">EJERCICIOS</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        ${r.exs.map(e => `<span style="padding:5px 11px;border-radius:20px;background:${col}15;border:1px solid ${col}30;color:var(--text);font-size:12px">${e}</span>`).join('')}
      </div>
    </div>
    ${r.notes ? `
    <div style="background:var(--panel3);border-radius:10px;padding:14px">
      <div style="font-size:10px;color:var(--muted);margin-bottom:6px;letter-spacing:1px">📝 NOTAS</div>
      <div style="font-size:13px;color:var(--muted);line-height:1.6">${r.notes}</div>
    </div>` : ''}
    <div style="margin-top:16px;display:flex;gap:10px">
      <button onclick="toggleDone('${r.id}');closeModalDirect()" style="flex:1;padding:10px;border-radius:9px;border:1px solid rgba(38,222,129,0.4);background:rgba(38,222,129,0.1);color:var(--accent5);cursor:pointer;font-family:Rajdhani,sans-serif;font-size:14px;letter-spacing:1px">
        ${r.done ? '↩ DESMARCAR' : '✔ COMPLETAR'}
      </button>
      <button onclick="editRoutine('${r.id}');closeModalDirect()" style="flex:1;padding:10px;border-radius:9px;border:1px solid rgba(0,212,255,0.4);background:rgba(0,212,255,0.1);color:var(--accent2);cursor:pointer;font-family:Rajdhani,sans-serif;font-size:14px;letter-spacing:1px">
        ✏️ EDITAR
      </button>
    </div>
  `;
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal(e) { if (e.target === document.getElementById('modal-overlay')) closeModalDirect(); }
function closeModalDirect() { document.getElementById('modal-overlay').classList.remove('open'); }

/* ═══════════════════════════════════════════
   TOAST
═══════════════════════════════════════════ */
function toast(icon, msg, color='var(--accent)') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div style="flex:1">
      <div class="toast-msg">${msg}</div>
      <div class="toast-bar" style="background:${color}"></div>
    </div>
  `;
  container.appendChild(el);
  setTimeout(() => { el.style.animation = 'slideOut .3s ease forwards'; setTimeout(() => el.remove(), 300); }, 2800);
}

/* ═══════════════════════════════════════════
   RENDER ALL
═══════════════════════════════════════════ */
function renderAll() {
  renderStats();
  renderWeekCal();
  renderProgressRings();
  renderFilterPills();
  renderRoutines();
}

init();

