// horario.js - Sistema de calendario y eventos completamente funcional

// ========== VARIABLES GLOBALES ==========
let currentView = 'semana'; // 'semana' o 'mes'
let currentDate = new Date();
let events = [];
let selectedEventId = null;
let editingEventId = null;

// Configuración del horario laboral
const HOURS = [];
for (let i = 6; i <= 23; i++) {
    HOURS.push(i);
}
const COL_COUNT = 7; // Lunes a Domingo

// ========== INICIALIZACIÓN ==========
document.addEventListener('DOMContentLoaded', () => {
    loadEventsFromStorage();
    renderCalendar();
    attachGlobalListeners();
});

function attachGlobalListeners() {
    document.getElementById('btnPrev')?.addEventListener('click', () => {
        if (currentView === 'semana') changeWeek(-1);
        else changeMonth(-1);
    });
    
    document.getElementById('btnNext')?.addEventListener('click', () => {
        if (currentView === 'semana') changeWeek(1);
        else changeMonth(1);
    });
    
    document.getElementById('btnToday')?.addEventListener('click', goToday);
}

// ========== ALMACENAMIENTO LOCAL ==========
function loadEventsFromStorage() {
    const stored = localStorage.getItem('volleyai_events');
    if (stored) {
        events = JSON.parse(stored);
        events.forEach(event => {
            event.start = new Date(event.start);
            event.end = new Date(event.end);
        });
    } else {
        // Eventos de ejemplo
        events = getSampleEvents();
    }
    updateEventList();
}

function saveEventsToStorage() {
    const toStore = events.map(event => ({
        ...event,
        start: event.start.toISOString(),
        end: event.end.toISOString()
    }));
    localStorage.setItem('volleyai_events', toStore);
}

function getSampleEvents() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const day = today.getDate();
    
    const sampleEvents = [];
    
    // Entrenamiento hoy
    let todayEvent = new Date(year, month, day, 8, 0);
    let todayEnd = new Date(year, month, day, 10, 0);
    sampleEvents.push({
        id: Date.now(),
        title: 'Entrenamiento técnico',
        type: 'Entrenamiento',
        place: 'Cancha Principal',
        notes: 'Técnica de recepción y saque',
        start: todayEvent,
        end: todayEnd
    });
    
    // Competencia mañana
    let tomorrow = new Date(year, month, day + 1, 15, 0);
    let tomorrowEnd = new Date(year, month, day + 1, 17, 30);
    sampleEvents.push({
        id: Date.now() + 1,
        title: 'Partido vs Tigres',
        type: 'Competencia',
        place: 'Estadio Municipal',
        notes: 'Uniforme completo - llegar 1h antes',
        start: tomorrow,
        end: tomorrowEnd
    });
    
    // Reunión en 3 días
    let reunionDay = new Date(year, month, day + 3, 19, 0);
    let reunionEnd = new Date(year, month, day + 3, 20, 30);
    sampleEvents.push({
        id: Date.now() + 2,
        title: 'Reunión táctica',
        type: 'Reunión',
        place: 'Sala de conferencias',
        notes: 'Revisión de videos del último partido',
        start: reunionDay,
        end: reunionEnd
    });
    
    return sampleEvents;
}

// ========== RENDER GENERAL ==========
function renderCalendar() {
    if (currentView === 'semana') {
        renderWeekView();
    } else {
        renderMonthView();
    }
    updateMonthLabel();
    updateEventList();
}

function updateMonthLabel() {
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthLabel = document.getElementById('monthLabel');
    if (monthLabel) {
        monthLabel.innerHTML = `${monthNames[month]} ${year} <i class="fa-solid fa-chevron-down" style="font-size:11px"></i>`;
    }
}

// ========== SEMANA VIEW ==========
function getWeekDates() {
    const startOfWeek = new Date(currentDate);
    const dayOfWeek = currentDate.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : -(dayOfWeek - 1);
    startOfWeek.setDate(currentDate.getDate() + diffToMonday);
    startOfWeek.setHours(0, 0, 0, 0);
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        weekDays.push(date);
    }
    return weekDays;
}

function renderWeekView() {
    const weekDays = getWeekDates();
    const viewSemana = document.getElementById('viewSemana');
    const daysGrid = document.getElementById('daysGrid');
    const timeCol = document.getElementById('timeCol');
    
    if (!viewSemana || !daysGrid || !timeCol) return;
    
    viewSemana.style.display = 'flex';
    document.getElementById('viewMes').style.display = 'none';
    
    // Render time column
    renderTimeColumn(timeCol);
    
    // Render days header
    let headerHtml = '<div class="days-header" style="grid-template-columns:repeat(7,1fr)">';
    weekDays.forEach((date, idx) => {
        const isToday = isSameDay(date, new Date());
        const dayNames = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
        const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        
        headerHtml += `
            <div class="day-header-cell ${isToday ? 'today' : ''}">
                <span class="day-name">${dayNames[idx]}</span>
                <span class="day-num">${date.getDate()} ${monthNames[date.getMonth()]}</span>
            </div>
        `;
    });
    headerHtml += '</div>';
    
    // Render body cells
    let bodyHtml = '<div class="days-body">';
    for (let hour of HOURS) {
        const hourStr = `${hour.toString().padStart(2, '0')}:00`;
        bodyHtml += `<div class="hour-row" style="grid-template-columns:repeat(7,1fr)">`;
        
        for (let col = 0; col < 7; col++) {
            const cellDate = new Date(weekDays[col]);
            cellDate.setHours(hour, 0, 0, 0);
            bodyHtml += `
                <div class="hour-cell" data-date="${cellDate.toISOString()}" data-hour="${hour}" data-col="${col}" data-row="${hour}"></div>
            `;
        }
        bodyHtml += `</div>`;
    }
    bodyHtml += '</div>';
    
    daysGrid.innerHTML = headerHtml + bodyHtml;
    
    // Add event blocks to cells
    setTimeout(() => addEventBlocksToWeek(weekDays), 10);
    
    // Add click listeners to cells
    attachWeekCellListeners();
}

function renderTimeColumn(timeCol) {
    timeCol.innerHTML = '<div style="height:44px"></div>';
    for (let hour of HOURS) {
        const hourStr = `${hour.toString().padStart(2, '0')}:00`;
        timeCol.innerHTML += `<div class="time-slot">${hourStr}</div>`;
    }
}

function addEventBlocksToWeek(weekDays) {
    for (let col = 0; col < weekDays.length; col++) {
        const dayStart = new Date(weekDays[col]);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(weekDays[col]);
        dayEnd.setHours(23, 59, 59, 999);
        
        const dayEvents = events.filter(event => event.start <= dayEnd && event.end >= dayStart);
        
        for (let event of dayEvents) {
            const eventStartHour = event.start.getHours();
            const eventStartMin = event.start.getMinutes();
            const eventEndHour = event.end.getHours();
            const eventEndMin = event.end.getMinutes();
            
            const startRow = eventStartHour - HOURS[0];
            const duration = (eventEndHour - eventStartHour) + (eventEndMin - eventStartMin) / 60;
            
            if (startRow >= 0 && startRow < HOURS.length && duration > 0) {
                const rows = document.querySelectorAll('.hour-row');
                if (rows[startRow]) {
                    const targetCell = rows[startRow].querySelectorAll('.hour-cell')[col];
                    if (targetCell && !targetCell.querySelector('.event-block')) {
                        const block = createEventBlock(event, duration);
                        targetCell.style.position = 'relative';
                        targetCell.appendChild(block);
                    }
                }
            }
        }
    }
}

function createEventBlock(event, durationHours) {
    const div = document.createElement('div');
    div.className = `event-block tipo-${event.type.replace(/[^a-zA-Z]/g, '')}`;
    div.setAttribute('data-event-id', event.id);
    
    const startHour = event.start.getHours();
    const startMin = event.start.getMinutes().toString().padStart(2, '0');
    const endHour = event.end.getHours();
    const endMin = event.end.getMinutes().toString().padStart(2, '0');
    
    div.style.height = `${Math.max(durationHours * 56, 42)}px`;
    div.style.top = `${(event.start.getMinutes() / 60) * 56}px`;
    div.innerHTML = `
        <div class="ev-title">${escapeHtml(event.title)}</div>
        <div class="ev-time">${startHour.toString().padStart(2, '0')}:${startMin} - ${endHour.toString().padStart(2, '0')}:${endMin}</div>
        ${event.place ? `<div class="ev-place">${escapeHtml(event.place)}</div>` : ''}
    `;
    
    div.addEventListener('click', (e) => {
        e.stopPropagation();
        openEditEvent(event.id);
    });
    
    return div;
}

function attachWeekCellListeners() {
    document.querySelectorAll('.hour-cell').forEach(cell => {
        cell.removeEventListener('click', weekCellClickHandler);
        cell.addEventListener('click', weekCellClickHandler);
    });
}

function weekCellClickHandler(e) {
    const dateStr = this.getAttribute('data-date');
    if (dateStr) {
        const clickedDate = new Date(dateStr);
        const hour = parseInt(this.getAttribute('data-hour'));
        if (!isNaN(hour)) {
            clickedDate.setHours(hour, 0, 0, 0);
            openNewEventWithDate(clickedDate);
        } else {
            openNewEventWithDate(clickedDate);
        }
    }
}

// ========== MES VIEW ==========
function renderMonthView() {
    const viewMes = document.getElementById('viewMes');
    const monthGrid = document.getElementById('monthGrid');
    if (!viewMes || !monthGrid) return;
    
    viewMes.style.display = 'flex';
    document.getElementById('viewSemana').style.display = 'none';
    
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const startDayOfWeek = firstDayOfMonth.getDay();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    
    const prevMonthDays = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    
    let headerHtml = `<div class="month-header-row">`;
    const dayNames = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
    dayNames.forEach(day => {
        headerHtml += `<div class="month-header-cell">${day}</div>`;
    });
    headerHtml += `</div><div class="month-days-grid">`;
    
    let currentDay = 1;
    let nextMonthDay = 1;
    
    for (let i = 0; i < 42; i++) {
        let dateObj;
        let isCurrentMonth = true;
        
        if (i < prevMonthDays) {
            const prevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
            const daysInPrevMonth = prevMonth.getDate();
            const dayNum = daysInPrevMonth - prevMonthDays + i + 1;
            dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, dayNum);
            isCurrentMonth = false;
        } else if (currentDay <= daysInMonth) {
            dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDay);
            currentDay++;
        } else {
            dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, nextMonthDay);
            nextMonthDay++;
            isCurrentMonth = false;
        }
        
        const isToday = isSameDay(dateObj, new Date());
        const eventsForDay = getEventsForDay(dateObj);
        
        let eventsHtml = '';
        eventsForDay.slice(0, 3).forEach(event => {
            const timeStr = `${event.start.getHours().toString().padStart(2, '0')}:${event.start.getMinutes().toString().padStart(2, '0')}`;
            eventsHtml += `<div class="month-ev-dot tipo-${event.type.replace(/[^a-zA-Z]/g, '')}" title="${escapeHtml(event.title)}">${timeStr} ${escapeHtml(event.title.length > 15 ? event.title.substring(0, 12) + '...' : event.title)}</div>`;
        });
        if (eventsForDay.length > 3) {
            eventsHtml += `<div class="month-ev-dot" style="background:transparent;border-left:none;color:var(--t3);">+${eventsForDay.length - 3} más</div>`;
        }
        
        headerHtml += `
            <div class="month-day ${isToday ? 'today' : ''} ${!isCurrentMonth ? 'other-month' : ''}" data-date="${dateObj.toISOString()}">
                <span class="month-day-num">${dateObj.getDate()}</span>
                ${eventsHtml}
            </div>
        `;
    }
    
    headerHtml += `</div>`;
    monthGrid.innerHTML = headerHtml;
    
    // Add click listeners to month days
    document.querySelectorAll('.month-day').forEach(day => {
        day.addEventListener('click', () => {
            const dateStr = day.getAttribute('data-date');
            if (dateStr) {
                openNewEventWithDate(new Date(dateStr));
            }
        });
    });
}

function getEventsForDay(date) {
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    return events.filter(event => event.start <= dayEnd && event.end >= dayStart)
        .sort((a, b) => a.start.getTime() - b.start.getTime());
}

// ========== NAVEGACIÓN ==========
function changeWeek(delta) {
    currentDate.setDate(currentDate.getDate() + (delta * 7));
    renderCalendar();
}

function changeMonth(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    renderCalendar();
}

function goToday() {
    currentDate = new Date();
    renderCalendar();
    showToast('Hoy', `Mostrando ${currentView === 'semana' ? 'semana' : 'mes'} actual`);
}

function setView(view) {
    currentView = view;
    document.getElementById('btnSemana').classList.toggle('active', view === 'semana');
    document.getElementById('btnMes').classList.toggle('active', view === 'mes');
    renderCalendar();
}

// ========== MANEJO DE EVENTOS ==========
function openNewEvent() {
    editingEventId = null;
    selectedEventId = null;
    document.getElementById('eventModalTitle').innerHTML = '<i class="fa-solid fa-calendar-plus"></i> Nuevo evento';
    document.getElementById('btnDeleteEvent').style.display = 'none';
    
    // Pre-fill with current date at 9 AM
    const now = new Date();
    now.setHours(9, 0, 0, 0);
    const tomorrow = new Date(now);
    tomorrow.setHours(11, 0, 0, 0);
    
    document.getElementById('evNombre').value = '';
    document.getElementById('evTipo').value = 'Entrenamiento';
    document.getElementById('evLugar').value = '';
    document.getElementById('evFecha').value = formatDateForInput(now);
    document.getElementById('evHoraI').value = '09:00';
    document.getElementById('evHoraF').value = '11:00';
    document.getElementById('evNotas').value = '';
    
    document.getElementById('overlayEvent').classList.add('open');
}

function openNewEventWithDate(date) {
    editingEventId = null;
    selectedEventId = null;
    document.getElementById('eventModalTitle').innerHTML = '<i class="fa-solid fa-calendar-plus"></i> Nuevo evento';
    document.getElementById('btnDeleteEvent').style.display = 'none';
    
    const startHour = date.getHours();
    const startTime = `${startHour.toString().padStart(2, '0')}:00`;
    const endTime = `${(startHour + 2).toString().padStart(2, '0')}:00`;
    
    document.getElementById('evNombre').value = '';
    document.getElementById('evTipo').value = 'Entrenamiento';
    document.getElementById('evLugar').value = '';
    document.getElementById('evFecha').value = formatDateForInput(date);
    document.getElementById('evHoraI').value = startTime;
    document.getElementById('evHoraF').value = endTime;
    document.getElementById('evNotas').value = '';
    
    document.getElementById('overlayEvent').classList.add('open');
}

function openEditEvent(eventId) {
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    
    editingEventId = eventId;
    selectedEventId = eventId;
    document.getElementById('eventModalTitle').innerHTML = '<i class="fa-solid fa-pen"></i> Editar evento';
    document.getElementById('btnDeleteEvent').style.display = 'flex';
    
    document.getElementById('evNombre').value = event.title;
    document.getElementById('evTipo').value = event.type;
    document.getElementById('evLugar').value = event.place || '';
    document.getElementById('evFecha').value = formatDateForInput(event.start);
    document.getElementById('evHoraI').value = formatTimeForInput(event.start);
    document.getElementById('evHoraF').value = formatTimeForInput(event.end);
    document.getElementById('evNotas').value = event.notes || '';
    
    document.getElementById('overlayEvent').classList.add('open');
}

function saveEvent() {
    const title = document.getElementById('evNombre').value.trim();
    if (!title) {
        showToast('Error', 'El nombre del evento es obligatorio', 'fa-circle-exclamation');
        return;
    }
    
    const fecha = document.getElementById('evFecha').value;
    const horaInicio = document.getElementById('evHoraI').value;
    const horaFin = document.getElementById('evHoraF').value;
    
    if (!fecha || !horaInicio || !horaFin) {
        showToast('Error', 'Completa fecha y horarios', 'fa-circle-exclamation');
        return;
    }
    
    const startDateTime = new Date(`${fecha}T${horaInicio}`);
    const endDateTime = new Date(`${fecha}T${horaFin}`);
    
    if (endDateTime <= startDateTime) {
        showToast('Error', 'La hora de fin debe ser posterior a la de inicio', 'fa-circle-exclamation');
        return;
    }
    
    const eventData = {
        id: editingEventId || Date.now(),
        title: title,
        type: document.getElementById('evTipo').value,
        place: document.getElementById('evLugar').value,
        notes: document.getElementById('evNotas').value,
        start: startDateTime,
        end: endDateTime
    };
    
    if (editingEventId) {
        const index = events.findIndex(e => e.id === editingEventId);
        if (index !== -1) events[index] = eventData;
        showToast('Éxito', 'Evento actualizado correctamente');
    } else {
        events.push(eventData);
        showToast('Éxito', 'Evento creado correctamente');
    }
    
    saveEventsToStorage();
    closeEventModal();
    renderCalendar();
}

function deleteCurrentEvent() {
    if (editingEventId) {
        events = events.filter(e => e.id !== editingEventId);
        saveEventsToStorage();
        closeEventModal();
        renderCalendar();
        showToast('Eliminado', 'Evento eliminado correctamente');
    }
}

function closeEventModal() {
    document.getElementById('overlayEvent').classList.remove('open');
    editingEventId = null;
    selectedEventId = null;
}

// ========== PANEL LATERAL ==========
function updateEventList() {
    const epList = document.getElementById('epList');
    if (!epList) return;
    
    const now = new Date();
    const futureEvents = events
        .filter(event => event.end > now)
        .sort((a, b) => a.start.getTime() - b.start.getTime())
        .slice(0, 10);
    
    if (futureEvents.length === 0) {
        epList.innerHTML = '<div style="text-align:center;color:var(--t3);padding:20px;font-size:12px">No hay eventos próximos</div>';
        return;
    }
    
    epList.innerHTML = futureEvents.map(event => {
        const iconMap = {
            'Entrenamiento': 'fa-futbol',
            'Competencia': 'fa-trophy',
            'Reunión': 'fa-users',
            'Otro': 'fa-calendar'
        };
        const icon = iconMap[event.type] || 'fa-calendar';
        
        const startStr = formatEventDateTime(event.start);
        
        return `
            <div class="ep-item" onclick="openEditEvent(${event.id})">
                <div class="ep-dot tipo-${event.type.replace(/[^a-zA-Z]/g, '')}">
                    <i class="fa-solid ${icon}" style="font-size:11px"></i>
                </div>
                <div style="flex:1;min-width:0">
                    <div class="ep-name">${escapeHtml(event.title)}</div>
                    <div class="ep-when">${startStr}</div>
                    ${event.place ? `<div class="ep-place">${escapeHtml(event.place)}</div>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// ========== MONTH PICKER ==========
function openMonthPicker() {
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    let gridHtml = '';
    monthNames.forEach((month, idx) => {
        const isSelected = idx === currentMonth;
        gridHtml += `<div class="mp-month ${isSelected ? 'selected' : ''}" data-month="${idx}">${month.substring(0, 3)}</div>`;
    });
    
    document.getElementById('monthPickerGrid').innerHTML = gridHtml;
    document.getElementById('mpYear').innerText = currentYear;
    document.getElementById('overlayMonth').classList.add('open');
    
    document.querySelectorAll('.mp-month').forEach(el => {
        el.addEventListener('click', () => {
            const month = parseInt(el.getAttribute('data-month'));
            currentDate.setMonth(month);
            renderCalendar();
            closeMonthPicker();
        });
    });
    
    document.getElementById('mpPrevYear').onclick = () => {
        const yearSpan = document.getElementById('mpYear');
        let year = parseInt(yearSpan.innerText);
        year--;
        yearSpan.innerText = year;
        currentDate.setFullYear(year);
        renderCalendar();
    };
    
    document.getElementById('mpNextYear').onclick = () => {
        const yearSpan = document.getElementById('mpYear');
        let year = parseInt(yearSpan.innerText);
        year++;
        yearSpan.innerText = year;
        currentDate.setFullYear(year);
        renderCalendar();
    };
}

function closeMonthPicker() {
    document.getElementById('overlayMonth').classList.remove('open');
}

// ========== UTILIDADES ==========
function isSameDay(date1, date2) {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
}

function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatTimeForInput(date) {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

function formatEventDateTime(date) {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${date.getDate()} ${months[date.getMonth()]} • ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showToast(message, detail = '', icon = 'fa-circle-check') {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMsg = document.getElementById('toastMsg');
    
    if (!toast || !toastIcon || !toastMsg) return;
    
    toastIcon.className = `fa-solid ${icon}`;
    toastMsg.innerHTML = `${message}${detail ? `<span style="color:var(--t2)"> • ${detail}</span>` : ''}`;
    
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Exponer funciones globales para onclick en HTML
window.setView = setView;
window.goToday = goToday;
window.openMonthPicker = openMonthPicker;
window.closeMonthPicker = closeMonthPicker;
window.openNewEvent = openNewEvent;
window.openEditEvent = openEditEvent;
window.closeEventModal = closeEventModal;
window.saveEvent = saveEvent;
window.deleteCurrentEvent = deleteCurrentEvent;