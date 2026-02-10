// config.js

const BASE_URL = "https://edu-api.havirkesht.ir";

// بررسی وضعیت لاگین (برای صفحات داخلی)
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'index.html';
    }
    return token;
}

// تابع خروج
function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

// کنترل باز و بسته شدن سایدبار در موبایل
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    
    if (sidebar.classList.contains('translate-x-full')) {
        sidebar.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
    } else {
        sidebar.classList.add('translate-x-full');
        overlay.classList.add('hidden');
    }
}
