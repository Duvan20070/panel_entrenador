/* ──────────────────────────────────────────
   DATA
────────────────────────────────────────── */
const DATA_ALL = {
  players: [
    { name: 'Juan',   perf: 88, color: '#7c5cfc', attendance: 92, gradient: ['#7c5cfc','#a488ff'] },
    { name: 'María',  perf: 82, color: '#f7b731', gradient: ['#f7b731','#ffd470'] },
    { name: 'Carlos', perf: 74, color: '#26de81', gradient: ['#26de81','#5ef5a0'] },
    { name: 'Sofía',  perf: 65, color: '#00d4ff', gradient: ['#00d4ff','#7eeeff'] },
    { name: 'Andrés', perf: 60, color: '#ff6b6b', gradient: ['#ff6b6b','#ff9f9f'] },
  ],
  evolution: {
    dates: ['4 May','7 May','10 May','13 May','16 May'],
    series: [
      { name: 'Juan',   color: '#7c5cfc', values: [72,80,78,85,90,88] },
      { name: 'María',  color: '#f7b731', values: [65,70,68,72,69,75] },
      { name: 'Carlos', color: '#26de81', values: [55,62,60,58,65,63] },
    ]
  },
  exercises: [
    { name: 'Saque',     pct: 35, color: '#7c5cfc' },
    { name: 'Recepción', pct: 25, color: '#00d4ff' },
    { name: 'Remate',    pct: 20, color: '#f7b731' },
    { name: 'Bloqueo',   pct: 20, color: '#ff6b6b' },
  ],
  errors: [
    { name: 'Postura incorrecta',     pct: 32, color: '#ff6b6b' },
    { name: 'Brazo bajo en saque',    pct: 28, color: '#ff6b6b' },
    { name: 'Piernas semiflexionadas',pct: 20, color: '#f7b731' },
    { name: 'Falta de coordinación',  pct: 20, color: '#f7b731' },
  ]
};

/* overrides per player */
const PLAYER_OVERRIDES = {
  Juan:   { perf: 88, attendance: 92, exercises: [ {name:'Saque',pct:50,color:'#7c5cfc'},{name:'Remate',pct:30,color:'#f7b731'},{name:'Recepción',pct:20,color:'#00d4ff'} ] },
  María:  { perf: 82, attendance: 85, exercises: [ {name:'Recepción',pct:45,color:'#00d4ff'},{name:'Bloqueo',pct:35,color:'#ff6b6b'},{name:'Saque',pct:20,color:'#7c5cfc'} ] },
  Carlos: { perf: 74, attendance: 80, exercises: [ {name:'Remate',pct:40,color:'#f7b731'},{name:'Bloqueo',pct:35,color:'#ff6b6b'},{name:'Saque',pct:25,color:'#7c5cfc'} ] },
  Sofía:  { perf: 65, attendance: 78, exercises: [ {name:'Recepción',pct:50,color:'#00d4ff'},{name:'Remate',pct:30,color:'#f7b731'},{name:'Saque',pct:20,color:'#7c5cfc'} ] },
  Andrés: { perf: 60, attendance: 70, exercises: [ {name:'Bloqueo',pct:40,color:'#ff6b6b'},{name:'Saque',pct:35,color:'#7c5cfc'},{name:'Remate',pct:25,color:'#f7b731'} ] },
};

const hiddenSeries = {};

/* ──────────────────────────────────────────
   FILTER STATE
────────────────────────────────────────── */
function getFilters() {
  return {
    deportista: document.getElementById('filter-deportista').value,
    ejercicio:  document.getElementById('filter-ejercicio').value,
    search:     document.getElementById('filter-search').value.trim().toLowerCase(),
  };
}

function filteredPlayers(f) {
  return DATA_ALL.players.filter(p => {
    if (f.deportista !== 'all' && p.name !== f.deportista) return false;
    if (f.search && !p.name.toLowerCase().includes(f.search)) return false;
    return true;
  });
}

function filteredExercises(f) {
  const base = PLAYER_OVERRIDES[f.deportista]
    ? PLAYER_OVERRIDES[f.deportista].exercises
    : DATA_ALL.exercises;
  if (f.ejercicio !== 'all') return base.filter(e => e.name === f.ejercicio);
  return base;
}

function filteredEvolution(f) {
  return DATA_ALL.evolution.series.filter(s => {
    if (f.deportista !== 'all' && s.name !== f.deportista) return false;
    if (f.search && !s.name.toLowerCase().includes(f.search)) return false;
    return true;
  });
}

/* ──────────────────────────────────────────
   APPLY FILTERS
────────────────────────────────────────── */
function applyFilters() {
  const f = getFilters();
  renderMiniCards(f);
  renderBarChart(f);
  renderLineChart(f);
  renderDonut(f);
  renderExercises(f);
  renderErrors(f);
}

function resetFilters() {
  document.getElementById('filter-deportista').value = 'all';
  document.getElementById('filter-ejercicio').value = 'all';
  document.getElementById('filter-fecha').value = 'may1-18';
  document.getElementById('filter-search').value = '';
  applyFilters();
}

/* ──────────────────────────────────────────
   MINI CARDS
────────────────────────────────────────── */
function renderMiniCards(f) {
  const players = filteredPlayers(f);
  const avgPerf = players.length ? Math.round(players.reduce((a,p) => a+p.perf,0)/players.length) : 0;
  const avgAtt  = players.length ? Math.round(players.reduce((a,p) => a+p.attendance,0)/players.length) : 0;

  const cards = [
    { label: 'Rendimiento promedio', value: avgPerf+'%', delta: '+3.2%', dir: 'up', color: '#7c5cfc' },
    { label: 'Asistencia promedio',  value: avgAtt+'%',  delta: '-1.1%', dir: 'down', color: '#00d4ff' },
    { label: 'Deportistas activos',  value: players.length, delta: ''+players.length+' de 5', dir: 'up', color: '#26de81' },
    { label: 'Sesiones registradas', value: 24, delta: '+4 este mes', dir: 'up', color: '#f7b731' },
  ];

  document.getElementById('mini-cards').innerHTML = cards.map(c => `
    <div class="mini-card">
      <div class="mini-label">${c.label}</div>
      <div class="mini-value" style="color:${c.color}">${c.value}</div>
      <div class="mini-delta ${c.dir}">${c.dir==='up'?'▲':'▼'} ${c.delta}</div>
    </div>
  `).join('');
}

/* ──────────────────────────────────────────
   BAR CHART
────────────────────────────────────────── */
function renderBarChart(f) {
  const players = filteredPlayers(f);
  const el = document.getElementById('bar-chart');

  if (!players.length) {
    el.innerHTML = '<div class="no-data"><div class="no-data-icon">📊</div><span>Sin datos</span></div>';
    return;
  }

  const maxH = 110;
  el.innerHTML = players.map(p => {
    const h = Math.round((p.perf / 100) * maxH);
    const id = 'grad-' + p.name.replace(/\s/g,'');
    return `
      <div class="bar-col">
        <div class="bar-value">${p.perf}%</div>
        <div class="bar-wrap">
          <svg style="width:100%;height:${maxH}px" viewBox="0 0 40 ${maxH}" preserveAspectRatio="none">
            <defs>
              <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${p.gradient[0]}"/>
                <stop offset="100%" stop-color="${p.gradient[1]}" stop-opacity=".7"/>
              </linearGradient>
            </defs>
            <rect x="2" y="${maxH-h}" width="36" rx="4" height="${h}" fill="url(#${id})"
              class="bar"
              data-name="${p.name}" data-val="${p.perf}%"
              onmouseenter="showTip(event,'${p.name}: ${p.perf}%')"
              onmouseleave="hideTip()"
              style="cursor:pointer;transition:opacity .2s"
              onmouseover="this.style.opacity='.75'" onmouseout="this.style.opacity='1'"
            />
          </svg>
        </div>
        <div class="bar-label">${p.name}</div>
      </div>
    `;
  }).join('');
}

/* ──────────────────────────────────────────
   LINE CHART
────────────────────────────────────────── */
function renderLineChart(f) {
  const svg  = document.getElementById('line-svg');
  const leg  = document.getElementById('line-legend');
  const series = filteredEvolution(f);
  const dates  = DATA_ALL.evolution.dates;

  const W = 460, H = 150, padL = 34, padR = 10, padT = 10, padB = 30;
  const cW = W - padL - padR;
  const cH = H - padT - padB;

  const vals = series.flatMap(s => s.values);
  const minV = vals.length ? Math.min(...vals) - 5 : 0;
  const maxV = vals.length ? Math.max(...vals) + 5 : 100;

  function xPos(i)   { return padL + (i / (dates.length-1)) * cW; }
  function yPos(val) { return padT + cH - ((val - minV) / (maxV - minV)) * cH; }

  let html = `
    <defs>
      ${series.map(s => `
        <linearGradient id="lg-${s.name}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${s.color}" stop-opacity=".25"/>
          <stop offset="100%" stop-color="${s.color}" stop-opacity="0"/>
        </linearGradient>
      `).join('')}
    </defs>
    <!-- grid lines -->
    ${[0,.25,.5,.75,1].map(t => {
      const y = padT + cH * (1-t);
      const label = Math.round(minV + t * (maxV-minV));
      return `<line x1="${padL}" y1="${y}" x2="${W-padR}" y2="${y}" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
              <text x="${padL-4}" y="${y+4}" fill="#7a7f9a" font-size="9" text-anchor="end">${label}%</text>`;
    }).join('')}
    <!-- date labels -->
    ${dates.map((d,i) => `<text x="${xPos(i)}" y="${H-4}" fill="#7a7f9a" font-size="9" text-anchor="middle">${d}</text>`).join('')}
  `;

  /* area fills */
  series.forEach(s => {
    if (hiddenSeries[s.name]) return;
    const pts = s.values.slice(0,dates.length).map((v,i) => `${xPos(i)},${yPos(v)}`).join(' ');
    const first = s.values[0]; const last = s.values[dates.length-1];
    const areaPath = `M ${xPos(0)},${yPos(first)} ` +
      s.values.slice(0,dates.length).map((v,i) => `L ${xPos(i)},${yPos(v)}`).join(' ') +
      ` L ${xPos(dates.length-1)},${padT+cH} L ${xPos(0)},${padT+cH} Z`;
    html += `<path d="${areaPath}" fill="url(#lg-${s.name})" opacity=".7"/>`;
  });

  /* lines + dots */
  series.forEach(s => {
    if (hiddenSeries[s.name]) return;
    const pts = s.values.slice(0,dates.length);
    const d = pts.map((v,i) => (i===0?'M':'L')+` ${xPos(i)} ${yPos(v)}`).join(' ');
    html += `<path d="${d}" stroke="${s.color}" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach((v,i) => {
      html += `<circle cx="${xPos(i)}" cy="${yPos(v)}" r="4" fill="${s.color}" stroke="var(--panel2)" stroke-width="2"
        onmouseenter="showTip(event,'${s.name} (${dates[i]}): ${v}%')" onmouseleave="hideTip()" style="cursor:pointer"/>`;
    });
  });

  if (!series.length) {
    html += `<text x="${W/2}" y="${H/2}" fill="#7a7f9a" font-size="13" text-anchor="middle">Sin datos para mostrar</text>`;
  }

  svg.innerHTML = html;

  /* legend */
  const allSeries = DATA_ALL.evolution.series;
  leg.innerHTML = allSeries.filter(s => {
    const f = getFilters();
    if (f.deportista !== 'all' && s.name !== f.deportista) return false;
    if (f.search && !s.name.toLowerCase().includes(f.search)) return false;
    return true;
  }).map(s => `
    <div class="legend-item ${hiddenSeries[s.name]?'hidden':''}" onclick="toggleSeries('${s.name}')">
      <div class="legend-dot" style="background:${s.color}"></div>
      ${s.name}
    </div>
  `).join('');
}

function toggleSeries(name) {
  hiddenSeries[name] = !hiddenSeries[name];
  renderLineChart(getFilters());
}

/* ──────────────────────────────────────────
   DONUT
────────────────────────────────────────── */
function renderDonut(f) {
  const players = filteredPlayers(f);
  const avg = players.length ? Math.round(players.reduce((a,p) => a+p.attendance,0)/players.length) : 87;

  document.getElementById('donut-val').textContent = avg + '%';

  const svg   = document.getElementById('donut-svg');
  const cx = 80, cy = 80, r = 60, sw = 16;
  const circ  = 2 * Math.PI * r;
  const filled = circ * (avg/100);
  const empty  = circ - filled;

  svg.innerHTML = `
    <defs>
      <linearGradient id="dg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7c5cfc"/>
        <stop offset="100%" stop-color="#26de81"/>
      </linearGradient>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="${sw}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
      stroke="url(#dg)" stroke-width="${sw}"
      stroke-dasharray="${filled} ${empty}"
      stroke-dashoffset="${circ * 0.25}"
      stroke-linecap="round"
      style="transition:stroke-dasharray .6s cubic-bezier(.4,0,.2,1)"
    />
  `;
}

/* ──────────────────────────────────────────
   EXERCISES
────────────────────────────────────────── */
function renderExercises(f) {
  const exs = filteredExercises(f);
  const el  = document.getElementById('exercise-list');

  if (!exs.length) {
    el.innerHTML = '<div class="no-data"><div class="no-data-icon">🏐</div><span>Sin datos</span></div>';
    return;
  }

  el.innerHTML = exs.map(e => `
    <div class="exercise-item">
      <div class="ex-dot" style="background:${e.color}"></div>
      <div class="ex-name">${e.name}</div>
      <div class="ex-pct">${e.pct}%</div>
    </div>
  `).join('');
}

/* ──────────────────────────────────────────
   ERRORS
────────────────────────────────────────── */
function renderErrors(f) {
  const el  = document.getElementById('error-list');
  const errors = DATA_ALL.errors;

  const playerFilter = f.deportista;
  /* slight variation per player */
  const offsets = { Juan: 5, María: -3, Carlos: 2, Sofía: -5, Andrés: 8 };
  const off = playerFilter !== 'all' && offsets[playerFilter] ? offsets[playerFilter] : 0;

  el.innerHTML = errors.map(e => {
    const pct = Math.max(5, Math.min(99, e.pct + off));
    return `
      <div class="error-item">
        <div class="error-header">
          <span class="error-name">${e.name}</span>
          <span class="error-pct">${pct}%</span>
        </div>
        <div class="error-track">
          <div class="error-fill" style="width:${pct}%;background:${e.color}"></div>
        </div>
      </div>
    `;
  }).join('');
}

/* ──────────────────────────────────────────
   TOOLTIP
────────────────────────────────────────── */
const tip = document.getElementById('tooltip');
function showTip(e, text) {
  tip.textContent = text;
  tip.classList.add('show');
  moveTip(e);
}
function hideTip() { tip.classList.remove('show'); }
document.addEventListener('mousemove', e => { if (tip.classList.contains('show')) moveTip(e); });
function moveTip(e) {
  tip.style.left = (e.clientX + 12) + 'px';
  tip.style.top  = (e.clientY - 28) + 'px';
}

/* ──────────────────────────────────────────
   INIT
────────────────────────────────────────── */
applyFilters();
