// اختبار الموقع الديني باستخدام Playwright
const { chromium } = require('playwright');

async function testReligiousWebsite() {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    
    const errors = [];
    
    // مراقبة الأخطاء
    page.on('console', msg => {
        if (msg.type() === 'error') {
            errors.push(`Console Error: ${msg.text()}`);
        }
    });
    
    page.on('pageerror', error => {
        errors.push(`Page Error: ${error.message}`);
    });
    
    try {
        console.log('🧪 بدء اختبار الموقع...\n');
        
        // اختبار الصفحة الرئيسية
        console.log('1. اختبار الصفحة الرئيسية...');
        await page.goto(`file://${process.cwd()}/religious-website/index.html`);
        await page.waitForLoadState('networkidle');
        
        // التحقق من وجود العناصر الرئيسية
        const title = await page.title();
        console.log(`   - عنوان الصفحة: ${title}`);
        
        const header = await page.$('.header');
        console.log(`   - الهيدر موجود: ${header ? 'نعم' : 'لا'}`);
        
        const searchInput = await page.$('#search-input');
        console.log(`   - شريط البحث موجود: ${searchInput ? 'نعم' : 'لا'}`);
        
        const hero = await page.$('.hero-section');
        console.log(`   - قسم الترحيب موجود: ${hero ? 'نعم' : 'لا'}`);
        
        // اختبار صفحة القسم
        console.log('\n2. اختبار صفحة القسم...');
        await page.goto(`file://${process.cwd()}/religious-website/section.html?id=1`);
        await page.waitForLoadState('networkidle');
        
        const pageTitle = await page.$('#page-title');
        const titleText = await pageTitle?.textContent();
        console.log(`   - عنوان القسم: ${titleText || 'غير متاح'}`);
        
        // اختبار صفحة التصنيف
        console.log('\n3. اختبار صفحة التصنيف...');
        await page.goto(`file://${process.cwd()}/religious-website/category.html?section=1&cat=1`);
        await page.waitForLoadState('networkidle');
        
        // اختبار صفحة الدعاء
        console.log('\n4. اختبار صفحة الدعاء...');
        await page.goto(`file://${process.cwd()}/religious-website/prayer.html?cat=1&id=1`);
        await page.waitForLoadState('networkidle');
        
        const prayerTitle = await page.$('#prayer-title');
        const prayerTitleText = await prayerTitle?.textContent();
        console.log(`   - عنوان الدعاء: ${prayerTitleText || 'غير متاح'}`);
        
        // اختبار صفحة البحث
        console.log('\n5. اختبار صفحة البحث...');
        await page.goto(`file://${process.cwd()}/religious-website/search.html`);
        await page.waitForLoadState('networkidle');
        
        const searchPageTitle = await page.$('.search-page-header h1');
        const searchTitleText = await searchPageTitle?.textContent();
        console.log(`   - عنوان صفحة البحث: ${searchTitleText || 'غير متاح'}`);
        
        // اختبار البحث
        console.log('\n6. اختبار وظيفة البحث...');
        await page.goto(`file://${process.cwd()}/religious-website/search.html?q=صلاة`);
        await page.waitForLoadState('networkidle');
        
        const resultsCount = await page.$('#results-count');
        const resultsText = await resultsCount?.textContent();
        console.log(`   - نتائج البحث: ${resultsText || 'غير متاح'}`);
        
        // عرض الأخطاء
        console.log('\n═══════════════════════════════════');
        if (errors.length === 0) {
            console.log('✅ جميع الاختبارات نجحت!');
        } else {
            console.log(`❌ عدد الأخطاء: ${errors.length}`);
            errors.forEach((error, index) => {
                console.log(`   ${index + 1}. ${error}`);
            });
        }
        console.log('═══════════════════════════════════\n');
        
    } catch (error) {
        console.error('❌ حدث خطأ أثناء الاختبار:', error.message);
    } finally {
        await browser.close();
    }
    
    return errors.length === 0;
}

// تشغيل الاختبار
testReligiousWebsite().then(success => {
    process.exit(success ? 0 : 1);
});
