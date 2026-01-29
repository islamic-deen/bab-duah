// الموقع الديني - التطبيق الرئيسي
// بوابة الأدعية والأذكار الإسلامية

// تحميل البيانات عند بدء التطبيق
let allData = null;

async function loadData() {
    try {
        const response = await fetch('js/data.json');
        if (!response.ok) {
            throw new Error('فشل في تحميل البيانات');
        }
        allData = await response.json();
        initializeApp();
    } catch (error) {
        console.error('خطأ في تحميل البيانات:', error);
        showError('حدث خطأ في تحميل البيانات. يرجى تحديث الصفحة.');
    }
}

function initializeApp() {
    // تحديد الصفحة الحالية
    const path = window.location.pathname;
    const page = getPageName(path);
    
    // تهيئة الصفحة المناسبة
    switch(page) {
        case 'index':
        case '':
            initHomePage();
            break;
        case 'section':
            initSectionPage();
            break;
        case 'category':
            initCategoryPage();
            break;
        case 'prayer':
            initPrayerPage();
            break;
        case 'search':
            initSearchPage();
            break;
        default:
            initHomePage();
    }
}

// استخراج اسم الصفحة من المسار
function getPageName(path) {
    const filename = path.split('/').pop();
    if (filename === '' || filename === 'index.html') return 'index';
    if (filename.includes('section')) return 'section';
    if (filename.includes('category')) return 'category';
    if (filename.includes('prayer')) return 'prayer';
    if (filename.includes('search')) return 'search';
    return 'index';
}

// ========================================
// الصفحة الرئيسية
// ========================================
function initHomePage() {
    renderSections();
    renderStats();
}

function renderSections() {
    const container = document.getElementById('sections-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    allData.sections.forEach(section => {
        const categoriesInSection = allData.categories.filter(c => c.section_id === section.id);
        
        const card = document.createElement('div');
        card.className = 'section-card';
        card.innerHTML = `
            <div class="section-header">
                <h3>${section.title}</h3>
                <p>${section.subtitle || ''}</p>
            </div>
            <div class="section-content">
                <ul>
                    ${categoriesInSection.map(cat => `
                        <li>
                            <a href="category.html?section=${section.id}&cat=${cat.id}">
                                ${cat.name}
                                <span class="category-count">${getPrayerCount(cat.id)} دعاء</span>
                                <span class="arrow">→</span>
                            </a>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
        container.appendChild(card);
    });
}

function renderStats() {
    const statsContainer = document.getElementById('stats-container');
    if (!statsContainer) return;
    
    statsContainer.innerHTML = `
        <div class="stat-item">
            <span class="stat-number">${allData.books.length}</span>
            <span class="stat-label">كتب دينية</span>
        </div>
        <div class="stat-item">
            <span class="stat-number">${allData.sections.length}</span>
            <span class="stat-label">أبواب رئيسية</span>
        </div>
        <div class="stat-item">
            <span class="stat-number">${allData.categories.length}</span>
            <span class="stat-label">تصنيفات</span>
        </div>
        <div class="stat-item">
            <span class="stat-number">${allData.prayers.length}</span>
            <span class="stat-label">دعاء وذكر</span>
        </div>
    `;
}

function getPrayerCount(categoryId) {
    return allData.prayers.filter(p => p.category_id === categoryId).length;
}

// ========================================
// صفحة القسم
// ========================================
function initSectionPage() {
    const params = new URLSearchParams(window.location.search);
    const sectionId = parseInt(params.get('id')) || 1;
    
    const section = allData.sections.find(s => s.id === sectionId);
    if (!section) {
        showError('القسم غير موجود');
        return;
    }
    
    // تحديث العنوان والتعداد التشعبي
    document.getElementById('page-title').textContent = section.title;
    document.getElementById('breadcrumb-section').textContent = section.title;
    
    // عرض التصنيفات في هذا القسم
    const container = document.getElementById('categories-container');
    const categoriesInSection = allData.categories.filter(c => c.section_id === sectionId);
    
    container.innerHTML = '';
    
    categoriesInSection.forEach(cat => {
        const prayerCount = getPrayerCount(cat.id);
        const card = document.createElement('div');
        card.className = 'category-card';
        card.onclick = () => window.location.href = `category.html?section=${sectionId}&cat=${cat.id}`;
        card.innerHTML = `
            <h3>${cat.name}</h3>
            <p>${getCategoryDescription(cat.id)}</p>
            <span class="category-count">${prayerCount} دعاء</span>
        `;
        container.appendChild(card);
    });
}

function getCategoryDescription(categoryId) {
    // الحصول على وصف التصنيف من الأدعية الأولى
    const prayers = allData.prayers.filter(p => p.category_id === categoryId);
    if (prayers.length > 0) {
        return prayers[0].subtitle || 'مجموعة من الأدعية المختارة';
    }
    return 'مجموعة من الأدعية المختارة';
}

// ========================================
// صفحة التصنيف
// ========================================
function initCategoryPage() {
    const params = new URLSearchParams(window.location.search);
    const sectionId = parseInt(params.get('section')) || 1;
    const categoryId = parseInt(params.get('cat')) || 1;
    
    const section = allData.sections.find(s => s.id === sectionId);
    const category = allData.categories.find(c => c.id === categoryId);
    
    if (!section || !category) {
        showError('التصنيف غير موجود');
        return;
    }
    
    // تحديث التعداد التشعبي
    document.getElementById('breadcrumb-section').textContent = section.title;
    document.getElementById('breadcrumb-section').href = `section.html?id=${sectionId}`;
    document.getElementById('breadcrumb-category').textContent = category.name;
    document.getElementById('page-title').textContent = category.name;
    
    // عرض الأدعية في هذا التصنيف
    const container = document.getElementById('prayers-container');
    const prayersInCategory = allData.prayers
        .filter(p => p.category_id === categoryId)
        .sort((a, b) => a.sort_order - b.sort_order);
    
    container.innerHTML = '';
    
    if (prayersInCategory.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:var(--text-light);padding:40px;">لا توجد أدعية في هذا التصنيف حالياً</p>';
        return;
    }
    
    prayersInCategory.forEach(prayer => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.onclick = () => window.location.href = `prayer.html?cat=${categoryId}&id=${prayer.id}`;
        card.innerHTML = `
            <h3>${prayer.title}</h3>
            <p>${prayer.subtitle || ''}</p>
        `;
        container.appendChild(card);
    });
}

// ========================================
// صفحة الدعاء التفصيلية
// ========================================
function initPrayerPage() {
    const params = new URLSearchParams(window.location.search);
    const categoryId = parseInt(params.get('cat')) || 1;
    const prayerId = parseInt(params.get('id')) || 1;
    
    const category = allData.categories.find(c => c.id === categoryId);
    const prayer = allData.prayers.find(p => p.id === prayerId);
    const section = category ? allData.sections.find(s => s.id === category.section_id) : null;
    
    if (!prayer) {
        showError('الدعاء غير موجود');
        return;
    }
    
    // تحديث التعداد التشعبي
    if (section) {
        document.getElementById('breadcrumb-section').textContent = section.title;
        document.getElementById('breadcrumb-section').href = `section.html?id=${section.id}`;
    }
    if (category) {
        document.getElementById('breadcrumb-category').textContent = category.name;
        document.getElementById('breadcrumb-category').href = `category.html?section=${category.section_id}&cat=${category.id}`;
    }
    document.getElementById('breadcrumb-prayer').textContent = prayer.title;
    
    // عرض محتوى الدعاء
    document.getElementById('prayer-title').textContent = prayer.title;
    document.getElementById('prayer-subtitle').textContent = prayer.subtitle || '';
    
    // عرض المحتوى بتنسيق HTML
    const contentElement = document.getElementById('prayer-content');
    if (prayer.content) {
        contentElement.innerHTML = prayer.content;
    } else {
        contentElement.innerHTML = `<p>${prayer.content_text || ''}</p>`;
    }
}

// ========================================
// عرض الأخطاء
// ========================================
function showError(message) {
    document.body.innerHTML = `
        <div class="error-message">
            <h2>حدث خطأ</h2>
            <p>${message}</p>
        </div>
    `;
}

// ========================================
// نسخ النص
// ========================================
function copyText() {
    const content = document.getElementById('prayer-content');
    const text = content.innerText || content.textContent;
    
    navigator.clipboard.writeText(text).then(() => {
        showNotification('تم نسخ النص بنجاح');
    }).catch(err => {
        console.error('فشل النسخ:', err);
        showNotification('حدث خطأ أثناء النسخ');
    });
}

function showNotification(message) {
    // إنشاء إشعار مؤقت
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--primary-green);
        color: white;
        padding: 15px 30px;
        border-radius: 10px;
        z-index: 10000;
        animation: fadeIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// إضافة أنيميشن الإشعار
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateX(-50%) translateY(20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(-50%) translateY(0); }
        to { opacity: 0; transform: translateX(-50%) translateY(20px); }
    }
`;
document.head.appendChild(style);

// بدء التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', loadData);
