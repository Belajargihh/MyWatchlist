/**
 * API Helper Functions
 * Fungsi-fungsi untuk berkomunikasi dengan backend API
 */

const API_BASE = '/api';

/**
 * Generic fetch wrapper dengan error handling
 */
async function apiFetch(endpoint, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include' // Untuk session/cookies
    };

    const mergedOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...(options.headers || {})
        }
    };

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, mergedOptions);
        const data = await response.json();

        // Attach status untuk pengecekan di caller
        data._status = response.status;

        return data;
    } catch (error) {
        console.error('API Error:', error);
        return {
            success: false,
            message: 'Gagal terhubung ke server',
            _status: 0
        };
    }
}

/**
 * GET request
 */
async function apiGet(endpoint) {
    return apiFetch(endpoint, { method: 'GET' });
}

/**
 * POST request
 */
async function apiPost(endpoint, data) {
    return apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

/**
 * PUT request
 */
async function apiPut(endpoint, data) {
    return apiFetch(endpoint, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

/**
 * DELETE request
 */
async function apiDelete(endpoint) {
    return apiFetch(endpoint, { method: 'DELETE' });
}

// ============================================
// AUTH FUNCTIONS
// ============================================

/**
 * Cek status login user
 * @returns {Promise<{loggedin: boolean, user: object|null}>}
 */
async function checkAuth() {
    const result = await apiGet('/auth/check');
    return {
        loggedin: result.loggedin || false,
        user: result.user || null
    };
}

/**
 * Login user
 */
async function login(username, password) {
    return apiPost('/auth/login', { username, password });
}

/**
 * Register user baru
 */
async function register(nama, username, password, konfirmasi_password) {
    return apiPost('/auth/register', { nama, username, password, konfirmasi_password });
}

/**
 * Logout user
 */
async function logout() {
    const result = await apiPost('/auth/logout', {});
    if (result.success) {
        window.location.href = '/login.html?status=logout';
    }
    return result;
}

// ============================================
// WATCHLIST FUNCTIONS
// ============================================

/**
 * Ambil watchlist user
 */
async function getWatchlist() {
    return apiGet('/watchlist');
}

/**
 * Tambah item ke watchlist
 */
async function addToWatchlist(tmdb_id, media_type) {
    return apiPost('/watchlist', { tmdb_id, media_type });
}

/**
 * Hapus item dari watchlist
 */
async function removeFromWatchlist(id, type) {
    return apiDelete(`/watchlist/${id}?type=${type}`);
}

/**
 * Toggle status telah ditonton
 */
async function toggleWatched(id, type, isWatched) {
    return apiPut(`/watchlist/${id}/watched?type=${type}`, { is_watched: isWatched });
}

// ============================================
// PROFILE FUNCTIONS
// ============================================

/**
 * Ambil data profil
 */
async function getProfile() {
    return apiGet('/profile');
}

/**
 * Update profil
 */
async function updateProfile(data) {
    return apiPut('/profile', data);
}

// ============================================
// ADMIN FUNCTIONS
// ============================================

/**
 * Ambil daftar users (admin only)
 */
async function getUsers() {
    return apiGet('/admin/users');
}

/**
 * Ubah role user (admin only)
 */
async function updateUserRole(userId, role) {
    return apiPut(`/admin/users/${userId}/role`, { role });
}

// ============================================
// UI HELPER FUNCTIONS
// ============================================

/**
 * Redirect ke login jika belum login
 */
async function requireLogin() {
    const auth = await checkAuth();
    if (!auth.loggedin) {
        window.location.href = '/login.html';
        return null;
    }
    return auth.user;
}

/**
 * Redirect ke index jika bukan admin
 */
async function requireAdmin() {
    const auth = await checkAuth();
    if (!auth.loggedin || auth.user?.role !== 'admin') {
        window.location.href = '/index.html';
        return null;
    }
    return auth.user;
}

/**
 * Update navbar berdasarkan status login
 */
async function updateNavbar() {
    const auth = await checkAuth();
    const navAuthContainer = document.getElementById('nav-auth-links');

    if (!navAuthContainer) return auth;

    if (auth.loggedin) {
        const displayName = auth.user.fullname || auth.user.username;
        const initial = displayName.charAt(0).toUpperCase();
        const isAdmin = auth.user.role === 'admin';

        navAuthContainer.innerHTML = `
            <div class="relative">
                <button id="profile-dropdown-button" class="flex items-center text-gray-300 hover:text-white font-medium px-2 py-2 md:px-3 md:py-2 rounded-full hover:bg-gray-700 transition-colors border border-gray-600">
                    <div class="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-gray-900 text-xs font-bold">
                        ${initial}
                    </div>
                    <span class="hidden md:inline ml-2 text-sm">${displayName}</span>
                    <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                <div id="profile-menu-click" class="hidden absolute right-0 mt-2 w-48 bg-gray-700 rounded-lg shadow-xl z-50 overflow-hidden transition duration-200 border border-gray-600">
                    <a href="/watchlist.html" class="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-600 md:hidden border-b border-gray-600">Watchlist Saya</a>
                    ${isAdmin ? '<a href="/admin.html" class="block px-4 py-2 text-sm text-yellow-400 hover:bg-gray-600 font-bold border-b border-gray-600">Dashboard Admin</a>' : ''}
                    <a href="/profile.html" class="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-600">Profil Saya</a>
                    <a href="#" onclick="logout(); return false;" class="block px-4 py-2 text-sm text-red-400 hover:bg-gray-600 border-t border-gray-600">Logout</a>
                </div>
            </div>
            <a href="/watchlist.html" class="hidden md:block text-gray-300 hover:text-yellow-400 font-medium transition-colors text-sm">
                <span class="border-b-2 border-transparent hover:border-yellow-400 pb-1">Watchlist</span>
            </a>
        `;

        // Setup dropdown toggle
        setTimeout(() => {
            const profBtn = document.getElementById('profile-dropdown-button');
            const profMenu = document.getElementById('profile-menu-click');
            if (profBtn && profMenu) {
                profBtn.onclick = (e) => {
                    e.stopPropagation();
                    profMenu.classList.toggle('hidden');
                };
                document.addEventListener('click', () => {
                    profMenu.classList.add('hidden');
                });
            }
        }, 100);
    } else {
        navAuthContainer.innerHTML = `
            <a href="/login.html" class="bg-yellow-500 text-gray-900 px-4 py-2 rounded-full font-bold text-sm hover:bg-yellow-400 transition-colors shadow-lg shadow-yellow-500/30">
                Login
            </a>
        `;
    }

    return auth;
}

/**
 * Show toast notification
 */
function showToast(message, isError = false) {
    // Remove existing toast
    const existing = document.getElementById('toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'toast-notification';
    toast.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg z-[100] transition-all transform translate-y-0 ${isError ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
        }`;
    toast.textContent = message;

    document.body.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-4');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
