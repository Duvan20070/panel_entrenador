// perfil.js - Perfil de entrenador completamente funcional

// ========== VARIABLES GLOBALES ==========
let isEditing = false;
let achievements = [];

// ========== INICIALIZACIÓN ==========
document.addEventListener('DOMContentLoaded', () => {
    loadProfileData();
    loadAchievements();
    attachEventListeners();
});

function attachEventListeners() {
    // Cerrar modal con ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAchievementModal();
        }
    });
}

// ========== PERFIL - CARGA DE DATOS ==========
function loadProfileData() {
    const savedProfile = localStorage.getItem('volleyai_profile');
    if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        updateDisplayFields(profile);
    }
}

function updateDisplayFields(profile) {
    document.getElementById('displayFullName').textContent = profile.fullName || 'Agustín Luligo';
    document.getElementById('displayEmail').textContent = profile.email || 'agustin@volleyai.com';
    document.getElementById('displayPhone').textContent = profile.phone || '+57 310 000 0000';
    document.getElementById('displayClub').textContent = profile.club || 'Club Atlético Popayán';
    document.getElementById('displayExperience').textContent = `${profile.experience || 5} años`;
    document.getElementById('displayLevel').textContent = profile.level || 'Nivel 3';
    
    document.getElementById('editFullName').value = profile.fullName || 'Agustín Luligo';
    document.getElementById('editEmail').value = profile.email || 'agustin@volleyai.com';
    document.getElementById('editPhone').value = profile.phone || '+57 310 000 0000';
    document.getElementById('editClub').value = profile.club || 'Club Atlético Popayán';
    document.getElementById('editExperience').value = profile.experience || 5;
    document.getElementById('editLevel').value = profile.level || 'Nivel 3';
}

function getCurrentProfile() {
    return {
        fullName: document.getElementById('editFullName').value,
        email: document.getElementById('editEmail').value,
        phone: document.getElementById('editPhone').value,
        club: document.getElementById('editClub').value,
        experience: document.getElementById('editExperience').value,
        level: document.getElementById('editLevel').value
    };
}

// ========== MODO EDICIÓN ==========
function toggleEditMode() {
    isEditing = !isEditing;
    
    const fieldValues = document.querySelectorAll('.field-value');
    const fieldInputs = document.querySelectorAll('.field-input');
    const editIndicator = document.getElementById('editIndicator');
    const cardActions = document.getElementById('cardActions');
    const editMainBtn = document.getElementById('editMainBtn');
    
    if (isEditing) {
        fieldValues.forEach(el => el.classList.add('hidden'));
        fieldInputs.forEach(el => el.classList.remove('hidden'));
        editIndicator.style.display = 'inline-block';
        cardActions.style.display = 'flex';
        editMainBtn.innerHTML = '<i class="fa-solid fa-eye"></i> Ver perfil';
        showToast('Modo edición', 'Puedes modificar tu información', 'fa-solid fa-pen');
    } else {
        exitEditMode();
    }
}

function exitEditMode() {
    const fieldValues = document.querySelectorAll('.field-value');
    const fieldInputs = document.querySelectorAll('.field-input');
    const editIndicator = document.getElementById('editIndicator');
    const cardActions = document.getElementById('cardActions');
    const editMainBtn = document.getElementById('editMainBtn');
    
    fieldValues.forEach(el => el.classList.remove('hidden'));
    fieldInputs.forEach(el => el.classList.add('hidden'));
    editIndicator.style.display = 'none';
    cardActions.style.display = 'none';
    editMainBtn.innerHTML = '<i class="fa-solid fa-pen"></i> Editar perfil';
    isEditing = false;
}

function saveProfile() {
    const profile = getCurrentProfile();
    
    if (!profile.fullName.trim()) {
        showToast('Error', 'El nombre no puede estar vacío', 'fa-solid fa-circle-exclamation');
        return;
    }
    if (!profile.email.includes('@')) {
        showToast('Error', 'Correo electrónico inválido', 'fa-solid fa-circle-exclamation');
        return;
    }
    if (!profile.phone.trim()) {
        showToast('Error', 'El teléfono no puede estar vacío', 'fa-solid fa-circle-exclamation');
        return;
    }
    
    localStorage.setItem('volleyai_profile', JSON.stringify(profile));
    updateDisplayFields(profile);
    
    const footerName = document.querySelector('.footer-name');
    if (footerName) {
        footerName.textContent = profile.fullName.split(' ')[0] + ' ' + (profile.fullName.split(' ')[1] || '');
    }
    
    const avatarSpan = document.querySelector('.footer-avatar');
    if (avatarSpan) {
        const initials = profile.fullName.split(' ').map(n => n[0]).join('').toUpperCase();
        avatarSpan.textContent = initials;
    }
    
    const profileAvatar = document.querySelector('.profile-avatar span');
    if (profileAvatar) {
        const initials = profile.fullName.split(' ').map(n => n[0]).join('').toUpperCase();
        profileAvatar.textContent = initials;
    }
    
    const profileName = document.querySelector('.profile-name');
    if (profileName) {
        profileName.textContent = profile.fullName;
    }
    
    exitEditMode();
    showToast('Éxito', 'Perfil actualizado correctamente', 'fa-solid fa-circle-check');
}

function cancelEdit() {
    loadProfileData();
    exitEditMode();
    showToast('Edición cancelada', 'No se guardaron los cambios', 'fa-solid fa-xmark');
}

// ========== LOGROS - FUNCIONES CORREGIDAS ==========
function loadAchievements() {
    const savedAchievements = localStorage.getItem('volleyai_achievements');
    if (savedAchievements) {
        achievements = JSON.parse(savedAchievements);
    } else {
        // Logros por defecto
        achievements = [
            { id: 1, icon: '🏆', title: 'Mejor entrenador', description: 'Torneo Regional 2024' },
            { id: 2, icon: '📈', title: '+8% rendimiento', description: 'Esta semana' },
            { id: 3, icon: '🎯', title: '100 sesiones', description: 'Completadas este año' }
        ];
        saveAchievementsToStorage();
    }
    renderAchievements();
}

function saveAchievementsToStorage() {
    localStorage.setItem('volleyai_achievements', JSON.stringify(achievements));
}

function renderAchievements() {
    const achievementsList = document.getElementById('achievementsList');
    if (!achievementsList) return;
    
    if (achievements.length === 0) {
        achievementsList.innerHTML = `
            <div class="empty-achievements">
                <i class="fa-solid fa-trophy"></i>
                <p>No hay logros aún</p>
                <span>Añade tu primer logro</span>
            </div>
        `;
        return;
    }
    
    achievementsList.innerHTML = achievements.map(achievement => `
        <div class="achievement-item" data-id="${achievement.id}">
            <div class="achievement-icon">${achievement.icon || '🏆'}</div>
            <div class="achievement-content">
                <div class="achievement-title">${escapeHtml(achievement.title)}</div>
                <div class="achievement-desc">${escapeHtml(achievement.description)}</div>
            </div>
            <button class="delete-achievement" onclick="deleteAchievement(${achievement.id})">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function deleteAchievement(id) {
    // Confirmar eliminación
    if (confirm('¿Estás seguro de que quieres eliminar este logro?')) {
        achievements = achievements.filter(a => a.id !== id);
        saveAchievementsToStorage();
        renderAchievements();
        showToast('Logro eliminado', 'El logro ha sido removido', 'fa-solid fa-trash');
    }
}

function openAddAchievementModal() {
    // Limpiar campos
    document.getElementById('newAchievementTitle').value = '';
    document.getElementById('newAchievementDesc').value = '';
    document.getElementById('newAchievementIcon').value = '🏆';
    
    // Abrir modal
    const modal = document.getElementById('achievementModal');
    if (modal) {
        modal.classList.add('open');
    }
}

function closeAchievementModal() {
    const modal = document.getElementById('achievementModal');
    if (modal) {
        modal.classList.remove('open');
    }
}

function addAchievement() {
    const title = document.getElementById('newAchievementTitle').value.trim();
    const description = document.getElementById('newAchievementDesc').value.trim();
    let icon = document.getElementById('newAchievementIcon').value.trim();
    
    // Validaciones
    if (!title) {
        showToast('Error', 'El título del logro es obligatorio', 'fa-solid fa-circle-exclamation');
        return;
    }
    
    if (!description) {
        showToast('Error', 'La descripción del logro es obligatoria', 'fa-solid fa-circle-exclamation');
        return;
    }
    
    // Validar que el icono sea un emoji válido o usar default
    if (!icon || icon.length === 0) {
        icon = '🏆';
    }
    
    // Crear nuevo logro con ID único
    const newAchievement = {
        id: Date.now(),
        icon: icon,
        title: title,
        description: description
    };
    
    achievements.unshift(newAchievement); // Agregar al inicio
    saveAchievementsToStorage();
    renderAchievements();
    
    // Cerrar modal y mostrar notificación
    closeAchievementModal();
    showToast('Logro añadido', `"${title}" ha sido agregado`, 'fa-solid fa-circle-check');
}

// ========== TOAST NOTIFICATIONS ==========
function showToast(title, message, icon = 'fa-solid fa-circle-check') {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMsg = document.getElementById('toastMsg');
    
    if (!toast || !toastIcon || !toastMsg) return;
    
    toastIcon.className = icon;
    toastMsg.innerHTML = `<strong>${title}</strong>${message ? `<span style="color:var(--text-2); margin-left: 6px;">${message}</span>` : ''}`;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ========== UTILIDADES ==========
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Exponer funciones globales para onclick
window.toggleEditMode = toggleEditMode;
window.saveProfile = saveProfile;
window.cancelEdit = cancelEdit;
window.deleteAchievement = deleteAchievement;
window.openAddAchievementModal = openAddAchievementModal;
window.closeAchievementModal = closeAchievementModal;
window.addAchievement = addAchievement;