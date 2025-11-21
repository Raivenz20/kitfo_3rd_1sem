document.addEventListener('DOMContentLoaded', function() {
    console.log('KITFO Dashboard initialized');
    initializeDashboard();
});

let currentUser = null;
let currentFilters = {
    search: '',
    cuisine: '',
    type: '',
    maxTime: ''
};

async function initializeDashboard() {
    await checkAuthentication();
    setupUIForUserType();
    setupEventListeners();
    setupImageUpload();
    setupSettings();
    await loadInitialData();
}

async function checkAuthentication() {
    try {
        const response = await fetch('php/auth/check-session.php');
        const data = await response.json();
        
        if (!data.success) {
            window.location.href = 'index.html';
            return;
        }
        
        currentUser = data.user;
        console.log('User authenticated:', currentUser.username);
    } catch (error) {
        console.error('Authentication failed:', error);
        window.location.href = 'index.html';
    }
}

function setupUIForUserType() {
    const ownRecipesNav = document.querySelector('.nav-item[data-section="own-recipes"]');
    const addRecipeBtn = document.getElementById('addRecipeBtn');
    
    if (currentUser.status === 'admin') {
        if (ownRecipesNav) ownRecipesNav.style.display = 'none';
        if (addRecipeBtn) addRecipeBtn.title = 'Add Recipe to Library';
    } else {
        if (ownRecipesNav) ownRecipesNav.style.display = 'flex';
        if (addRecipeBtn) addRecipeBtn.title = 'Add Your Own Recipe';
    }
}

function setupEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = e.target.closest('.nav-item').getAttribute('data-section');
            switchSection(section);
        });
    });
    
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 500));
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSearch();
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }
    
    const filterToggle = document.getElementById('filterToggle');
    if (filterToggle) {
        filterToggle.addEventListener('click', toggleFilters);
    }
    
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleUserMenu);
    }
    
    const addRecipeBtn = document.getElementById('addRecipeBtn');
    if (addRecipeBtn) {
        addRecipeBtn.addEventListener('click', showAddRecipeModal);
    }
    
    const closeModal = document.getElementById('closeModal');
    if (closeModal) {
        closeModal.addEventListener('click', hideAddRecipeModal);
    }
    
    const cancelRecipe = document.getElementById('cancelRecipe');
    if (cancelRecipe) {
        cancelRecipe.addEventListener('click', hideAddRecipeModal);
    }
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    const settingsBtn = document.getElementById('settingsBtn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', showSettingsModal);
    }
    
    const closeSettingsModal = document.getElementById('closeSettingsModal');
    if (closeSettingsModal) {
        closeSettingsModal.addEventListener('click', hideSettingsModal);
    }
    
    const profileBtn = document.getElementById('profileBtn');
    if (profileBtn) {
        profileBtn.addEventListener('click', showProfileModal);
    }
    
    const closeProfileModal = document.getElementById('closeProfileModal');
    if (closeProfileModal) {
        closeProfileModal.addEventListener('click', hideProfileModal);
    }
    
    setupAddRecipeForm();
    
    document.getElementById('closeViewModal')?.addEventListener('click', hideViewRecipeModal);

    document.getElementById('closeEditModal')?.addEventListener('click', hideEditRecipeModal);
    document.getElementById('cancelEditRecipe')?.addEventListener('click', hideEditRecipeModal);

    document.getElementById('editRecipeForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleEditRecipe();
    });

    setupEditDynamicInputs();
    
    setupFilterEventListeners();
    
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.user-menu')) {
            document.getElementById('dropdownMenu')?.classList.remove('show');
        }
        
        if (!e.target.closest('.header-center')) {
            document.getElementById('filterDropdown')?.classList.remove('show');
        }
        
        if (!e.target.closest('.settings-container')) {
            document.querySelectorAll('.settings-nav-item').forEach(item => {
                item.classList.remove('active');
            });
        }
    });
}

function setupSettings() {
    document.querySelectorAll('.settings-nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const tab = e.target.closest('.settings-nav-item').getAttribute('data-tab');
            switchSettingsTab(tab);
        });
    });
    
    document.querySelectorAll('input[name="theme"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const theme = e.target.value;
            setTheme(theme);
        });
    });
    
    loadCurrentTheme();
    
    document.getElementById('profileForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleProfileUpdate();
    });
    
    document.getElementById('passwordForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handlePasswordChange();
    });
    
    document.getElementById('clearHistory')?.addEventListener('click', clearActivityHistory);
    
    document.getElementById('exportData')?.addEventListener('click', exportUserData);
    
    document.getElementById('cancelProfile')?.addEventListener('click', () => {
        hideSettingsModal();
    });
}

function switchSettingsTab(tab) {
    document.querySelectorAll('.settings-nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`.settings-nav-item[data-tab="${tab}"]`)?.classList.add('active');
    
    document.querySelectorAll('.settings-tab').forEach(tabContent => {
        tabContent.classList.remove('active');
    });
    document.getElementById(`${tab}-tab`)?.classList.add('active');
    
    if (tab === 'profile') {
        loadProfileData();
    } else if (tab === 'data') {
        loadActivityHistory();
    }
}

function loadCurrentTheme() {
    const savedTheme = localStorage.getItem('kitfo-theme') || 'light';
    const radio = document.querySelector(`input[name="theme"][value="${savedTheme}"]`);
    if (radio) {
        radio.checked = true;
        setTheme(savedTheme, false);
    }
}

function setTheme(theme, saveToStorage = true) {
    let actualTheme = theme;
    
    if (theme === 'auto') {
        actualTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        
        if (saveToStorage) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (localStorage.getItem('kitfo-theme') === 'auto') {
                    document.body.className = e.matches ? 'dark-theme' : 'light-theme';
                }
            });
        }
    }
    
    document.body.className = `${actualTheme}-theme`;
    
    if (saveToStorage) {
        localStorage.setItem('kitfo-theme', theme);
        logActivity(`Changed theme to ${theme} mode`, 'settings');
    }
}

function loadProfileData() {
    document.getElementById('profileUsername').value = currentUser.username || '';
    document.getElementById('profileNickname').value = currentUser.nickname || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
}

async function handleProfileUpdate() {
    try {
        const formData = new FormData();
        formData.append('username', document.getElementById('profileUsername').value.trim());
        formData.append('nickname', document.getElementById('profileNickname').value.trim());
        formData.append('email', document.getElementById('profileEmail').value.trim());
        
        const email = document.getElementById('profileEmail').value.trim();
        if (email && !isValidEmail(email)) {
            showNotification('Please enter a valid email address', 'error');
            return;
        }
        
        const submitBtn = document.querySelector('#profileForm .submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        submitBtn.disabled = true;
        
        const response = await fetch('php/user/update-profile.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Profile updated successfully!', 'success');
            currentUser = { ...currentUser, ...data.user };
            logActivity('Updated profile information', 'profile');
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showNotification('Failed to update profile. Please try again.', 'error');
    } finally {
        const submitBtn = document.querySelector('#profileForm .submit-btn');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
        submitBtn.disabled = false;
    }
}

async function handlePasswordChange() {
    try {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (!currentPassword) {
            showNotification('Please enter your current password', 'error');
            return;
        }
        
        if (!newPassword) {
            showNotification('Please enter a new password', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            showNotification('Password must be at least 6 characters long', 'error');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            showNotification('New passwords do not match', 'error');
            return;
        }
        
        const formData = new FormData();
        formData.append('current_password', currentPassword);
        formData.append('new_password', newPassword);
        formData.append('confirm_password', confirmPassword);
        
        const submitBtn = document.querySelector('#passwordForm .submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Changing...';
        submitBtn.disabled = true;
        
        const response = await fetch('php/user/change-password.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Password changed successfully!', 'success');
            document.getElementById('passwordForm').reset();
            logActivity('Changed password', 'security');
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Error changing password:', error);
        showNotification('Failed to change password. Please try again.', 'error');
    } finally {
        const submitBtn = document.querySelector('#passwordForm .submit-btn');
        submitBtn.innerHTML = '<i class="fas fa-key"></i> Change Password';
        submitBtn.disabled = false;
    }
}

function loadActivityHistory() {
    const activities = getActivityHistory();
    const activityList = document.getElementById('activityList');
    
    if (activities.length === 0) {
        activityList.innerHTML = '<div class="empty-state"><i class="fas fa-history"></i><h3>No activity history yet</h3></div>';
        return;
    }
    
    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${getActivityIconClass(activity.type)}">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.action}</div>
                <div class="activity-time">${formatActivityTime(activity.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

function getActivityHistory() {
    const history = JSON.parse(localStorage.getItem('kitfo-activity-history') || '[]');
    return history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

function logActivity(action, type = 'general') {
    const activities = getActivityHistory();
    const newActivity = {
        action,
        type,
        timestamp: new Date().toISOString()
    };
    
    activities.unshift(newActivity);
    
    if (activities.length > 100) {
        activities.splice(100);
    }
    
    localStorage.setItem('kitfo-activity-history', JSON.stringify(activities));
    
    if (document.getElementById('settingsModal')?.classList.contains('show') && 
        document.querySelector('.settings-nav-item[data-tab="data"]')?.classList.contains('active')) {
        loadActivityHistory();
    }
}

function getActivityIcon(type) {
    const icons = {
        'login': 'sign-in-alt',
        'search': 'search',
        'favorite': 'heart',
        'recipe': 'utensils',
        'settings': 'cog',
        'profile': 'user',
        'security': 'key',
        'general': 'circle'
    };
    return icons[type] || 'circle';
}

function getActivityIconClass(type) {
    const classes = {
        'login': 'login-activity',
        'search': 'search-activity',
        'favorite': 'favorite-activity',
        'recipe': 'recipe-activity',
        'settings': 'settings-activity',
        'profile': 'profile-activity',
        'security': 'security-activity'
    };
    return classes[type] || '';
}

function formatActivityTime(timestamp) {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - activityTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    
    return activityTime.toLocaleDateString();
}

function clearActivityHistory() {
    if (confirm('Are you sure you want to clear all activity history? This action cannot be undone.')) {
        localStorage.removeItem('kitfo-activity-history');
        const activityList = document.getElementById('activityList');
        activityList.innerHTML = '<div class="empty-state"><i class="fas fa-check"></i><h3>Activity history cleared</h3></div>';
        showNotification('Activity history cleared', 'success');
        logActivity('Cleared activity history', 'settings');
    }
}

function exportUserData() {
    showNotification('Preparing your data for export...', 'info');
    
    const userData = {
        user: currentUser,
        preferences: {
            theme: localStorage.getItem('kitfo-theme') || 'light',
            notifications: {
                email: document.getElementById('email-notifications')?.checked || false,
                recipeUpdates: document.getElementById('recipe-updates')?.checked || false,
                favoriteAlerts: document.getElementById('favorite-alerts')?.checked || false
            }
        },
        activityHistory: getActivityHistory(),
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(userData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kitfo-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setTimeout(() => {
        showNotification('Data export completed!', 'success');
        logActivity('Exported user data', 'settings');
    }, 1000);
}

function showSettingsModal() {
    document.getElementById('settingsModal').classList.add('show');
    loadProfileData();
    loadActivityHistory();
    
    const emailNotifications = document.getElementById('email-notifications');
    const recipeUpdates = document.getElementById('recipe-updates');
    const favoriteAlerts = document.getElementById('favorite-alerts');
    
    if (emailNotifications) {
        emailNotifications.checked = localStorage.getItem('kitfo-notifications-email') !== 'false';
    }
    if (recipeUpdates) {
        recipeUpdates.checked = localStorage.getItem('kitfo-notifications-recipe') !== 'false';
    }
    if (favoriteAlerts) {
        favoriteAlerts.checked = localStorage.getItem('kitfo-notifications-favorite') === 'true';
    }
    
    document.querySelectorAll('.notification-options input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const key = `kitfo-notifications-${this.id.replace('-notifications', '')}`;
            localStorage.setItem(key, this.checked.toString());
            logActivity(`Updated ${this.id.replace(/-/g, ' ')} preference`, 'settings');
        });
    });
}

function hideSettingsModal() {
    document.getElementById('settingsModal').classList.remove('show');
}

function showProfileModal() {
    document.getElementById('profileModal').classList.add('show');
    loadProfileModalData();
}

function hideProfileModal() {
    document.getElementById('profileModal').classList.remove('show');
}

async function loadProfileModalData() {
    try {
        document.getElementById('profileUsername').textContent = currentUser.username || 'Username';
        document.getElementById('profileNickname').textContent = currentUser.nickname || 'Not set';
        
        const profileGender = document.getElementById('profileGender');
        const metaSeparator = document.querySelector('.meta-separator');
        if (profileGender && metaSeparator) {
            profileGender.style.display = 'none';
            metaSeparator.style.display = 'none';
        }

        if (currentUser.status === 'admin') {
            await loadAdminProfileStats();
        } else {
            await loadUserProfileStats();
        }
        
    } catch (error) {
        console.error('Error loading profile data:', error);
        showNotification('Failed to load profile data', 'error');
    }
}

async function loadUserProfileStats() {
    try {
        const [recipesResponse, favoritesResponse] = await Promise.all([
            fetch('php/recipes/get-own-recipes.php'),
            fetch('php/recipes/get-favorites.php')
        ]);
        
        const recipes = await recipesResponse.json();
        const favorites = await favoritesResponse.json();
        
        document.getElementById('recipeCount').textContent = Array.isArray(recipes) ? recipes.length : 0;
        document.getElementById('recipeLabel').textContent = 'My Recipes';
        document.getElementById('favoriteCount').textContent = Array.isArray(favorites) ? favorites.length : 0;
    } catch (error) {
        console.error('Error loading user stats:', error);
        document.getElementById('recipeCount').textContent = '0';
        document.getElementById('favoriteCount').textContent = '0';
    }
}

async function loadAdminProfileStats() {
    try {
        const [foodsResponse, favoritesResponse] = await Promise.all([
            fetch('php/recipes/get-foods.php'),
            fetch('php/recipes/get-favorites.php')
        ]);
        
        const foods = await foodsResponse.json();
        const favorites = await favoritesResponse.json();
        
        document.getElementById('recipeCount').textContent = Array.isArray(foods) ? foods.length : 0;
        document.getElementById('recipeLabel').textContent = 'Foods Added';
        document.getElementById('favoriteCount').textContent = Array.isArray(favorites) ? favorites.length : 0;
    } catch (error) {
        console.error('Error loading admin stats:', error);
        document.getElementById('recipeCount').textContent = '0';
        document.getElementById('favoriteCount').textContent = '0';
    }
}

function setupFilterEventListeners() {
    loadFilterOptions();
    document.getElementById('applyFilters')?.addEventListener('click', applyFilters);
    document.getElementById('clearFilters')?.addEventListener('click', clearFilters);
}

async function loadFilterOptions() {
    try {
        const cuisinesResponse = await fetch('php/recipes/get-cuisines.php');
        const cuisines = await cuisinesResponse.json();
        
        const cuisineFilter = document.getElementById('cuisineFilter');
        if (cuisineFilter && Array.isArray(cuisines)) {
            cuisines.forEach(cuisine => {
                const option = document.createElement('option');
                option.value = cuisine.id;
                option.textContent = cuisine.name;
                cuisineFilter.appendChild(option);
            });
        }
        
        const typesResponse = await fetch('php/recipes/get-dish-types.php');
        const types = await typesResponse.json();
        
        const typeFilter = document.getElementById('typeFilter');
        if (typeFilter && Array.isArray(types)) {
            types.forEach(type => {
                const option = document.createElement('option');
                option.value = type.id;
                option.textContent = type.name;
                typeFilter.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading filter options:', error);
    }
}

function handleSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value.trim();
    
    currentFilters.search = searchTerm;
    applyFilters();
    
    if (searchTerm) {
        showNotification(`Searching for "${searchTerm}"`, 'info');
        logActivity(`Searched for "${searchTerm}"`, 'search');
    }
}

function applyFilters() {
    currentFilters.cuisine = document.getElementById('cuisineFilter').value;
    currentFilters.type = document.getElementById('typeFilter').value;
    currentFilters.maxTime = document.getElementById('timeFilter')?.value || '';
    
    updateFilterIndicator();
    hideFilters();
    reloadCurrentSectionWithFilters();
}

function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('cuisineFilter').value = '';
    document.getElementById('typeFilter').value = '';
    if (document.getElementById('timeFilter')) {
        document.getElementById('timeFilter').value = '';
    }
    
    currentFilters = {
        search: '',
        cuisine: '',
        type: '',
        maxTime: ''
    };
    
    updateFilterIndicator();
    hideFilters();
    reloadCurrentSectionWithFilters();
    showNotification('Filters cleared', 'info');
}

function updateFilterIndicator() {
    const filterToggle = document.getElementById('filterToggle');
    const hasActiveFilters = currentFilters.search || currentFilters.cuisine || currentFilters.type || currentFilters.maxTime;
    
    if (filterToggle) {
        if (hasActiveFilters) {
            filterToggle.classList.add('filter-active');
        } else {
            filterToggle.classList.remove('filter-active');
        }
    }
}

function hideFilters() {
    const filterDropdown = document.getElementById('filterDropdown');
    if (filterDropdown) {
        filterDropdown.classList.remove('show');
    }
}

async function reloadCurrentSectionWithFilters() {
    const currentSection = document.querySelector('.content-section.active').id;
    
    switch (currentSection) {
        case 'library':
            await loadFoods();
            break;
        case 'favorites':
            await loadFavorites();
            break;
        case 'own-recipes':
            await loadOwnRecipes();
            break;
    }
}

function buildFilteredUrl(baseUrl) {
    const params = new URLSearchParams();
    
    if (currentFilters.search) params.append('search', currentFilters.search);
    if (currentFilters.cuisine) params.append('cuisine', currentFilters.cuisine);
    if (currentFilters.type) params.append('type', currentFilters.type);
    if (currentFilters.maxTime) params.append('max_time', currentFilters.maxTime);
    
    return params.toString() ? `${baseUrl}?${params.toString()}` : baseUrl;
}

async function loadInitialData() {
    try {
        if (currentUser.status === 'admin') {
            await Promise.all([loadFoods(), loadFavorites()]);
        } else {
            await Promise.all([loadFoods(), loadFavorites(), loadOwnRecipes()]);
        }
        console.log('All data loaded successfully');
    } catch (error) {
        console.error('Error loading initial data:', error);
        showNotification('Failed to load data', 'error');
    }
}

async function loadFoods() {
    try {
        const url = buildFilteredUrl('php/recipes/get-foods.php');
        const response = await fetch(url);
        const foods = await response.json();
        
        if (Array.isArray(foods)) {
            renderFoodGrid('foodGrid', foods, 'library');
        } else {
            showEmptyState('foodGrid', 'No recipes found.');
        }
    } catch (error) {
        console.error('Error loading foods:', error);
        showEmptyState('foodGrid', 'Failed to load recipes.');
    }
}

async function loadFavorites() {
    try {
        const url = buildFilteredUrl('php/recipes/get-favorites.php');
        const response = await fetch(url);
        const favorites = await response.json();
        
        if (Array.isArray(favorites)) {
            renderFoodGrid('favoritesGrid', favorites, 'favorites');
        } else {
            showEmptyState('favoritesGrid', 'No favorites found.');
        }
    } catch (error) {
        console.error('Error loading favorites:', error);
        showEmptyState('favoritesGrid', 'Failed to load favorites.');
    }
}

async function loadOwnRecipes() {
    try {
        const url = buildFilteredUrl('php/recipes/get-own-recipes.php');
        const response = await fetch(url);
        const recipes = await response.json();
        
        if (Array.isArray(recipes)) {
            renderFoodGrid('ownRecipesGrid', recipes, 'own-recipes');
        } else {
            showEmptyState('ownRecipesGrid', 'No recipes found.');
        }
    } catch (error) {
        console.error('Error loading own recipes:', error);
        showEmptyState('ownRecipesGrid', 'Failed to load your recipes.');
    }
}

function renderFoodGrid(containerId, items, section) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!items || items.length === 0) {
        showEmptyState(containerId, getEmptyMessage(section));
        return;
    }
    
    container.innerHTML = items.map(item => createFoodCard(item, section)).join('');
    addCardEventListeners(section);
}

function createFoodCard(item, section) {
    const isFavorite = item.is_favorite || false;
    const source = item.source || 'food';
    const isAdmin = currentUser?.status === 'admin';
    const isLibraryFood = source === 'food' && !isAdmin;
    
    let actionButtons = '';
    
    switch(section) {
        case 'library':
            actionButtons = `
                <button class="action-btn view-btn">View</button>
                <button class="action-btn favorite-btn ${isFavorite ? 'active' : ''}" 
                        data-action="${isFavorite ? 'remove' : 'add'}">
                    ${isFavorite ? '❤️ Remove' : '🤍 Favorite'}
                </button>
                ${isAdmin ? `
                    <button class="action-btn edit-btn">Edit</button>
                    <button class="action-btn delete-btn">Delete</button>
                ` : ''}
            `;
            break;
            
        case 'favorites':
            actionButtons = `
                <button class="action-btn view-btn">View</button>
                <button class="action-btn remove-favorite" data-action="remove">Remove</button>
            `;
            break;
            
        case 'own-recipes':
            actionButtons = `
                <button class="action-btn view-btn">View</button>
                <button class="action-btn edit-btn">Edit</button>
                <button class="action-btn delete-btn">Delete</button>
                <button class="action-btn favorite-btn ${isFavorite ? 'active' : ''}" 
                        data-action="${isFavorite ? 'remove' : 'add'}">
                    ${isFavorite ? '❤️ Remove' : '🤍 Favorite'}
                </button>
            `;
            break;
    }
    
    return `
        <div class="food-card" data-id="${item.id}" data-source="${source}">
            <img src="${item.image}" alt="${item.title}" class="food-image" 
                 onerror="this.src='Images/food-placeholder.jpg'">
            <div class="food-content">
                <h3 class="food-title">${escapeHtml(item.title)}</h3>
                <p class="food-description">${escapeHtml(item.description)}</p>
                <div class="food-meta">
                    <span>${item.cuisine || 'Unknown'}</span>
                    <span>${item.cooking_time} min</span>
                    ${item.added_by ? `<span>By: ${escapeHtml(item.added_by)}</span>` : ''}
                    ${isLibraryFood ? `<span class="library-badge">Library Food</span>` : ''}
                </div>
                <div class="food-actions">
                    ${actionButtons}
                </div>
            </div>
        </div>
    `;
}

function addCardEventListeners(section) {
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.food-card');
            const id = card.getAttribute('data-id');
            const source = card.getAttribute('data-source');
            viewRecipe(id, source);
        });
    });
    
    document.querySelectorAll('.favorite-btn, .remove-favorite').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const card = e.target.closest('.food-card');
            const id = card.getAttribute('data-id');
            const source = card.getAttribute('data-source');
            const action = e.target.getAttribute('data-action');
            await toggleFavorite(id, source, action, card);
        });
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.food-card');
            const id = card.getAttribute('data-id');
            const source = card.getAttribute('data-source');
            const isAdmin = currentUser?.status === 'admin';
            
            if (source === 'food' && !isAdmin) {
                showNotification('Cannot edit library foods. Please create your own recipe instead.', 'error');
                return;
            }
            
            editRecipe(id, source);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.food-card');
            const id = card.getAttribute('data-id');
            const source = card.getAttribute('data-source');
            const isAdmin = currentUser?.status === 'admin';
            
            if (source === 'food' && !isAdmin) {
                showNotification('Cannot delete library foods.', 'error');
                return;
            }
            
            deleteRecipe(id, source);
        });
    });
}

async function toggleFavorite(itemId, source, action, cardElement) {
    try {
        const formData = new FormData();
        if (source === 'food') formData.append('food_id', itemId);
        if (source === 'own_recipe') formData.append('own_recipe_id', itemId);
        formData.append('action', action);
        
        const response = await fetch('php/recipes/toggle-favorite.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            const currentSection = document.querySelector('.content-section.active').id;
            
            if (currentSection === 'favorites' && action === 'remove') {
                cardElement.remove();
                const favoritesGrid = document.getElementById('favoritesGrid');
                if (favoritesGrid && favoritesGrid.children.length === 0) {
                    showEmptyState('favoritesGrid', 'No favorites yet.');
                }
            }
            
            await reloadAllData();
            showNotification(data.message, 'success');
            
            const actionText = action === 'add' ? 'Added to favorites' : 'Removed from favorites';
            logActivity(actionText, 'favorite');
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Toggle favorite error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

async function reloadAllData() {
    const reloadPromises = [];
    reloadPromises.push(loadFavorites());
    reloadPromises.push(loadFoods());
    if (currentUser.status !== 'admin') reloadPromises.push(loadOwnRecipes());
    await Promise.all(reloadPromises);
}

function setupAddRecipeForm() {
    const addRecipeForm = document.getElementById('addRecipeForm');
    if (!addRecipeForm) return;

    document.getElementById('addRecipeBtn')?.addEventListener('click', async () => {
        await loadCuisineOptions();
        await loadDishTypeOptions();
        showAddRecipeModal();
    });

    addRecipeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleAddRecipe();
    });

    setupDynamicInputs();
}

async function loadCuisineOptions(selectId = 'recipeCuisine') {
    try {
        const response = await fetch('php/recipes/get-cuisines.php');
        const cuisines = await response.json();
        
        const cuisineSelect = document.getElementById(selectId);
        if (cuisineSelect && Array.isArray(cuisines)) {
            cuisineSelect.innerHTML = '<option value="">Select Cuisine</option>';
            cuisines.forEach(cuisine => {
                const option = document.createElement('option');
                option.value = cuisine.id;
                option.textContent = cuisine.name;
                cuisineSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading cuisines:', error);
    }
}

async function loadDishTypeOptions(selectId = 'recipeType') {
    try {
        const response = await fetch('php/recipes/get-dish-types.php');
        const dishTypes = await response.json();
        
        const dishTypeSelect = document.getElementById(selectId);
        if (dishTypeSelect && Array.isArray(dishTypes)) {
            dishTypeSelect.innerHTML = '<option value="">Select Type</option>';
            dishTypes.forEach(dishType => {
                const option = document.createElement('option');
                option.value = dishType.id;
                option.textContent = dishType.name;
                dishTypeSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading dish types:', error);
    }
}

function setupDynamicInputs() {
    const addUtensilBtn = document.getElementById('addUtensilBtn');
    if (addUtensilBtn) {
        addUtensilBtn.addEventListener('click', () => {
            const input = document.getElementById('utensilInput');
            const value = input.value.trim();
            if (value) {
                addItemToList('utensilsList', value, 'utensil');
                input.value = '';
            }
        });
    }

    const addIngredientBtn = document.getElementById('addIngredientBtn');
    if (addIngredientBtn) {
        addIngredientBtn.addEventListener('click', () => {
            const input = document.getElementById('ingredientInput');
            const value = input.value.trim();
            if (value) {
                addItemToList('ingredientsList', value, 'ingredient');
                input.value = '';
            }
        });
    }

    const addStepBtn = document.getElementById('addStepBtn');
    if (addStepBtn) {
        addStepBtn.addEventListener('click', () => {
            const input = document.getElementById('stepInput');
            const value = input.value.trim();
            if (value) {
                addItemToList('stepsList', value, 'step');
                input.value = '';
            }
        });
    }
}

function addItemToList(listId, value, type) {
    const list = document.getElementById(listId);
    if (!list) return;

    const itemId = Date.now();
    const item = document.createElement('div');
    item.className = 'item-tag';
    item.innerHTML = `
        <span>${type === 'step' ? 'Step: ' : ''}${escapeHtml(value)}</span>
        <button type="button" class="remove-item" data-id="${itemId}">&times;</button>
    `;
    
    const hiddenInput = document.createElement('input');
    hiddenInput.type = 'hidden';
    hiddenInput.name = `${type}s[]`;
    hiddenInput.value = value;
    hiddenInput.id = `${type}-${itemId}`;
    
    list.appendChild(item);
    list.appendChild(hiddenInput);

    item.querySelector('.remove-item').addEventListener('click', function() {
        item.remove();
        document.getElementById(`${type}-${itemId}`)?.remove();
    });
}

async function handleAddRecipe() {
    try {
        const form = document.getElementById('addRecipeForm');
        const formData = new FormData(form);
        
        const title = document.getElementById('recipeTitle').value.trim();
        const description = document.getElementById('recipeDescription').value.trim();
        const cuisine = document.getElementById('recipeCuisine').value;
        const dishType = document.getElementById('recipeType').value;
        const cookingTime = document.getElementById('cookingTime').value;
        const imageFile = document.getElementById('recipeImage').files[0];

        const videoFile = document.getElementById('recipeVideo').files[0];

        if (videoFile && !validateVideoFile(videoFile)) {
            return;
        }
        if (!title) {
            showNotification('Please enter a recipe title', 'error');
            return;
        }
        if (!description) {
            showNotification('Please enter a recipe description', 'error');
            return;
        }
        if (!cuisine) {
            showNotification('Please select a cuisine', 'error');
            return;
        }
        if (!dishType) {
            showNotification('Please select a dish type', 'error');
            return;
        }
        if (!cookingTime || cookingTime <= 0) {
            showNotification('Please enter a valid cooking time', 'error');
            return;
        }
        if (!imageFile) {
            showNotification('Please upload a recipe image', 'error');
            return;
        }

        if (!validateImageFile(imageFile)) {
            return;
        }

        formData.append('user_type', currentUser.status);
        formData.append('user_id', currentUser.id);

        const submitBtn = document.querySelector('#addRecipeForm .submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        submitBtn.disabled = true;

        const response = await fetch('php/recipes/add-recipe.php', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            showNotification(data.message, 'success');
            hideAddRecipeModal();
            form.reset();
            document.getElementById('utensilsList').innerHTML = '';
            document.getElementById('stepsList').innerHTML = '';
            document.getElementById('ingredientsList').innerHTML = '';
            document.getElementById('imagePreview').style.display = 'none';
            
            if (currentUser.status === 'admin') {
                await loadFoods();
            } else {
                await loadOwnRecipes();
            }
            
            logActivity('Created new recipe', 'recipe');
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Error adding recipe:', error);
        showNotification('Network error. Please try again.', 'error');
    } finally {
        const submitBtn = document.querySelector('#addRecipeForm .submit-btn');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Add Recipe';
        submitBtn.disabled = false;
    }
}

function setupImageUpload() {
    // Existing image upload code...
    
    // Add video upload handling
    const recipeVideoInput = document.getElementById('recipeVideo');
    const videoPreview = document.getElementById('videoPreview');
    const previewVideo = document.getElementById('previewVideo');
    const videoSource = document.getElementById('videoSource');
    
    if (recipeVideoInput) {
        recipeVideoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                if (validateVideoFile(file)) {
                    const url = URL.createObjectURL(file);
                    videoSource.src = url;
                    previewVideo.load();
                    videoPreview.style.display = 'block';
                } else {
                    this.value = '';
                    videoPreview.style.display = 'none';
                }
            }
        });
    }
    
    // Edit modal video handling
    const editRecipeVideoInput = document.getElementById('editRecipeVideo');
    const editVideoPreview = document.getElementById('editVideoPreview');
    const editPreviewVideo = document.getElementById('editPreviewVideo');
    const editVideoSource = document.getElementById('editVideoSource');
    
    if (editRecipeVideoInput) {
        editRecipeVideoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                if (validateVideoFile(file)) {
                    const url = URL.createObjectURL(file);
                    editVideoSource.src = url;
                    editPreviewVideo.load();
                    editVideoPreview.style.display = 'block';
                } else {
                    this.value = '';
                }
            }
        });
    }
}

function validateVideoFile(file) {
    const validTypes = ['video/mp4', 'video/mkv', 'video/avi', 'video/mov', 'video/wmv'];
    const maxSize = 100 * 1024 * 1024; // 100MB
    
    if (!validTypes.includes(file.type)) {
        showNotification('Please select a valid video file (MP4, MKV, AVI, MOV, WMV)', 'error');
        return false;
    }
    
    if (file.size > maxSize) {
        showNotification('Video size must be less than 100MB', 'error');
        return false;
    }
    
    return true;
}

function validateImageFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024;
    
    if (!validTypes.includes(file.type)) {
        showNotification('Please select a valid image file (JPEG, PNG, GIF)', 'error');
        return false;
    }
    
    if (file.size > maxSize) {
        showNotification('Image size must be less than 5MB', 'error');
        return false;
    }
    
    return true;
}

function showAddRecipeModal() {
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('recipeImage').value = '';
    loadCuisineOptions();
    loadDishTypeOptions();
    document.getElementById('addRecipeModal').classList.add('show');
}

function hideAddRecipeModal() {
    document.getElementById('addRecipeModal').classList.remove('show');
}

async function viewRecipe(id, source) {
    try {
        showViewRecipeModal();
        showLoadingState();
        
        const response = await fetch(`php/recipes/get-recipe-details.php?id=${id}&source=${source}`);
        const recipe = await response.json();
        
        if (recipe.error) {
            throw new Error(recipe.error);
        }
        
        displayRecipeDetails(recipe, source);
    } catch (error) {
        console.error('Error viewing recipe:', error);
        showNotification('Failed to load recipe details: ' + error.message, 'error');
        hideViewRecipeModal();
    }
}

function showViewRecipeModal() {
    document.getElementById('viewRecipeModal')?.classList.add('show');
}

function hideViewRecipeModal() {
    document.getElementById('viewRecipeModal')?.classList.remove('show');
}

function showLoadingState() {
    const content = document.getElementById('viewRecipeContent');
    if (content) {
        content.innerHTML = `
            <div class="loading">
                <div class="loading-spinner"></div>
                <p>Loading recipe details...</p>
            </div>
        `;
    }
}

function displayRecipeDetails(recipe, source) {
    const content = document.getElementById('viewRecipeContent');
    
    if (!content) return;
    
    const utensils = recipe.utensils || [];
    const ingredients = recipe.ingredients || [];
    const steps = recipe.steps || [];
    
    // Check if recipe has video
    const hasVideo = recipe.video && recipe.video.trim() !== '';
    
    content.innerHTML = `
        <div class="recipe-details">
            <!-- Hero Section with Image and Overlay -->
            <div class="recipe-hero">
                ${recipe.image ? `
                    <img src="${recipe.image}" 
                         alt="${recipe.title}" 
                         class="recipe-image-large"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                ` : ''}
                ${!recipe.image ? `
                    <div class="hero-placeholder">
                        <i class="fas fa-utensils"></i>
                        <span>${escapeHtml(recipe.title)}</span>
                    </div>
                ` : ''}
                
                <div class="recipe-overlay">
                    <div class="recipe-hero-content">
                        <h1 class="recipe-main-title">${escapeHtml(recipe.title)}</h1>
                        <p class="recipe-description">${escapeHtml(recipe.description || 'No description available.')}</p>
                        
                        <div class="recipe-hero-meta">
                            <div class="hero-meta-item">
                                <span class="hero-meta-label">Cuisine</span>
                                <span class="hero-meta-value">${recipe.cuisine || 'Unknown'}</span>
                            </div>
                            <div class="hero-meta-item">
                                <span class="hero-meta-label">Dish Type</span>
                                <span class="hero-meta-value">${recipe.type || 'Unknown'}</span>
                            </div>
                            <div class="hero-meta-item">
                                <span class="hero-meta-label">Cooking Time</span>
                                <span class="hero-meta-value">${recipe.cooking_time} minutes</span>
                            </div>
                            ${recipe.added_by ? `
                            <div class="hero-meta-item">
                                <span class="hero-meta-label">Added By</span>
                                <span class="hero-meta-value">${escapeHtml(recipe.added_by)}</span>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="recipe-content">
                <div class="recipe-left-column">
                    ${utensils.length > 0 ? `
                    <div class="recipe-section">
                        <h4><i class="fas fa-tools"></i> Utensils Needed</h4>
                        <div class="utensils-list">
                            ${utensils.map(utensil => `
                                <div class="utensil-item">${utensil}</div>
                            `).join('')}
                        </div>
                    </div>
                    ` : ''}
                    
                    ${ingredients.length > 0 ? `
                    <div class="recipe-section">
                        <h4><i class="fas fa-carrot"></i> Ingredients</h4>
                        <div class="ingredients-list">
                            ${ingredients.map(ingredient => `
                                <div class="ingredient-item">
                                    <span class="ingredient-bullet">•</span>
                                    <span class="ingredient-text">${ingredient}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    ` : ''}
                </div>
                
                <div class="recipe-right-column">
                    ${steps.length > 0 ? `
                    <div class="recipe-section">
                        <h4><i class="fas fa-list-ol"></i> Cooking Steps</h4>
                        <div class="steps-list">
                            ${steps.map((step, index) => `
                                <div class="step-item">
                                    <div class="step-number">${index + 1}</div>
                                    <div class="step-description">${step}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    ` : ''}
                    
                    ${hasVideo ? `
                    <div class="recipe-section video-tutorial-section">
                        <h4><i class="fas fa-video"></i> Video Tutorial</h4>
                        <video controls style="width: 100%; max-width: 600px; border-radius: var(--radius-lg);">
                            <source src="${recipe.video}" type="video/mp4">
                            Your browser does not support the video tag.
                        </video>
                    </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="view-actions">
                ${(source !== 'food' || currentUser?.status === 'admin') ? `
                    <button class="action-btn edit-btn" onclick="editRecipe('${recipe.id}', '${source}')">
                        <i class="fas fa-edit"></i> Edit Recipe
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteRecipe('${recipe.id}', '${source}')">
                        <i class="fas fa-trash"></i> Delete Recipe
                    </button>
                ` : ''}
                <button class="action-btn cancel-btn" onclick="hideViewRecipeModal()">
                    <i class="fas fa-times"></i> Close
                </button>
            </div>
        </div>
    `;
}

async function editRecipe(id, source) {
    try {
        hideViewRecipeModal();
        showEditRecipeModal();
        showEditLoadingState();
        
        await loadCuisineOptions('editRecipeCuisine');
        await loadDishTypeOptions('editRecipeType');
        
        const response = await fetch(`php/recipes/get-recipe-details.php?id=${id}&source=${source}`);
        const recipe = await response.json();
        
        if (recipe.error) {
            throw new Error(recipe.error);
        }
        
        populateEditForm(recipe, source);
    } catch (error) {
        console.error('Error loading recipe for edit:', error);
        showNotification('Failed to load recipe for editing: ' + error.message, 'error');
        hideEditRecipeModal();
    }
}

function showEditRecipeModal() {
    document.getElementById('editRecipeModal')?.classList.add('show');
}

function hideEditRecipeModal() {
    document.getElementById('editRecipeModal')?.classList.remove('show');
}

function showEditLoadingState() {
    const form = document.getElementById('editRecipeForm');
    if (form) form.style.opacity = '0.5';
}

function populateEditForm(recipe, source) {
    document.getElementById('editRecipeId').value = recipe.id;
    document.getElementById('editRecipeSource').value = source;
    document.getElementById('editRecipeTitle').value = recipe.title;
    document.getElementById('editRecipeDescription').value = recipe.description;
    document.getElementById('editRecipeCuisine').value = recipe.cuisine_id;
    document.getElementById('editRecipeType').value = recipe.dish_type_id;
    document.getElementById('editCookingTime').value = recipe.cooking_time;
    
    document.getElementById('editUtensilsList').innerHTML = '';
    document.getElementById('editIngredientsList').innerHTML = '';
    document.getElementById('editStepsList').innerHTML = '';
    
    const editPreviewVideo = document.getElementById('editPreviewVideo');
    const editVideoSource = document.getElementById('editVideoSource');
    const currentVideoInput = document.getElementById('currentVideo');
    
    if (editPreviewVideo && editVideoSource && currentVideoInput && recipe.video) {
        editVideoSource.src = recipe.video;
        editPreviewVideo.load();
        currentVideoInput.value = recipe.video;
        document.getElementById('editVideoPreview').style.display = 'block';
    } else {
        document.getElementById('editVideoPreview').style.display = 'none';
    }
    
    document.getElementById('editRecipeVideo').value = '';
    
    const editPreviewImage = document.getElementById('editPreviewImage');
    const currentImageInput = document.getElementById('currentImage');
    if (editPreviewImage && currentImageInput && recipe.image) {
        editPreviewImage.src = recipe.image;
        currentImageInput.value = recipe.image;
        document.getElementById('editImagePreview').style.display = 'block';
    }
    
    document.getElementById('editRecipeImage').value = '';
    
    if (recipe.utensils && Array.isArray(recipe.utensils)) {
        recipe.utensils.forEach(utensil => addItemToList('editUtensilsList', utensil, 'utensil'));
    }
    
    if (recipe.ingredients && Array.isArray(recipe.ingredients)) {
        recipe.ingredients.forEach(ingredient => addItemToList('editIngredientsList', ingredient, 'ingredient'));
    }
    
    if (recipe.steps && Array.isArray(recipe.steps)) {
        recipe.steps.forEach(step => addItemToList('editStepsList', step, 'step'));
    }
    
    const form = document.getElementById('editRecipeForm');
    if (form) form.style.opacity = '1';
}

function setupEditDynamicInputs() {
    document.getElementById('addEditUtensilBtn')?.addEventListener('click', () => {
        const input = document.getElementById('editUtensilInput');
        const value = input.value.trim();
        if (value) {
            addItemToList('editUtensilsList', value, 'utensil');
            input.value = '';
        }
    });

    document.getElementById('addEditIngredientBtn')?.addEventListener('click', () => {
        const input = document.getElementById('editIngredientInput');
        const value = input.value.trim();
        if (value) {
            addItemToList('editIngredientsList', value, 'ingredient');
            input.value = '';
        }
    });

    document.getElementById('addEditStepBtn')?.addEventListener('click', () => {
        const input = document.getElementById('editStepInput');
        const value = input.value.trim();
        if (value) {
            addItemToList('editStepsList', value, 'step');
            input.value = '';
        }
    });
}

async function handleEditRecipe() {
    try {
        const form = document.getElementById('editRecipeForm');
        const formData = new FormData(form);
        
        const title = document.getElementById('editRecipeTitle').value.trim();
        const description = document.getElementById('editRecipeDescription').value.trim();
        const cuisine = document.getElementById('editRecipeCuisine').value;
        const dishType = document.getElementById('editRecipeType').value;
        const cookingTime = document.getElementById('editCookingTime').value;

        if (!title) {
            showNotification('Please enter a recipe title', 'error');
            return;
        }
        if (!description) {
            showNotification('Please enter a recipe description', 'error');
            return;
        }
        if (!cuisine) {
            showNotification('Please select a cuisine', 'error');
            return;
        }
        if (!dishType) {
            showNotification('Please select a dish type', 'error');
            return;
        }
        if (!cookingTime || cookingTime <= 0) {
            showNotification('Please enter a valid cooking time', 'error');
            return;
        }

        const submitBtn = document.querySelector('#editRecipeForm .submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';
        submitBtn.disabled = true;

        const response = await fetch('php/recipes/edit-recipe.php', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            showNotification(data.message, 'success');
            hideEditRecipeModal();
            
            const currentSection = document.querySelector('.content-section.active').id;
            if (currentSection === 'library') await loadFoods();
            if (currentSection === 'own-recipes') await loadOwnRecipes();
            
            logActivity('Edited recipe', 'recipe');
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Error editing recipe:', error);
        showNotification('Network error. Please try again.', 'error');
    } finally {
        const submitBtn = document.querySelector('#editRecipeForm .submit-btn');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Recipe';
        submitBtn.disabled = false;
    }
}

async function deleteRecipe(id, source) {
    if (!confirm('Are you sure you want to delete this recipe? This action cannot be undone.')) return;
    
    try {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('source', source);
        
        const response = await fetch('php/recipes/delete-recipe.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification(data.message, 'success');
            hideViewRecipeModal();
            
            const currentSection = document.querySelector('.content-section.active').id;
            if (currentSection === 'library') await loadFoods();
            if (currentSection === 'own-recipes') await loadOwnRecipes();
            if (currentSection === 'favorites') await loadFavorites();
            
            logActivity('Deleted recipe', 'recipe');
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Error deleting recipe:', error);
        showNotification('Failed to delete recipe', 'error');
    }
}

function escapeHtml(unsafe) {
    return unsafe.replace(/[&<"'>]/g, match => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    }[match]));
}

function showEmptyState(containerId, message) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>${message}</h3>
            </div>
        `;
    }
}

function getEmptyMessage(section) {
    const messages = {
        'library': 'No recipes found.',
        'favorites': 'No favorites yet.',
        'own-recipes': 'No recipes created yet.'
    };
    return messages[section] || 'No items found.';
}

function showNotification(message, type) {
    document.querySelectorAll('.notification').forEach(n => n.remove());
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function switchSection(section) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.getElementById(section)?.classList.add('active');
    document.querySelector(`[data-section="${section}"]`)?.classList.add('active');
    
    logActivity(`Navigated to ${section.replace('-', ' ')}`, 'general');
}

function toggleFilters() {
    document.getElementById('filterDropdown')?.classList.toggle('show');
}

function toggleUserMenu() {
    document.getElementById('dropdownMenu')?.classList.toggle('show');
}

async function handleLogout() {
    try {
        document.body.classList.add('logout-transition');
        
        await new Promise(resolve => setTimeout(resolve, 500));
        
        logActivity('Logged out', 'login');
        await fetch('php/auth/logout.php');
    } catch (error) {
    } finally {
        window.location.href = 'index.html';
    }
}

setTimeout(() => {
    logActivity('Logged in', 'login');
}, 1000);