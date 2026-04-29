const players = [
  { name: 'Juan Pérez',      pct: 85, color: '#4f6ef7', initials: 'JP', bg: '#1e3a8a' },
  { name: 'María González',  pct: 78, color: '#ef4444', initials: 'MG', bg: '#7f1d1d' },
  { name: 'Carlos Ramírez',  pct: 72, color: '#4f6ef7', initials: 'CR', bg: '#1e40af' },
  { name: 'Sofía Ortega',    pct: 68, color: '#22c55e', initials: 'SO', bg: '#14532d' },
  { name: 'Andrés López',    pct: 65, color: '#22c55e', initials: 'AL', bg: '#166534' },
];

const activities = [
  { name: 'Juan Pérez',    action: 'Completó entrenamiento',   time: 'Hoy, 10:30 AM',  initials: 'JP', bg: '#1e3a8a' },
  { name: 'María González',action: 'Error técnico detectado',  time: 'Hoy, 09:15 AM',  initials: 'MG', bg: '#7f1d1d' },
  { name: 'Carlos Ramírez',action: 'Mejora en saque',          time: 'Ayer, 07:45 PM',  initials: 'CR', bg: '#1e40af' },
  { name: 'Nueva sesión',  action: 'Entrenamiento de defensa', time: 'Ayer, 06:30 PM',  initials: '📹', bg: '#312e81', icon: true },
];

const weeklyData = {
  labels: ['14 Abr', '21 Abr', '28 Abr', '5 May', '12 May'],
  datasets: [
    [48, 55, 62, 68, 78],
  ]
};

function renderPlayers() {
  const list = document.getElementById('playerList');
  list.innerHTML = players.map((p, i) => `
    <div class="player-row" onclick="showToast('Ver estadísticas de ${p.name}')">
      <div class="player-rank">${i+1}</div>
      <div class="player-avatar" style="background:${p.bg};color:#fff">${p.initials}</div>
      <div class="player-name">${p.name}</div>
      <div class="player-bar-wrap">
        <div class="player-bar" id="bar-${i}" style="width:0%;background:${p.color}"></div>
      </div>
      <div class="player-pct" style="color:${p.color}">${p.pct}%</div>
    </div>
  `).join('');

  setTimeout(() => {
    players.forEach((p, i) => {
      const bar = document.getElementById(`bar-${i}`);
      if (bar) bar.style.width = p.pct + '%';
    });
  }, 150);
}

function renderActivity() {
  const list = document.getElementById('activityList');
  list.innerHTML = activities.map(a => `
    <div class="activity-item" onclick="showToast('Abriendo detalle de actividad')">
      <div class="activity-avatar" style="background:${a.bg};color:#fff;font-size:${a.icon?'18px':'13px'}">${a.initials}</div>
      <div class="activity-info">
        <div class="activity-name">${a.name}</div>
        <div class="activity-action">${a.action}</div>
      </div>
      <div class="activity-time">${a.time}</div>
    </div>
  `).join('');
}

let chartInstance;
function renderChart() {
  const ctx = document.getElementById('performanceChart').getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, 0, 180);
  gradient.addColorStop(0, 'rgba(79,110,247,0.35)');
  gradient.addColorStop(1, 'rgba(79,110,247,0.01)');

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: weeklyData.labels,
      datasets: [{
        data: weeklyData.datasets[0],
        borderColor: '#4f6ef7',
        backgroundColor: gradient,
        borderWidth: 2.5,
        pointBackgroundColor: '#4f6ef7',
        pointBorderColor: '#0f1425',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.45,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: false,
          external(context) {
            const tooltip = document.getElementById('chartTooltip');
            if (context.tooltip.opacity === 0) { tooltip.style.display = 'none'; return; }
            const { offsetLeft, offsetTop } = context.chart.canvas;
            tooltip.style.display = 'block';
            tooltip.style.left = (offsetLeft + context.tooltip.caretX - 40) + 'px';
            tooltip.style.top = (offsetTop + context.tooltip.caretY - 58) + 'px';
            document.getElementById('tooltipLabel').textContent = context.tooltip.title[0];
            document.getElementById('tooltipVal').textContent = context.tooltip.dataPoints[0].raw + '%';
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
          ticks: { color: '#8892b0', font: { size: 11, family: 'DM Sans' } },
          border: { display: false }
        },
        y: {
          min: 0, max: 100,
          ticks: {
            stepSize: 25,
            color: '#8892b0',
            font: { size: 11, family: 'DM Sans' },
            callback: v => v + '%'
          },
          grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
          border: { display: false }
        }
      }
    }
  });
}

function setPage(name, el) {
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('pageTitle').textContent = name;
  if (name !== 'Dashboard') {
    showToast(`Navegando a ${name}...`);
  }
}

function toggleDateDropdown() {
  document.getElementById('dateDropdown').classList.toggle('open');
}
function selectDate(e, label) {
  e.stopPropagation();
  document.getElementById('dateLabel').textContent = label;
  document.querySelectorAll('.date-option').forEach(o => o.classList.remove('selected'));
  e.target.classList.add('selected');
  document.getElementById('dateDropdown').classList.remove('open');
  showToast(`Período: ${label}`);
}
document.addEventListener('click', e => {
  if (!e.target.closest('#datePicker')) {
    document.getElementById('dateDropdown').classList.remove('open');
  }
});

function openModal() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('sessionDate').value = today;
  document.getElementById('modalOverlay').classList.add('open');
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}
function handleOverlayClick(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}
function saveSession() {
  const type = document.getElementById('sessionType').value;
  const date = document.getElementById('sessionDate').value;
  const time = document.getElementById('sessionTime').value;
  if (!date) { showToast('Por favor ingresa una fecha', false); return; }

  const sesiones = document.getElementById('kpi-sesiones');
  sesiones.textContent = parseInt(sesiones.textContent) + 1;

  const now = new Date();
  const timeStr = `Hoy, ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
  activities.unshift({ name: 'Nueva sesión', action: type, time: timeStr, initials: '📹', bg: '#312e81', icon: true });
  if (activities.length > 4) activities.pop();
  renderActivity();

  closeModal();
  showToast(`Sesión "${type}" creada exitosamente`);
}

let toastTimeout;
function showToast(msg, success = true) {
  const toast = document.getElementById('toast');
  const icon = toast.querySelector('.toast-icon');
  document.getElementById('toastMsg').textContent = msg;
  icon.textContent = success ? '✓' : '⚠';
  toast.style.borderColor = success ? 'var(--accent-green)' : 'var(--accent-gold)';
  icon.style.color = success ? 'var(--accent-green)' : 'var(--accent-gold)';
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2800);
}

renderPlayers();
renderActivity();
renderChart();

function animateKPI(id, target, suffix='') {
  const el = document.getElementById(id);
  let cur = 0;
  const step = target / 40;
  const timer = setInterval(() => {
    cur = Math.min(cur + step, target);
    el.textContent = Math.floor(cur) + suffix;
    if (cur >= target) clearInterval(timer);
  }, 20);
}
animateKPI('kpi-deportistas', 24);
animateKPI('kpi-sesiones', 15);
animateKPI('kpi-asistencia', 87, '%');
animateKPI('kpi-rendimiento', 78, '%');