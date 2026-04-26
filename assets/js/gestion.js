const COLORS = ['#3b82f6','#7c3aed','#06b6d4','#f59e0b','#22d3a5','#f43f5e','#8b5cf6','#10b981'];
let athletes = [
  {id:1,nombre:'Juan Pérez',   edad:17,pos:'Opuesto',    cat:'Juvenil', nivel:'Avanzado',    estado:'Activo',  perf:85,trend:12,asis:92,ses:24},
  {id:2,nombre:'María González',edad:16,pos:'Líbero',    cat:'Juvenil', nivel:'Intermedio',  estado:'Activo',  perf:78,trend:8, asis:88,ses:20},
  {id:3,nombre:'Carlos Ramírez',edad:18,pos:'Central',   cat:'Mayor',   nivel:'Avanzado',    estado:'Activo',  perf:91,trend:5, asis:96,ses:30},
  {id:4,nombre:'Sofía Ortega', edad:15,pos:'Armadora',   cat:'Juvenil', nivel:'Principiante',estado:'Inactivo',perf:62,trend:-3,asis:70,ses:12},
  {id:5,nombre:'Andrés López', edad:17,pos:'Receptor',   cat:'Juvenil', nivel:'Intermedio',  estado:'Activo',  perf:80,trend:10,asis:90,ses:22},
];
let nextId = 6;
let selectedId = null;
let editingId  = null;
let deletingId = null;

function initials(n){ return n.split(' ').map(p=>p[0]).join('').substring(0,2).toUpperCase() }
function colorFor(id){ return COLORS[(id-1)%COLORS.length] }
function getById(id){ return athletes.find(a=>a.id===id) }

function render(){
  const q   = document.getElementById('searchInp').value.toLowerCase();
  const cat = document.getElementById('catFilter').value;
  const est = document.getElementById('stateFilter').value;
  const list = athletes.filter(a=>{
    return (!q || a.nombre.toLowerCase().includes(q) || a.pos.toLowerCase().includes(q))
        && (!cat || a.cat===cat)
        && (!est || a.estado===est);
  });
  const tbody = document.getElementById('tableBody');
  tbody.innerHTML='';
  document.getElementById('emptyMsg').style.display = list.length?'none':'block';
  list.forEach(a=>{
    const tr = document.createElement('tr');
    if(a.id===selectedId) tr.classList.add('selected');
    tr.innerHTML=`
      <td><span class="avatar-circle" style="background:${colorFor(a.id)}">${initials(a.nombre)}</span></td>
      <td>${a.nombre}</td>
      <td>${a.edad}</td>
      <td>${a.cat}</td>
      <td>${a.nivel}</td>
      <td><span class="badge ${a.estado==='Activo'?'active':'inactive'}">${a.estado}</span></td>
      <td>
        <span class="actions">
          <button class="action-btn view" title="Ver" onclick="selectAthlete(${a.id},event)"><i class="fa-solid fa-eye"></i></button>
          <button class="action-btn edit" title="Editar" onclick="openEdit(${a.id},event)"><i class="fa-solid fa-pen"></i></button>
          <button class="action-btn del"  title="Eliminar" onclick="askDelete(${a.id},event)"><i class="fa-solid fa-trash"></i></button>
        </span>
      </td>
    `;
    tr.addEventListener('click',()=>selectAthlete(a.id));
    tbody.appendChild(tr);
  });
}

function selectAthlete(id, e){
  if(e) e.stopPropagation();
  selectedId = id;
  render();
  const a = getById(id);
  document.getElementById('detailEmpty').style.display='none';
  const dc = document.getElementById('detailContent');
  dc.style.display='flex';
  dc.style.flexDirection='column';
  dc.style.flex='1';

  const av = document.getElementById('dAv');
  av.textContent = initials(a.nombre);
  av.style.background = colorFor(a.id);

  document.getElementById('dName').textContent = a.nombre;
  document.getElementById('dPos').textContent  = a.pos;
  document.getElementById('dMeta').textContent = `${a.edad} años · Categoría: ${a.cat}`;
  document.getElementById('dPerf').textContent = `${a.perf}%`;
  const t = a.trend;
  document.getElementById('dTrend').textContent = `${t>=0?'↑ ':'↓ '}${Math.abs(t)}%`;
  document.getElementById('dTrend').style.color = t>=0?'var(--green)':'var(--red)';
  document.getElementById('dAsis').textContent  = `${a.asis}%`;
  document.getElementById('dSes').textContent   = a.ses;
  document.getElementById('dNivel').textContent = a.nivel;
}

function showFullProfile(){
  if(!selectedId) return;
  const a = getById(selectedId);
  toast(`Perfil de ${a.nombre} — función próximamente 🚀`,'info');
}

function openAdd(){
  editingId=null;
  document.getElementById('modalTitle').textContent='Agregar Deportista';
  clearForm();
  document.getElementById('formModal').classList.add('open');
}
function openEdit(id, e){
  if(e) e.stopPropagation();
  editingId=id;
  const a = getById(id);
  document.getElementById('modalTitle').textContent='Editar Deportista';
  document.getElementById('fNombre').value = a.nombre;
  document.getElementById('fEdad').value   = a.edad;
  document.getElementById('fPos').value    = a.pos;
  document.getElementById('fCat').value    = a.cat;
  document.getElementById('fNivel').value  = a.nivel;
  document.getElementById('fEstado').value = a.estado;
  document.getElementById('fPerf').value   = a.perf;
  document.getElementById('fAsis').value   = a.asis;
  document.getElementById('fSes').value    = a.ses;
  document.getElementById('fTrend').value  = a.trend;
  document.getElementById('formModal').classList.add('open');
}
function clearForm(){
  ['fNombre','fEdad','fPos','fPerf','fAsis','fSes','fTrend'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('fCat').value='Juvenil';
  document.getElementById('fNivel').value='Principiante';
  document.getElementById('fEstado').value='Activo';
}
function closeModal(){ document.getElementById('formModal').classList.remove('open') }

function saveAthlete(){
  const nombre = document.getElementById('fNombre').value.trim();
  const edad   = parseInt(document.getElementById('fEdad').value);
  const pos    = document.getElementById('fPos').value.trim();
  const cat    = document.getElementById('fCat').value;
  const nivel  = document.getElementById('fNivel').value;
  const estado = document.getElementById('fEstado').value;
  const perf   = parseInt(document.getElementById('fPerf').value)||0;
  const asis   = parseInt(document.getElementById('fAsis').value)||0;
  const ses    = parseInt(document.getElementById('fSes').value)||0;
  const trend  = parseInt(document.getElementById('fTrend').value)||0;

  if(!nombre){ toast('El nombre es obligatorio','error'); return }
  if(!edad || edad<10||edad>60){ toast('Edad inválida (10–60)','error'); return }
  if(!pos){ toast('La posición es obligatoria','error'); return }

  if(editingId){
    const a = getById(editingId);
    Object.assign(a,{nombre,edad,pos,cat,nivel,estado,perf,asis,ses,trend});
    if(selectedId===editingId) selectAthlete(editingId);
    toast(`${nombre} actualizado correctamente`);
  } else {
    const a = {id:nextId++,nombre,edad,pos,cat,nivel,estado,perf,asis,ses,trend};
    athletes.push(a);
    toast(`${nombre} agregado correctamente`);
  }
  closeModal();
  render();
}

function askDelete(id, e){
  if(e) e.stopPropagation();
  deletingId=id;
  const a = getById(id);
  document.getElementById('confirmName').textContent=`Esta acción eliminará a ${a.nombre} permanentemente.`;
  document.getElementById('confirmModal').classList.add('open');
}
function closeConfirm(){ document.getElementById('confirmModal').classList.remove('open') }
function confirmDelete(){
  const a = getById(deletingId);
  athletes = athletes.filter(x=>x.id!==deletingId);
  if(selectedId===deletingId){
    selectedId=null;
    document.getElementById('detailEmpty').style.display='flex';
    document.getElementById('detailContent').style.display='none';
  }
  toast(`${a.nombre} eliminado`,'info');
  closeConfirm();
  render();
}

function toast(msg, type='success'){
  const t = document.getElementById('toast');
  const i = t.querySelector('i');
  document.getElementById('toastMsg').textContent=msg;
  t.className='toast show'+(type==='error'?' error':'');
  i.className = type==='error'?'fa-solid fa-circle-xmark':'fa-solid fa-circle-check';
  clearTimeout(t._t);
  t._t=setTimeout(()=>t.classList.remove('show'),3000);
}

document.getElementById('searchInp').addEventListener('input',render);
document.getElementById('catFilter').addEventListener('change',render);
document.getElementById('stateFilter').addEventListener('change',render);

document.querySelectorAll('.nav-item').forEach(n=>{
  n.addEventListener('click',e=>{
    document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));
    n.classList.add('active');
  });
});

render();
