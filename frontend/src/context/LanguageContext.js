import React, { createContext, useState, useContext } from 'react';

export const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'हिंदी', flag: '🇮🇳' },
  { code: 'or', label: 'ଓଡ଼ିଆ', flag: '🇮🇳' },
  { code: 'bn', label: 'বাংলা', flag: '🇮🇳' },
  { code: 'bh', label: 'भोजपुरी', flag: '🇮🇳' },
  { code: 'mt', label: 'मैथिली', flag: '🇮🇳' },
  { code: 'ta', label: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', label: 'తెలుగు', flag: '🇮🇳' },
  { code: 'as', label: 'অসমীয়া', flag: '🇮🇳' },
  { code: 'mr', label: 'मराठी', flag: '🇮🇳' },
  { code: 'gu', label: 'ગુજરાતી', flag: '🇮🇳' },
];

const TRANSLATIONS = {
  en: {
    dashboard: 'Dashboard', health: 'Health', symptoms: 'Symptoms', doctors: 'Doctors',
    pharmacy: 'Pharmacy', lab: 'Lab', reminders: 'Reminders', blog: 'Blog',
    logout: 'Logout', login: 'Login', register: 'Sign Up', profile: 'Profile',
    welcome: 'Welcome back', checkSymptoms: 'Check Symptoms', findDoctor: 'Find Doctor',
    orderMedicine: 'Order Medicine', bookTest: 'Book Lab Test', healthRecords: 'Health Records',
    timeline: 'Health Timeline', prescriptions: 'Prescriptions', chat: 'Live Chat',
    search: 'Search doctors, medicines, diseases...', darkMode: 'Dark Mode',
    language: 'Language', notifications: 'Notifications', noNotifications: 'No notifications',
    markAllRead: 'Mark all read', healthScore: 'Health Score', riskLevel: 'Risk Level',
    subscribe: 'Subscribe', inventory: 'Inventory', orderTracking: 'Order Tracking',
  },
  hi: {
    dashboard: 'डैशबोर्ड', health: 'स्वास्थ्य', symptoms: 'लक्षण', doctors: 'डॉक्टर',
    pharmacy: 'फार्मेसी', lab: 'लैब', reminders: 'रिमाइंडर', blog: 'ब्लॉग',
    logout: 'लॉगआउट', login: 'लॉगिन', register: 'साइन अप', profile: 'प्रोफाइल',
    welcome: 'वापस स्वागत है', checkSymptoms: 'लक्षण जांचें', findDoctor: 'डॉक्टर खोजें',
    orderMedicine: 'दवाई मंगाएं', bookTest: 'लैब टेस्ट बुक करें', healthRecords: 'स्वास्थ्य रिकॉर्ड',
    timeline: 'स्वास्थ्य टाइमलाइन', prescriptions: 'पर्चे', chat: 'लाइव चैट',
    search: 'डॉक्टर, दवाई, बीमारी खोजें...', darkMode: 'डार्क मोड',
    language: 'भाषा', notifications: 'सूचनाएं', noNotifications: 'कोई सूचना नहीं',
    markAllRead: 'सभी पढ़ा हुआ', healthScore: 'स्वास्थ्य स्कोर', riskLevel: 'जोखिम स्तर',
    subscribe: 'सदस्यता', inventory: 'इन्वेंटरी', orderTracking: 'ऑर्डर ट्रैकिंग',
  },
  or: {
    dashboard: 'ଡ୍ୟାଶବୋର୍ଡ', health: 'ସ୍ୱାସ୍ଥ୍ୟ', symptoms: 'ଲକ୍ଷଣ', doctors: 'ଡାକ୍ତର',
    pharmacy: 'ଫାର୍ମାସି', lab: 'ଲ୍ୟାବ', reminders: 'ରିମାଇଣ୍ଡର', blog: 'ବ୍ଲଗ',
    logout: 'ଲଗଆଉଟ', login: 'ଲଗଇନ', register: 'ସାଇନ ଅପ', profile: 'ପ୍ରୋଫାଇଲ',
    welcome: 'ସ୍ୱାଗତ', checkSymptoms: 'ଲକ୍ଷଣ ଯାଞ୍ଚ', findDoctor: 'ଡାକ୍ତର ଖୋଜ',
    orderMedicine: 'ଔଷଧ ଅର୍ଡର', bookTest: 'ଲ୍ୟାବ ଟେଷ୍ଟ ବୁକ', healthRecords: 'ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ',
    timeline: 'ସ୍ୱାସ୍ଥ୍ୟ ଟାଇମଲାଇନ', prescriptions: 'ପ୍ରେସ୍କ୍ରିପ୍ସନ', chat: 'ଲାଇଭ ଚ୍ୟାଟ',
    search: 'ଡାକ୍ତର, ଔଷଧ, ରୋଗ ଖୋଜ...', darkMode: 'ଡାର୍କ ମୋଡ',
    language: 'ଭାଷା', notifications: 'ବିଜ୍ଞପ୍ତି', noNotifications: 'କୌଣସି ବିଜ୍ଞପ୍ତି ନାହିଁ',
    markAllRead: 'ସବୁ ପଢ଼ା', healthScore: 'ସ୍ୱାସ୍ଥ୍ୟ ସ୍କୋର', riskLevel: 'ଝୁଁକି ସ୍ତର',
    subscribe: 'ସଦସ୍ୟତା', inventory: 'ଇନ୍ଭେଣ୍ଟୋରୀ', orderTracking: 'ଅର୍ଡର ଟ୍ରାକିଂ',
  },
  bn: {
    dashboard: 'ড্যাশবোর্ড', health: 'স্বাস্থ্য', symptoms: 'উপসর্গ', doctors: 'ডাক্তার',
    pharmacy: 'ফার্মেসি', lab: 'ল্যাব', reminders: 'রিমাইন্ডার', blog: 'ব্লগ',
    logout: 'লগআউট', login: 'লগইন', register: 'সাইন আপ', profile: 'প্রোফাইল',
    welcome: 'স্বাগতম', checkSymptoms: 'উপসর্গ পরীক্ষা', findDoctor: 'ডাক্তার খুঁজুন',
    orderMedicine: 'ওষুধ অর্ডার', bookTest: 'ল্যাব টেস্ট বুক', healthRecords: 'স্বাস্থ্য রেকর্ড',
    timeline: 'স্বাস্থ্য টাইমলাইন', prescriptions: 'প্রেসক্রিপশন', chat: 'লাইভ চ্যাট',
    search: 'ডাক্তার, ওষুধ, রোগ খুঁজুন...', darkMode: 'ডার্ক মোড',
    language: 'ভাষা', notifications: 'বিজ্ঞপ্তি', noNotifications: 'কোনো বিজ্ঞপ্তি নেই',
    markAllRead: 'সব পড়া', healthScore: 'স্বাস্থ্য স্কোর', riskLevel: 'ঝুঁকি স্তর',
    subscribe: 'সাবস্ক্রাইব', inventory: 'ইনভেন্টরি', orderTracking: 'অর্ডার ট্র্যাকিং',
  },
  ta: {
    dashboard: 'டாஷ்போர்டு', health: 'உடல்நலம்', symptoms: 'அறிகுறிகள்', doctors: 'மருத்துவர்',
    pharmacy: 'மருந்தகம்', lab: 'ஆய்வகம்', reminders: 'நினைவூட்டல்', blog: 'வலைப்பதிவு',
    logout: 'வெளியேறு', login: 'உள்நுழை', register: 'பதிவு செய்', profile: 'சுயவிவரம்',
    welcome: 'மீண்டும் வரவேற்கிறோம்', checkSymptoms: 'அறிகுறி சரிபார்', findDoctor: 'மருத்துவர் தேடு',
    orderMedicine: 'மருந்து ஆர்டர்', bookTest: 'ஆய்வக சோதனை', healthRecords: 'உடல்நல பதிவுகள்',
    timeline: 'உடல்நல காலவரிசை', prescriptions: 'மருந்துச்சீட்டு', chat: 'நேரடி அரட்டை',
    search: 'மருத்துவர், மருந்து, நோய் தேடு...', darkMode: 'இருண்ட பயன்முறை',
    language: 'மொழி', notifications: 'அறிவிப்புகள்', noNotifications: 'அறிவிப்புகள் இல்லை',
    markAllRead: 'அனைத்தும் படித்தது', healthScore: 'உடல்நல மதிப்பெண்', riskLevel: 'ஆபத்து நிலை',
    subscribe: 'சந்தா', inventory: 'சரக்கு', orderTracking: 'ஆர்டர் கண்காணிப்பு',
  },
  te: {
    dashboard: 'డాష్‌బోర్డ్', health: 'ఆరోగ్యం', symptoms: 'లక్షణాలు', doctors: 'వైద్యులు',
    pharmacy: 'ఫార్మసీ', lab: 'ల్యాబ్', reminders: 'రిమైండర్లు', blog: 'బ్లాగ్',
    logout: 'లాగ్అవుట్', login: 'లాగిన్', register: 'సైన్ అప్', profile: 'ప్రొఫైల్',
    welcome: 'తిరిగి స్వాగతం', checkSymptoms: 'లక్షణాలు తనిఖీ', findDoctor: 'వైద్యుడిని కనుగొనండి',
    orderMedicine: 'మందు ఆర్డర్', bookTest: 'ల్యాబ్ టెస్ట్ బుక్', healthRecords: 'ఆరోగ్య రికార్డులు',
    timeline: 'ఆరోగ్య టైమ్‌లైన్', prescriptions: 'ప్రిస్క్రిప్షన్లు', chat: 'లైవ్ చాట్',
    search: 'వైద్యులు, మందులు, వ్యాధులు వెతకండి...', darkMode: 'డార్క్ మోడ్',
    language: 'భాష', notifications: 'నోటిఫికేషన్లు', noNotifications: 'నోటిఫికేషన్లు లేవు',
    markAllRead: 'అన్నీ చదివాను', healthScore: 'ఆరోగ్య స్కోర్', riskLevel: 'రిస్క్ స్థాయి',
    subscribe: 'సబ్‌స్క్రైబ్', inventory: 'ఇన్వెంటరీ', orderTracking: 'ఆర్డర్ ట్రాకింగ్',
  },
  bh: {
    dashboard: 'डैशबोर्ड', health: 'स्वास्थ्य', symptoms: 'लक्षण', doctors: 'डॉक्टर',
    pharmacy: 'दवाई दुकान', lab: 'लैब', reminders: 'याद दिलावा', blog: 'ब्लॉग',
    logout: 'लॉगआउट', login: 'लॉगिन', register: 'रजिस्टर', profile: 'प्रोफाइल',
    welcome: 'फिर से स्वागत बा', checkSymptoms: 'लक्षण जांचीं', findDoctor: 'डॉक्टर खोजीं',
    orderMedicine: 'दवाई मंगाईं', bookTest: 'लैब टेस्ट बुक करीं', healthRecords: 'स्वास्थ्य रिकॉर्ड',
    timeline: 'स्वास्थ्य टाइमलाइन', prescriptions: 'पर्चा', chat: 'लाइव चैट',
    search: 'डॉक्टर, दवाई, बीमारी खोजीं...', darkMode: 'डार्क मोड',
    language: 'भाषा', notifications: 'सूचना', noNotifications: 'कवनो सूचना नइखे',
    markAllRead: 'सब पढ़ल', healthScore: 'स्वास्थ्य स्कोर', riskLevel: 'जोखिम स्तर',
    subscribe: 'सदस्यता', inventory: 'स्टॉक', orderTracking: 'ऑर्डर ट्रैकिंग',
  },
  mt: {
    dashboard: 'डैशबोर्ड', health: 'स्वास्थ्य', symptoms: 'लक्षण', doctors: 'चिकित्सक',
    pharmacy: 'औषधालय', lab: 'प्रयोगशाला', reminders: 'स्मरण', blog: 'ब्लॉग',
    logout: 'निकास', login: 'प्रवेश', register: 'पंजीकरण', profile: 'परिचय',
    welcome: 'पुनः स्वागत', checkSymptoms: 'लक्षण जाँच', findDoctor: 'चिकित्सक खोज',
    orderMedicine: 'दवाई मंगाउ', bookTest: 'परीक्षण बुक', healthRecords: 'स्वास्थ्य अभिलेख',
    timeline: 'स्वास्थ्य समयरेखा', prescriptions: 'नुस्खा', chat: 'सीधा वार्तालाप',
    search: 'चिकित्सक, दवाई, रोग खोजू...', darkMode: 'अंधकार मोड',
    language: 'भाषा', notifications: 'सूचना', noNotifications: 'कोनो सूचना नहि',
    markAllRead: 'सब पढ़ल', healthScore: 'स्वास्थ्य अंक', riskLevel: 'जोखिम स्तर',
    subscribe: 'सदस्यता', inventory: 'भंडार', orderTracking: 'ऑर्डर ट्रैकिंग',
  },
  as: {
    dashboard: 'ডেচব\'ৰ্ড', health: 'স্বাস্থ্য', symptoms: 'লক্ষণ', doctors: 'চিকিৎসক',
    pharmacy: 'ফাৰ্মাচি', lab: 'পৰীক্ষাগাৰ', reminders: 'স্মৰণিকা', blog: 'ব্লগ',
    logout: 'লগআউট', login: 'লগইন', register: 'পঞ্জীয়ন', profile: 'প্ৰফাইল',
    welcome: 'পুনৰ স্বাগতম', checkSymptoms: 'লক্ষণ পৰীক্ষা', findDoctor: 'চিকিৎসক বিচাৰক',
    orderMedicine: 'দৰব অৰ্ডাৰ', bookTest: 'পৰীক্ষা বুক', healthRecords: 'স্বাস্থ্য তথ্য',
    timeline: 'স্বাস্থ্য সময়ৰেখা', prescriptions: 'প্ৰেছক্ৰিপচন', chat: 'লাইভ চেট',
    search: 'চিকিৎসক, দৰব, ৰোগ বিচাৰক...', darkMode: 'ডাৰ্ক মোড',
    language: 'ভাষা', notifications: 'জাননী', noNotifications: 'কোনো জাননী নাই',
    markAllRead: 'সকলো পঢ়া', healthScore: 'স্বাস্থ্য স্কোৰ', riskLevel: 'বিপদৰ স্তৰ',
    subscribe: 'চাবস্ক্ৰাইব', inventory: 'ভঁৰাল', orderTracking: 'অৰ্ডাৰ ট্ৰেকিং',
  },
  mr: {
    dashboard: 'डॅशबोर्ड', health: 'आरोग्य', symptoms: 'लक्षणे', doctors: 'डॉक्टर',
    pharmacy: 'औषधालय', lab: 'प्रयोगशाळा', reminders: 'स्मरणपत्र', blog: 'ब्लॉग',
    logout: 'लॉगआउट', login: 'लॉगिन', register: 'नोंदणी', profile: 'प्रोफाइल',
    welcome: 'पुन्हा स्वागत', checkSymptoms: 'लक्षणे तपासा', findDoctor: 'डॉक्टर शोधा',
    orderMedicine: 'औषध मागवा', bookTest: 'लॅब टेस्ट बुक', healthRecords: 'आरोग्य नोंदी',
    timeline: 'आरोग्य टाइमलाइन', prescriptions: 'प्रिस्क्रिप्शन', chat: 'थेट चॅट',
    search: 'डॉक्टर, औषध, आजार शोधा...', darkMode: 'डार्क मोड',
    language: 'भाषा', notifications: 'सूचना', noNotifications: 'कोणतीही सूचना नाही',
    markAllRead: 'सर्व वाचले', healthScore: 'आरोग्य गुण', riskLevel: 'धोका पातळी',
    subscribe: 'सदस्यता', inventory: 'यादी', orderTracking: 'ऑर्डर ट्रॅकिंग',
  },
  gu: {
    dashboard: 'ડૅશબોર્ડ', health: 'આરોગ્ય', symptoms: 'લક્ષણો', doctors: 'ડૉક્ટર',
    pharmacy: 'ફાર્મસી', lab: 'લૅબ', reminders: 'રિમાઇન્ડર', blog: 'બ્લૉગ',
    logout: 'લૉગઆઉટ', login: 'લૉગઇન', register: 'સાઇન અપ', profile: 'પ્રોફાઇલ',
    welcome: 'ફરી સ્વાગત', checkSymptoms: 'લક્ષણ તપાસો', findDoctor: 'ડૉક્ટર શોધો',
    orderMedicine: 'દવા ઑર્ડર', bookTest: 'લૅબ ટેસ્ટ બુક', healthRecords: 'આરોગ્ય રેકૉર્ડ',
    timeline: 'આરોગ્ય ટાઇમલાઇન', prescriptions: 'પ્રિસ્ક્રિપ્શન', chat: 'લાઇવ ચૅટ',
    search: 'ડૉક્ટર, દવા, રોગ શોધો...', darkMode: 'ડાર્ક મોડ',
    language: 'ભાષા', notifications: 'સૂચનાઓ', noNotifications: 'કોઈ સૂચના નથી',
    markAllRead: 'બધું વાંચ્યું', healthScore: 'આરોગ્ય સ્કોર', riskLevel: 'જોખમ સ્તર',
    subscribe: 'સબ્સ્ક્રાઇબ', inventory: 'ઇન્વેન્ટરી', orderTracking: 'ઑર્ડર ટ્રૅકિંગ',
  },
};

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');

  const changeLang = (code) => { setLang(code); localStorage.setItem('lang', code); };
  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t, LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => useContext(LanguageContext);
