/* ═══════ DATA ═══════ */
const THEMES = [
  { id:'dark', name:'Oscuro', colors:['#0d0f1a','#131629','#7c5cfc'] },
  { id:'amoled', name:'AMOLED', colors:['#000000','#0a0a0a','#7c5cfc'] },
  { id:'navy', name:'Navy', colors:['#0f1923','#162032','#00d4ff'] },
  { id:'midnight', name:'Midnight', colors:['#12111a','#1a1828','#e056fd'] },
];

const ACCENT_COLORS = [
  { name:'Violeta', val:'#7c5cfc' },
  { name:'Cian', val:'#00d4ff' },
  { name:'Verde', val:'#26de81' },
  { name:'Naranja', val:'#ff9f43' },
  { name:'Rojo', val:'#ff6b6b' },
  { name:'Rosa', val:'#e056fd' },
  { name:'Amarillo', val:'#f7b731' },
];

const NOTIF_TYPES = [
  { name:'Nuevas rutinas asignadas', checked:true },
  { name:'Recordatorio de sesión (30 min antes)', checked:true },
  { name:'Reportes generados por IA', checked:true },
  { name:'Inasistencias de deportistas', checked:true },
  { name:'Actualizaciones del sistema', checked:false },
  { name:'Consejos de entrenamiento semanales', checked:false },
  { name:'Rendimiento bajo de deportista', checked:true },
];

const INTEGRATIONS = [
  { icon:'', name:'Google Calendar', desc:'Sincroniza sesiones con tu calendario', connected:true, color:'#26de81' },
  { icon:'', name:'WhatsApp Business', desc:'Envía avisos de rutinas por WhatsApp', connected:false, color:'#00d4ff' },
  { icon:'', name:'Google Sheets', desc:'Exporta estadísticas automáticamente', connected:true, color:'#f7b731' },
  { icon:'', name:'Zoom / Google Meet', desc:'Enlaza sesiones virtuales de análisis', connected:false, color:'#7c5cfc' },
  { icon:'', name:'Strava', desc:'Importa datos de entrenamiento físico', connected:false, color:'#ff6b6b' },
];

const MEMBERS = [
  { name:'Agustín Luligo', initials:'AL', email:'agustin@volleyai.com', role:'Admin', status:'online', color:'#7c5cfc' },
  { name:'Carla Ríos', initials:'CR', email:'carla@volleyai.com', role:'Entrenador', status:'online', color:'#26de81' },
  { name:'Pedro Gómez', initials:'PG', email:'pedro@volleyai.com', role:'Analista', status:'offline', color:'#f7b731' },
  { name:'Lucía Mora', initials:'LM', email:'lucia@volleyai.com', role:'Asistente', status:'away', color:'#00d4ff' },
];

const SHORTCUTS = [
  { action:'Guardar cambios', keys:['Ctrl','S'] },
  { action:'Buscar deportista', keys:['Ctrl','K'] },
  { action:'Nueva rutina', keys:['Ctrl','N'] },
  { action:'Ir a Dashboard', keys:['Ctrl','D'] },
  { action:'Ir a Estadísticas', keys:['Ctrl','E'] },
  { action:'Modo oscuro / claro', keys:['Ctrl','Shift','T'] },
  { action:'Cerrar modal', keys:['Esc'] },
  { action:'Ayuda', keys:['?'] },
];

const SESSIONS = [
  { device:'Chrome — Windows 11', location:'Bogotá, Colombia', time:'Activo ahora', icon:'', current:true },
  { device:'Safari — iPhone 15', location:'Medellín, Colombia', time:'Hace 2 horas', icon:'', current:false },
  { device:'Firefox — MacBook Pro', location:'Cali, Colombia', time:'Hace 3 días', icon:'', current:false },
];

const PLANS = [
  { name:'Starter', price:'Gratis', per:'', features:['5 deportistas','Estadísticas básicas','1 entrenador'] },
  { name:'Pro', price:'$29', per:'/mes', features:['Deportistas ilimitados','IA avanzada','5 entrenadores','Exportar PDF'], selected:true },
  { name:'Club', price:'$79', per:'/mes', features:['Todo en Pro','Multi-equipo','API access','Soporte 24/7'] },
];

const AVATAR_EMOJIS = ['🏐','⚡','🔥','🎯','💪','🏆','🦁','🐺','🦅','🌟'];

let dirty = false;
let selectedAccent = '#7c5cfc';
let selectedTheme = 'dark';
let selectedPlan = 'Pro';
let avatarEmoji = '🏐';
let avatarEmojiIdx = -1;
let apiKeyVisible = false;
const API_KEY_REAL = 'vly_sk_live_X4kP9mNqR2wTjYbL8vCdEfGhIuJoMnPq';

/* ═══════ INIT ═══════ */
function init() {
  renderThemes();
  renderAccents();
  renderNotifTypes();
  renderIntegrations();
  renderMembers();
  renderShortcuts();
  renderSessions();
  renderPlans();
  renderEmojiOptions();
  updateRangeStyle(document.getElementById('font-size-range'), 14, 12, 18);
}

/* ═══════ NAV ═══════ */
function showSection(id, el) {
  document.querySelectorAll('.settings-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.snav-item').forEach(s => s.classList.remove('active'));
  document.getElementById('sec-'+id).classList.add('active');
  el.classList.add('active');
}

/* ═══════ DIRTY ═══════ */
function markDirty() {
  dirty = true;
  document.getElementById('unsaved-badge').classList.add('show');
}

function discardChanges() {
  if (!dirty) { toast('','No hay cambios pendientes','var(--muted)'); return; }
  openModal('discard');
}

/* ═══════ SAVE ═══════ */
function saveAll() {
  const btn = document.getElementById('save-btn');
  btn.textContent = ' Guardando…';
  btn.disabled = true;
  btn.classList.add('saving');
  setTimeout(() => {
    dirty = false;
    document.getElementById('unsaved-badge').classList.remove('show');
    btn.textContent = 'Guardar cambios';
    btn.disabled = false;
    btn.classList.remove('saving');
    toast('✅','Configuración guardada correctamente','var(--accent5)');
  }, 1000);
}

/* ═══════ THEMES ═══════ */
function renderThemes() {
  document.getElementById('theme-options').innerHTML = THEMES.map(t => `
    <div class="theme-card ${t.id===selectedTheme?'selected':''}" onclick="selectTheme('${t.id}',this)">
      <div class="theme-preview" style="background:linear-gradient(135deg,${t.colors[0]} 0%,${t.colors[1]} 100%)">
        <div style="position:absolute;bottom:6px;left:8px;right:8px;height:4px;border-radius:4px;background:${t.colors[2]};opacity:.7"></div>
      </div>
      <div class="theme-check">✓</div>
      <div class="theme-name">${t.name}</div>
    </div>
  `).join('');
}

function selectTheme(id, el) {
  selectedTheme = id;
  document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  markDirty();
  toast('',`Tema "${THEMES.find(t=>t.id===id).name}" aplicado`,'var(--accent)');
}

/* ═══════ ACCENTS ═══════ */
function renderAccents() {
  document.getElementById('accent-options').innerHTML = ACCENT_COLORS.map(a => `
    <div class="accent-dot ${a.val===selectedAccent?'selected':''}"
      style="background:${a.val};color:${a.val}"
      title="${a.name}"
      onclick="applyAccent('${a.val}',this)">
      ${a.val===selectedAccent?'✓':''}
    </div>
  `).join('');
}

function applyAccent(val, el) {
  selectedAccent = val;
  document.documentElement.style.setProperty('--accent', val);
  document.getElementById('custom-swatch').style.background = val;
  document.getElementById('custom-hex').textContent = val.toUpperCase();
  document.querySelectorAll('.accent-dot').forEach(d => { d.classList.remove('selected'); d.textContent = ''; });
  el.classList.add('selected'); el.textContent = '✓';
  markDirty();
  toast('',`Acento aplicado: ${val}`,'var(--accent)');
}

function applyCustomAccent(val) {
  document.documentElement.style.setProperty('--accent', val);
  document.getElementById('custom-hex').textContent = val.toUpperCase();
  document.getElementById('custom-swatch').style.background = val;
  document.querySelectorAll('.accent-dot').forEach(d => { d.classList.remove('selected'); d.textContent = ''; });
  markDirty();
}

/* ═══════ FONT SIZE ═══════ */
function updateFontSize(val) {
  document.getElementById('font-size-val').textContent = val+'px';
  document.documentElement.style.fontSize = val+'px';
  updateRangeStyle(document.getElementById('font-size-range'), val, 12, 18);
  markDirty();
}

function updateRangeStyle(el, val, min, max) {
  const pct = ((val-min)/(max-min))*100;
  el.style.setProperty('--pct', pct+'%');
  el.style.background = `linear-gradient(to right,var(--accent) 0%,var(--accent) ${pct}%,rgba(255,255,255,0.1) ${pct}%)`;
}

/* ═══════ BG GRADIENT ═══════ */
function toggleBgGradient(on) {
  document.body.style.setProperty('--bg-grad-opacity', on?'1':'0');
  markDirty();
}

/* ═══════ PASSWORD ═══════ */
function checkPasswordStrength(val) {
  const bar = document.getElementById('pass-strength-bar');
  const lbl = document.getElementById('pass-strength-label');
  markDirty();
  if (!val) { bar.style.width='0%'; lbl.textContent=''; return; }
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  if (val.length >= 12) score++;
  const levels = [
    { pct:'20%', color:'var(--danger)', label:'Muy débil' },
    { pct:'40%', color:'var(--accent3)', label:'Débil' },
    { pct:'60%', color:'var(--accent4)', label:'Moderada' },
    { pct:'80%', color:'var(--accent6)', label:'Fuerte' },
    { pct:'100%', color:'var(--accent5)', label:'Muy fuerte ' },
  ];
  const l = levels[Math.min(score, levels.length)-1] || levels[0];
  bar.style.width = l.pct; bar.style.background = l.color;
  lbl.textContent = l.label; lbl.style.color = l.color;
}

function changePassword() {
  const cur = document.getElementById('f-pass-current').value;
  const nw = document.getElementById('f-pass-new').value;
  const cf = document.getElementById('f-pass-confirm').value;
  if (!cur || !nw) { toast('','Completa todos los campos','var(--accent3)'); return; }
  if (nw !== cf) { toast('','Las contraseñas no coinciden','var(--danger)'); return; }
  if (nw.length < 8) { toast('','Mínimo 8 caracteres','var(--accent4)'); return; }
  toast('🔑','Contraseña actualizada correctamente','var(--accent5)');
  ['f-pass-current','f-pass-new','f-pass-confirm'].forEach(id => document.getElementById(id).value='');
  document.getElementById('pass-strength-bar').style.width='0%';
  document.getElementById('pass-strength-label').textContent='';
}

/* ═══════ SESSIONS ═══════ */
function renderSessions() {
  document.getElementById('sessions-list').innerHTML = SESSIONS.map(s => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:22px">${s.icon}</span>
        <div>
          <div style="font-size:13px;font-weight:500">${s.device} ${s.current?'<span style="font-size:10px;padding:2px 7px;border-radius:5px;background:rgba(38,222,129,0.15);color:var(--accent5);margin-left:6px">Actual</span>':''}</div>
          <div style="font-size:11px;color:var(--muted)">${s.location} · ${s.time}</div>
        </div>
      </div>
      ${!s.current?`<button class="btn btn-ghost" style="font-size:11px;padding:5px 10px" onclick="toast('','Sesión cerrada correctamente','var(--accent5)')">Cerrar</button>`:''}
    </div>
  `).join('');
}

function closeAllSessions() {
  toast('🚪','Todas las sesiones externas fueron cerradas','var(--accent5)');
}

/* ═══════ NOTIF TYPES ═══════ */
function renderNotifTypes() {
  document.getElementById('notif-types').innerHTML = NOTIF_TYPES.map(n => `
    <div class="field-row">
      <div class="field-info"><div class="field-name">${n.name}</div></div>
      <label class="toggle"><input type="checkbox" ${n.checked?'checked':''} onchange="markDirty()"><div class="toggle-slider"></div></label>
    </div>
  `).join('');
}

/* ═══════ INTEGRATIONS ═══════ */
function renderIntegrations() {
  document.getElementById('integrations-list').innerHTML = INTEGRATIONS.map((g,i) => `
    <div class="setting-card" style="margin-bottom:10px">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:42px;height:42px;border-radius:10px;background:${g.color}18;border:1px solid ${g.color}30;display:flex;align-items:center;justify-content:center;font-size:22px">${g.icon}</div>
          <div>
            <div style="font-size:14px;font-weight:500">${g.name}</div>
            <div style="font-size:11px;color:var(--muted)">${g.desc}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="font-size:11px;color:${g.connected?'var(--accent5)':'var(--muted)'};display:flex;align-items:center;gap:4px">
            <div style="width:6px;height:6px;border-radius:50%;background:${g.connected?'var(--accent5)':'var(--muted2)'}"></div>
            ${g.connected?'Conectado':'Desconectado'}
          </div>
          <button class="btn ${g.connected?'btn-danger':'btn-success'}" style="font-size:12px;padding:6px 14px" onclick="toggleIntegration(${i},this)">
            ${g.connected?'Desconectar':'Conectar'}
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function toggleIntegration(i, btn) {
  INTEGRATIONS[i].connected = !INTEGRATIONS[i].connected;
  markDirty();
  renderIntegrations();
  toast(INTEGRATIONS[i].connected?'':'', INTEGRATIONS[i].name+(INTEGRATIONS[i].connected?' conectado':' desconectado'), INTEGRATIONS[i].connected?'var(--accent5)':'var(--muted)');
}

/* ═══════ MEMBERS ═══════ */
function renderMembers() {
  const roleColor = { Admin:'var(--accent)', Entrenador:'var(--accent5)', Analista:'var(--accent4)', Asistente:'var(--accent2)' };
  const statColor = { online:'var(--accent5)', offline:'var(--muted2)', away:'var(--accent4)' };
  document.getElementById('member-table').innerHTML = `
    <thead><tr>
      <th>Miembro</th><th>Email</th><th>Rol</th><th>Estado</th><th>Acciones</th>
    </tr></thead>
    <tbody>
      ${MEMBERS.map((m,i) => `<tr>
        <td><div style="display:flex;align-items:center;gap:8px">
          <div class="member-avatar" style="background:${m.color}20;color:${m.color};border:1px solid ${m.color}30">${m.initials}</div>
          <span>${m.name}</span>
        </div></td>
        <td style="color:var(--muted)">${m.email}</td>
        <td><span class="role-badge" style="background:${roleColor[m.role]||'var(--accent)'}18;color:${roleColor[m.role]||'var(--accent)'};border:1px solid ${roleColor[m.role]||'var(--accent)'}30">${m.role}</span></td>
        <td><span class="status-dot" style="background:${statColor[m.status]}"></span><span style="color:var(--muted);font-size:12px">${m.status}</span></td>
        <td>
          ${m.role!=='Admin'?`<button class="btn btn-ghost" style="font-size:11px;padding:4px 10px;margin-right:4px" onclick="toast('✏️','Editando rol de ${m.name}','var(--accent2)')">Editar</button>
          <button class="btn btn-danger" style="font-size:11px;padding:4px 10px" onclick="removeMember(${i})">Eliminar</button>`:'<span style="color:var(--muted);font-size:12px">—</span>'}
        </td>
      </tr>`).join('')}
    </tbody>
  `;
}

function inviteMember() {
  const email = document.getElementById('invite-email').value.trim();
  const role = document.getElementById('invite-role').value;
  if (!email || !email.includes('@')) { toast('⚠️','Ingresa un email válido','var(--accent3)'); return; }
  MEMBERS.push({ name:email.split('@')[0], initials:email.slice(0,2).toUpperCase(), email, role, status:'offline', color:'#7a7f9a' });
  document.getElementById('invite-email').value = '';
  renderMembers(); markDirty();
  toast('✉️',`Invitación enviada a ${email}`,'var(--accent5)');
}

function removeMember(i) {
  const name = MEMBERS[i].name;
  MEMBERS.splice(i,1); renderMembers(); markDirty();
  toast('🗑️',`${name} eliminado del equipo`,'var(--accent3)');
}

/* ═══════ SHORTCUTS ═══════ */
function renderShortcuts() {
  document.getElementById('shortcuts-list').innerHTML = SHORTCUTS.map(s => `
    <div class="shortcut-row">
      <div class="shortcut-label">${s.action}</div>
      <div class="shortcut-keys">${s.keys.map(k=>`<span class="kbd">${k}</span>`).join('<span style="color:var(--muted);font-size:11px;padding:0 2px">+</span>')}</div>
    </div>
  `).join('');
}

/* ═══════ PLANS ═══════ */
function renderPlans() {
  document.getElementById('plan-cards').innerHTML = PLANS.map(p => `
    <div class="plan-card ${p.name===selectedPlan?'selected':''}" onclick="selectPlan('${p.name}',this)">
      ${p.name===selectedPlan?'<div class="plan-selected-badge">Actual</div>':''}
      <div class="plan-name">${p.name}</div>
      <div class="plan-price">${p.price}<span>${p.per}</span></div>
      ${p.features.map(f=>`<div class="plan-feature">✓ ${f}</div>`).join('')}
    </div>
  `).join('');
}

function selectPlan(name, el) {
  selectedPlan = name;
  document.querySelectorAll('.plan-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  markDirty();
  toast('',`Plan "${name}" seleccionado`,'var(--accent4)');
  renderPlans();
}

/* ═══════ AVATAR ═══════ */
const EMOJIS_LIST = ['🏐','⚡','🔥','🎯','💪','🏆','🦁','🐺','🦅','🌟','🎖','🏋️'];

function renderEmojiOptions() {
  document.getElementById('emoji-options').innerHTML = EMOJIS_LIST.map((e,i) => `
    <div class="photo-opt ${avatarEmojiIdx===i?'selected':''}" onclick="setAvatarEmoji('${e}',${i})">${e}</div>
  `).join('');
}

function setAvatarEmoji(e, i) {
  avatarEmoji = e; avatarEmojiIdx = i;
  document.getElementById('avatar-preview').innerHTML = e+'<div class="avatar-overlay"></div>';
  renderEmojiOptions(); markDirty();
}

function cycleAvatar() {
  avatarEmojiIdx = (avatarEmojiIdx+1) % EMOJIS_LIST.length;
  setAvatarEmoji(EMOJIS_LIST[avatarEmojiIdx], avatarEmojiIdx);
}

function updateDisplayName() {
  const n = document.getElementById('f-nombre').value + ' ' + document.getElementById('f-apellido').value;
  document.getElementById('profile-display-name').textContent = n.trim();
}

/* ═══════ TAGS ═══════ */
function addTag(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const val = e.target.value.replace(',','').trim();
    if (!val) return;
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.innerHTML = val+'<span class="tag-x" onclick="removeTag(this)">×</span>';
    document.getElementById('tag-wrap').insertBefore(tag, e.target);
    e.target.value = ''; markDirty();
  }
}

function removeTag(el) { el.parentElement.remove(); markDirty(); }

/* ═══════ API KEY ═══════ */
function toggleApiKey() {
  apiKeyVisible = !apiKeyVisible;
  document.getElementById('api-key-display').textContent = apiKeyVisible ? API_KEY_REAL : 'vly_••••••••••••••••••••••••••••••••';
  document.querySelector('.api-copy-btn').textContent = apiKeyVisible ? 'Ocultar' : '👁 Mostrar';
}

function copyApiKey() {
  navigator.clipboard?.writeText(API_KEY_REAL).catch(()=>{});
  toast('','API Key copiada al portapapeles','var(--accent2)');
}

/* ═══════ MODAL ═══════ */
const MODALS = {
  discard: { title:'¿Descartar cambios?', desc:'Se perderán todos los cambios no guardados. Esta acción no se puede deshacer.', ok:'Descartar', okClass:'btn-danger', action: () => { dirty=false; document.getElementById('unsaved-badge').classList.remove('show'); toast('↩','Cambios descartados','var(--muted)'); } },
  deleteReports: { title:'¿Eliminar todos los reportes?', desc:'Esta acción eliminará permanentemente todos los reportes generados. No se puede deshacer.', ok:'Sí, eliminar', okClass:'btn-danger', action: () => toast('🗑','Reportes eliminados','var(--accent3)') },
  resetConfig: { title:'¿Restablecer configuración?', desc:'Se restaurarán todos los ajustes a los valores predeterminados. Tu cuenta no se eliminará.', ok:'Restablecer', okClass:'btn-danger', action: () => toast('↺','Configuración restablecida','var(--accent4)') },
  deactivate: { title:'¿Desactivar cuenta?', desc:'Tu cuenta quedará pausada. Podrás reactivarla en cualquier momento iniciando sesión.', ok:'Desactivar', okClass:'btn-danger', action: () => toast('⏸','Cuenta desactivada','var(--muted)') },
  deleteAccount: { title:'⚠ ELIMINAR CUENTA PERMANENTEMENTE', desc:'Esta acción borrará TODOS tus datos, deportistas, rutinas y estadísticas. Es IRREVERSIBLE. ¿Estás absolutamente seguro?', ok:'Entiendo — Eliminar todo', okClass:'btn-danger', action: () => toast('','Solicitud enviada al equipo de soporte','var(--accent3)') },
  regenerateKey: { title:'¿Regenerar API Key?', desc:'La clave actual dejará de funcionar inmediatamente. Todas las integraciones existentes dejarán de funcionar hasta que actualices la nueva clave.', ok:'Regenerar', okClass:'btn-danger', action: () => toast('','Nueva API Key generada','var(--accent5)') },
};

let currentModal = null;

function openModal(key) {
  const m = MODALS[key];
  if (!m) return;
  currentModal = key;
  document.getElementById('modal-title').textContent = m.title;
  document.getElementById('modal-desc').textContent = m.desc;
  document.getElementById('modal-extra').innerHTML = '';
  document.getElementById('modal-actions').innerHTML = `
    <button class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
    <button class="btn ${m.okClass}" onclick="confirmModal()">${m.ok}</button>
  `;
  document.getElementById('modal-overlay').classList.add('open');
}

function confirmModal() {
  if (currentModal && MODALS[currentModal]) MODALS[currentModal].action();
  closeModal();
}

function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); currentModal=null; }
function closeModalOut(e) { if (e.target===document.getElementById('modal-overlay')) closeModal(); }

/* ═══════ TOAST ═══════ */
function toast(icon, msg, color='var(--accent)') {
  const c = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span style="font-size:18px">${icon}</span><div style="flex:1"><div>${msg}</div><div class="toast-bar" style="background:${color}"></div></div>`;
  c.appendChild(el);
  setTimeout(() => { el.style.animation='slideIn .3s ease reverse'; setTimeout(()=>el.remove(),300); }, 2800);
}

/* ═══════ KEYBOARD ═══════ */
document.addEventListener('keydown', e => {
  if ((e.ctrlKey||e.metaKey) && e.key==='s') { e.preventDefault(); saveAll(); }
  if (e.key==='Escape') closeModal();
});

document.getElementById('font-size-range').addEventListener('input', function() {
  updateRangeStyle(this, this.value, 12, 18);
});

init();
