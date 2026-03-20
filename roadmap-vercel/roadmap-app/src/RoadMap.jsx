import { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "mishpat-roadmap-v3";

const testingCheckpoints = {
  after1: { id: "test-1", title: "✅ בדיקת שלב 1", emoji: "🧪", isCheckpoint: true, tasks: [
    { id: "t1-1", text: "בדיקת כל 4 המסכים נטענים בלי שגיאות", done: false, desc: "פתח כל מסך ובדוק שאין קריסות. בדוק: Home, Settings, Categories, Favorites." },
    { id: "t1-2", text: "ציטוט נטען מ-Firestore בהצלחה", done: false, desc: "פתח את האפליקציה וודא שציטוט מוצג. אם לא — בדוק Firestore rules ו-network." },
    { id: "t1-3", text: "החלקה עובדת בשני הכיוונים", done: false, desc: "החלק שמאלה וימינה — בדוק שציטוט חדש נטען בכל פעם." },
    { id: "t1-4", text: "מועדפים נשמרים ונקראים בהצלחה", done: false, desc: "שמור ציטוט, סגור האפליקציה, פתח שוב — בדוק שהמועדף עדיין שם." },
  ]},
  after2: { id: "test-2", title: "✅ בדיקת Auth ו-Firebase", emoji: "🧪", isCheckpoint: true, tasks: [
    { id: "t2-1", text: "הרשמה עם Email עובדת end-to-end", done: false, desc: "הרשם עם מייל חדש. בדוק ש-user נוצר ב-Firebase Console → Authentication." },
    { id: "t2-2", text: "התחברות + התנתקות + התחברות מחדש", done: false, desc: "התחבר, התנתק, התחבר שוב — בדוק שהמידע נשמר ולא אבד." },
    { id: "t2-3", text: "פרופיל נשמר ב-Firestore", done: false, desc: "לאחר הרשמה, בדוק ב-Firestore Console שנוצר document ב-users/{uid} עם כל השדות." },
    { id: "t2-4", text: "Favorites מסונכרנים בין sessions", done: false, desc: "שמור מועדפים, התנתק, התחבר שוב — בדוק שהמועדפים עדיין קיימים." },
  ]},
  after3: { id: "test-3", title: "✅ בדיקת אונבורדינג", emoji: "🧪", isCheckpoint: true, tasks: [
    { id: "t3-1", text: "משתמש חדש עובר את כל 7 השלבים", done: false, desc: "צור user חדש ועבור את כל האונבורדינג. בדוק שכל שלב נשמר." },
    { id: "t3-2", text: "ציטוטים מותאמים לפי הפרופיל שנבנה", done: false, desc: "לאחר אונבורדינג, בדוק שהציטוטים שמוצגים רלוונטיים לבחירות שנעשו." },
    { id: "t3-3", text: "משתמש קיים לא נשלח לאונבורדינג שוב", done: false, desc: "התנתק והתחבר עם user שכבר עשה אונבורדינג — בדוק שעובר ישר לHomeScreen." },
    { id: "t3-4", text: "תזכורת יומית נשלחת בשעה שנבחרה", done: false, desc: "הגדר תזכורת לדקה הקרובה. המתן — בדוק שה-notification מגיע." },
  ]},
  after4: { id: "test-4", title: "✅ בדיקת פיצ'רים ועיצוב", emoji: "🧪", isCheckpoint: true, tasks: [
    { id: "t4-1", text: "כל הטקסט העברי מיושר לימין", done: false, desc: "עבור על כל המסכים ובדוק שאין טקסט עברי שמיושר לשמאל." },
    { id: "t4-2", text: "פרופיל נשמר ומוצג נכון בהגדרות", done: false, desc: "ערוך פרופיל, שמור, צא מהמסך, חזור — בדוק שהשינויים נשמרו." },
    { id: "t4-3", text: "בחירת רקע נשמרת בין sessions", done: false, desc: "בחר רקע, סגור האפליקציה, פתח שוב — בדוק שהרקע שנבחר עדיין פעיל." },
    { id: "t4-4", text: "אנימציות החלקה למעלה/למטה חלקות", done: false, desc: "החלק מהר ואט. בדוק שאין flicker, קפיצות, או קריסות." },
    { id: "t4-5", text: "Regression test — כל פיצ'ר ישן עדיין עובד", done: false, desc: "בדוק מועדפים, התחברות, הגדרות, קטגוריות — ודא שאף דבר ישן לא נשבר." },
  ]},
  after5: { id: "test-5", title: "✅ בדיקת EAS Build + Auth", emoji: "🧪", isCheckpoint: true, tasks: [
    { id: "t5-1", text: "EAS Build עובר ללא שגיאות", done: false, desc: "הרץ eas build --platform ios --profile preview. בדוק שמגיע ל-100% ללא errors." },
    { id: "t5-2", text: "Google Sign In עובד על build אמיתי", done: false, desc: "התקן ה-.ipa על האייפון. לחץ 'המשך עם Google'. בדוק שנכנסים בהצלחה." },
    { id: "t5-3", text: "Apple Sign In עובד", done: false, desc: "לחץ 'המשך עם Apple'. בדוק שנכנסים ונוצר user ב-Firebase." },
    { id: "t5-4", text: "Session נשמר לאחר סגירת האפליקציה", done: false, desc: "התחבר, סגור את האפליקציה לחלוטין, פתח שוב — בדוק שנשאר מחובר." },
    { id: "t5-5", text: "Logout מנקה את כל הנתונים כראוי", done: false, desc: "התנתק, בדוק שלא נשארים נתונים של user קודם. התחבר עם user אחר — בדוק שאין עירוב." },
  ]},
  after8: { id: "test-8", title: "✅ בדיקת Pre-Launch מלאה", emoji: "🧪", isCheckpoint: true, tasks: [
    { id: "t8-1", text: "Smoke test — כל הפיצ'רים עובדים", done: false, desc: "עבור על כל הפיצ'רים אחד אחד: Auth, ציטוטים, מועדפים, הגדרות, notifications, שיתוף." },
    { id: "t8-2", text: "בדיקת Fresh Install", done: false, desc: "מחק את האפליקציה והתקן מחדש. בדוק שהכל עובד מהתחלה ללא מידע ישן." },
    { id: "t8-3", text: "בדיקת Offline mode", done: false, desc: "כבה WiFi/סלולר. פתח האפליקציה. בדוק שמוצגת הודעה מתאימה ולא קריסה." },
    { id: "t8-4", text: "בדיקת Edge cases", done: false, desc: "נסה: ביטול התחברות גוגל, שגיאת רשת באמצע, מחיקת מועדף שלא קיים, קטגוריה ריקה." },
    { id: "t8-5", text: "בדיקת ביצועים — זמן טעינה", done: false, desc: "מדוד: כמה שניות עד שהציטוט הראשון נטען? מטרה: מתחת ל-2 שניות." },
    { id: "t8-6", text: "TestFlight — בדיקה עם משתמשים חיצוניים", done: false, desc: "שלח ל-3-5 אנשים לנסות. אסוף פידבק על: UX, ביצועים, באגים." },
  ]},
};

const defaultStages = [
  { id: 1, title: "שלב 1 — בסיס האפליקציה", emoji: "🏗️", status: "done", isCheckpoint: false, tasks: [
    { id: "1-1", text: "4 מסכים: Home, Settings, Categories, Favorites", done: true, desc: "בנייה של ארבעת המסכים הראשיים: מסך הבית עם הציטוט היומי, הגדרות עם מגירות, קטגוריות לגלישה, ומועדפים לשמירה." },
    { id: "1-2", text: "1,164 ציטוטים בעברית ב-11 קטגוריות", done: true, desc: "העלאת 1,164 ציטוטים בעברית ל-Firestore, מחולקים ל-11 קטגוריות." },
    { id: "1-3", text: "החלקה בין ציטוטים (swipe left/right)", done: true, desc: "מחוות החלקה — שמאלה לציטוט הבא, ימינה לקודם." },
    { id: "1-4", text: "שמירת מועדפים", done: true, desc: "שמירת ציטוטים מועדפים ב-Firestore תחת users/{uid}/favorites." },
    { id: "1-5", text: "RTL מלא + פונט Heebo", done: true, desc: "תמיכה מלאה בעברית RTL עם פונט Heebo." },
    { id: "1-6", text: "Dark Mode + גודל טקסט", done: true, desc: "מצב כהה ובהיר + 3 גדלי טקסט לנגישות." },
    { id: "1-7", text: "עיצוב מגירות בהגדרות", done: true, desc: "מסך הגדרות עם accordion לארגון נקי." },
  ]},
  { id: "test-1", ...testingCheckpoints.after1, status: "done", isCheckpoint: true },
  { id: 2, title: "שלב 2 — Firebase + Auth", emoji: "🔥", status: "done", isCheckpoint: false, tasks: [
    { id: "2-1", text: "Firebase מחובר (Firestore + Auth)", done: true, desc: "חיבור מלא של Firebase." },
    { id: "2-2", text: "Email/Password Auth", done: true, desc: "הרשמה והתחברות עם שחזור סיסמה." },
    { id: "2-3", text: "שמירת פרופיל משתמש ב-Firestore", done: true, desc: "document ב-users/{uid} עם כל שדות הפרופיל." },
    { id: "2-4", text: "זיכרון משתמש (sync בין מכשירים)", done: true, desc: "העדפות מסונכרנות בכל התחברות." },
    { id: "2-5", text: "Favorites subcollection", done: true, desc: "מועדפים ב-users/{uid}/favorites." },
  ]},
  { id: "test-2", ...testingCheckpoints.after2, status: "done", isCheckpoint: true },
  { id: 3, title: "שלב 3 — אונבורדינג + התאמה אישית", emoji: "🎯", status: "done", isCheckpoint: false, tasks: [
    { id: "3-1", text: "שאלון 7 שלבים", done: true, desc: "תהליך אונבורדינג מלא ב-7 שלבים." },
    { id: "3-2", text: "12 סוגי אווטרים", done: true, desc: "בחירת אישיות מ-12 אווטרים." },
    { id: "3-3", text: "התאמת ציטוטים לפי פרופיל", done: true, desc: "אלגוריתם התאמה לפי מטרות ואווטר." },
    { id: "3-4", text: "קטגוריית אמונה (157 ציטוטים)", done: true, desc: "157 ציטוטים מתחום האמונה." },
    { id: "3-5", text: "זמן ביום לכל ציטוט", done: true, desc: "תיוג ציטוטים לפי בוקר/צהריים/ערב/לילה." },
    { id: "3-6", text: "Local Notifications (תזכורת יומית)", done: true, desc: "תזכורת push מקומית בשעה שנבחרה." },
  ]},
  { id: "test-3", ...testingCheckpoints.after3, status: "active", isCheckpoint: true },
  { id: 4, title: "שלב 4 — עיצוב ופיצ'רים", emoji: "✨", status: "active", isCheckpoint: false, tasks: [
    { id: "4-1", text: "🔴 תיקון RTL באונבורדינג", done: false, desc: "תיקון יישור טקסט בכל 8 מסכי האונבורדינג. כל טקסט עברי חייב textAlign: 'right'." },
    { id: "4-2", text: "🔴 הוספת שדות פרופיל לאונבורדינג", done: false, desc: "מסך פרופיל חדש בתחילת האונבורדינג: שם פרטי + שם משפחה (חובה), מגדר, גיל, סטטוס זוגיות (אופציונלי)." },
    { id: "4-3", text: "🟠 עריכת פרופיל מהגדרות", done: false, desc: "EditProfileScreen עם שדות מלאים מראש. שמירה ל-AsyncStorage + Firestore." },
    { id: "4-4", text: "🟠 החלפת אייקונים בסרגל הפעולות", done: false, desc: "Ionicons: bookmark, share-outline, settings-outline, color-palette-outline. הסרת טקסטים." },
    { id: "4-5", text: "🟠 שינוי כיוון החלקה — למעלה/למטה", done: false, desc: "PanResponder: למעלה = ציטוט הבא, למטה = קודם. אנימציית spring. שמירת היסטוריה." },
    { id: "4-6", text: "🟡 Background Theme Dashboard", done: false, desc: "12 רקעים לבחירה דרך BackgroundPickerScreen. נשמר ב-AsyncStorage + Firestore." },
    { id: "4-7", text: "🟢 מערכת תזכורות מלאה", done: false, desc: "RemindersListScreen + CreateReminderScreen. generateSchedule לפיזור אחיד. Firestore: users/{uid}/reminders." },
    { id: "4-8", text: "שיפור UI/UX של מסך הבית", done: false, desc: "אנימציית כניסה, כרטיסייה עם צל, כפתורים אינטואיטיביים." },
    { id: "4-9", text: "שיתוף ציטוט עם תמונה יפה", done: false, desc: "תמונה מעוצבת לשיתוף ל-WhatsApp ו-Instagram." },
    { id: "4-10", text: "חיפוש בציטוטים", done: false, desc: "חיפוש free-text ב-1,164 ציטוטים." },
    { id: "4-11", text: "היסטוריית ציטוטים שנצפו", done: false, desc: "שמירת ציטוטים אחרונים ב-AsyncStorage." },
    { id: "4-12", text: "עיצוב מחדש של מסך קטגוריות", done: false, desc: "רשת ויזואלית עם אייקונים וצבעים לכל קטגוריה." },
    { id: "4-13", text: "הצגת פרטי משתמש + כפתור התנתקות בהגדרות", done: false, desc: "בלשונית 'הפרופיל שלי' בהגדרות: הצגת שם המשתמש והאימייל שאיתם נכנס. כפתור 'התנתק' בולט בתחתית הסקשן — לחיצה מתנתקת ומחזירה למסך ההתחברות." },
    { id: "4-14", text: "שינוי כמות תזכורות ביום מהגדרות", done: false, desc: "בלשונית 'עדכן העדפות' בהגדרות: הוספת שאלת כמות התזכורות ביום (אותה שאלה מהאונבורדינג עם הסליידר 0-20). שמירה ל-Firestore ועדכון לוח הזמנים של ה-notifications בהתאם." },
  ]},
  { id: "test-4", ...testingCheckpoints.after4, status: "todo", isCheckpoint: true },
  { id: 5, title: "שלב 5 — EAS Build + Auth", emoji: "📱", status: "active", isCheckpoint: false, tasks: [
    { id: "5-1", text: "EAS Build iOS — הצליח!", done: true, desc: "Build ראשון הצליח. האפליקציה מותקנת על האייפון." },
    { id: "5-2", text: "Apple Developer Account מוגדר", done: true, desc: "Jonathan Benzaray (9U77G68249) מחובר ל-EAS." },
    { id: "5-3", text: "iPhone רשום עם UDID", done: true, desc: "UDID: 00008130-000238203C09001C רשום ב-Provisioning Profile." },
    { id: "5-4", text: "האפליקציה מותקנת על האייפון", done: true, desc: "מותקן כאפליקציה נייטיב אמיתית." },
    { id: "5-5", text: "🔴 הפעלה מחדש של Google Sign In (לאחר EAS Build)", done: false, desc: "Google Sign In כובה זמנית לצורך בדיקות ב-Expo Go. לפני EAS Build — להסיר את ה-stub ולהחזיר את הקוד המקורי עם @react-native-google-signin/google-signin. לבדוק שעובד על build אמיתי." },
    { id: "5-6", text: "Firestore User Architecture", done: false, desc: "users/{uid} עם כל שדות הפרופיל, הגדרות, וסטטיסטיקות." },
    { id: "5-7", text: "Apple Sign In", done: false, desc: "expo-apple-authentication — חובה לאפליקציות עם Google Auth." },
  ]},
  { id: "test-5", ...testingCheckpoints.after5, status: "todo", isCheckpoint: true },
  { id: 6, title: "שלב 6 — Push Notifications", emoji: "🔔", status: "todo", isCheckpoint: false, tasks: [
    { id: "6-1", text: "Firebase Cloud Messaging (FCM)", done: false, desc: "APNs certificate לiOS + FCM token לכל מכשיר." },
    { id: "6-2", text: "שרת שישלח ציטוט יומי", done: false, desc: "Cloud Function יומי שבוחר ציטוט לפי פרופיל ושולח notification." },
    { id: "6-3", text: "התאמה לפי זמן ביום + timezone", done: false, desc: "שליחה בשעות לפי העדפת המשתמש ו-timezone אוטומטי." },
    { id: "6-4", text: "ניהול notification preferences", done: false, desc: "הפעלה לפי קטגוריה, שעה, תדירות." },
  ]},
  { id: 7, title: "שלב 7א — הכנה לApp Store", emoji: "📋", status: "todo", isCheckpoint: false, tasks: [
    { id: "7-1", text: "Privacy Policy + Terms of Use", done: false, desc: "GDPR + CCPA + disclaimer. חובת Apple." },
    { id: "7-2", text: "Delete Account Feature", done: false, desc: "מחיקת חשבון + כל הנתונים. חובת Apple." },
    { id: "7-3", text: "App Store Connect — יצירת האפליקציה", done: false, desc: "listing עם שם, תיאור, קטגוריה, מחיר." },
    { id: "7-4", text: "Screenshots + תיאור + מילות מפתח", done: false, desc: "6 screenshots + תיאור שיווקי + 100 תווי מילות מפתח." },
    { id: "7-5", text: "App Icon בכל הגדלים", done: false, desc: "1024x1024 + 20+ גדלים. ללא שקיפות." },
  ]},
  { id: 8, title: "שלב 7ב — הגשה ופרסום", emoji: "🚀", status: "todo", isCheckpoint: false, tasks: [
    { id: "8-1", text: "בדיקות מלאות על מכשיר אמיתי", done: false, desc: "כל הפיצ'רים על iPhone: Auth, ציטוטים, notifications, שיתוף, מועדפים." },
    { id: "8-2", text: "Apple Review + פרסום iOS", done: false, desc: "הגשה לApple — 1-7 ימים." },
    { id: "8-3", text: "Google Play (Android)", done: false, desc: "Build Android + Google Play listing + פרסום." },
  ]},
  { id: "test-8", ...testingCheckpoints.after8, status: "todo", isCheckpoint: true },
  { id: 9, title: "שלב 8 — גרסה 2.0", emoji: "⭐", status: "todo", isCheckpoint: false, tasks: [
    { id: "9-1", text: "Premium / Freemium מודל", done: false, desc: "גרסה חינמית + Premium עם AI personalization." },
    { id: "9-2", text: "iOS Widget", done: false, desc: "Widget לHome Screen בגדלים Small/Medium/Large." },
    { id: "9-3", text: "אנליטיקס (Firebase Analytics)", done: false, desc: "מעקב אירועים: צפיות, שיתופים, retention." },
    { id: "9-4", text: "ציטוטים מותאמים AI", done: false, desc: "API של AI ליצירת ציטוטים מותאמים אישית." },
  ]},
  { id: 10, title: "שלב 9 — מנוי Premium", emoji: "💎", status: "todo", isCheckpoint: false, tasks: [
    { id: "10-1", text: "תכנון מודל Freemium", done: false, desc: "חינמי = ציטוטים בסיסיים | פרמיום = AI, Widget, היסטוריה מלאה." },
    { id: "10-2", text: "הגדרת מחירים: Free / ₪9.90 / ₪59.90 / ₪149.90", done: false, desc: "Free | חודשי ₪9.90 | שנתי ₪59.90 | לכל החיים ₪149.90." },
    { id: "10-3", text: "התקנת RevenueCat SDK", done: false, desc: "ספרייה לניהול מנויים. תומכת ב-App Store, Google Play, Apple Pay." },
    { id: "10-4", text: "חיבור ל-App Store Connect", done: false, desc: "Subscription Group + Products + Sandbox בדיקות." },
    { id: "10-5", text: "חיבור ל-Google Play Console", done: false, desc: "Subscription Products + Service Account." },
    { id: "10-6", text: "מסך Paywall", done: false, desc: "השוואת תוכניות, Best Value על השנתי, כפתורי תשלום." },
    { id: "10-7", text: "מסך בחירת תוכנית (3 כרטיסיות)", done: false, desc: "חודשי / שנתי / לכל החיים. RTL עברית." },
    { id: "10-8", text: "Apple Pay Integration", done: false, desc: "דרך App Store / RevenueCat. Apple Pay Merchant ID." },
    { id: "10-9", text: "Google Pay Integration", done: false, desc: "Google Play Billing + RevenueCat." },
    { id: "10-10", text: "Webhook סנכרון ל-Firestore", done: false, desc: "RevenueCat Webhook → Cloud Function → users/{uid}/subscription." },
    { id: "10-11", text: "הגבלת פיצ'רים לפי מנוי", done: false, desc: "Free = מוגבל | Premium = מלא. Lock icon על פיצ'רים נעולים." },
    { id: "10-12", text: "מסך ניהול מנוי", done: false, desc: "סטטוס, תאריך חידוש, Upgrade, ניהול ב-Store." },
    { id: "10-13", text: "Restore Purchases", done: false, desc: "שחזור רכישות למחליפי מכשיר. חובת Apple." },
    { id: "10-14", text: "Free Trial — 7 ימים", done: false, desc: "ניסיון חינמי שבועי מנוהל על ידי RevenueCat." },
    { id: "10-15", text: "בדיקות Sandbox end-to-end", done: false, desc: "רכישה, חידוש, ביטול, שחזור — על iOS ו-Android אמיתיים." },
  ]},
  { id: 11, title: "שלב 10 — AI Personalization", emoji: "🤖", status: "todo", isCheckpoint: false, tasks: [
    { id: "11-1", text: "חיבור API של מודל AI (Claude / GPT-4)", done: false, desc: "API דרך backend מאובטח. ציטוטים קיימים כבסיס + פרופיל כהקשר." },
    { id: "11-2", text: "פרסונליזציה — ציטוטים עם שם המשתמש", done: false, desc: "'Jonathan, זכור שכל יום הוא הזדמנות חדשה' — הוספת שם ופנייה אישית." },
    { id: "11-3", text: "התאמת טון לפי מצב רוח יומי", done: false, desc: "שאלת 'איך אתה מרגיש היום?' — המודל מתאים ציטוט למצב הרוח." },
    { id: "11-4", text: "ציטוטים מבוססי יעדים ואירועים", done: false, desc: "יעד 'קריירה' + מצב קשה = ציטוט מחזק בתחום הקריירה." },
    { id: "11-5", text: "Cache חכם ב-Firestore", done: false, desc: "שמירת ציטוטים מותאמים עם hash של הפרופיל." },
    { id: "11-6", text: "Content moderation layer", done: false, desc: "System prompt לציטוטים חיוביים בעברית בלבד." },
  ]},
];

const statusConfig = {
  done: { label: "הושלם", color: "#22c55e", bg: "#f0fdf4", border: "#86efac", dot: "#16a34a" },
  active: { label: "בתהליך", color: "#f59e0b", bg: "#fffbeb", border: "#fcd34d", dot: "#d97706" },
  todo: { label: "עתידי", color: "#94a3b8", bg: "#f8fafc", border: "#e2e8f0", dot: "#94a3b8" },
};

let nextId = 200;
const genId = () => `custom-${nextId++}`;

export default function RoadMap() {
  const [stages, setStages] = useState(null);
  const [expandedStages, setExpandedStages] = useState({});
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const [addStageModal, setAddStageModal] = useState(false);
  const [addTaskModal, setAddTaskModal] = useState(null);
  const [newStage, setNewStage] = useState({ title: "", emoji: "📌", status: "todo", insertAfter: "" });
  const [newTask, setNewTask] = useState({ text: "", desc: "" });
  const [loaded, setLoaded] = useState(false);

  // Load from storage
  useEffect(() => {
    const load = async () => {
      try {
        const saved = await window.storage.get(STORAGE_KEY);
        if (saved) {
          const data = JSON.parse(saved.value);
          setStages(data.stages || defaultStages);
          setExpandedStages(data.expanded || { 4: true, 5: true });
        } else {
          setStages(defaultStages);
          setExpandedStages({ 4: true, 5: true });
        }
      } catch {
        setStages(defaultStages);
        setExpandedStages({ 4: true, 5: true });
      }
      setLoaded(true);
    };
    load();
  }, []);

  // Save to storage
  const save = async (newStages, newExpanded) => {
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify({
        stages: newStages,
        expanded: newExpanded || expandedStages
      }));
    } catch {}
  };

  const updateStages = (fn) => {
    setStages(prev => {
      const next = fn(prev);
      save(next);
      return next;
    });
  };

  const toggleTask = (stageId, taskId) => {
    updateStages(prev => prev.map(s =>
      s.id === stageId ? { ...s, tasks: s.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t) } : s
    ));
  };

  const toggleStage = (stageId) => {
    const next = { ...expandedStages, [stageId]: !expandedStages[stageId] };
    setExpandedStages(next);
    save(stages, next);
  };

  const openModal = (e, task, stageId) => { e.stopPropagation(); setModal({ task, stageId }); };

  const addStage = () => {
    if (!newStage.title.trim()) return;
    const stage = {
      id: genId(),
      title: newStage.title,
      emoji: newStage.emoji || "📌",
      status: newStage.status,
      isCheckpoint: false,
      tasks: [],
    };
    updateStages(prev => {
      if (!newStage.insertAfter) return [...prev, stage];
      const idx = prev.findIndex(s => String(s.id) === String(newStage.insertAfter));
      if (idx === -1) return [...prev, stage];
      const next = [...prev];
      next.splice(idx + 1, 0, stage);
      return next;
    });
    setNewStage({ title: "", emoji: "📌", status: "todo", insertAfter: "" });
    setAddStageModal(false);
  };

  const addTask = () => {
    if (!newTask.text.trim() || !addTaskModal) return;
    const task = { id: genId(), text: newTask.text, desc: newTask.desc || "", done: false };
    updateStages(prev => prev.map(s =>
      s.id === addTaskModal ? { ...s, tasks: [...s.tasks, task] } : s
    ));
    setNewTask({ text: "", desc: "" });
    setAddTaskModal(null);
  };

  const deleteTask = (stageId, taskId) => {
    updateStages(prev => prev.map(s =>
      s.id === stageId ? { ...s, tasks: s.tasks.filter(t => t.id !== taskId) } : s
    ));
  };

  const deleteStage = (stageId) => {
    updateStages(prev => prev.filter(s => s.id !== stageId));
  };

  if (!loaded || !stages) return (
    <div style={{ minHeight: "100vh", background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#64748b", fontSize: 16 }}>טוען רוד מאפ...</div>
    </div>
  );

  const allTasks = stages.flatMap(s => s.tasks || []);
  const totalTasks = allTasks.length;
  const doneTasks = allTasks.filter(t => t.done).length;
  const progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const filteredStages = stages.filter(s => filter === "all" ? true : filter === "test" ? s.isCheckpoint : !s.isCheckpoint && s.status === filter);

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)", fontFamily: "'Segoe UI', system-ui, sans-serif", direction: "rtl", padding: "24px 16px" }}>
      <style>{`
        * { box-sizing: border-box; }
        .task-row:hover { background: rgba(255,255,255,0.05) !important; }
        .stage-card { transition: all 0.2s ease; }
        .toggle-btn { cursor: pointer; }
        .toggle-btn:hover { opacity: 0.8; }
        .filter-btn { transition: all 0.15s ease; cursor: pointer; border: none; }
        .filter-btn:hover { opacity: 0.85; }
        .checkbox { transition: all 0.15s ease; cursor: pointer; }
        .checkbox:hover { transform: scale(1.1); }
        .info-btn { transition: all 0.15s ease; cursor: pointer; background: none; border: none; opacity: 0.35; }
        .info-btn:hover { opacity: 1 !important; transform: scale(1.2); }
        .del-btn { opacity: 0; transition: opacity 0.15s; cursor: pointer; background: none; border: none; }
        .task-row:hover .del-btn { opacity: 0.4; }
        .del-btn:hover { opacity: 1 !important; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.3s ease forwards; }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.6; } }
        .pulse { animation: pulse 2s infinite; }
        @keyframes modalIn { from { opacity:0; transform: scale(0.95); } to { opacity:1; transform: scale(1); } }
        .modal-in { animation: modalIn 0.2s ease forwards; }
        input, textarea, select { outline: none; font-family: inherit; }
        .add-btn:hover { opacity: 0.85; }
      `}</style>

      {/* Task Modal */}
      {modal && (
        <div onClick={() => setModal(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24 }}>
          <div className="modal-in" onClick={e => e.stopPropagation()} style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 16, padding: 28, maxWidth: 480, width: "100%", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <h3 style={{ color: "#f1f5f9", fontSize: 16, fontWeight: 700, margin: 0, flex: 1, lineHeight: 1.5 }}>{modal.task.text}</h3>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 22, cursor: "pointer", padding: "0 0 0 12px" }}>×</button>
            </div>
            <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.8, margin: "0 0 20px" }}>{modal.task.desc || "אין תיאור נוסף."}</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => { toggleTask(modal.stageId, modal.task.id); setModal(null); }} style={{ padding: "8px 20px", borderRadius: 8, background: modal.task.done ? "rgba(239,68,68,0.15)" : "rgba(34,197,94,0.15)", color: modal.task.done ? "#f87171" : "#4ade80", border: `1px solid ${modal.task.done ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                {modal.task.done ? "❌ בטל סימון" : "✅ סמן כהושלם"}
              </button>
              <button onClick={() => setModal(null)} style={{ padding: "8px 20px", borderRadius: 8, background: "rgba(255,255,255,0.06)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.1)", fontSize: 13, cursor: "pointer" }}>סגור</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Stage Modal */}
      {addStageModal && (
        <div onClick={() => setAddStageModal(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24 }}>
          <div className="modal-in" onClick={e => e.stopPropagation()} style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 16, padding: 28, maxWidth: 480, width: "100%", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" }}>
            <h3 style={{ color: "#f1f5f9", fontSize: 18, fontWeight: 700, margin: "0 0 20px" }}>➕ הוסף שלב חדש</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <input value={newStage.emoji} onChange={e => setNewStage(p => ({...p, emoji: e.target.value}))} placeholder="😀" style={{ width: 60, padding: "10px 12px", borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f5f9", fontSize: 20, textAlign: "center" }} />
                <input value={newStage.title} onChange={e => setNewStage(p => ({...p, title: e.target.value}))} placeholder="שם השלב..." style={{ flex: 1, padding: "10px 14px", borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f5f9", fontSize: 14, textAlign: "right" }} />
              </div>
              <select value={newStage.status} onChange={e => setNewStage(p => ({...p, status: e.target.value}))} style={{ padding: "10px 14px", borderRadius: 8, background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f5f9", fontSize: 14 }}>
                <option value="todo">⏳ עתידי</option>
                <option value="active">🔄 בתהליך</option>
                <option value="done">✅ הושלם</option>
              </select>
              <div>
                <label style={{ color: "#64748b", fontSize: 12, marginBottom: 6, display: "block" }}>הוסף אחרי:</label>
                <select value={newStage.insertAfter} onChange={e => setNewStage(p => ({...p, insertAfter: e.target.value}))} style={{ width: "100%", padding: "10px 14px", borderRadius: 8, background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f5f9", fontSize: 14 }}>
                  <option value="">בסוף הרשימה</option>
                  {stages.filter(s => !s.isCheckpoint).map(s => (
                    <option key={s.id} value={s.id}>{s.emoji} {s.title}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
              <button onClick={addStage} disabled={!newStage.title.trim()} style={{ padding: "10px 24px", borderRadius: 8, background: newStage.title.trim() ? "#0288D1" : "rgba(255,255,255,0.05)", color: newStage.title.trim() ? "#fff" : "#475569", border: "none", fontSize: 14, fontWeight: 700, cursor: newStage.title.trim() ? "pointer" : "default" }}>
                הוסף שלב
              </button>
              <button onClick={() => setAddStageModal(false)} style={{ padding: "10px 20px", borderRadius: 8, background: "rgba(255,255,255,0.06)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.1)", fontSize: 14, cursor: "pointer" }}>ביטול</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {addTaskModal && (
        <div onClick={() => setAddTaskModal(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24 }}>
          <div className="modal-in" onClick={e => e.stopPropagation()} style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 16, padding: 28, maxWidth: 480, width: "100%", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" }}>
            <h3 style={{ color: "#f1f5f9", fontSize: 18, fontWeight: 700, margin: "0 0 20px" }}>➕ הוסף משימה</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input value={newTask.text} onChange={e => setNewTask(p => ({...p, text: e.target.value}))} placeholder="שם המשימה..." style={{ padding: "10px 14px", borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f5f9", fontSize: 14, textAlign: "right" }} />
              <textarea value={newTask.desc} onChange={e => setNewTask(p => ({...p, desc: e.target.value}))} placeholder="תיאור (אופציונלי)..." rows={3} style={{ padding: "10px 14px", borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f5f9", fontSize: 14, textAlign: "right", resize: "vertical" }} />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
              <button onClick={addTask} disabled={!newTask.text.trim()} style={{ padding: "10px 24px", borderRadius: 8, background: newTask.text.trim() ? "#0288D1" : "rgba(255,255,255,0.05)", color: newTask.text.trim() ? "#fff" : "#475569", border: "none", fontSize: 14, fontWeight: 700, cursor: newTask.text.trim() ? "pointer" : "default" }}>
                הוסף
              </button>
              <button onClick={() => setAddTaskModal(null)} style={{ padding: "10px 20px", borderRadius: 8, background: "rgba(255,255,255,0.06)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.1)", fontSize: 14, cursor: "pointer" }}>ביטול</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ maxWidth: 820, margin: "0 auto 32px" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🗺️</div>
          <h1 style={{ color: "#f1f5f9", fontSize: 30, fontWeight: 800, margin: "0 0 4px" }}>Road Map — משפט היום</h1>
          <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>תכנית פיתוח מלאה · שינויים נשמרים אוטומטית</p>
        </div>

        {/* Progress */}
        <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 16, padding: "20px 24px", marginBottom: 20, border: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ color: "#94a3b8", fontSize: 14 }}>התקדמות כוללת</span>
            <div style={{ display: "flex", gap: 16 }}>
              <span style={{ color: "#22c55e", fontSize: 13, fontWeight: 700 }}>✅ {doneTasks} הושלמו</span>
              <span style={{ color: "#64748b", fontSize: 13 }}>⏳ {totalTasks - doneTasks} נותרו</span>
              <span style={{ color: "#0ea5e9", fontSize: 13, fontWeight: 700 }}>{progress}%</span>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 999, height: 10, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg, #0288D1, #22c55e)", borderRadius: 999, transition: "width 0.5s ease" }} />
          </div>
        </div>

        {/* Filters + Add Stage */}
        <div style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[{ key: "all", label: "הכל", emoji: "📋" }, { key: "active", label: "בתהליך", emoji: "🔄" }, { key: "todo", label: "עתידי", emoji: "⏳" }, { key: "done", label: "הושלם", emoji: "✅" }, { key: "test", label: "בדיקות", emoji: "🧪" }].map(f => (
              <button key={f.key} className="filter-btn" onClick={() => setFilter(f.key)} style={{ padding: "7px 16px", borderRadius: 999, background: filter === f.key ? "#0288D1" : "rgba(255,255,255,0.07)", color: filter === f.key ? "#fff" : "#94a3b8", fontSize: 13, fontWeight: filter === f.key ? 700 : 400, border: filter === f.key ? "1px solid #0288D1" : "1px solid rgba(255,255,255,0.1)" }}>
                {f.emoji} {f.label}
              </button>
            ))}
          </div>
          <button className="add-btn" onClick={() => setAddStageModal(true)} style={{ padding: "8px 18px", borderRadius: 999, background: "linear-gradient(135deg, #0288D1, #0369a1)", color: "#fff", border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
            ➕ הוסף שלב
          </button>
        </div>
      </div>

      {/* Stages */}
      <div style={{ maxWidth: 820, margin: "0 auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {filteredStages.map((stage, idx) => {
          const isCheckpoint = stage.isCheckpoint;
          const isAI = stage.id === 11;
          const cfg = statusConfig[stage.status] || statusConfig.todo;
          const tasks = stage.tasks || [];
          const prog = { done: tasks.filter(t => t.done).length, total: tasks.length, pct: tasks.length > 0 ? Math.round((tasks.filter(t => t.done).length / tasks.length) * 100) : 0 };
          const isExpanded = expandedStages[stage.id];
          const isCustom = String(stage.id).startsWith("custom-");

          return (
            <div key={stage.id} className="stage-card fade-in" style={{
              background: isCheckpoint ? "rgba(34,197,94,0.06)" : isAI ? "rgba(124,58,237,0.08)" : "rgba(255,255,255,0.04)",
              borderRadius: 14,
              border: isCheckpoint ? "1px solid rgba(34,197,94,0.25)" : isAI ? "1px solid rgba(124,58,237,0.35)" : `1px solid ${stage.status === "active" ? "rgba(245,158,11,0.3)" : "rgba(255,255,255,0.08)"}`,
              overflow: "hidden",
              animationDelay: `${idx * 0.03}s`,
            }}>
              {/* Header */}
              <div className="toggle-btn" onClick={() => toggleStage(stage.id)} style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: isCheckpoint ? "rgba(34,197,94,0.04)" : stage.status === "active" ? "rgba(245,158,11,0.04)" : "transparent" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                  <span style={{ fontSize: 20 }}>{stage.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ color: isCheckpoint ? "#4ade80" : "#f1f5f9", fontWeight: 700, fontSize: 14 }}>{stage.title}</span>
                      {!isCheckpoint && (
                        isAI ? (
                          <span style={{ padding: "2px 8px", borderRadius: 999, background: "linear-gradient(135deg,#7c3aed,#0288D1)", color: "#fff", fontSize: 11, fontWeight: 700 }}>✨ AI</span>
                        ) : (
                          <span style={{ padding: "2px 8px", borderRadius: 999, background: cfg.bg, color: cfg.color, fontSize: 11, fontWeight: 600, border: `1px solid ${cfg.border}` }}>
                            {stage.status === "active" && <span className="pulse" style={{ display: "inline-block", width: 5, height: 5, background: cfg.dot, borderRadius: "50%", marginLeft: 4 }} />}
                            {cfg.label}
                          </span>
                        )
                      )}
                    </div>
                    {tasks.length > 0 && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5 }}>
                        <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 999, height: 3, width: 100, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${prog.pct}%`, background: isCheckpoint ? "#22c55e" : isAI ? "linear-gradient(90deg,#7c3aed,#0288D1)" : stage.status === "done" ? "#22c55e" : stage.status === "active" ? "#f59e0b" : "#64748b", borderRadius: 999, transition: "width 0.4s ease" }} />
                        </div>
                        <span style={{ color: "#64748b", fontSize: 11 }}>{prog.done}/{prog.total}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {isCustom && (
                    <button onClick={e => { e.stopPropagation(); if(confirm("למחוק את השלב?")) deleteStage(stage.id); }} style={{ background: "none", border: "none", color: "#ef4444", fontSize: 14, cursor: "pointer", padding: "2px 6px", opacity: 0.6 }} title="מחק שלב">🗑️</button>
                  )}
                  <span style={{ color: "#475569", fontSize: 16, transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}>›</span>
                </div>
              </div>

              {/* Tasks */}
              {isExpanded && (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  {tasks.map((task) => (
                    <div key={task.id} className="task-row" style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 16px 9px 18px", borderBottom: "1px solid rgba(255,255,255,0.03)", background: "transparent", transition: "background 0.15s" }}>
                      <div className="checkbox" onClick={() => toggleTask(stage.id, task.id)} style={{ width: 18, height: 18, borderRadius: 5, border: task.done ? "none" : "2px solid rgba(255,255,255,0.2)", background: task.done ? (isCheckpoint ? "#22c55e" : "#0288D1") : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.15s ease" }}>
                        {task.done && <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>✓</span>}
                      </div>
                      <span onClick={() => toggleTask(stage.id, task.id)} style={{ color: task.done ? "#475569" : isCheckpoint ? "#86efac" : "#cbd5e1", fontSize: 13, textDecoration: task.done ? "line-through" : "none", flex: 1, cursor: "pointer", transition: "all 0.15s" }}>
                        {task.text}
                      </span>
                      <button className="info-btn" onClick={(e) => openModal(e, task, stage.id)} style={{ padding: "2px 4px", color: "#94a3b8", fontSize: 14, flexShrink: 0 }} title="פרטים">ℹ️</button>
                      <button className="del-btn" onClick={() => deleteTask(stage.id, task.id)} style={{ color: "#ef4444", fontSize: 13, padding: "2px 4px", flexShrink: 0 }} title="מחק">✕</button>
                    </div>
                  ))}
                  {!isCheckpoint && (
                    <div style={{ padding: "8px 18px" }}>
                      <button onClick={() => { setNewTask({ text: "", desc: "" }); setAddTaskModal(stage.id); }} style={{ background: "none", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: 8, color: "#475569", fontSize: 12, padding: "6px 14px", cursor: "pointer", width: "100%", textAlign: "right" }}>
                        ➕ הוסף משימה
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ textAlign: "center", marginTop: 40, color: "#334155", fontSize: 12 }}>
        משפט היום · Road Map v2.0 · שינויים נשמרים אוטומטית · ℹ️ לפרטים · ✕ למחיקה
      </div>
    </div>
  );
}
