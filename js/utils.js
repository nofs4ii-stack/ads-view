// ===== حساب الوقت المنقضي =====
function timeAgo(dateStr) {
    if (!dateStr) return 'حديث';
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = Math.floor((now - date) / 1000);
        if (diff < 60) return 'منذ لحظات';
        if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
        if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
        if (diff < 604800) return `منذ ${Math.floor(diff / 86400)} يوم`;
        return `منذ ${Math.floor(diff / 604800)} أسبوع`;
    } catch {
        return 'حديث';
    }
}

// ===== اختصار النص =====
function truncateText(text, maxLength = 100) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// ===== الحصول على معرف المستخدم =====
function getUserId() {
    return localStorage.getItem('userId') || 'guest';
}

// ===== حفظ معرف المستخدم =====
function setUserId(userId) {
    if (userId) {
        localStorage.setItem('userId', userId);
    }
}

// ===== الحصول على معلمات الرابط =====
function getUrlParams() {
    const params = {};
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    for (const [key, value] of urlParams) {
        params[key] = value;
    }
    return params;
}

// ===== التحقق من المفضلة =====
function checkFavorite(adId) {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    return favorites.includes(adId);
}

// ===== عرض إشعار =====
function showToast(message, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}