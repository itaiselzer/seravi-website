/* Seravi language + currency switcher
 * ------------------------------------------------------------
 * English (EUR) is the default and lives in the HTML itself.
 * Visitors from Israel (device time zone Asia/Jerusalem, or a Hebrew
 * browser) get Hebrew, right-to-left layout and shekel prices.
 *
 * Override order: ?lang=he / ?lang=en in the URL  >  saved choice
 * (the EN/עב button)  >  automatic detection.
 *
 * Load it in <head> with:  <script src="/i18n.js"></script>
 * Mark translatable elements with data-i18n="key" (innerHTML is replaced),
 * data-i18n-ph="key" (placeholder), data-i18n-title="key" (title),
 * data-i18n-content="key" (meta content).
 */
(function () {
  var STORE_KEY = 'seravi_lang';

  // ---- Stripe checkout links ----------------------------------------
  var LINKS_EUR = {
    monthly:  'https://buy.stripe.com/bJe14n5sI8k58761NR97G03',
    sixmonth: 'https://buy.stripe.com/28E00j2gwfMxevueAD97G05',
    yearly:   'https://buy.stripe.com/3cIbJ19IYcAlgDC64797G04'
  };
  var LINKS_ILS = {
    monthly:  'https://buy.stripe.com/00wdR9g7mcAlevu0JN97G06',
    sixmonth: 'https://buy.stripe.com/28EdR9bR69o9drqfEH97G07',
    yearly:   'https://buy.stripe.com/fZu5kDbR6gQB5YYdwz97G08'
  };

  // amount (smallest unit) -> currency + plan. Must match stripe-webhook.
  var AMOUNTS = {
    500:   { cur: 'EUR', plan: 'monthly',  shown: '€5' },
    2700:  { cur: 'EUR', plan: 'sixmonth', shown: '€27' },
    5000:  { cur: 'EUR', plan: 'yearly',   shown: '€50' },
    1900:  { cur: 'ILS', plan: 'monthly',  shown: '₪19' },
    9900:  { cur: 'ILS', plan: 'sixmonth', shown: '₪99' },
    17900: { cur: 'ILS', plan: 'yearly',   shown: '₪179' }
  };
  var LEGACY_EUR = { monthly: '€5', sixmonth: '€27', yearly: '€50' };

  // Legal pages have their own Hebrew files
  var LEGAL = {
    '/terms.html': '/terms-he.html',
    '/privacy.html': '/privacy-he.html',
    '/medical-disclaimer.html': '/medical-disclaimer-he.html'
  };

  // ---- detection ----------------------------------------------------
  function detect() {
    var q = null;
    try { q = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}
    if (q === 'he' || q === 'en') {
      try { localStorage.setItem(STORE_KEY, q); } catch (e) {}
      return q;
    }
    try {
      var saved = localStorage.getItem(STORE_KEY);
      if (saved === 'he' || saved === 'en') return saved;
    } catch (e) {}
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (tz === 'Asia/Jerusalem' || tz === 'Asia/Tel_Aviv') return 'he';
    var primary = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    if (/^(he|iw)\b/i.test(primary)) return 'he';
    return 'en';
  }

  var lang = detect();
  var isHe = lang === 'he';
  var path = window.location.pathname;

  // Legal pages: jump to the matching language version
  for (var en in LEGAL) {
    if (isHe && path === en) { window.location.replace(LEGAL[en] + window.location.hash); return; }
    if (!isHe && path === LEGAL[en]) { window.location.replace(en + window.location.hash); return; }
  }

  // ---- Hebrew dictionary --------------------------------------------
  var HE = {
    /* shared */
    'common.signout': 'התנתקות',
    'common.loading': 'טוען…',
    'common.pleaseSignIn': 'יש להתחבר',
    'common.backHome': 'חזרה לדף הבית',
    'common.backToSite': '→ חזרה ל-seravi.eu',
    'common.wrong': 'משהו השתבש. נסו שוב.',
    'common.unknownErr': 'שגיאה לא ידועה',

    /* index: meta */
    'idx.metaDesc': 'Seravi הוא אחסון Nightscout מנוהל לאנשים עם סוכרת. מתחברים עם Google או Apple ומקבלים אתר Nightscout פרטי, מאוחסן באירופה, תוך דקות. 30 ימים חינם, ואז מ-₪19 לחודש. ביטול בכל עת.',

    /* index: nav */
    'idx.navHow': 'איך זה עובד',
    'idx.navFeatures': 'יתרונות',
    'idx.navPricing': 'מחירים',
    'idx.navAbout': 'עלינו',
    'idx.signIn': 'התחברות',
    'idx.signUp': 'הרשמה',
    'idx.dashboard': 'ללוח הבקרה ←',
    'idx.hi': 'שלום, {name}',

    /* index: hero */
    'idx.eyebrow': 'ביצירה וניהול נייטסקאוט',
    'idx.h1': '<span class="h1-line">יצירת נייטסקאוט <span class="owl-loop">מאובטח</span>!</span><br><em class="typed" data-words="שירות 24/7.|1-2 דקות הקמה." aria-label="שירות 24/7. 1-2 דקות הקמה.">שירות 24/7.</em>',
    'idx.lead': 'Seravi מייצרת ומנהלת עבורכם חשבון נייטסקאוט מאובטח ואמין תוך <strong style="white-space:nowrap">1-2 דקות!</strong>',
    'idx.lead2': 'נסו עכשיו ל30 ימים חינם ללא התחייבות!',
    'idx.ctaTrial': 'נסו עכשיו!',
    'idx.ctaHow': 'איך זה עובד',
    'idx.re1': '30 ימים חינם',
    'idx.re2': 'מאוחסן באירופה ומאובטח',
    'idx.re3': 'ביטול בכל עת',
    'idx.devNow': '115',
    'idx.devUnit': 'mg/dL &middot; עכשיו',
    'idx.devTrend': 'יציב ←',

    /* index: strip */
    'idx.strip1': '<b>שרתים באירופה</b> — המידע שלכם נשאר באירופה',
    'idx.strip2': '<b>גיבויים אוטומטיים</b> כל כמה שעות',
    'idx.strip3': '<b>תמיד מעודכן</b> לגרסת Nightscout האחרונה',

    /* index: how */
    'idx.howEyebrow': 'שלושה צעדים',
    'idx.howH2': 'מהרשמה לאתר פעיל תוך דקות',
    'idx.howP': 'הורדנו כל שלב מבלבל. אתם מביאים חשבון — אנחנו דואגים לכל השאר.',
    'idx.s1h': 'מתחברים',
    'idx.s1p': 'עם חשבון Google או Apple. בלי להמציא סיסמאות ובלי טפסים מסורבלים.',
    'idx.s2h': 'אנחנו בונים',
    'idx.s2p': 'אתר ה-Nightscout הפרטי שלכם נוצר ומאובטח אוטומטית. אין לכם מה להגדיר.',
    'idx.s3h': 'מחברים ומתחילים',
    'idx.s3p': 'מחברים את החיישן והערכים מתחילים לזרום. מכאן הכול אוטומטי — עדכונים, גיבויים וניטור כלולים.',

    /* index: features */
    'idx.fEyebrow': 'למה Seravi',
    'idx.fH2': 'תמיכה. אבטחה. ניטור.',
    'idx.fP': 'החלקים הטכניים של Nightscout — נעלמו. מקבלים אתר שפשוט עובד, תחת השגחה מסביב לשעון.',
    'idx.f1h': 'הקמה בלי לגעת בכלום',
    'idx.f1p': 'מתחברים עם Google או Apple — וזהו. האתר נבנה, מאובטח ומתוחזק בשבילכם. בלי שרתים, בלי קובצי הגדרות, בלי סיסמאות לנהל.',
    'idx.f2h': 'ניטור כל שעה',
    'idx.f2p': 'המערכות שלנו בודקות את האתר שלכם מסביב לשעון. אם משהו משתבש, אנחנו יודעים לפניכם — ואתם מקבלים מייל, לא הפתעה.',
    'idx.f3h': 'פרטי ומאוחסן באירופה',
    'idx.f3p': 'המידע שלכם נשמר בחוות שרתים באירופה, פרטי ומאובטח. שלכם בלבד — לא משותף ולא נמכר, אף פעם.',
    'idx.f4h': 'גיבויים אוטומטיים',
    'idx.f4p': 'ההיסטוריה שלכם מגובה אוטומטית — הגנה מפני אובדן הנתונים שפוגע באחסון חינמי ובאחסון עצמי.',
    'idx.f5h': 'תמיד מעודכן',
    'idx.f5p': 'אנחנו מעדכנים את ה-Nightscout שלכם לגרסה האחרונה, כך שלא תישארו מאחור.',
    'idx.f6h': 'תמיכה אנושית, בעברית',
    'idx.f6p': 'נתקעתם בחיבור החיישן? אדם אמיתי שמכיר טכנולוגיות סוכרת עונה לכם, בעברית — לא בוט.',

    /* index: pricing */
    'idx.pEyebrow': 'מחיר פשוט',
    'idx.pH2': '30 ימים חינם. מחיר הוגן אחד אחר כך.',
    'idx.pP': 'אין חיוב בתקופת הניסיון. ביטול בכל עת. בוחרים איך לשלם כשמוכנים.',
    'idx.planMonthly': 'חודשי',
    'idx.planYearly': 'שנתי',
    'idx.planSix': 'חצי שנתי',
    'idx.priceMonthly': '₪19<small> לחודש</small>',
    'idx.priceYearly': '₪179<small> לשנה</small>',
    'idx.priceSix': '₪99<small> ל-6 חודשים</small>',
    'idx.moYearly': '= ₪14.92 לחודש',
    'idx.moSix': '= ₪16.50 לחודש',
    'idx.perMonthly': '30 ימים חינם, ואז חיוב חודשי',
    'idx.perYearly': '30 ימים חינם, ואז חיוב פעם בשנה',
    'idx.perSix': '30 ימים חינם, ואז חיוב פעמיים בשנה',
    'idx.bestValue': 'הכי משתלם',
    'idx.li1': 'אתר Nightscout פרטי משלכם',
    'idx.li2': 'אחסון וגיבויים באירופה',
    'idx.li3': 'ניטור והתראות כל שעה',
    'idx.li4': 'עדכונים אוטומטיים',
    'idx.li5': 'תמיכה אנושית בעברית',
    'idx.liY1': 'כל מה שבמסלול החודשי',
    'idx.liY2': 'חיסכון של כ-21% לעומת חודשי',
    'idx.liY3': 'תמיכה בעדיפות',
    'idx.liY4': 'מחיר נעול',
    'idx.startTrial': 'להתחיל ניסיון חינם',
    'idx.startTrialArrow': 'להתחיל ניסיון חינם ←',

    /* index: about */
    'idx.aEyebrow': 'ההבטחה שלנו',
    'idx.aH2': 'נבנה בשביל אנשים, לא בשביל מהנדסים',
    'idx.aP1': 'Nightscout היא תוכנה שמשנה חיים — אבל ההקמה שלה תמיד דרשה יותר מדי מהאנשים שהכי צריכים אותה. שרתים, סודות, מסלולים חינמיים שנשברים, אינסוף שרשורים בפורומים.',
    'idx.aP2': 'Seravi קיימת כדי שכל זה ייעלם. אנחנו מטפלים בחלקים הקשים, ואתם מתמקדים במה שחשוב: לראות את הערכים, לשתף אותם עם מי שאתם סומכים עליו, ולהמשיך בשגרה.',
    'idx.aP3': 'מאוחסן באירופה, פרטיות במקום הראשון, ומתוכנן להיות הדרך הקלה ביותר להפעיל Nightscout — להורים, לבני זוג ולכל מי שחי עם סוכרת.',
    'idx.aQuote': '„הדבר האחרון שאתם צריכים זה עוד פרויקט טכני.”',
    'idx.aQuoteP': 'האמונה הזו מכתיבה כל החלטה שלנו. אם אפשר לוותר על שלב — מוותרים. אם משהו יכול להיות אוטומטי — הוא אוטומטי. Seravi היא מה שאחסון Nightscout היה צריך להיות מההתחלה — רגוע, אמין ולא מפריע.',

    /* index: final + footer */
    'idx.finalH2': 'מוכנים כשאתם מוכנים.',
    'idx.finalP': 'נסו את Seravi חינם ל-30 יום. אין חיוב בתקופת הניסיון — ביטול בכל עת, בלי שאלות.',
    'idx.footTag': 'Nightscout קל ומאוחסן באירופה, לכל מי שחי עם סוכרת.',
    'idx.footProduct': 'מוצר',
    'idx.footCompany': 'חברה',
    'idx.footLegal': 'מידע משפטי',
    'idx.footStatus': 'סטטוס',
    'idx.footContact': 'צור קשר',
    'idx.footSupport': 'תמיכה',
    'idx.footPrivacy': 'פרטיות',
    'idx.footTerms': 'תנאי שימוש',
    'idx.footMedical': 'הצהרה רפואית',
    'idx.footCopy': '© 2026 Seravi. ללא קשר ל-Nightscout Foundation.',
    /* index: FAQ + guides */
    'idx.title': 'Seravi | יצירה וניהול נייטסקאוט',
    'idx.navGuides': 'מדריכים',
    'idx.navContact': 'צרו קשר',
    'idx.footGuides': 'מדריכים',
    'idx.footAllGuides': 'כל המדריכים ←',
    'idx.faqEyebrow': 'שאלות',
    'idx.faqH2': 'כל מה שרציתם לדעת על אחסון Nightscout',
    'idx.faqq1': "מה זה Seravi?",
    'idx.faqq1a': "Seravi הוא שירות אחסון מנוהל לתוכנת הקוד הפתוח Nightscout. אנחנו מקימים ומפעילים עבורכם אתר Nightscout פרטי, כך שלא תצטרכו להגדיר שרתים או לנהל אחסון בעצמכם.",
    'idx.faqq2': "מה זה Nightscout?",
    'idx.faqq2a': "Nightscout היא תוכנת קוד פתוח שמאפשרת לאנשים עם סוכרת לראות ולשתף את נתוני החיישן (CGM) בזמן אמת — בטלפון, בשעון או בכל דפדפן. היא מפותחת על ידי קהילת Nightscout; ל-Seravi אין קשר ל-Nightscout Foundation.",
    'idx.faqq3': "אילו אפליקציות עובדות עם האתר שלי?",
    'idx.faqq3a': "Seravi מריצה Nightscout סטנדרטי, ולכן היא עובדת עם אפליקציות ההעלאה והמעקב המוכרות — למשל Loop, Trio, AndroidAPS ו-xDrip+, ואפליקציות מעקב כמו Nightguard ו-LoopFollow. <a href=\"/guides/\">מדריכי ההתקנה</a> שלנו (באנגלית) מסבירים את הנפוצות שבהן.",
    'idx.faqq4': "אפשר להעביר אתר Nightscout קיים ל-Seravi?",
    'idx.faqq4a': "כן. כלי ההעברה המובנה מעתיק את ערכי הסוכר, הטיפולים, הפרופיל ונתוני המכשיר מאתר ה-Nightscout הנוכחי שלכם. האתר הישן נשאר כמו שהוא.",
    'idx.faqq5': "איפה הנתונים שלי מאוחסנים?",
    'idx.faqq5a': "באיחוד האירופי, במרכזי נתונים בגרמניה, עם גיבויים אוטומטיים. האתר שלכם פרטי וגלוי רק לכם ולמי שתשתפו איתו.",
    'idx.faqq6': "כמה זה עולה?",
    'idx.faqq6a': "₪19 לחודש, ₪99 ל-6 חודשים או ₪179 לשנה — אחרי 30 ימי ניסיון ללא חיוב.",
    'idx.faqq7': "אפשר לבטל בכל עת?",
    'idx.faqq7a': "כן. אפשר לבטל בכל רגע דרך פורטל החיובים בלוח הבקרה. האתר נשאר פעיל עד סוף התקופה ששילמתם עליה.",
    'idx.faqq8': "האם Seravi היא מכשיר רפואי?",
    'idx.faqq8a': "לא. Seravi מספקת אחסון בלבד. היא אינה מכשיר רפואי ואין להשתמש בה לקבלת החלטות אבחון או טיפול. תמיד פעלו לפי הנחיות הצוות המטפל.",
    'idx.footMade': 'נבנה באכפתיות · מאוחסן באירופה 🇪🇺',

    /* index: sign-in modal */
    'idx.mH3': 'התחילו 30 ימי ניסיון חינם',
    'idx.mP': 'התחברו כדי להתחיל. אין חיוב בתקופת הניסיון — ביטול בכל עת.',
    'idx.mGoogle': 'המשך עם Google',
    'idx.mApple': 'המשך עם Apple',
    'idx.mLegal': 'בהמשך אתם מסכימים ל<a href="/terms-he.html" style="color:var(--teal);text-decoration:underline">תנאי השימוש</a> ול<a href="/privacy-he.html" style="color:var(--teal);text-decoration:underline">מדיניות הפרטיות</a>. ביטול בכל עת.',
    'idx.signInErr': 'ההתחברות עדיין לא מוכנה: ',
    'idx.lastUsed': 'בשימוש אחרון',

    /* dashboard */
    'db.title': 'לוח הבקרה שלכם ב-Seravi',
    'db.loading': 'טוען את לוח הבקרה…',
    'db.gateP': 'כדי לראות את לוח הבקרה צריך להתחבר.',
    'db.welcome': 'ברוכים הבאים 👋',
    'db.welcomeName': 'ברוכים הבאים, {name} 👋',
    'db.back': 'חזרה לעמוד הראשי',
    'db.siteH3': 'אתר ה-Nightscout שלכם',
    'db.siteMuted': 'זה אתר ה-Nightscout הפרטי שלכם.',
    'db.preparing': 'מכינים את האתר… זה יכול לקחת כמה דקות.',
    'db.live': 'פעיל',
    'db.suspended': 'האתר מושהה',
    'db.yourSite': 'האתר שלכם',
    'db.apiSecret': 'API secret',
    'db.changeSecret': 'שינוי API secret',
    'db.min12': 'לפחות 12 תווים',
    'db.save': 'שמירה',
    'db.cancel': 'ביטול',
    'db.units': 'יחידות תצוגה',
    'db.advanced': 'הגדרות מתקדמות',
    'db.loopTitle': 'שליטה מרחוק ב-Loop',
    'db.loopSub': 'שליחת פקודות מרחוק מ-Nightscout לאפליקציית Loop באייפון.',
    'db.migTitle': 'מעבר מ-Nightscout אחר',
    'db.migSub': 'העברת ההיסטוריה מאתר Nightscout קיים.',
    'db.off': 'כבוי',
    'db.on': 'פעיל',
    'db.downMsg': '<strong>המנוי שלכם אינו פעיל.</strong> אתר ה-Nightscout שלכם הושהה וכרגע אינו זמין. המידע שלכם שמור — ברגע שתחדשו את המנוי למטה, האתר יחזור לפעול תוך דקה-שתיים.',
    'db.loopWarn': '<strong>למשתמשי Loop:</strong> כך אפשר לשלוח פקודות ו-overrides מרחוק מ-Nightscout לאפליקציית Loop באייפון. תצטרכו <strong>מפתח APNS</strong> מחשבון ה-Apple Developer — אותו חשבון שבו בניתם את Loop. השמירה מפעילה מחדש את האתר (1–3 דקות).',
    'db.apnsLabel': 'מפתח APNS (התוכן של קובץ ה-‎.p8)',
    'db.apnsPh': '-----BEGIN PRIVATE KEY-----\n(הדביקו כאן את כל הקובץ)\n-----END PRIVATE KEY-----',
    'db.apnsHint': 'פתחו את קובץ ה-‎.p8 שהורדתם מאפל בכל עורך טקסט והדביקו הכול, כולל שורות ה-BEGIN וה-END.',
    'db.keyIdLabel': 'Key ID',
    'db.keyIdPh': 'לדוגמה ABC123DEFG',
    'db.keyIdHint': '10 תווים, מופיע ליד המפתח בפורטל ה-Apple Developer (וגם בשם הקובץ: AuthKey_<b>ABC123DEFG</b>.p8).',
    'db.teamIdLabel': 'Team ID',
    'db.teamIdPh': 'לדוגמה A1B2C3D4E5',
    'db.teamIdHint': '10 תווים, מופיע בפינה העליונה של חשבון ה-Apple Developer (Membership details).',
    'db.howInstalled': 'איך התקנתם את Loop?',
    'db.envProdT': 'TestFlight / Browser Build',
    'db.envProdS': 'נבנה עם GitHub, הותקן דרך TestFlight',
    'db.envDevT': 'Xcode במחשב Mac',
    'db.envDevS': 'נבנה והותקן עם כבל',
    'db.loopEnable': 'הפעלת שליטה מרחוק ב-Loop',
    'db.loopEnabling': 'מפעיל…',
    'db.loopEnabledP': 'השליטה מרחוק ב-Loop <strong style="color:var(--teal)">פעילה</strong> באתר שלכם.',
    'db.loopUpdate': 'עדכון הגדרות',
    'db.loopDisable': 'כיבוי',
    'db.loopDisabling': 'מכבה…',
    'db.close': 'סגירה',
    'db.planH3': 'בחרו מסלול',
    'db.planLastH3': 'שלב אחרון: מתחילים את תקופת הניסיון',
    'db.planLastMuted': 'הכתובת {site} שמורה לכם. בחרו מסלול כדי להתחיל 30 ימים חינם, ומיד אחר כך נבנה את האתר.',
    'db.confirming': 'מאשרים את פרטי התשלום…',
    'db.changeAddr': 'שינוי כתובת',
    'db.planMuted': 'מתחילים עם 30 ימים חינם. אפשר לבטל בכל שלב בתקופת הניסיון — בלי חיוב.',
    'db.planMonthly': 'חודשי',
    'db.planYearly': 'שנתי',
    'db.planSix': 'חצי שנתי',
    'db.ppMonthly': '₪19',
    'db.ppYearly': '₪179',
    'db.ppSix': '₪99',
    'db.perMonthly': 'לחודש, אחרי הניסיון',
    'db.perYearly': 'לשנה, אחרי הניסיון',
    'db.perSix': 'כל 6 חודשים, אחרי הניסיון',
    'db.moYearly': '= ₪14.92 לחודש',
    'db.moSix': '= ₪16.50 לחודש',
    'db.contact': 'צרו קשר',
    'db.goTrial': 'להתחיל ניסיון חינם',
    'db.bestValue': 'הכי משתלם',
    'db.account': 'חשבון',
    'db.signedInAs': 'מחובר/ת בתור',
    'db.billing': 'חיוב',
    'db.billingMuted': 'המנוי הנוכחי שלכם.',
    'db.plan': 'מסלול',
    'db.price': 'מחיר',
    'db.status': 'סטטוס',
    'db.planSettings': 'הגדרות מסלול',
    'db.reactivate': 'חידוש מנוי',
    'db.opening': 'פותח…',
    'db.lblMonthly': 'חודשי',
    'db.lblSix': 'חצי שנתי',
    'db.lblYearly': 'שנתי',
    'db.lblUnknown': 'מסלול פעיל',
    'db.stActive': 'פעיל',
    'db.stPastDue': 'תשלום באיחור',
    'db.stCanceled': 'בוטל',
    'db.siteSuspendedMuted': 'האתר שלכם מושהה כרגע.',
    'db.siteReadyMuted': 'אתר ה-Nightscout הפרטי שלכם מוכן.',
    'db.buildingMuted': 'אנחנו בונים את האתר שלכם עכשיו.',
    'db.secretTooShort': 'ה-API secret צריך לפחות 12 תווים ({n}/12).',
    'db.secretConfirm': 'לשנות את ה-API secret? האתר יופעל מחדש (1–3 דקות) והאפליקציה שמעלה את נתוני החיישן תפסיק לעבוד עד שתעדכנו גם בה את ה-secret.',
    'db.secretOk': '✓ ה-secret עודכן. האתר מופעל מחדש (1–3 דקות) — עדכנו אותו גם באפליקציית ההעלאה.',
    'db.couldNotUpdate': 'לא הצלחנו לעדכן: ',
    'db.unitsConfirm': 'לשנות את יחידות התצוגה ל-{label}? האתר יופעל מחדש (1–3 דקות).',
    'db.unitsOk': '✓ היחידות שונו ל-{label}. האתר מופעל מחדש (1–3 דקות). אם הדפדפן שלכם כבר ביקר באתר, ייתכן שתצטרכו להחליף יחידות פעם אחת גם בתפריט ההגדרות ☰ של האתר.',
    'db.unitsFail': 'לא הצלחנו לשנות יחידות: ',
    'db.loopDetail': 'Key ID: {key} · Team ID: {team} · {env}',
    'db.envXcode': 'בנייה ב-Xcode',
    'db.envTF': 'TestFlight / Browser Build',
    'db.loopDisableConfirm': 'לכבות את השליטה מרחוק ב-Loop? פקודות מרחוק מ-Nightscout יפסיקו לעבוד. האתר יופעל מחדש (1–3 דקות).',
    'db.loopDisabledOk': '✓ השליטה מרחוק ב-Loop כובתה. האתר מופעל מחדש (1–3 דקות).',
    'db.loopDisableFail': 'לא הצלחנו לכבות: ',
    'db.loopNeedKey': 'הדביקו את כל התוכן של קובץ המפתח ‎.p8 (כולל שורות ה-BEGIN/END).',
    'db.loopBadKeyId': 'ה-Key ID צריך להיות בדיוק 10 אותיות/ספרות.',
    'db.loopBadTeamId': 'ה-Team ID צריך להיות בדיוק 10 אותיות/ספרות.',
    'db.loopNeedEnv': 'בחרו איך התקנתם את Loop.',
    'db.loopEnableConfirm': 'להפעיל שליטה מרחוק ב-Loop? האתר יופעל מחדש (1–3 דקות).',
    'db.loopEnabledOk': '✓ השליטה מרחוק ב-Loop הופעלה. האתר מופעל מחדש (1–3 דקות) — אחרי זה, פקודות מרחוק מ-Nightscout אמורות להגיע לאפליקציית Loop.',
    'db.loopEnableFail': 'לא הצלחנו להפעיל: ',
    'db.portalFail': 'לא הצלחנו לפתוח את פורטל החיוב: ',
    'db.portalWrong': 'משהו השתבש בפתיחת החיוב.',

    /* setup */
    'su.title': 'הקמת האתר שלכם — Seravi',
    'su.gateP': 'כדי להקים את האתר צריך להתחבר.',
    'su.step': 'שלב 1 מתוך 2',
    'su.h1': 'הקמת אתר ה-Nightscout שלכם',
    'su.lead': 'בחרו כתובת וסיסמת API לאתר. בשלב הבא מתחילים את תקופת הניסיון, ואז אנחנו בונים לכם את האתר הפרטי.',
    'su.phoneLabel': 'מספר טלפון',
    'su.checkFailed': 'לא הצלחנו לבדוק את הכתובת. נסו שוב בעוד רגע.',
    'su.yours': '✓ זו הכתובת הנוכחית שלכם',
    'su.badAddr': 'בחרו קודם כתובת לאתר (לפחות 3 אותיות או ספרות).',
    'su.prefixPick': 'קידומת',
    'su.prefixAria': 'קידומת מדינה',
    'su.optional': '(לא חובה)',
    'su.phonePh': '50-123-4567',
    'su.phoneHint': 'בחרו קידומת מדינה והזינו את המספר כדי לקבל הודעת ברוכים הבאים בוואטסאפ. בהוספת המספר אתם מסכימים ש-Seravi תשלח לכם שם הודעות על האתר שלכם. אפשר להשאיר ריק.',
    'su.phoneBad': 'המספר נראה לא שלם. בדקו את הקידומת ואת המספר.',
    'su.userLabel': 'בחרו כתובת לאתר',
    'su.userPh': 'yourname',
    'su.userHint': 'אותיות באנגלית קטנות, ספרות ומקפים בלבד. זו תהיה כתובת האתר שלכם.',
    'su.secretLabel': 'ה-API secret שלכם',
    'su.secretPh': 'לפחות 12 תווים',
    'su.generate': 'יצירה',
    'su.secretHint': 'הוא מגן על האתר שלכם. שמרו אותו בסוד — תשתמשו בו כדי לחבר את החיישן. עוברים מ-Nightscout קיים? הזינו את ה-secret הנוכחי כדי שאפליקציית ההעלאה תמשיך לעבוד.',
    'su.create': 'המשך',
    'su.creating': 'שומר…',
    'su.tooShort': 'קצר מדי (לפחות 3 תווים).',
    'su.reserved': 'השם הזה שמור — בחרו שם אחר.',
    'su.checking': 'בודק זמינות…',
    'su.taken': 'מצטערים, הכתובת הזו תפוסה.',
    'su.available': '✓ {addr} פנויה',
    'su.needs12': 'צריך לפחות 12 תווים ({n}/12).',
    'su.looksGood': '✓ נראה טוב',
    'su.dup': 'הכתובת הזו נתפסה הרגע, או שכבר הקמתם אתר. נסו שם אחר.',
    'su.wrongMsg': 'משהו השתבש: ',

    /* welcome */
    'wl.title': 'ברוכים הבאים ל-Seravi',
    'wl.gateP': 'כדי לראות את העמוד הזה צריך להתחבר.',
    'wl.step': 'ברוכים הבאים',
    'wl.h1': 'הכול מוכן 🎉',
    'wl.h1Name': 'הכול מוכן, {name} 🎉',
    'wl.lead': 'אנחנו מכינים את האתר שלכם ב-Seravi. בינתיים, בחרו מה הלאה.',
    'wl.building': 'בונים את האתר…',
    'wl.pendingText': 'זה לוקח בערך 1–2 דקות. אפשר לבחור מה לעשות הלאה בזמן שאנחנו מקימים אותו.',
    'wl.live': '✓ האתר שלכם פעיל בכתובת <strong id="liveUrl"></strong>',
    'wl.freshH': 'להתחיל מאפס',
    'wl.freshP': 'עוברים ללוח הבקרה ומתחילים להשתמש באתר ה-Nightscout החדש מיד.',
    'wl.freshGo': 'קחו אותי לשם ←',
    'wl.migH': 'להעביר את הנתונים שלי',
    'wl.migP': 'מעבירים את ההיסטוריה מאתר Nightscout קיים כדי לא להתחיל מאפס.',
    'wl.migGo': 'להעביר עכשיו ←',
    'wl.skip': 'אפשר לעשות את זה גם אחר כך מ<a href="/dashboard.html">לוח הבקרה</a>.',

    /* migrate */
    'mg.title': 'מעבר מ-Nightscout אחר — Seravi',
    'mg.gateP': 'כדי להעביר נתונים צריך להתחבר.',
    'mg.back': 'חזרה ללוח הבקרה',
    'mg.h1': 'מעבר מ-Nightscout אחר',
    'mg.lead': 'נעתיק את ההיסטוריה שלכם (ערכים, טיפולים, פרופיל, סטטוס מכשירים) מאתר ה-Nightscout הנוכחי לאתר החדש ב-Seravi. האתר הנוכחי לא ישתנה.',
    'mg.warn': '<strong>השאירו את הלשונית פתוחה</strong> בזמן ההעברה. סגירה תעצור את התהליך — אפשר לחזור ולהמשיך אחר כך.',
    'mg.urlLabel': 'כתובת ה-Nightscout הנוכחי',
    'mg.urlHint': 'הכתובת המלאה של אתר ה-Nightscout הקיים, כולל https://',
    'mg.secLabel': 'ה-API secret של הכתובת שלמעלה',
    'mg.secPh': 'ה-API secret של האתר הקיים',
    'mg.secHint': 'זה ה-secret שבו אתם משתמשים כדי להעלות נתונים לאתר ההוא. אנחנו לא שומרים אותו.',
    'mg.rangeLabel': 'כמה נתונים להעביר?',
    'mg.rAll': 'את כל הנתונים',
    'mg.r730': 'השנתיים האחרונות',
    'mg.r365': 'השנה האחרונה',
    'mg.r180': 'חצי השנה האחרונה',
    'mg.r90': '3 החודשים האחרונים',
    'mg.rangeHint': 'פחות נתונים = העברה מהירה יותר. תמיד אפשר להעביר עוד אחר כך.',
    'mg.start': 'להתחיל העברה',
    'mg.starting': 'מתחיל…',
    'mg.inProgress': 'ההעברה בעיצומה',
    'mg.kProfile': 'פרופיל',
    'mg.kEntries': 'ערכים (מדידות סוכר)',
    'mg.kTreatments': 'טיפולים',
    'mg.kDevice': 'סטטוס מכשירים',
    'mg.waiting': 'ממתין…',
    'mg.fetching': 'מוריד…',
    'mg.uploading': 'מעלה…',
    'mg.noneSkipped': 'לא נמצא (דילגנו)',
    'mg.profileDone': 'הושלם — פרופיל אחד',
    'mg.profileExisting': 'דילגנו (יש כבר פרופיל בשימוש)',
    'mg.skipped': 'דילגנו',
    'mg.startingS': 'מתחיל…',
    'mg.fetchDay': 'מוריד יום {n}…',
    'mg.fetchWeek': 'מוריד שבוע {n}…',
    'mg.uploadingN': 'מעלה {n}…',
    'mg.noneFound': 'לא נמצא',
    'mg.uploaded': '{n} הועלו',
    'mg.failed': ' ({n} נכשלו)',
    'mg.finished': '<strong>✓ ההעברה הסתיימה.</strong><br>ערכים: {e} &middot; טיפולים: {t} &middot; סטטוס מכשירים: {d} &middot; פרופיל: {p}<br>',
    'mg.yes': 'כן',
    'mg.skippedWord': 'דילגנו',
    'mg.openSite': 'לפתוח את האתר שלכם ב-Seravi ←',
    'mg.needHttps': 'יש לכלול https:// בכתובת.',
    'mg.needSecret': 'הזינו את ה-API secret של האתר הנוכחי.',
    'mg.notReady': 'האתר שלכם ב-Seravi עוד לא מוכן. נסו שוב בעוד דקה.',
    'mg.notActive': 'האתר שלכם ב-Seravi עוד לא פעיל. חכו שיהיה פעיל (בדקו בלוח הבקרה) לפני ההעברה.',
    'mg.loadFail': 'לא הצלחנו לטעון את פרטי האתר: ',
    'mg.err': 'שגיאה בהעברה: ',

    /* status */
    'st.title': 'סטטוס השירות — Seravi',
    'st.checkingBadge': 'בודק…',
    'st.checkingH1': 'בודקים את סטטוס השירות…',
    'st.checkingSub': 'רגע אחד — מביאים את נתוני הניטור העדכניים.',
    'st.mTotal': 'אתרי לקוחות',
    'st.mUp': 'פעילים עכשיו',
    'st.mInterval': 'תדירות בדיקה',
    'st.howH2': 'איך עובד הניטור של Seravi',
    'st.howP1': 'כל אתר של לקוח Seravi נבדק אוטומטית כל שעה על ידי מערכת הניטור שלנו, שרצה על תשתית נפרדת מהאתרים עצמם.',
    'st.howP2': 'אם אתר הופך ללא זמין, הבעלים מקבלים מייל מיד, הצוות שלנו מקבל התראה באותו רגע, ומייל אישור נשלח ברגע שהאתר חוזר לפעול. אין צורך לדווח על תקלה — אנחנו כבר יודעים.',
    'st.howP3': 'שאלות? כתבו ל-<a href="mailto:support@seravi.eu" style="color:var(--teal);text-decoration:underline">support@seravi.eu</a> — אדם אמיתי עונה.',
    'st.lastCheck': 'בדיקה אחרונה: ',
    'st.okBadge': 'כל המערכות תקינות',
    'st.okH1': 'כל המערכות תקינות',
    'st.okSub': 'כל אתרי הלקוחות פעילים ומגיבים כרגיל.',
    'st.partBadge': 'שיבוש חלקי',
    'st.partH1': 'חלק מהאתרים חווים תקלות',
    'st.partSub': 'אנחנו מודעים לכך ועובדים על זה. הלקוחות שנפגעו קיבלו הודעה במייל.',
    'st.badBadge': 'שיבוש בשירות',
    'st.badH1': 'יש שיבוש בשירות',
    'st.badSub': 'הצוות שלנו קיבל התראה ועובד על החזרת השירות. הלקוחות שנפגעו קיבלו הודעה במייל.',
    'st.naBadge': 'הסטטוס לא זמין',
    'st.naH1': 'מידע על הסטטוס לא זמין',
    'st.naSub': 'לא הצלחנו לטעון כרגע נתוני סטטוס. זה לא בהכרח אומר שהאתרים למטה. אם האתר שלכם לא זמין, כתבו ל-support@seravi.eu.'
  };

  // ---- helpers ------------------------------------------------------
  function fill(str, vars) {
    if (!vars) return str;
    return str.replace(/\{(\w+)\}/g, function (m, k) { return (k in vars) ? vars[k] : m; });
  }
  // t('key', 'English fallback', {vars})
  function t(key, en, vars) {
    var s = (isHe && HE[key] !== undefined) ? HE[key] : en;
    return fill(s, vars);
  }

  var PERIOD = {
    en: { monthly: '/ month', sixmonth: '/ 6 months', yearly: '/ year' },
    he: { monthly: 'לחודש', sixmonth: 'ל-6 חודשים', yearly: 'לשנה' }
  };
  function priceLabel(amount, plan) {
    var a = AMOUNTS[amount];
    var p = a ? a.plan : plan;
    var shown = a ? a.shown : LEGACY_EUR[plan];
    if (!shown || !p) return '—';
    return shown + ' ' + PERIOD[isHe ? 'he' : 'en'][p];
  }
  function currencyForAmount(amount) {
    var a = AMOUNTS[amount];
    return a ? a.cur : (isHe ? 'ILS' : 'EUR');
  }
  function valueForAmount(amount, plan) {
    if (AMOUNTS[amount]) return amount / 100;
    var fallback = isHe ? { monthly: 19, sixmonth: 99, yearly: 179 } : { monthly: 5, sixmonth: 27, yearly: 50 };
    return fallback[plan] || fallback.monthly;
  }

  window.SERAVI = {
    lang: lang,
    isHe: isHe,
    locale: isHe ? 'he-IL' : undefined,
    currency: isHe ? 'ILS' : 'EUR',
    links: isHe ? LINKS_ILS : LINKS_EUR,
    t: t,
    priceLabel: priceLabel,
    currencyForAmount: currencyForAmount,
    valueForAmount: valueForAmount,
    apply: function () { applyPage(); },
    setLang: function (l) {
      try { localStorage.setItem(STORE_KEY, l); } catch (e) {}
      // drop ?lang= so the saved choice wins
      var url = window.location.pathname + window.location.hash;
      for (var en in LEGAL) {
        if (url.indexOf(en) === 0 && l === 'he') url = LEGAL[en] + window.location.hash;
        if (url.indexOf(LEGAL[en]) === 0 && l === 'en') url = en + window.location.hash;
      }
      window.location.href = url;
    }
  };

  // ---- apply to the page --------------------------------------------
  var root = document.documentElement;
  if (isHe && (path === '/' || path === '/index.html')) {
    // Hebrew homepage is listed for search engines as /?lang=he (see hreflang in index.html)
    var canon = document.querySelector('link[rel=canonical]');
    if (canon) canon.setAttribute('href', 'https://seravi.eu/?lang=he');
  }
  if (isHe) {
    root.setAttribute('lang', 'he');
    root.setAttribute('dir', 'rtl');
    root.classList.add('i18n-pending');
  }

  // Styles: language button (always) + Hebrew fonts and RTL fixes
  var css =
    '.lang-toggle{font-family:inherit;font-size:.85rem;color:var(--ink-soft,#4a5b58);background:none;border:1.5px solid rgba(28,43,41,.15);padding:6px 12px;border-radius:999px;cursor:pointer;line-height:1.2;white-space:nowrap}' +
    '.lang-toggle:hover{border-color:var(--teal,#16635a);color:var(--teal,#16635a)}' +
    '.logo-lang{display:inline-flex;align-items:center;gap:12px}' +
    '.lang-dd{position:relative;display:inline-flex}' +
    'button.lang-toggle{display:inline-flex;align-items:center;gap:7px;padding:6px 9px}' +
    '.lang-toggle svg,.lang-item svg{display:block;border-radius:2.5px;box-shadow:0 0 0 1px rgba(28,43,41,.18)}' +
    '.lang-toggle svg.lang-caret{box-shadow:none;border-radius:0}' +
    '.lang-menu{position:absolute;top:calc(100% + 6px);inset-inline-start:0;z-index:60;display:flex;flex-direction:column;gap:2px;padding:5px;background:#fffdf8;border:1px solid rgba(28,43,41,.14);border-radius:12px;box-shadow:0 14px 30px -14px rgba(14,69,63,.45)}' +
    '.lang-menu[hidden]{display:none}' +
    '.lang-item{background:none;border:0;padding:7px 9px;border-radius:8px;cursor:pointer;display:flex}' +
    '.lang-item:hover,.lang-item.current{background:rgba(22,99,90,.1)}' +
    '@media(max-width:880px){button.lang-toggle{padding:5px 7px;gap:5px}}' +
    'select.lang-toggle{-webkit-appearance:none;appearance:none;padding-inline-end:26px;background:transparent url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2710%27 height=%276%27%3E%3Cpath d=%27M1 1l4 4 4-4%27 fill=%27none%27 stroke=%27%234a5b58%27 stroke-width=%271.6%27 stroke-linecap=%27round%27/%3E%3C/svg%3E") no-repeat right 10px center}' +
    '[dir=rtl] select.lang-toggle{background-position:left 10px center;padding:6px 12px 6px 26px}' +
    '@media(max-width:880px){.logo-lang{gap:7px}select.lang-toggle,[dir=rtl] select.lang-toggle{padding-top:5px;padding-bottom:5px;font-size:.78rem}.nav-cta .btn{padding:9px 12px;font-size:.84rem}}' +
    '.lang-slot:empty{display:none}' +
    '@media(max-width:880px){.nav-cta{gap:8px}.nav-cta .btn{padding:10px 15px;font-size:.88rem;white-space:nowrap}.lang-toggle{padding:5px 9px;font-size:.8rem}}';
  if (isHe) {
    css +=
      'html.i18n-pending body{visibility:hidden}' +
      'body{font-family:"Outfit","Heebo",sans-serif}' +
      'h1,h2,h3,.logo,.price,.pp,.num,.now,.head{font-family:"Fraunces","Frank Ruhl Libre",serif}' +
      'em,i,[dir=rtl] .hero h1 em{font-style:normal}' +
      '.eyebrow,.step-label{letter-spacing:.02em}' +
      // dashboard
      '[dir=rtl] .row .v{text-align:left}' +
      '[dir=rtl] .row-msg{text-align:left}' +
      '[dir=rtl] .adv-action{text-align:right}' +
      '[dir=rtl] .adv-action:hover .adv-action-arrow{transform:translateX(-3px)}' +
      '[dir=rtl] .backlink svg{transform:scaleX(-1)}' +
      '[dir=rtl] #siteUrl,[dir=rtl] #siteSecret,[dir=rtl] .inline-input,[dir=rtl] .field textarea,[dir=rtl] .field input[type=text]{direction:ltr;unicode-bidi:isolate}' +
      '@media(max-width:680px){[dir=rtl] .row .v{justify-content:flex-start;text-align:right}}' +
      // setup + migrate inputs stay left-to-right
      '[dir=rtl] .inputrow{direction:ltr}' +
      '[dir=rtl] #srcUrl,[dir=rtl] #srcSecret,[dir=rtl] .log{direction:ltr;text-align:left}' +
      '[dir=rtl] select{background-position:left 14px center;padding-right:16px;padding-left:42px}' +
      // welcome
      '[dir=rtl] .choice{text-align:right}' +
      '[dir=rtl] #secret:placeholder-shown,[dir=rtl] #srcSecret:placeholder-shown,[dir=rtl] #newSecret:placeholder-shown{direction:rtl}' +
      // index modal close button
      '[dir=rtl] .modal-close{right:auto;left:18px}' +
      '.h1-line{white-space:nowrap;display:inline-block}' +
      '.hero-grid>*{min-width:0}' +
      '.typed{display:inline-block;min-height:1.15em;white-space:nowrap}' +
      '.typed::after{content:"";display:inline-block;width:.06em;height:.85em;margin-inline-start:.08em;background:currentColor;vertical-align:-.06em;animation:typedCaret .9s steps(1) infinite}' +
      '@keyframes typedCaret{50%{opacity:0}}';
    var fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.href = 'https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500;700&family=Heebo:wght@300;400;500;600&display=swap';
    document.head.appendChild(fonts);
  }
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var applied = false;
  function applyPage() {
    if (applied) return;
    applied = true;
    if (isHe) {
      var els = document.querySelectorAll('[data-i18n]');
      for (var i = 0; i < els.length; i++) {
        var k = els[i].getAttribute('data-i18n');
        if (HE[k] !== undefined) {
          if (els[i].tagName === 'TITLE') document.title = HE[k];
          else els[i].innerHTML = HE[k];
        }
      }
      var attrs = [['data-i18n-ph', 'placeholder'], ['data-i18n-title', 'title'], ['data-i18n-content', 'content']];
      for (var a = 0; a < attrs.length; a++) {
        var list = document.querySelectorAll('[' + attrs[a][0] + ']');
        for (var j = 0; j < list.length; j++) {
          var key = list[j].getAttribute(attrs[a][0]);
          if (HE[key] !== undefined) list[j].setAttribute(attrs[a][1], HE[key]);
        }
      }
      // Point legal links at the Hebrew versions
      var links = document.querySelectorAll('a[href]');
      for (var m = 0; m < links.length; m++) {
        var href = links[m].getAttribute('href');
        if (LEGAL[href]) links[m].setAttribute('href', LEGAL[href]);
      }
    }
    // Language dropdown: flags only, sits just before the logo (falls back to .lang-slot)
    var FLAGS = {
      en: '<svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><rect width="24" height="16" fill="#fff"/><g fill="#b22234"><rect width="24" height="2.3"/><rect y="4.57" width="24" height="2.3"/><rect y="9.14" width="24" height="2.3"/><rect y="13.7" width="24" height="2.3"/></g><rect width="10.5" height="8.6" fill="#3c3b6e"/><g fill="#fff"><circle cx="2" cy="1.8" r=".6"/><circle cx="5.2" cy="1.8" r=".6"/><circle cx="8.4" cy="1.8" r=".6"/><circle cx="3.6" cy="4.3" r=".6"/><circle cx="6.8" cy="4.3" r=".6"/><circle cx="2" cy="6.8" r=".6"/><circle cx="5.2" cy="6.8" r=".6"/><circle cx="8.4" cy="6.8" r=".6"/></g></svg>',
      he: '<svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><rect width="24" height="16" fill="#fff"/><rect y="1.8" width="24" height="2.2" fill="#0038b8"/><rect y="12" width="24" height="2.2" fill="#0038b8"/><g fill="none" stroke="#0038b8" stroke-width=".8" stroke-linejoin="round"><path d="M12 5.2 L14.4 9.4 H9.6 Z"/><path d="M12 10.8 L9.6 6.6 H14.4 Z"/></g></svg>'
    };
    var NAMES = { en: 'English', he: 'עברית' };
    var makeDropdown = function () {
      var dd = document.createElement('span');
      dd.className = 'lang-dd';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lang-toggle';
      btn.setAttribute('aria-haspopup', 'true');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', (isHe ? 'שפה: ' : 'Language: ') + NAMES[lang]);
      btn.innerHTML = FLAGS[lang] + '<svg class="lang-caret" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
      var menu = document.createElement('span');
      menu.className = 'lang-menu';
      menu.hidden = true;
      var order = ['he', 'en'];
      for (var o = 0; o < order.length; o++) {
        (function (code) {
          var it = document.createElement('button');
          it.type = 'button';
          it.className = 'lang-item' + (code === lang ? ' current' : '');
          it.setAttribute('aria-label', NAMES[code]);
          it.title = NAMES[code];
          it.innerHTML = FLAGS[code];
          it.addEventListener('click', function () {
            if (code === lang) { menu.hidden = true; return; }
            window.SERAVI.setLang(code);
          });
          menu.appendChild(it);
        })(order[o]);
      }
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        menu.hidden = !menu.hidden;
        btn.setAttribute('aria-expanded', String(!menu.hidden));
      });
      document.addEventListener('click', function () { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
      dd.appendChild(btn);
      dd.appendChild(menu);
      return dd;
    };
    var logo = document.querySelector('nav .logo, header .logo') || document.querySelector('.logo');
    if (logo && logo.parentNode) {
      var wrap = document.createElement('span');
      wrap.className = 'logo-lang';
      logo.parentNode.insertBefore(wrap, logo);
      wrap.appendChild(makeDropdown());
      wrap.appendChild(logo);
    } else {
      var slots = document.querySelectorAll('.lang-slot');
      if (slots.length) slots[0].appendChild(makeDropdown());
    }
    root.classList.remove('i18n-pending');
    startHeadline();
  }

  // Headline extras: keep .h1-line on one line, and type out the rotating words
  function startHeadline() {
    var line = document.querySelector('.h1-line');
    if (line) {
      var h1 = line.parentNode;
      var fit = function () {
        h1.style.fontSize = '';
        var size = parseFloat(getComputedStyle(h1).fontSize);
        var guard = 0;
        while (line.offsetWidth > h1.clientWidth && size > 16 && guard++ < 60) {
          size -= 1;
          h1.style.fontSize = size + 'px';
        }
      };
      fit();
      window.addEventListener('resize', fit);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    }
    var el = document.querySelector('.typed[data-words]');
    if (!el) return;
    var words = el.getAttribute('data-words').split('|');
    if (words.length < 2) return;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var w = 0, n = words[0].length, deleting = true;
    if (still) {
      setInterval(function () { w = (w + 1) % words.length; el.textContent = words[w]; }, 3000);
      return;
    }
    function tick() {
      var word = words[w];
      if (deleting) {
        n--;
        el.textContent = word.slice(0, n);
        if (n === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 350); }
        return setTimeout(tick, 45);
      }
      n++;
      el.textContent = words[w].slice(0, n);
      if (n === words[w].length) { deleting = true; return setTimeout(tick, 2200); }
      setTimeout(tick, 95);
    }
    setTimeout(tick, 2200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyPage);
  else applyPage();
  // Safety net: never leave the page hidden
  setTimeout(function () { root.classList.remove('i18n-pending'); }, 2500);
})();
