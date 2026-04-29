const PLAYERS = [
  { id:1, name:'Juan Pérez',     pos:'Líbero',   pct:85, initials:'JP', bg:'#1e3a8a', barColor:'#4f70f5' },
  { id:2, name:'María González', pos:'Central',  pct:78, initials:'MG', bg:'#7f1d1d', barColor:'#ef4444' },
  { id:3, name:'Carlos Ramírez', pos:'Opuesto',  pct:72, initials:'CR', bg:'#1e40af', barColor:'#4f70f5' },
  { id:4, name:'Sofía Ortega',   pos:'Pasador',  pct:68, initials:'SO', bg:'#14532d', barColor:'#22c55e' },
  { id:5, name:'Andrés López',   pos:'Receptor', pct:65, initials:'AL', bg:'#166534', barColor:'#22c55e' },
  { id:6, name:'Valentina Ríos', pos:'Central',  pct:60, initials:'VR', bg:'#581c87', barColor:'#a855f7' },
];

let activities = [
  { name:'Juan Pérez',     action:'Completó entrenamiento',   time:'Hoy, 10:30 AM', initials:'JP', bg:'#1e3a8a' },
  { name:'María González', action:'Error técnico detectado',  time:'Hoy, 09:15 AM', initials:'MG', bg:'#7f1d1d' },
  { name:'Carlos Ramírez', action:'Mejora en saque',          time:'Ayer, 07:45 PM', initials:'CR', bg:'#1e40af' },
  { name:'Nueva sesión',   action:'Entrenamiento de defensa', time:'Ayer, 06:30 PM', initials:'📹', bg:'#312e81' },
];

let sessions = [
  { title:'Entrenamiento general',     type:'general',    time:'09:00 AM', dur:90,  date:'2025-05-12', color:'#4f70f5', status:'Completada' },
  { title:'Análisis táctico',          type:'tactico',    time:'02:00 PM', dur:60,  date:'2025-05-13', color:'#7c3aed', status:'Completada' },
  { title:'Entrenamiento de saque',    type:'saque',      time:'07:00 AM', dur:75,  date:'2025-05-14', color:'#0fb8a0', status:'Completada' },
  { title:'Partido amistoso',          type:'partido',    time:'10:00 AM', dur:120, date:'2025-05-15', color:'#f59e0b', status:'Programada' },
  { title:'Entrenamiento de defensa',  type:'defensa',    time:'04:00 PM', dur:90,  date:'2025-05-16', color:'#22c55e', status:'Programada' },
];

const REPORTS = [
  { title:'Informe semanal – 12 al 18 Mayo', meta:'Generado el 18 May 2025 · 8 páginas', ico:'📄', ioColor:'rgba(79,112,245,.15)' },
  { title:'Análisis de rendimiento mensual', meta:'Generado el 30 Abr 2025 · 15 páginas', ico:'📊', ioColor:'rgba(124,58,237,.15)' },
  { title:'Reporte de asistencia – Abril',   meta:'Generado el 30 Abr 2025 · 5 páginas',  ico:'📅', ioColor:'rgba(15,184,160,.15)' },
  { title:'Estadísticas por posición',       meta:'Generado el 25 Abr 2025 · 10 páginas', ico:'🏐', ioColor:'rgba(245,158,11,.15)' },
  { title:'Evaluación técnica individual',   meta:'Generado el 20 Abr 2025 · 24 páginas', ico:'👤', ioColor:'rgba(34,197,94,.15)' },
];

const IA_SUGGESTIONS = [
  'Analiza el rendimiento de Juan Pérez',
  'Recomienda ejercicios para mejorar el saque',
  '¿Qué jugador necesita más atención?',
  'Genera un plan de entrenamiento semanal',
];

const IA_RESPONSES = {
  default: [
    'Basándome en los datos del equipo, Juan Pérez lidera el rendimiento con **85%**, seguido de María González con **78%**. La tendencia semanal muestra una mejora constante de +8%.',
    'Recomiendo enfocarse en ejercicios de saque para Andrés López y Sofía Ortega, quienes muestran margen de mejora. Ejercicios sugeridos: recepción en zona 6, ataque en zona 4.',
    'Andrés López (65%) y Sofía Ortega (68%) requieren atención especial esta semana. Sugiero sesiones individualizadas de 30 minutos antes del entrenamiento grupal.',
    'Plan sugerido: Lunes – Defensa y recepción. Miércoles – Ataque y remate. Viernes – Saque y posicionamiento. Sábado – Partido de práctica interno.',
  ],
};

/* ── STATE ────────────────────────────────────────── */
let kpiSesiones = 15;
let calYear = 2025, calMonth = 4; // 0-indexed month
let selectedDay = null;
let iaMsgIdx = 0;
let chatMessages = [];

/* ── NAVIGATION ───────────────────────────────────── */
function showPage(id, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  if (btn) btn.classList.add('active');

  const titles = {
    dashboard: ['Dashboard', 'Resumen general de tu equipo'],
    perfil: ['Perfil', 'Tu información personal'],
    deportistas: ['Deportistas', 'Gestiona tu equipo'],
    horario: ['Horario', 'Calendario de sesiones'],
    estadisticas: ['Estadísticas', 'Análisis detallado del rendimiento'],
    reportes: ['Reportes', 'Historial de informes'],
    ia: ['Análisis IA', 'Asistente inteligente'],
    config: ['Configuración', 'Ajustes de la aplicación'],
  };
  const t = titles[id] || [id, ''];
  document.getElementById('pageTitle').textContent = t[0];
  document.getElementById('pageSub').textContent = t[1];

  // lazy init per page
  if (id === 'estadisticas') initStatsCharts();
  if (id === 'horario') { renderCalendar(); renderSessions(); }
  if (id === 'deportistas') renderAthletes();
  if (id === 'reportes') renderReports();
  if (id === 'ia') initIA();
}

/* ── DATE PICKER ──────────────────────────────────── */
function toggleDate() {
  const dd = document.getElementById('dateDD');
  const btn = document.getElementById('dateBtn');
  dd.classList.toggle('open');
  btn.classList.toggle('open');
}
function pickDate(el, label) {
  document.querySelectorAll('.date-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById('dateLabel').textContent = label;
  document.getElementById('dateDD').classList.remove('open');
  document.getElementById('dateBtn').classList.remove('open');
  toast('Período: ' + label, 'info');
}
document.addEventListener('click', e => {
  if (!e.target.closest('.date-wrap')) {
    document.getElementById('dateDD').classList.remove('open');
    document.getElementById('dateBtn').classList.remove('open');
  }
});

/* ── KPI COUNTER ──────────────────────────────────── */
function countUp(id, target, suffix, duration) {
  const el = document.getElementById(id);
  if (!el) return;
  let start = 0, step = target / (duration / 16);
  const t = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start) + suffix;
    if (start >= target) clearInterval(t);
  }, 16);
}

/* ── PLAYERS ──────────────────────────────────────── */
function renderPlayers() {
  const list = document.getElementById('playerList');
  if (!list) return;
  list.innerHTML = PLAYERS.slice(0,5).map((p, i) => `
    <div class="player-row" onclick="toast('Ver perfil de ${p.name}','info')">
      <div class="p-rank">${i+1}</div>
      <div class="p-av" style="background:${p.bg};color:#fff">${p.initials}</div>
      <div class="p-name">${p.name}</div>
      <div class="p-bar-bg"><div class="p-bar" id="pb${i}" style="background:${p.barColor}"></div></div>
      <div class="p-pct" style="color:${p.barColor}">${p.pct}%</div>
    </div>
  `).join('');
  setTimeout(() => {
    PLAYERS.slice(0,5).forEach((p,i) => {
      const b = document.getElementById('pb'+i);
      if (b) b.style.width = p.pct + '%';
    });
  }, 100);
}

/* ── ACTIVITY ─────────────────────────────────────── */
function renderActivity() {
  const list = document.getElementById('activityList');
  if (!list) return;
  list.innerHTML = activities.slice(0,4).map(a => `
    <div class="act-row" onclick="toast('Detalle de actividad','info')">
      <div class="act-av" style="background:${a.bg};color:#fff;font-size:${a.initials.length>2?'16px':'12px'}">${a.initials}</div>
      <div class="act-body">
        <div class="act-name">${a.name}</div>
        <div class="act-desc">${a.action}</div>
      </div>
      <div class="act-time">${a.time}</div>
    </div>
  `).join('');
}

/* ── MAIN CHART ───────────────────────────────────── */
let chartPerf;
function initPerfChart() {
  const ctx = document.getElementById('chartPerf');
  if (!ctx || chartPerf) return;
  const grad = ctx.getContext('2d').createLinearGradient(0,0,0,200);
  grad.addColorStop(0,'rgba(79,112,245,.35)');
  grad.addColorStop(1,'rgba(79,112,245,.01)');
  chartPerf = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['14 Abr','21 Abr','28 Abr','5 May','12 May'],
      datasets: [{
        data: [48,55,62,68,78],
        borderColor: '#4f70f5',
        backgroundColor: grad,
        borderWidth: 2.5,
        pointBackgroundColor: '#4f70f5',
        pointBorderColor: '#101526',
        pointBorderWidth: 2.5,
        pointRadius: 5,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.45,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#141b2d',
          borderColor: '#4f70f5',
          borderWidth: 1,
          titleColor: '#8892b0',
          bodyColor: '#eef0fc',
          bodyFont: { family: 'Syne', size: 15, weight: '700' },
          callbacks: { label: c => ' ' + c.raw + '%' }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#8892b0', font: { size: 11 } },
          border: { display: false }
        },
        y: {
          min: 0, max: 100,
          ticks: { stepSize: 25, color: '#8892b0', font: { size: 11 }, callback: v => v + '%' },
          grid: { color: 'rgba(255,255,255,0.04)' },
          border: { display: false }
        }
      }
    }
  });
}

/* ── STATS CHARTS ─────────────────────────────────── */
let statsInited = false;
function initStatsCharts() {
  if (statsInited) return;
  statsInited = true;

  // Evolution
  const c1 = document.getElementById('chartEvo');
  if (c1) {
    const g = c1.getContext('2d').createLinearGradient(0,0,0,180);
    g.addColorStop(0,'rgba(79,112,245,.3)'); g.addColorStop(1,'rgba(79,112,245,.01)');
    new Chart(c1, {
      type:'line',
      data:{
        labels:['Ene','Feb','Mar','Abr','May'],
        datasets:[
          {label:'Rendimiento',data:[62,65,68,72,78],borderColor:'#4f70f5',backgroundColor:g,fill:true,tension:.45,borderWidth:2.5,pointRadius:4,pointBackgroundColor:'#4f70f5'},
          {label:'Asistencia', data:[75,78,82,85,87],borderColor:'#22c55e',backgroundColor:'transparent',tension:.45,borderWidth:2,pointRadius:4,pointBackgroundColor:'#22c55e'},
        ]
      },
      options:{
        responsive:true,maintainAspectRatio:false,
        plugins:{legend:{labels:{color:'#8892b0',font:{size:11}},position:'top'},tooltip:{backgroundColor:'#141b2d',borderColor:'rgba(255,255,255,0.1)',borderWidth:1,titleColor:'#8892b0',bodyColor:'#eef0fc'}},
        scales:{
          x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#8892b0',font:{size:11}},border:{display:false}},
          y:{min:50,max:100,ticks:{color:'#8892b0',font:{size:11},callback:v=>v+'%'},grid:{color:'rgba(255,255,255,.04)'},border:{display:false}}
        }
      }
    });
  }

  // Positions donut
  const c2 = document.getElementById('chartPos');
  if (c2) {
    new Chart(c2, {
      type:'doughnut',
      data:{
        labels:['Líbero','Central','Opuesto','Pasador','Receptor'],
        datasets:[{data:[4,6,4,5,5],backgroundColor:['#4f70f5','#7c3aed','#0fb8a0','#f59e0b','#22c55e'],borderWidth:0,hoverOffset:8}]
      },
      options:{
        responsive:true,maintainAspectRatio:false,cutout:'60%',
        plugins:{legend:{labels:{color:'#8892b0',font:{size:11}},position:'right'},tooltip:{backgroundColor:'#141b2d',borderColor:'rgba(255,255,255,0.1)',borderWidth:1,bodyColor:'#eef0fc'}}
      }
    });
  }

  // Attendance bars
  const c3 = document.getElementById('chartAsi');
  if (c3) {
    new Chart(c3, {
      type:'bar',
      data:{
        labels:['Ene','Feb','Mar','Abr','May'],
        datasets:[{label:'Asistencia %',data:[75,78,82,85,87],backgroundColor:['rgba(79,112,245,.4)','rgba(79,112,245,.5)','rgba(79,112,245,.6)','rgba(79,112,245,.7)','rgba(79,112,245,.9)'],borderRadius:6,borderSkipped:false}]
      },
      options:{
        responsive:true,maintainAspectRatio:false,
        plugins:{legend:{display:false},tooltip:{backgroundColor:'#141b2d',borderColor:'rgba(255,255,255,.1)',borderWidth:1,bodyColor:'#eef0fc',callbacks:{label:c=>' '+c.raw+'%'}}},
        scales:{
          x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#8892b0',font:{size:11}},border:{display:false}},
          y:{min:60,max:100,ticks:{color:'#8892b0',font:{size:11},callback:v=>v+'%'},grid:{color:'rgba(255,255,255,.04)'},border:{display:false}}
        }
      }
    });
  }

  // Top list
  const tl = document.getElementById('statsTopList');
  if (tl) {
    tl.innerHTML = [...PLAYERS].sort((a,b)=>b.pct-a.pct).map((p,i)=>`
      <div class="player-row" onclick="toast('Detalle de ${p.name}','info')">
        <div class="p-rank">${i+1}</div>
        <div class="p-av" style="background:${p.bg};color:#fff">${p.initials}</div>
        <div class="p-name">${p.name}<div style="font-size:10px;color:var(--txt2)">${p.pos}</div></div>
        <div class="p-bar-bg" style="width:80px"><div class="p-bar" style="width:${p.pct}%;background:${p.barColor}"></div></div>
        <div class="p-pct" style="color:${p.barColor}">${p.pct}%</div>
      </div>
    `).join('');
  }
}

/* ── ATHLETES ─────────────────────────────────────── */
function renderAthletes(filter='', pos='') {
  const grid = document.getElementById('athletesGrid');
  if (!grid) return;
  const badges = { Líbero:'#4f70f5', Central:'#7c3aed', Opuesto:'#0fb8a0', Pasador:'#f59e0b', Receptor:'#22c55e' };
  let data = [...PLAYERS];
  if (filter) data = data.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));
  if (pos) data = data.filter(p => p.pos === pos);

  if (!data.length) {
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="e-icon">🔍</div><div class="e-text">No se encontraron deportistas</div></div>';
    return;
  }
  grid.innerHTML = data.map(p => {
    const c = badges[p.pos] || '#fff';
    return `
      <div class="athlete-card" onclick="toast('Abriendo perfil de ${p.name}','info')">
        <div class="ath-av" style="background:${p.bg};color:#fff;border-color:${c}55">${p.initials}</div>
        <div class="ath-name">${p.name}</div>
        <div class="ath-pos">${p.pos}</div>
        <div class="ath-stats">
          <div class="ath-stat"><div class="sv" style="color:${p.barColor}">${p.pct}%</div><div class="sk">Rendimiento</div></div>
          <div class="ath-stat"><div class="sv" style="color:var(--green)">${Math.floor(80+Math.random()*18)}%</div><div class="sk">Asistencia</div></div>
        </div>
        <div class="ath-badge" style="background:${c}20;color:${c};border:1px solid ${c}40">${p.pos}</div>
      </div>
    `;
  }).join('');
}
function filterAthletes(val) {
  const pos = document.getElementById('posFilter').value;
  renderAthletes(val, pos);
}

/* ── CALENDAR ─────────────────────────────────────── */
const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const dayNames = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];

function changeMonth(dir) {
  calMonth += dir;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth < 0)  { calMonth = 11; calYear--; }
  renderCalendar();
}

function renderCalendar() {
  const el = document.getElementById('calGrid');
  const ml = document.getElementById('calMonth');
  if (!el) return;
  ml.textContent = monthNames[calMonth] + ' ' + calYear;

  const today = new Date();
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth+1, 0).getDate();
  const sessionDays = new Set(sessions.map(s => {
    const d = new Date(s.date);
    if (d.getFullYear()===calYear && d.getMonth()===calMonth) return d.getDate();
    return null;
  }).filter(Boolean));

  let html = dayNames.map(d=>`<div class="cal-dh">${d}</div>`).join('');
  for (let i=0;i<firstDay;i++) html += `<div class="cal-day empty"></div>`;
  for (let d=1;d<=daysInMonth;d++) {
    const isToday = today.getFullYear()===calYear && today.getMonth()===calMonth && today.getDate()===d;
    const hasSess = sessionDays.has(d);
    const isSel = selectedDay === d;
    html += `<div class="cal-day${isToday?' today':''}${hasSess?' has-session':''}${isSel?' selected':''}" onclick="selectDay(${d})">${d}</div>`;
  }
  el.innerHTML = html;
}

function selectDay(d) {
  selectedDay = d;
  renderCalendar();
  const dateStr = `${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  document.getElementById('calDayLabel').textContent = `${d} de ${monthNames[calMonth]}, ${calYear}`;
  renderSessions(dateStr);
}

function renderSessions(dateFilter) {
  const el = document.getElementById('sessionsList');
  if (!el) return;
  const statusColors = { Completada:'var(--green)', Programada:'var(--blue)', Cancelada:'var(--red)' };
  let data = sessions;
  if (dateFilter) data = sessions.filter(s => s.date === dateFilter);

  if (!data.length) {
    el.innerHTML = '<div class="empty-state"><div class="e-icon">📅</div><div class="e-text">Sin sesiones este día</div></div>';
    return;
  }
  el.innerHTML = data.map(s => `
    <div class="session-item" onclick="toast('${s.title} – ${s.time}','info')">
      <div class="sess-color" style="background:${s.color}"></div>
      <div class="sess-info">
        <div class="sess-title">${s.title}</div>
        <div class="sess-meta">
          <span>🕐 ${s.time}</span>
          <span>⏱ ${s.dur} min</span>
        </div>
      </div>
      <div class="sess-badge" style="background:${statusColors[s.status]}20;color:${statusColors[s.status]};border:1px solid ${statusColors[s.status]}40">${s.status}</div>
    </div>
  `).join('');
}

/* ── REPORTS ──────────────────────────────────────── */
function renderReports() {
  const el = document.getElementById('reportList');
  if (!el || el.children.length) return;
  el.innerHTML = REPORTS.map(r => `
    <div class="report-card">
      <div class="report-ico" style="background:${r.ioColor}">${r.ico}</div>
      <div class="report-info">
        <div class="report-title">${r.title}</div>
        <div class="report-meta">${r.meta}</div>
      </div>
      <button class="report-dl" onclick="event.stopPropagation();toast('Descargando: ${r.title}','success')">⬇ Descargar</button>
    </div>
  `).join('');
}

/* ── IA CHAT ──────────────────────────────────────── */
function initIA() {
  if (chatMessages.length) return;
  const welcomeMsg = 'Hola, soy tu asistente IA para VolleyAI. Puedo analizar el rendimiento de tu equipo, sugerir estrategias y responder preguntas. ¿En qué te ayudo hoy?';
  chatMessages.push({ role:'ai', text: welcomeMsg });
  renderChat();

  // Suggestion chips
  const chat = document.getElementById('iaChat');
  if (chat) {
    const chips = document.createElement('div');
    chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;';
    IA_SUGGESTIONS.forEach(s => {
      const chip = document.createElement('button');
      chip.textContent = s;
      chip.style.cssText = 'background:rgba(79,112,245,.12);border:1px solid rgba(79,112,245,.25);color:#6b8aff;border-radius:20px;padding:5px 12px;font-size:12px;font-weight:500;cursor:pointer;transition:all .2s;font-family:inherit;';
      chip.onmouseover = () => chip.style.background = 'rgba(79,112,245,.22)';
      chip.onmouseout  = () => chip.style.background = 'rgba(79,112,245,.12)';
      chip.onclick = () => { document.getElementById('iaInput').value = s; sendMsg(); };
      chips.appendChild(chip);
    });
    chat.appendChild(chips);
  }
}

function renderChat() {
  const chat = document.getElementById('iaChat');
  if (!chat) return;
  // only update messages, not chips
  const existing = chat.querySelectorAll('.chat-msg');
  existing.forEach(e => e.remove());

  chatMessages.forEach(m => {
    const div = document.createElement('div');
    div.className = 'chat-msg ' + (m.role==='user' ? 'user' : '');
    const now = new Date();
    const t = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
    div.innerHTML = `
      <div class="chat-av" style="background:${m.role==='ai'?'linear-gradient(135deg,#3b4fd4,#7c3aed)':'#1e3a8a'};color:#fff;font-size:13px">${m.role==='ai'?'🤖':'AL'}</div>
      <div>
        <div class="chat-bubble">${m.text}</div>
        <div class="chat-time">${t}</div>
      </div>
    `;
    chat.insertBefore(div, chat.querySelector('div:last-child')?.nextSibling || null);
  });
  // scroll
  setTimeout(() => { chat.scrollTop = chat.scrollHeight; }, 50);
}

function sendMsg() {
  const inp = document.getElementById('iaInput');
  const val = inp.value.trim();
  if (!val) return;
  chatMessages.push({ role:'user', text: val });
  inp.value = '';
  renderChat();

  // IA typing delay
  setTimeout(() => {
    const r = IA_RESPONSES.default[iaMsgIdx % IA_RESPONSES.default.length];
    iaMsgIdx++;
    chatMessages.push({ role:'ai', text: r });
    renderChat();
  }, 800 + Math.random()*600);
}

function clearChat() {
  chatMessages = [];
  const chat = document.getElementById('iaChat');
  if (chat) chat.innerHTML = '';
  initIA();
  toast('Chat reiniciado','info');
}

/* ── MODAL ────────────────────────────────────────── */
function openModal(type) {
  const box = document.getElementById('modalBox');
  document.getElementById('overlay').classList.add('open');

  if (type === 'session') {
    const today = new Date().toISOString().split('T')[0];
    box.innerHTML = `
      <div class="modal-hd">
        <div class="modal-ttl">➕ Nueva Sesión</div>
        <button class="modal-x" onclick="closeModal()">✕</button>
      </div>
      <div class="f-group">
        <label class="f-label">Tipo de sesión</label>
        <select class="f-select" id="mType">
          <option>Entrenamiento general</option>
          <option>Entrenamiento de defensa</option>
          <option>Entrenamiento de ataque</option>
          <option>Entrenamiento de saque</option>
          <option>Partido amistoso</option>
          <option>Análisis táctico</option>
        </select>
      </div>
      <div class="f-row">
        <div class="f-group">
          <label class="f-label">Fecha</label>
          <input class="f-input" type="date" id="mDate" value="${today}">
        </div>
        <div class="f-group">
          <label class="f-label">Hora</label>
          <input class="f-input" type="time" id="mTime" value="09:00">
        </div>
      </div>
      <div class="f-group">
        <label class="f-label">Duración (minutos)</label>
        <input class="f-input" type="number" id="mDur" value="90" min="15" max="300">
      </div>
      <div class="f-group">
        <label class="f-label">Notas adicionales</label>
        <textarea class="f-textarea" id="mNotes" placeholder="Observaciones, objetivos de la sesión..."></textarea>
      </div>
      <div class="modal-actions">
        <button class="btn-cancel" onclick="closeModal()">Cancelar</button>
        <button class="btn-confirm" onclick="saveSession()">Crear sesión</button>
      </div>
    `;
  } else if (type === 'athlete') {
    box.innerHTML = `
      <div class="modal-hd">
        <div class="modal-ttl">👤 Agregar Deportista</div>
        <button class="modal-x" onclick="closeModal()">✕</button>
      </div>
      <div class="f-row">
        <div class="f-group">
          <label class="f-label">Nombre</label>
          <input class="f-input" id="aName" placeholder="Nombre">
        </div>
        <div class="f-group">
          <label class="f-label">Apellido</label>
          <input class="f-input" id="aLast" placeholder="Apellido">
        </div>
      </div>
      <div class="f-group">
        <label class="f-label">Posición</label>
        <select class="f-select" id="aPos">
          <option>Líbero</option><option>Central</option><option>Opuesto</option>
          <option>Pasador</option><option>Receptor</option>
        </select>
      </div>
      <div class="f-row">
        <div class="f-group">
          <label class="f-label">Edad</label>
          <input class="f-input" type="number" id="aAge" placeholder="22" min="14" max="50">
        </div>
        <div class="f-group">
          <label class="f-label">Número</label>
          <input class="f-input" type="number" id="aNum" placeholder="10" min="1" max="99">
        </div>
      </div>
      <div class="f-group">
        <label class="f-label">Correo electrónico</label>
        <input class="f-input" type="email" id="aEmail" placeholder="atleta@email.com">
      </div>
      <div class="modal-actions">
        <button class="btn-cancel" onclick="closeModal()">Cancelar</button>
        <button class="btn-confirm" onclick="saveAthlete()">Agregar deportista</button>
      </div>
    `;
  } else if (type === 'perfil') {
    box.innerHTML = `
      <div class="modal-hd">
        <div class="modal-ttl">✏️ Editar Perfil</div>
        <button class="modal-x" onclick="closeModal()">✕</button>
      </div>
      <div class="f-group"><label class="f-label">Nombre completo</label><input class="f-input" value="Agustín Luligo" id="pName"></div>
      <div class="f-group"><label class="f-label">Correo</label><input class="f-input" type="email" value="agustin@volleyai.com"></div>
      <div class="f-group"><label class="f-label">Club</label><input class="f-input" value="Club Atlético Popayán"></div>
      <div class="f-group"><label class="f-label">Biografía</label><textarea class="f-textarea" placeholder="Cuéntanos sobre ti...">Entrenador con 5 años de experiencia en voleibol profesional.</textarea></div>
      <div class="modal-actions">
        <button class="btn-cancel" onclick="closeModal()">Cancelar</button>
        <button class="btn-confirm" onclick="closeModal();toast('Perfil actualizado','success')">Guardar</button>
      </div>
    `;
  }
}

function closeModal() {
  document.getElementById('overlay').classList.remove('open');
}
function overlayClick(e) {
  if (e.target === document.getElementById('overlay')) closeModal();
}

function saveSession() {
  const type  = document.getElementById('mType')?.value;
  const date  = document.getElementById('mDate')?.value;
  const time  = document.getElementById('mTime')?.value;
  const dur   = document.getElementById('mDur')?.value;
  if (!date) { toast('Selecciona una fecha','warning'); return; }

  const colors = { 'Entrenamiento general':'#4f70f5','Entrenamiento de defensa':'#22c55e','Entrenamiento de ataque':'#ef4444','Entrenamiento de saque':'#0fb8a0','Partido amistoso':'#f59e0b','Análisis táctico':'#7c3aed' };
  sessions.unshift({ title:type, type:'custom', time:time, dur:parseInt(dur)||90, date:date, color:colors[type]||'#4f70f5', status:'Programada' });

  // update KPI
  kpiSesiones++;
  const kv = document.getElementById('kv-ses');
  if (kv) kv.textContent = kpiSesiones;

  // add activity
  const now = new Date();
  const h = now.getHours().toString().padStart(2,'0');
  const m = now.getMinutes().toString().padStart(2,'0');
  activities.unshift({ name:'Nueva sesión', action:type, time:`Hoy, ${h}:${m}`, initials:'📅', bg:'#1e3a8a' });
  renderActivity();

  closeModal();
  toast('Sesión "' + type + '" creada exitosamente', 'success');

  if (document.getElementById('page-horario').classList.contains('active')) {
    renderCalendar(); renderSessions();
  }
}

function saveAthlete() {
  const name = (document.getElementById('aName')?.value || '').trim();
  const last = (document.getElementById('aLast')?.value || '').trim();
  const pos  = document.getElementById('aPos')?.value || 'Líbero';
  if (!name || !last) { toast('Completa el nombre del deportista','warning'); return; }

  const initials = (name[0]||'') + (last[0]||'');
  const bgs = ['#1e3a8a','#7f1d1d','#14532d','#581c87','#1e40af','#78350f'];
  const colors = ['#4f70f5','#ef4444','#22c55e','#a855f7','#4f70f5','#f59e0b'];
  const idx = PLAYERS.length % bgs.length;

  PLAYERS.push({ id: PLAYERS.length+1, name:`${name} ${last}`, pos, pct: Math.floor(55+Math.random()*30), initials, bg:bgs[idx], barColor:colors[idx] });

  const kv = document.getElementById('kv-dep');
  if (kv) kv.textContent = PLAYERS.length;

  renderAthletes();
  closeModal();
  toast(`${name} ${last} agregado al equipo`, 'success');
}

/* ── TOAST ────────────────────────────────────────── */
function toast(msg, type='success') {
  const wrap = document.getElementById('toastWrap');
  const div = document.createElement('div');
  const icons = { success:'✓', info:'ℹ', warning:'⚠' };
  div.className = `toast ${type}`;
  div.innerHTML = `<span class="toast-ic">${icons[type]||'✓'}</span><span>${msg}</span>`;
  wrap.appendChild(div);
  requestAnimationFrame(() => { requestAnimationFrame(() => { div.classList.add('show'); }); });
  setTimeout(() => {
    div.classList.remove('show');
    setTimeout(() => div.remove(), 400);
  }, 3000);
}

/* ── INIT ─────────────────────────────────────────── */
(function init() {
  // KPI counters
  countUp('kv-dep', PLAYERS.length, '', 800);
  countUp('kv-ses', 15, '', 800);
  countUp('kv-asi', 87, '%', 900);
  countUp('kv-ren', 78, '%', 1000);

  renderPlayers();
  renderActivity();

  // Chart after brief delay to ensure DOM is ready
  setTimeout(initPerfChart, 80);
})();