/**
 * i18n for the customer's redesigned marketing home (homeV2.*).
 * Keys mirror the sections of features/marketing/Home.tsx.
 */
type Deep<T> = { [K in keyof T]: T[K] extends string ? string : Deep<T[K]> }

const en = {
  homeV2: {
    pill: 'Your restaurant menu, live in minutes',
    titleA: 'Digital Menu',
    heroSub: 'Modern templates. Easy customization. A better dining experience.',
    primaryCta: 'Explore Templates',
    secondaryCta: 'Watch the demo',
    scans: 'QR scans',
    live: 'Live editing',
    priceUpdated: 'Price updated just now',
    preview: 'Preview mode',
    scanToOrder: 'Scan to order',
    templatesEyebrow: 'Templates',
    templatesTitle: 'Pick Your Perfect',
    templatesAccent: 'Template',
    templatesDescription: 'Beautiful designs, ready to customize.',
    browseAll: 'Browse All Templates',
    useTemplate: 'Use template',
    previewTemplate: 'Preview',
    templateDetails: {
      genz: { category: 'Restaurant', tagline: 'An app-like pocket menu — pills, search and photo-first rows.', tags: ['Burgers', 'BBQ', 'Mobile'] },
      'aurum-lounge': { category: 'Fine Dining', tagline: 'Dark, gold and made for chef-led menus.', tags: ['Steak', 'Seafood', 'Gold'] },
      kfc: { category: 'Fast Food', tagline: 'Self-order kiosk flow — five screens, basket and rewards.', tags: ['Kiosk', 'Chicken', 'Rewards'] },
    },
    pricingEyebrow: 'Pricing',
    pricingTitle: 'Simple & Transparent',
    pricingAccent: 'Pricing',
    pricingDescription: 'Choose the plan that fits your needs.',
    monthly: 'Monthly',
    perMonth: '/ month',
    forever: 'forever',
    mostLoved: 'Most Popular',
    choosePlan: 'Choose plan',
    startFree: 'Start for free',
    finalCtaTitle: 'Ready to Get Started?',
    finalCtaSub: 'Create your digital menu today.',
    finalCtaButton: 'Start for Free',
    plans: {
      starter: {
        description: 'For the first digital menu of a small kitchen.',
        features: ['1 restaurant website', 'Up to 15 menu items', 'All templates included', 'QR code generator', 'Deployment domain (demo)'],
      },
      professional: {
        description: 'For restaurants that change the menu often.',
        features: ['Unlimited menu items', 'Full design studio', 'QR scan tracking', 'Remove Digital Menu badge', 'Photo gallery & featured dishes', 'Priority template releases'],
      },
      business: {
        description: 'For groups, franchises and multi-location brands.',
        features: ['Everything in Professional', 'Up to 10 restaurant sites', 'Custom subdomain', 'Shared brand kit', 'Team seats', 'Priority support'],
      },
    },
  },
}

const ar: Deep<typeof en> = {
  homeV2: {
    pill: 'منيو مطعمك جاهز في دقائق',
    titleA: 'Digital Menu',
    heroSub: 'قوالب عصرية. تخصيص سهل. تجربة طعام أفضل.',
    primaryCta: 'استكشف القوالب',
    secondaryCta: 'شاهد العرض',
    scans: 'مسح QR',
    live: 'تعديل مباشر',
    priceUpdated: 'تم تحديث السعر الآن',
    preview: 'وضع المعاينة',
    scanToOrder: 'امسح للطلب',
    templatesEyebrow: 'القوالب',
    templatesTitle: 'اختر قالبك',
    templatesAccent: 'المثالي',
    templatesDescription: 'تصاميم جميلة وجاهزة للتخصيص.',
    browseAll: 'تصفّح كل القوالب',
    useTemplate: 'استخدم القالب',
    previewTemplate: 'معاينة',
    templateDetails: {
      genz: { category: 'مطاعم', tagline: 'منيو تطبيقي — أزرار وبحث وصفوف بالصور.', tags: ['برجر', 'شواء', 'جوال'] },
      'aurum-lounge': { category: 'فاخر', tagline: 'داكن وذهبي لقوائم الشيف.', tags: ['لحم', 'مأكولات بحرية', 'ذهبي'] },
      kfc: { category: 'وجبات سريعة', tagline: 'طلب ذاتي كيوسك — خمس شاشات وسلة ومكافآت.', tags: ['كيوسك', 'دجاج', 'مكافآت'] },
    },
    pricingEyebrow: 'الأسعار',
    pricingTitle: 'أسعار بسيطة',
    pricingAccent: 'وواضحة',
    pricingDescription: 'اختر الباقة اللي تناسب احتياجك.',
    monthly: 'شهري',
    perMonth: '/ شهر',
    forever: 'مدى الحياة',
    mostLoved: 'الأكثر طلبًا',
    choosePlan: 'اختر الباقة',
    startFree: 'ابدأ مجانًا',
    finalCtaTitle: 'جاهز تبدأ؟',
    finalCtaSub: 'أنشئ منيوك الرقمي النهارده.',
    finalCtaButton: 'ابدأ مجانًا',
    plans: {
      starter: {
        description: 'لأول منيو رقمي لمطبخ صغير.',
        features: ['موقع مطعم واحد', 'حتى 15 صنفًا', 'كل القوالب مشمولة', 'مولّد QR', 'نطاق تجريبي'],
      },
      professional: {
        description: 'للمطاعم اللي بتغيّر المنيو كتير.',
        features: ['أصناف غير محدودة', 'استوديو تصميم كامل', 'تتبع مسح QR', 'إزالة شعار Digital Menu', 'معرض صور وأطباق مميزة', 'قوالب جديدة أولًا'],
      },
      business: {
        description: 'للمجموعات والفروع والماركات.',
        features: ['كل مزايا Professional', 'حتى 10 مواقع', 'نطاق فرعي مخصص', 'هوية مشتركة للفروع', 'حسابات فريق', 'دعم ذو أولوية'],
      },
    },
  },
}

const ku: Deep<typeof en> = {
  homeV2: {
    pill: 'مێنۆی چێشتخانەکەت بە خێرایی ئامادەیە',
    titleA: 'Digital Menu',
    heroSub: 'قاڵبی مۆدێرن. دەستکاری ئاسان. ئەزموونی خواردنی باشتر.',
    primaryCta: 'قوالب ببینە',
    secondaryCta: 'دیمۆ ببینە',
    scans: 'سکانەکانی QR',
    live: 'دەستکاری ڕاستەوخۆ',
    priceUpdated: 'نرخ تازە نوێکراوە',
    preview: 'دۆخی پێشبینین',
    scanToOrder: 'بسکە بۆ داوا',
    templatesEyebrow: 'قاڵبەکان',
    templatesTitle: 'قاڵبی خۆت',
    templatesAccent: 'هەڵبژێرە',
    templatesDescription: 'دیزاینی جوان و ئامادە بۆ دەستکاری.',
    browseAll: 'هەموو قاڵبەکان ببینە',
    useTemplate: 'قالب بەکاربهێنە',
    previewTemplate: 'پێشبینین',
    templateDetails: {
      genz: { category: 'چێشتخانە', tagline: 'مێنۆی وەک ئەپ — پیل و گەڕان و ڕیزە بە وێنە.', tags: ['برگر', 'برانکش', 'مۆبایل'] },
      'aurum-lounge': { category: 'ئاڵتوونی', tagline: 'تاریک و زێڕین بۆ مێنۆی شێف.', tags: ['گۆشت', 'خواردنی دەریا', 'زێڕ'] },
      kfc: { category: 'خواردنی خێرا', tagline: 'داواکردنی بەخۆڕایی کایۆسک — پێنج شاشە و بەسکەت و پەڕامندی.', tags: ['کایۆسک', 'مریشک', 'پەڕامندی'] },
    },
    pricingEyebrow: 'نرخ',
    pricingTitle: 'نرخی سادە',
    pricingAccent: 'و ڕوون',
    pricingDescription: 'ئەو پلانە هەڵبژێرە کە لەگەڵ پێداویستیەکەت دەگونجێت.',
    monthly: 'مانگانە',
    perMonth: '/ مانگ',
    forever: 'هەتاهەتایە',
    mostLoved: 'زۆرترین داواکراو',
    choosePlan: 'پلان هەڵبژێرە',
    startFree: 'بە خۆڕایی دەست پێ بکە',
    finalCtaTitle: 'ئامادەیت دەست پێ بکەیت؟',
    finalCtaSub: 'مێنۆی دیجیتاڵی خۆت ئەمڕۆ دروست بکە.',
    finalCtaButton: 'بە خۆڕایی دەست پێ بکە',
    plans: {
      starter: {
        description: 'بۆ یەکەم مێنۆی دیجیتالی چێشتخانەی بچووک.',
        features: ['یەک سایتی چێشتخانە', 'تا 15 بابەت', 'هەموو قوالبەکان', 'دروستکەری QR', 'دۆمەینی تاقیکردنەوە'],
      },
      professional: {
        description: 'بۆ ئەو چێشتخانانەی زۆر مێنۆ دەگۆڕن.',
        features: ['بابەتی بێ سنوور', 'ستودیۆی دیزاینی تەواو', 'شوێنکەوتنی QR', 'لابردنی نیشانەی Digital Menu', 'گالەری وێنە', 'قوالبی نوێ پێشتر'],
      },
      business: {
        description: 'بۆ گرووپ و لق و براندەکان.',
        features: ['هەموو تایبەتمەندییەکانی Professional', 'تا 10 سایت', 'دۆمەینی تایبەت', 'ناسنامەی هاوبەش', 'حسابی تیم', 'پشتگیریی لە پێشینە'],
      },
    },
  },
}

export const homeV2 = { en, ar, ku }
