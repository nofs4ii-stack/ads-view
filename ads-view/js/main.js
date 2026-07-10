// ===== المتغيرات العامة =====
let currentPage = 1;
let currentLimit = 12;
let currentDisplay = 'grid';
let currentRegion = 'all';
let currentSearch = '';
let totalPages = 1;
let allAds = [];

// ===== تحميل الصفحة =====
document.addEventListener('DOMContentLoaded', function() {
    // قراءة user_id من الرابط (إذا أرسله البوت)
    const params = getUrlParams();
    if (params.user_id) {
        setUserId(params.user_id);
    }
    
    // استعادة الإعدادات من localStorage
    const savedDisplay = localStorage.getItem('displayMode');
    const savedLimit = localStorage.getItem('itemsPerPage');
    
    if (savedDisplay) {
        currentDisplay = savedDisplay;
        document.getElementById('displayMode').value = savedDisplay;
    }
    if (savedLimit) {
        currentLimit = parseInt(savedLimit);
        document.getElementById('itemsPerPage').value = savedLimit;
    }
    
    // تحميل الإعلانات
    loadAds();
    
    // البحث عند الضغط على Enter
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch();
    });
});

// ===== تحميل الإعلانات =====
async function loadAds(page = 1) {
    const container = document.getElementById('adsContainer');
    container.innerHTML = '';
    for (let i = 0; i < currentLimit; i++) {
        container.innerHTML += '<div class="loading-card"></div>';
    }
    
    try {
        let response;
        if (currentSearch) {
            const ads = await searchAds(currentSearch, currentRegion);
            allAds = ads;
            totalPages = Math.ceil(allAds.length / currentLimit);
        } else {
            response = await fetchAllAds(page, currentLimit);
            allAds = response.ads || [];
            totalPages = Math.ceil((response.total || allAds.length) / currentLimit);
            
            // فلترة حسب المنطقة
            if (currentRegion !== 'all' && !currentSearch) {
                allAds = allAds.filter(ad => ad.region === currentRegion);
                totalPages = Math.ceil(allAds.length / currentLimit);
            }
        }
        
        renderAds(allAds, page);
        renderPagination(page);
        
    } catch (error) {
        console.error('خطأ:', error);
        container.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:40px;color:red;">
                ⚠️ حدث خطأ في تحميل الإعلانات
            </div>
        `;
    }
}

// ===== عرض الإعلانات =====
function renderAds(ads, page) {
    const container = document.getElementById('adsContainer');
    const start = (page - 1) * currentLimit;
    const end = Math.min(start + currentLimit, ads.length);
    const pageAds = ads.slice(start, end);
    
    if (pageAds.length === 0) {
        container.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--gray);">
                <div style="font-size:50px;margin-bottom:15px;">📭</div>
                <h3>لا توجد إعلانات</h3>
                <p>يمكنك نشر إعلانك الجديد الآن!</p>
                <a href="https://nofs4ii-stack.github.io/sa/" target="_blank" class="btn-publish" style="margin-top:15px;display:inline-block;">
                    ➕ نشر إعلان
                </a>
            </div>
        `;
        return;
    }
    
    container.className = `ads-grid ${currentDisplay === 'list' ? 'list-view' : ''}`;
    container.innerHTML = pageAds.map(ad => createAdCard(ad)).join('');
    
    // إضافة مستمعات الأحداث
    document.querySelectorAll('.btn-details').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const adId = this.dataset.id;
            window.location.href = `ad-detail.html?id=${adId}`;
        });
    });
    
    document.querySelectorAll('.btn-favorite').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const adId = this.dataset.id;
            toggleFavoriteHandler(adId, this);
        });
    });
    
    document.querySelectorAll('.ad-card').forEach(card => {
        card.addEventListener('click', function() {
            const adId = this.dataset.id;
            window.location.href = `ad-detail.html?id=${adId}`;
        });
    });
}

// ===== بناء بطاقة إعلان =====
function createAdCard(ad) {
    let photos = [];
    try {
        if (ad.photo_ids) {
            photos = typeof ad.photo_ids === 'string' ? JSON.parse(ad.photo_ids) : ad.photo_ids;
        }
    } catch { photos = []; }
    
    const firstImage = photos.length > 0 ? photos[0] : null;
    const isFavorite = checkFavorite(ad.ad_id);
    
    const statusClass = ad.status === 'approved' ? 'status-approved' : 
                       ad.status === 'pending' ? 'status-pending' : 'status-rejected';
    const statusText = ad.status === 'approved' ? '✅ منشور' : 
                       ad.status === 'pending' ? '⏳ قيد المراجعة' : '❌ مرفوض';
    
    return `
        <div class="ad-card" data-id="${ad.ad_id}">
            ${ad.status !== 'approved' ? `<div class="ad-status ${statusClass}">${statusText}</div>` : ''}
            <div class="ad-image">
                ${firstImage ? `<img src="${firstImage}" alt="${ad.title}" loading="lazy">` : 
                    `<div class="no-image">📷</div>`}
            </div>
            <div class="ad-body">
                <div class="ad-title">${ad.title}</div>
                <div class="ad-meta">
                    <span>📍 ${ad.region || 'غير محدد'}</span>
                    <span>🕐 ${timeAgo(ad.created_at)}</span>
                    <span>👁️ ${ad.views || 0}</span>
                </div>
                <div class="ad-footer">
                    <button class="btn-details" data-id="${ad.ad_id}">🔍 تفاصيل</button>
                    <button class="btn-favorite ${isFavorite ? 'active' : ''}" data-id="${ad.ad_id}">
                        ${isFavorite ? '❤️' : '🤍'}
                    </button>
                </div>
            </div>
        </div>
    `;
}

// ===== الترقيم =====
function renderPagination(page) {
    const pagination = document.getElementById('pagination');
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    const maxVisible = 7;
    let startPage = Math.max(1, page - 3);
    let endPage = Math.min(totalPages, page + 3);
    
    if (endPage - startPage < maxVisible - 1) {
        if (startPage === 1) endPage = Math.min(totalPages, startPage + maxVisible - 1);
        else startPage = Math.max(1, endPage - maxVisible + 1);
    }
    
    if (startPage > 1) {
        html += `<button onclick="goToPage(1)">1</button>`;
        if (startPage > 2) html += `<button disabled>...</button>`;
    }
    
    for (let i = startPage; i <= endPage; i++) {
        html += `<button class="${i === page ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) html += `<button disabled>...</button>`;
        html += `<button onclick="goToPage(${totalPages})">${totalPages}</button>`;
    }
    
    pagination.innerHTML = html;
}

// ===== الانتقال لصفحة =====
function goToPage(page) {
    currentPage = page;
    loadAds(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== البحث =====
function performSearch() {
    currentSearch = document.getElementById('searchInput').value.trim();
    currentRegion = document.getElementById('regionFilter').value;
    currentPage = 1;
    loadAds(1);
}

// ===== تغيير وضع العرض =====
function changeDisplayMode(mode) {
    currentDisplay = mode;
    localStorage.setItem('displayMode', mode);
    loadAds(currentPage);
}

// ===== تغيير عدد الإعلانات =====
function changeItemsPerPage(limit) {
    currentLimit = parseInt(limit);
    localStorage.setItem('itemsPerPage', limit);
    currentPage = 1;
    loadAds(1);
}

// ===== إدارة المفضلة =====
async function toggleFavoriteHandler(adId, btn) {
    const userId = getUserId();
    const isFavorite = btn.classList.contains('active');
    const action = isFavorite ? 'remove' : 'add';
    
    const result = await toggleFavorite(adId, userId, action);
    if (result.success) {
        let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        if (action === 'add') {
            favorites.push(adId);
            btn.textContent = '❤️';
            btn.classList.add('active');
            showToast('✅ تمت الإضافة للمفضلة');
        } else {
            favorites = favorites.filter(id => id !== adId);
            btn.textContent = '🤍';
            btn.classList.remove('active');
            showToast('🗑️ تمت الإزالة من المفضلة');
        }
        localStorage.setItem('favorites', JSON.stringify(favorites));
    } else {
        showToast('⚠️ حدث خطأ، حاول مجدداً', 'error');
    }
}