// الموقع الديني - محرك البحث
// بوابة الأدعية والأذكار الإسلامية

// تهيئة البحث عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    initializeSearch();
});

let searchTimeout = null;
let allSearchResults = [];

function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    
    if (!searchInput || !searchResults) return;
    
    // البحث عند الكتابة
    searchInput.addEventListener('input', function(e) {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            searchResults.classList.remove('active');
            allSearchResults = [];
            return;
        }
        
        // تأخير البحث لتحسين الأداء
        searchTimeout = setTimeout(() => {
            performSearch(query);
        }, 300);
    });
    
    // إخفاء النتائج عند النقر خارجها
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.search-container')) {
            searchResults.classList.remove('active');
        }
    });
    
    // التركيز على حقل البحث
    searchInput.addEventListener('focus', function() {
        if (searchInput.value.trim().length >= 2 && allSearchResults.length > 0) {
            searchResults.classList.add('active');
        }
    });
    
    // البحث عند الضغط على Enter
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const query = searchInput.value.trim();
            if (query.length >= 2) {
                window.location.href = `search.html?q=${encodeURIComponent(query)}`;
            }
        }
    });
}

// تنفيذ البحث
function performSearch(query) {
    if (!allData) {
        console.warn('البيانات لم تُحمَّل بعد');
        return;
    }
    
    const results = [];
    const lowerQuery = query.toLowerCase();
    
    // البحث في الأدعية
    allData.prayers.forEach(prayer => {
        let score = 0;
        const matches = [];
        
        // البحث في العنوان (أعلى权重)
        if (prayer.title && prayer.title.toLowerCase().includes(lowerQuery)) {
            score += 100;
            matches.push({ field: 'title', text: prayer.title });
        }
        
        // البحث في العنوان الفرعي
        if (prayer.subtitle && prayer.subtitle.toLowerCase().includes(lowerQuery)) {
            score += 50;
            matches.push({ field: 'subtitle', text: prayer.subtitle });
        }
        
        // البحث في المحتوى
        if (prayer.content_text && prayer.content_text.toLowerCase().includes(lowerQuery)) {
            score += 30;
            // استخراج جزء من النص المحيط بالكلمة
            const excerpt = extractExcerpt(prayer.content_text, query);
            matches.push({ field: 'content', text: excerpt });
        }
        
        // البحث في العنوان (الرأس)
        if (prayer.header && prayer.header.toLowerCase().includes(lowerQuery)) {
            score += 20;
            matches.push({ field: 'header', text: prayer.header });
        }
        
        if (score > 0) {
            // الحصول على التصنيف
            const category = allData.categories.find(c => c.id === prayer.category_id);
            const section = category ? allData.sections.find(s => s.id === category.section_id) : null;
            
            results.push({
                type: 'prayer',
                id: prayer.id,
                category_id: prayer.category_id,
                title: prayer.title,
                subtitle: prayer.subtitle,
                excerpt: matches.find(m => m.field === 'content')?.text || prayer.subtitle || '',
                category_name: category ? category.name : '',
                section_name: section ? section.title : '',
                score: score
            });
        }
    });
    
    // البحث في التصنيفات
    allData.categories.forEach(category => {
        if (category.name && category.name.toLowerCase().includes(lowerQuery)) {
            const prayerCount = allData.prayers.filter(p => p.category_id === category.id).length;
            const section = allData.sections.find(s => s.id === category.section_id);
            
            results.push({
                type: 'category',
                id: category.id,
                section_id: category.section_id,
                title: category.name,
                subtitle: `${prayerCount} دعاء`,
                excerpt: `تصنيف في ${section ? section.title : 'غير محدد'}`,
                category_name: category.name,
                section_name: section ? section.title : '',
                score: 80
            });
        }
    });
    
    // البحث في الأقسام
    allData.sections.forEach(section => {
        if (section.title && section.title.toLowerCase().includes(lowerQuery)) {
            const categoryCount = allData.categories.filter(c => c.section_id === section.id).length;
            
            results.push({
                type: 'section',
                id: section.id,
                title: section.title,
                subtitle: section.subtitle,
                excerpt: `${categoryCount} تصنيف`,
                category_name: section.title,
                section_name: section.title,
                score: 60
            });
        }
    });
    
    // ترتيب النتائج حسب النقاط
    results.sort((a, b) => b.score - a.score);
    
    // أخذ أول 10 نتائج
    allSearchResults = results.slice(0, 10);
    
    // عرض النتائج
    displaySearchResults(allSearchResults, query);
}

// استخراج مقتطف من النص
function extractExcerpt(text, query, contextLength = 50) {
    const lowerText = text.toLowerCase();
    const index = lowerText.indexOf(query.toLowerCase());
    
    if (index === -1) return text.substring(0, contextLength * 2) + '...';
    
    const start = Math.max(0, index - contextLength);
    const end = Math.min(text.length, index + query.length + contextLength);
    
    let excerpt = text.substring(start, end);
    
    if (start > 0) excerpt = '...' + excerpt;
    if (end < text.length) excerpt = excerpt + '...';
    
    return excerpt;
}

// عرض نتائج البحث
function displaySearchResults(results, query) {
    const searchResults = document.getElementById('search-results');
    if (!searchResults) return;
    
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="no-results">لا توجد نتائج مطابقة</div>';
        searchResults.classList.add('active');
        return;
    }
    
    searchResults.innerHTML = results.map(result => {
        const highlightedTitle = highlightText(result.title, query);
        const highlightedExcerpt = highlightText(result.excerpt, query);
        
        let link = '#';
        if (result.type === 'prayer') {
            link = `prayer.html?cat=${result.category_id}&id=${result.id}`;
        } else if (result.type === 'category') {
            link = `category.html?section=${result.section_id}&cat=${result.id}`;
        } else if (result.type === 'section') {
            link = `section.html?id=${result.id}`;
        }
        
        return `
            <div class="search-result-item" onclick="window.location.href='${link}'">
                <h4>${highlightedTitle}</h4>
                <p>${highlightedExcerpt}</p>
                ${result.type !== 'section' ? `<small style="color:var(--text-light)">${result.category_name || ''}</small>` : ''}
            </div>
        `;
    }).join('');
    
    searchResults.classList.add('active');
}

// تمييز نص البحث
function highlightText(text, query) {
    if (!text || !query) return text || '';
    
    const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
}

// إفلات الأحرف الخاصة في التعبير النمطي
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ========================================
// صفحة البحث الكاملة
// ========================================
function initSearchPage() {
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q') || '';
    
    if (query) {
        document.getElementById('search-input').value = query;
        performFullSearch(query);
    }
}

function performFullSearch(query) {
    if (!allData) return;
    
    const results = [];
    const lowerQuery = query.toLowerCase();
    
    // البحث في الأدعية
    allData.prayers.forEach(prayer => {
        let score = 0;
        let matchFields = [];
        
        if (prayer.title && prayer.title.toLowerCase().includes(lowerQuery)) {
            score += 100;
            matchFields.push('العنوان');
        }
        
        if (prayer.subtitle && prayer.subtitle.toLowerCase().includes(lowerQuery)) {
            score += 50;
            matchFields.push('العنوان الفرعي');
        }
        
        if (prayer.content_text && prayer.content_text.toLowerCase().includes(lowerQuery)) {
            score += 30;
            matchFields.push('المحتوى');
        }
        
        if (prayer.header && prayer.header.toLowerCase().includes(lowerQuery)) {
            score += 20;
            matchFields.push('المصدر');
        }
        
        if (score > 0) {
            const category = allData.categories.find(c => c.id === prayer.category_id);
            const section = category ? allData.sections.find(s => s.id === category.section_id) : null;
            
            results.push({
                type: 'prayer',
                id: prayer.id,
                category_id: prayer.category_id,
                title: prayer.title,
                subtitle: prayer.subtitle,
                content: prayer.content_text,
                excerpt: extractExcerpt(prayer.content_text, query, 80),
                category_name: category ? category.name : '',
                section_name: section ? section.title : '',
                matchFields: matchFields,
                score: score
            });
        }
    });
    
    // ترتيب النتائج
    results.sort((a, b) => b.score - a.score);
    
    // عرض النتائج
    displayFullSearchResults(results, query);
}

function displayFullSearchResults(results, query) {
    const container = document.getElementById('search-results-container');
    const countElement = document.getElementById('results-count');
    
    if (!container) return;
    
    if (countElement) {
        countElement.textContent = `${results.length} نتيجة`;
    }
    
    if (results.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:50px;color:var(--text-light);">
                <h3>لا توجد نتائج</h3>
                <p>لم يتم العثور على نتائج مطابقة لـ "${query}"</p>
                <p>جرّب كلمات مختلفة أو أقل تحديداً</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = results.map(result => {
        const highlightedTitle = highlightText(result.title, query);
        const highlightedExcerpt = highlightText(result.excerpt, query);
        
        return `
            <div class="search-result-card" onclick="window.location.href='prayer.html?cat=${result.category_id}&id=${result.id}'">
                <span class="category-tag">${result.category_name || 'غير مصنف'}</span>
                <h3>${highlightedTitle}</h3>
                <p>${highlightedExcerpt}</p>
                <small style="color:var(--text-light);display:block;margin-top:10px;">
                    تم العثور في: ${result.matchFields.join(', ')}
                </small>
            </div>
        `;
    }).join('');
}

// دالة مساعدة للتنقل المباشر من نتائج البحث
function navigateToPrayer(categoryId, prayerId) {
    window.location.href = `prayer.html?cat=${categoryId}&id=${prayerId}`;
}

function navigateToCategory(sectionId, categoryId) {
    window.location.href = `category.html?section=${sectionId}&cat=${categoryId}`;
}

function navigateToSection(sectionId) {
    window.location.href = `section.html?id=${sectionId}`;
}
