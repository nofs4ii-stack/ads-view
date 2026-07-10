// ===== إعدادات الـ API =====
// ⚠️ غير هذا الرابط عندما تنقل البوت للاستضافة
const API_URL = 'http://100.64.163.6:8000';

// ===== جلب جميع الإعلانات =====
async function fetchAllAds(page = 1, limit = 12) {
    try {
        const response = await fetch(`${API_URL}/api/ads?page=${page}&limit=${limit}`);
        if (!response.ok) throw new Error('فشل في جلب الإعلانات');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('خطأ في جلب الإعلانات:', error);
        return { ads: [], total: 0 };
    }
}

// ===== جلب تفاصيل إعلان =====
async function fetchAdDetails(adId) {
    try {
        const response = await fetch(`${API_URL}/api/ad/${adId}`);
        if (!response.ok) throw new Error('فشل في جلب التفاصيل');
        return await response.json();
    } catch (error) {
        console.error('خطأ في جلب تفاصيل الإعلان:', error);
        return null;
    }
}

// ===== البحث =====
async function searchAds(query, region = 'all') {
    try {
        const url = `${API_URL}/api/search?q=${encodeURIComponent(query)}&region=${region}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('فشل في البحث');
        const data = await response.json();
        return data.ads || [];
    } catch (error) {
        console.error('خطأ في البحث:', error);
        return [];
    }
}

// ===== جلب إعلانات مستخدم =====
async function fetchMyAds(userId) {
    try {
        const response = await fetch(`${API_URL}/api/my-ads?user_id=${userId}`);
        if (!response.ok) throw new Error('فشل في جلب إعلاناتي');
        return await response.json();
    } catch (error) {
        console.error('خطأ في جلب إعلاناتي:', error);
        return [];
    }
}

// ===== إضافة/إزالة مفضلة (محاكاة) =====
// ملاحظة: هذه الوظيفة تستخدم localStorage حالياً
// يمكن تعديلها لترسل طلباً إلى API لاحقاً
async function toggleFavorite(adId, userId, action) {
    // محاكاة نجاح العملية
    return { success: true };
}
