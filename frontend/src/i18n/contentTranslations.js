import {
  SAFETY_RESOURCES,
  EDUCATION_MODULES,
  WOMENS_HEALTH_TOPICS,
  EMERGENCY_REFERENCE_NUMBERS,
  EMERGENCY_REGIONS,
} from "../data/mockData.js";
import { EDUCATION_QUIZZES } from "../data/educationQuizzes.js";
import { QUIZ_OVERRIDES } from "./quizTranslations.js";
import {
  RESOURCE_CHECKLIST_OVERRIDES,
  EDUCATION_DETAIL_OVERRIDES,
  HEALTH_DETAIL_OVERRIDES,
  PCOS_CARDS_TRANSLATIONS,
  FOCUS_NOTES_TRANSLATIONS,
  EMERGENCY_REF_OVERRIDES,
} from "./detailTranslations.js";

const RESOURCE_OVERRIDES = {
  de: {
    "res-1": { category: "Sicherheitsplanung", title: "Persönlicher Sicherheits- & Reiseplan", summary: "Schritt-für-Schritt-Checkliste für sichere Arbeitswege, Ankunftszeiten und sichere öffentliche Orte." },
    "res-2": { category: "Digitale Privatsphäre", title: "Standortfreigabe & Social Media absichern", summary: "App-Berechtigungen prüfen, Standortdaten in Fotos entfernen und App-basierte 2FA aktivieren." },
    "res-3": { category: "Hilfeverzeichnis", title: "Nationale & lokale Hilfs- und Krisennummern", summary: "Informationen zum Finden verifizierter Krisenzentren, Rechtsberatung und vertraulicher Beratungsstellen." },
    "res-4": { category: "Arbeitsplatz & Campus", title: "Rechte am Arbeitsplatz & auf dem Campus", summary: "Überblick über Dokumentation, HR-Meldewege, Campus-Begleitdienste und Beratungsstellen." },
    "res-5": { category: "Sicherheitsplanung", title: "ÖPNV & nächtliche Fahrdienste sicher nutzen", summary: "Praktische Tipps für Haltestellen, lizenzierte Fahrdienste und Wachsamkeit bei Nachtfahrten." },
    "res-6": { category: "Reisen & Unterkunft", title: "Checkliste für Alleinreisende & Hotels", summary: "Vorbereitung für Soloreisen, Prüfung von Türschlössern und Offline-Kopien wichtiger Dokumente." },
    "res-7": { category: "Digitale Privatsphäre", title: "Unerwünschtes Geräte-Tracking erkennen", summary: "Unbekannte Bluetooth-Tracker erkennen, angemeldete Geräte prüfen und Freigaben sperren." },
    "res-8": { category: "Hilfeverzeichnis", title: "Einer Freundin in schwieriger Lage beistehen", summary: "Einfühlsame Unterstützungstipps, ohne Druck auszuüben und mit Achtung ihrer Entscheidungen." },
    "res-9": { category: "Selbstverteidigung & Flucht", title: "Grundlagen der Selbstverteidigung & Flucht", summary: "Deeskalation zuerst: Abstand gewinnen, sich sicher aus Griffen lösen, Stimme nutzen und Hilfe erreichen." },
    "res-10": { category: "Digitale Privatsphäre", title: "Hilfe bei Online-Missbrauch, Fake-Profilen & Doxxing", summary: "Konkrete Schritte zur Beweissicherung und Entfernung nicht einvernehmlicher Bilder oder persönlicher Daten." },
  },
  fr: {
    "res-1": { category: "Planification sécurité", title: "Plan personnel de sécurité et de trajet", summary: "Liste étape par étape pour préparer vos déplacements, heures d'arrivée et lieux sûrs." },
    "res-2": { category: "Vie privée numérique", title: "Sécuriser localisation et réseaux sociaux", summary: "Vérifier les permissions d'applications, supprimer les métadonnées photo et activer la 2FA." },
    "res-3": { category: "Annuaire d'aide", title: "Lignes d'écoute et numéros de soutien", summary: "Comment trouver des centres d'accueil, cliniques juridiques et services d'écoute confidentiels." },
    "res-4": { category: "Travail & Campus", title: "Droits au travail et sur le campus", summary: "Aperçu de la documentation d'incidents, recours RH, escortes campus et associations." },
    "res-5": { category: "Planification sécurité", title: "Transports publics et VTC de nuit", summary: "Habitudes pratiques pour attendre en lieu sûr et vérifier les véhicules VTC." },
    "res-6": { category: "Voyage & Hébergement", title: "Sécurité en voyage solo et à l'hôtel", summary: "Vérifier serrures et verrous, conserver des copies hors ligne et éviter la géolocalisation en direct." },
    "res-7": { category: "Vie privée numérique", title: "Repérer le pistage numérique non désiré", summary: "Détecter les traceurs Bluetooth inconnus, contrôler les appareils connectés et verrouiller les accès." },
    "res-8": { category: "Annuaire d'aide", title: "Soutenir une amie en situation difficile", summary: "Conseils d'écoute bienveillante respectant son autonomie et ses choix." },
    "res-9": { category: "Autodéfense & Évasion", title: "Bases d'autodéfense et de mise en sécurité", summary: "Priorité à la désescalade : créer de l'espace, se dégager par le pouce, alerter et fuir." },
    "res-10": { category: "Vie privée numérique", title: "Réponse au doxxing, faux comptes et abus d'images", summary: "Conserver les preuves, utiliser StopNCII et signaler les contenus non consentis." },
  },
  es: {
    "res-1": { category: "Planificación de seguridad", title: "Plan personal de seguridad y trayectos", summary: "Lista paso a paso para planificar rutas, horarios de llegada y lugares públicos seguros." },
    "res-2": { category: "Privacidad digital", title: "Proteger ubicación y redes sociales", summary: "Revisar permisos de apps, quitar ubicación de fotos y activar verificación en dos pasos." },
    "res-3": { category: "Directorio de apoyo", title: "Líneas nacionales y locales de ayuda", summary: "Cómo ubicar centros de crisis, asesoría legal gratuita y líneas confidenciales." },
    "res-4": { category: "Trabajo y Campus", title: "Derechos de seguridad laboral y universitaria", summary: "Prácticas de registro, canales de RR. HH., acompañamiento y defensorías." },
    "res-5": { category: "Planificación de seguridad", title: "Transporte público y viajes nocturnos", summary: "Hábitos prácticos para esperar en zonas iluminadas y verificar vehículos." },
    "res-6": { category: "Viajes y alojamiento", title: "Lista de seguridad para viajes en solitario", summary: "Revisar cerraduras al llegar, guardar documentos sin conexión y evitar etiquetas en vivo." },
    "res-7": { category: "Privacidad digital", title: "Detectar rastreo no deseado en dispositivos", summary: "Identificar rastreadores Bluetooth desconocidos y cerrar sesiones sospechosas." },
    "res-8": { category: "Directorio de apoyo", title: "Cómo apoyar a una amiga en una situación difícil", summary: "Consejos de escucha sin juicios, respetando sus tiempos y decisiones." },
    "res-9": { category: "Defensa personal y escape", title: "Fundamentos de defensa personal y escape", summary: "Priorizar distancia, postura segura, voz firme, liberación por el pulgar y salida rápida." },
    "res-10": { category: "Privacidad digital", title: "Respuesta ante doxxing, suplantación y abuso visual", summary: "Guardar pruebas completas, usar StopNCII y solicitar retirada de contenido." },
  },
  ar: {
    "res-1": { category: "التخطيط للأمان", title: "خطة الأمان الشخصي والتنقل", summary: "خطوات عملية لتخطيط المسار ومشاركة وقت الوصول مع جهات موثوقة وتحديد الأماكن الآمنة." },
    "res-2": { category: "الخصوصية الرقمية", title: "تأمين مشاركة الموقع وحسابات التواصل", summary: "مراجعة أذونات التطبيقات وإزالة بيانات الموقع من الصور وتفعيل التحقق بخطوتين." },
    "res-3": { category: "دليل خدمات الدعم", title: "دليل خطوط الدعم المحلية والوطنية", summary: "كيفية العثور على مراكز الدعم القانوني والنفسي السرية والموثوقة." },
    "res-4": { category: "العمل والجامعة", title: "حقوق الأمان في العمل والحرم الجامعي", summary: "طرق توثيق الحوادث ومسارات الإبلاغ وخدمات المرافقة الجامعية." },
    "res-5": { category: "التخطيط للأمان", title: "فحوصات المواصلات العامة والرحلات الليلية", summary: "عادات عملية للانتظار في أماكن مضاءة والتحقق من بيانات المركبة والسائق." },
    "res-6": { category: "السفر والإقامة", title: "قائمة أمان السفر الفردي والفنادق", summary: "فحص الأقفال عند الوصول والاحتفاظ بنسخ غير متصلة للوثائق وتجنب النشر المباشر للموقع." },
    "res-7": { category: "الخصوصية الرقمية", title: "اكتشاف التتبع غير المرغوب عبر الأجهزة", summary: "رصد أجهزة تتبع البلوتوث المجهولة ومراجعة الأجهزة المتصلة بحساباتكِ." },
    "res-8": { category: "دليل خدمات الدعم", title: "مساندة صديقة تمر بظرف صعب", summary: "نصائح للاستماع الهادئ دون ضغط مع احترام اختياراتها وتقديم الدعم العملي." },
    "res-9": { category: "الدفاع عن النفس والهروب", title: "أساسيات الدفاع عن النفس والخروج الآمن", summary: "الأولوية لتوسيع المسافة وتهدئة الموقف واستخدام الصوت والحركات الآمنة للوصول لمكان مأهول." },
    "res-10": { category: "الخصوصية الرقمية", title: "التعامل مع الابتزاز الرقمي وانتحال الهوية والتشهير", summary: "حفظ الأدلة أولًا واستخدام أدوات مثل StopNCII والإبلاغ الرسمي." },
  },
  ur: {
    "res-1": { category: "حفاظتی منصوبہ بندی", title: "ذاتی حفاظت اور سفر کا منصوبہ", summary: "سفر کے راستے طے کرنے، بااعتماد رابطے کو وقت بتانے اور محفوظ عوامی مقامات پہچاننے کی گائیڈ۔" },
    "res-2": { category: "ڈیجیٹل پرائیویسی", title: "لوکیشن شیئرنگ اور سوشل میڈیا محفوظ بنانا", summary: "ایپ اجازتوں کا جائزہ، تصاویر سے لوکیشن ہٹانا اور 2FA فعال کرنا۔" },
    "res-3": { category: "مدد کی ڈائریکٹری", title: "قومی و مقامی ہیلپ لائنز گائیڈ", summary: "مستند بحرانی مراکز، قانونی معاونت اور خفیہ مشاورت کی خدمات تلاش کرنے کا طریقہ۔" },
    "res-4": { category: "کام اور کیمپس", title: "کام کی جگہ اور یونیورسٹی میں تحفظ کے حقوق", summary: "واقعات کی دستاویز سازی، HR رپورٹس اور کیمپس سیکیورٹی خدمات کا جائزہ۔" },
    "res-5": { category: "حفاظتی منصوبہ بندی", title: "پبلک ٹرانسپورٹ اور رات کی رائیڈ شیئر احتیاطیں", summary: "روشن مقامات پر انتظار اور سواری میں بیٹھنے سے پہلے گاڑی و ڈرائیور کی تصدیق۔" },
    "res-6": { category: "سفر اور رہائش", title: "تنہا سفر اور ہوٹل روم سیفٹی چیک لسٹ", summary: "دروازوں کے تالے چیک کرنا، دستاویزات کی آف لائن کاپیاں رکھنا اور لائیو لوکیشن پوسٹ نہ کرنا۔" },
    "res-7": { category: "ڈیجیٹل پرائیویسی", title: "غیر مطلوب ڈیوائس ٹریکنگ کی پہچان", summary: "نامعلوم بلوٹوتھ ٹریکرز کی جانچ اور اکاؤنٹس سے اجنبی ڈیوائسز ہٹانا۔" },
    "res-8": { category: "مدد کی ڈائریکٹری", title: "مشکل میں دوست کی مدد کیسے کریں", summary: "دباؤ ڈالے بغیر ہمدردی سے سننا اور قابلِ اعتماد ہیلپ لائنز شیئر کرنا۔" },
    "res-9": { category: "سیلف ڈیفنس اور بچاؤ", title: "ذاتی دفاع اور محفوظ فرار کے بنیادی اصول", summary: "پہلے فاصلہ بنانا، بلند آواز میں خبردار کرنا، گرفت چھڑانا اور فوراً محفوظ مقام تک پہنچنا۔" },
    "res-10": { category: "ڈیجیٹل پرائیویسی", title: "آن لائن ہراسانی، جعلی اکاؤنٹس اور ڈوکسنگ کا حل", summary: "اسکرین شاٹ ثبوت محفوظ کرنا، StopNCII استعمال کرنا اور باضابطہ رپورٹ کرنا۔" },
  },
  hi: {
    "res-1": { category: "सुरक्षा योजना", title: "व्यक्तिगत सुरक्षा और यात्रा योजना बनाना", summary: "यात्रा की योजना बनाने, भरोसेमंद संपर्कों को समय बताने और सुरक्षित स्थान चुनने की चेकलिस्ट।" },
    "res-2": { category: "डिजिटल गोपनीयता", title: "लोकेशन शेयरिंग और सोशल मीडिया सुरक्षित करना", summary: "ऐप अनुमतियां जांचें, फ़ोटो लोकेशन डेटा हटाएं और 2FA चालू करें।" },
    "res-3": { category: "सहायता निर्देशिका", title: "राष्ट्रीय और स्थानीय सहायता हेल्पलाइन गाइड", summary: "सत्यापित संकट केंद्र, कानूनी सहायता और गोपनीय परामर्श सेवाएं खोजने की जानकारी।" },
    "res-4": { category: "कार्यस्थल व कैंपस", title: "कार्यस्थल और कैंपस सुरक्षा अधिकार", summary: "घटनाओं का रिकॉर्ड रखना, HR रिपोर्टिंग और कैंपस एस्कॉर्ट सेवाओं का परिचय।" },
    "res-5": { category: "सुरक्षा योजना", title: "पब्लिक ट्रांसपोर्ट और रात की राइडशेयर जांच", summary: "रोशन स्थानों पर प्रतीक्षा करना और बैठने से पहले वाहन व चालक की पुष्टि करना।" },
    "res-6": { category: "यात्रा व आवास", title: "अकेले यात्रा और होटल सुरक्षा चेकलिस्ट", summary: "दरवाज़ों के ताले जांचना, दस्तावेज़ ऑफ़लाइन सहेजना और लाइव लोकेशन पोस्ट न करना।" },
    "res-7": { category: "डिजिटल गोपनीयता", title: "अनचाहे डिवाइस ट्रैकिंग को पहचानना", summary: "अज्ञात ब्लूटूथ ट्रैकर जांचना और क्लाउड खातों से अनजान डिवाइस हटाना।" },
    "res-8": { category: "सहायता निर्देशिका", title: "कठिन स्थिति में किसी मित्र का सहयोग करना", summary: "बिना दबाव डाले शांत रहकर सुनना और सुरक्षित विकल्प साझा करना।" },
    "res-9": { category: "आत्मरक्षा व बचाव", title: "व्यक्तिगत आत्मरक्षा और सुरक्षित बचाव के मूल सिद्धांत", summary: "दूरी बनाना, तेज़ आवाज़ में रोकना, पकड़ छुड़ाना और भीड़-भाड़ वाले सुरक्षित स्थान पर पहुंचना।" },
    "res-10": { category: "डिजिटल गोपनीयता", title: "ऑनलाइन छवि दुरुपयोग, फ़र्ज़ी खाते और डॉक्सिंग से बचाव", summary: "साक्ष्य सुरक्षित रखना, StopNCII उपयोग करना और प्लेटफ़ॉर्म पर रिपोर्ट करना।" },
  },
  zh: {
    "res-1": { category: "安全规划", title: "制定个人安全与出行计划", summary: "规划日常通勤、向可信联系人报备到达时间并识别安全公共场所的步骤清单。" },
    "res-2": { category: "数字隐私", title: "保护位置共享与社交媒体账号", summary: "审查应用权限、清除照片位置信息并启用验证器双重验证（2FA）。" },
    "res-3": { category: "支持服务目录", title: "国家及本地求助热线指南", summary: "了解如何查找经核实的危机中心、法律援助诊所和保密心理支持服务。" },
    "res-4": { category: "职场与校园", title: "了解职场与校园安全权益", summary: "事件记录规范、HR 申诉渠道、校园夜间护送服务及权益机构介绍。" },
    "res-5": { category: "安全规划", title: "公共交通与夜间网约车安全核查", summary: "在明亮有人处候车，上车前核对车牌、车型与司机信息的实用习惯。" },
    "res-6": { category: "旅行与住宿", title: "独自旅行与酒店房间安全清单", summary: "核对门窗锁具、保留证件离线副本，退房前避免发布实时位置。" },
    "res-7": { category: "数字隐私", title: "识别并排查未知设备追踪", summary: "检测未知蓝牙追踪器、检查云账户已登录设备并收紧共享权限。" },
    "res-8": { category: "支持服务目录", title: "支持处于困境中的朋友", summary: "以不评判、尊重自主权的沟通方式倾听并提供切实协助。" },
    "res-9": { category: "防身与脱险", title: "个人防身与安全脱险基础", summary: "坚持降级冲突优先：拉开距离、高声喝止、顺拇指方向挣脱并迅速前往有人处求助。" },
    "res-10": { category: "数字隐私", title: "应对网络图像侵害、冒充与人肉搜索", summary: "第一时间完整取证、使用 StopNCII 阻断传播并向平台及执法机构举报。" },
  },
  pa: {
    "res-1": { category: "ਸੁਰੱਖਿਆ ਯੋਜਨਾ", title: "ਨਿੱਜੀ ਸੁਰੱਖਿਆ ਅਤੇ ਯਾਤਰਾ ਯੋਜਨਾ ਬਣਾਉਣਾ", summary: "ਰੋਜ਼ਾਨਾ ਸਫ਼ਰ ਦੀ ਯੋਜਨਾ ਬਣਾਉਣ, ਭਰੋਸੇਮੰਦ ਸੰਪਰਕਾਂ ਨੂੰ ਪਹੁੰਚਣ ਦਾ ਸਮਾਂ ਦੱਸਣ ਅਤੇ ਸੁਰੱਖਿਅਤ ਥਾਵਾਂ ਪਛਾਣਨ ਦੀ ਚੈੱਕਲਿਸਟ।" },
    "res-2": { category: "ਡਿਜੀਟਲ ਗੁਪਤਤਾ", title: "ਲੋਕੇਸ਼ਨ ਸ਼ੇਅਰਿੰਗ ਅਤੇ ਸੋਸ਼ਲ ਮੀਡੀਆ ਸੁਰੱਖਿਅਤ ਕਰਨਾ", summary: "ਐਪ ਇਜਾਜ਼ਤਾਂ ਦੀ ਜਾਂਚ ਕਰੋ, ਫ਼ੋਟੋਆਂ ਵਿੱਚੋਂ ਲੋਕੇਸ਼ਨ ਡੇਟਾ ਹਟਾਓ ਅਤੇ 2FA ਚਾਲੂ ਕਰੋ।" },
    "res-3": { category: "ਸਹਾਇਤਾ ਡਾਇਰੈਕਟਰੀ", title: "ਰਾਸ਼ਟਰੀ ਅਤੇ ਸਥਾਨਕ ਸਹਾਇਤਾ ਹੈਲਪਲਾਈਨ ਗਾਈਡ", summary: "ਤਸਦੀਕਸ਼ੁਦਾ ਸੰਕਟ ਕੇਂਦਰਾਂ, ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ ਅਤੇ ਗੁਪਤ ਸਲਾਹ ਸੇਵਾਵਾਂ ਨੂੰ ਲੱਭਣ ਬਾਰੇ ਜਾਣਕਾਰੀ।" },
    "res-4": { category: "ਕੰਮ ਅਤੇ ਕੈਂਪਸ", title: "ਕੰਮ ਅਤੇ ਕੈਂਪਸ ਸੁਰੱਖਿਆ ਅਧਿਕਾਰਾਂ ਨੂੰ ਸਮਝਣਾ", summary: "ਘਟਨਾਵਾਂ ਦਾ ਰਿਕਾਰਡ ਰੱਖਣ, HR ਸ਼ਿਕਾਇਤ ਮਾਰਗਾਂ ਅਤੇ ਕੈਂਪਸ ਸੁਰੱਖਿਆ ਸੇਵਾਵਾਂ ਦੀ ਜਾਣ-ਪਛਾਣ।" },
    "res-5": { category: "ਸੁਰੱਖਿਆ ਯੋਜਨਾ", title: "ਜਨਤਕ ਆਵਾਜਾਈ ਅਤੇ ਰਾਤ ਦੀ ਰਾਈਡਸ਼ੇਅਰ ਜਾਂਚ", summary: "ਰੋਸ਼ਨੀ ਵਾਲੀਆਂ ਥਾਵਾਂ 'ਤੇ ਉਡੀਕ ਕਰਨ ਅਤੇ ਬੈਠਣ ਤੋਂ ਪਹਿਲਾਂ ਵਾਹਨ ਤੇ ਡਰਾਈਵਰ ਦੀ ਪੁਸ਼ਟੀ ਕਰਨ ਦੀਆਂ ਆਦਤਾਂ।" },
    "res-6": { category: "ਯਾਤਰਾ ਅਤੇ ਰਿਹਾਇਸ਼", title: "ਇਕੱਲੇ ਸਫ਼ਰ ਅਤੇ ਹੋਟਲ ਕਮਰੇ ਦੀ ਸੁਰੱਖਿਆ ਚੈੱਕਲਿਸਟ", summary: "ਦਰਵਾਜ਼ਿਆਂ ਦੇ ਤਾਲੇ ਜਾਂਚਣਾ, ਦਸਤਾਵੇਜ਼ਾਂ ਦੀਆਂ ਆਫ਼ਲਾਈਨ ਕਾਪੀਆਂ ਰੱਖਣਾ ਅਤੇ ਲਾਈਵ ਲੋਕੇਸ਼ਨ ਪੋਸਟ ਨਾ ਕਰਨਾ।" },
    "res-7": { category: "ਡਿਜੀਟਲ ਗੁਪਤਤਾ", title: "ਅਣਚਾਹੀ ਡਿਵਾਈਸ ਟਰੈਕਿੰਗ ਦੀ ਪਛਾਣ ਕਰਨਾ", summary: "ਅਣਜਾਣ ਬਲੂਟੁੱਥ ਟਰੈਕਰ ਲੱਭਣਾ, ਕਲਾਊਡ ਖਾਤਿਆਂ ਵਿੱਚ ਲੌਗ-ਇਨ ਡਿਵਾਈਸ ਜਾਂਚਣਾ ਅਤੇ ਸ਼ੇਅਰਿੰਗ ਬੰਦ ਕਰਨਾ।" },
    "res-8": { category: "ਸਹਾਇਤਾ ਡਾਇਰੈਕਟਰੀ", title: "ਮੁਸ਼ਕਿਲ ਹਾਲਾਤ ਵਿੱਚ ਸਹੇਲੀ ਦੀ ਮਦਦ ਕਰਨਾ", summary: "ਬਿਨਾਂ ਦਬਾਅ ਪਾਏ ਸ਼ਾਂਤੀ ਨਾਲ ਸੁਣਨ, ਉਸਦੀ ਆਜ਼ਾਦੀ ਦਾ ਸਤਿਕਾਰ ਕਰਨ ਅਤੇ ਸੁਰੱਖਿਅਤ ਵਿਕਲਪ ਸਾਂਝੇ ਕਰਨ ਦੇ ਸੁਝਾਅ।" },
    "res-9": { category: "ਆਤਮ-ਰੱਖਿਆ ਅਤੇ ਬਚਾਅ", title: "ਨਿੱਜੀ ਆਤਮ-ਰੱਖਿਆ ਅਤੇ ਸੁਰੱਖਿਅਤ ਬਚਾਅ ਦੇ ਮੂਲ ਸਿਧਾਂਤ", summary: "ਪਹਿਲਾਂ ਦੂਰੀ ਬਣਾਉਣਾ, ਪਕੜ ਤੋਂ ਸੁਰੱਖਿਅਤ ਛੁੱਟਣਾ, ਉੱਚੀ ਆਵਾਜ਼ ਵਰਤਣਾ ਅਤੇ ਭੀੜ ਵਾਲੀ ਸੁਰੱਖਿਅਤ ਥਾਂ ਪਹੁੰਚਣਾ।" },
    "res-10": { category: "ਡਿਜੀਟਲ ਗੁਪਤਤਾ", title: "ਆਨਲਾਈਨ ਤਸਵੀਰ ਦੁਰਵਰਤੋਂ, ਨਕਲੀ ਖਾਤੇ ਅਤੇ ਡੌਕਸਿੰਗ ਤੋਂ ਬਚਾਅ", summary: "ਸਬੂਤ ਸੁਰੱਖਿਅਤ ਰੱਖਣ, StopNCII ਵਰਤਣ ਅਤੇ ਗ਼ੈਰ-ਸਹਿਮਤੀ ਸਮੱਗਰੀ ਹਟਾਉਣ ਦੇ ਅਮਲੀ ਕਦਮ।" },
  },
};

const EDUCATION_OVERRIDES = {
  de: {
    "edu-1": { level: "Einstieg", duration: "12 Min.", title: "Grundlagen des Situationsbewusstseins", description: "Ausgänge, Beleuchtung und Bauchgefühl im Alltag nutzen, ohne in Angst zu leben." },
    "edu-2": { level: "Wichtig", duration: "15 Min.", title: "Digitale Sicherheit & Anti-Stalking", description: "Geräte, Cloud-Backups und Standortfreigaben effektiv vor unbefugtem Zugriff schützen." },
    "edu-3": { level: "Gemeinschaft", duration: "10 Min.", title: "Aktive Zivilcourage (5-Ds-Methode)", description: "Sichere Wege ohne Eskalation, jemandem in unangenehmen Situationen beizustehen." },
    "edu-4": { level: "Mittelstufe", duration: "18 Min.", title: "Finanzielle & rechtliche Grundlagen", description: "Unabhängige Konten, verschlüsselte Dokumente und kostenlose Rechtsberatung nutzen." },
    "edu-5": { level: "Wichtig", duration: "14 Min.", title: "Gesunde Grenzen & Frühwarnzeichen", description: "Persönliche und digitale Grenzen setzen und Kontrollmuster früh erkennen." },
    "edu-6": { level: "Mittelstufe", duration: "16 Min.", title: "Beweissicherung & Meldewege", description: "Digitale oder berufliche Vorfälle sauber dokumentieren und passende Stellen einschalten." },
    "edu-7": { level: "Praxis", duration: "18 Min.", title: "Grundlagen der Selbstverteidigung & Flucht", description: "Stimme, Abstand, Haltung und Befreiung über die Daumenseite zur schnellen Flucht." },
    "edu-8": { level: "Rechte", duration: "20 Min.", title: "Frauenrechte: Schutz, Gleichstellung & Autonomie", description: "Arbeitsrechtliche Gleichbehandlung, medizinische Einwilligung und rechtlicher Schutz." },
  },
  fr: {
    "edu-1": { level: "Débutant", duration: "12 min", title: "Bases de la vigilance situationnelle", description: "Repérer sorties, éclairage et signes d'alerte sans vivre dans l'anxiété." },
    "edu-2": { level: "Essentiel", duration: "15 min", title: "Sécurité numérique et anti-harcèlement", description: "Protéger appareils, sauvegardes cloud et partages de position." },
    "edu-3": { level: "Communauté", duration: "10 min", title: "Intervention témoin sécurisée (les 5 D)", description: "Aider calmement sans escalade une personne mal à l'aise en public." },
    "edu-4": { level: "Intermédiaire", duration: "18 min", title: "Autonomie financière et juridique", description: "Comptes indépendants, copies chiffrées et cliniques juridiques gratuites." },
    "edu-5": { level: "Essentiel", duration: "14 min", title: "Limites saines et signaux précoces", description: "Poser des limites claires et repérer les comportements de contrôle." },
    "edu-6": { level: "Intermédiaire", duration: "16 min", title: "Conservation des preuves et signalement", description: "Archiver captures d'écran datées et choisir les voies de recours." },
    "edu-7": { level: "Pratique", duration: "18 min", title: "Bases d'autodéfense et d'évasion", description: "Posture ouverte, voix ferme, dégagement par le pouce et mise à l'abri." },
    "edu-8": { level: "Droits", duration: "20 min", title: "Droits des femmes : égalité et autonomie", description: "Égalité professionnelle, consentement médical et protection juridique." },
  },
  es: {
    "edu-1": { level: "Básico", duration: "12 min", title: "Fundamentos de alerta situacional", description: "Ubicar salidas, iluminación y confiar en la intuición sin vivir con miedo." },
    "edu-2": { level: "Esencial", duration: "15 min", title: "Seguridad digital y anti-acoso", description: "Protege dispositivos, copias en la nube y permisos de ubicación." },
    "edu-3": { level: "Comunidad", duration: "10 min", title: "Acompañamiento activo (las 5 D)", description: "Formas seguras y no confrontativas de apoyar a alguien en espacios públicos." },
    "edu-4": { level: "Intermedio", duration: "18 min", title: "Bases de autonomía financiera y legal", description: "Cuentas independientes, documentos cifrados y asesoría legal gratuita." },
    "edu-5": { level: "Esencial", duration: "14 min", title: "Límites saludables y señales tempranas", description: "Reconocer conductas de control y practicar respuestas claras." },
    "edu-6": { level: "Intermedio", duration: "16 min", title: "Preservación de pruebas y denuncia", description: "Documentar con fecha y conocer rutas institucionales y legales." },
    "edu-7": { level: "Práctico", duration: "18 min", title: "Defensa personal básica y escape", description: "Distancia, voz firme, postura estable y salida segura hacia zonas concurridas." },
    "edu-8": { level: "Derechos", duration: "20 min", title: "Derechos de las mujeres: protección y autonomía", description: "Igualdad laboral, consentimiento médico e independencia financiera." },
  },
  ar: {
    "edu-1": { level: "مبتدئة", duration: "12 دقيقة", title: "أساسيات الوعي الميداني", description: "تحديد المخارج والإضاءة والانتباه للمحيط بهدوء وثقة." },
    "edu-2": { level: "أساسي", duration: "15 دقيقة", title: "الأمان الرقمي والوقاية من التتبع", description: "حماية الأجهزة والنسخ السحابي ومشاركة الموقع من الوصول غير المصرح." },
    "edu-3": { level: "مجتمعي", duration: "10 دقائق", title: "التدخل الإيجابي الآمن للمارة", description: "طرق هادئة وغير تصعيدية لمساعدة شخص يشعر بعدم الأمان." },
    "edu-4": { level: "متوسط", duration: "18 دقيقة", title: "أساسيات التمكين المالي والقانوني", description: "الحسابات المستقلة وحفظ الوثائق المشفرة والوصول للدعم القانوني." },
    "edu-5": { level: "أساسي", duration: "14 دقيقة", title: "الحدود الصحية والعلامات المبكرة", description: "وضع حدود واضحة والتعرف على أنماط السيطرة والمراقبة." },
    "edu-6": { level: "متوسط", duration: "16 دقيقة", title: "حفظ الأدلة ومسارات الإبلاغ", description: "توثيق الأدلة الرقمية والعملية بالوقت والتاريخ." },
    "edu-7": { level: "عملي", duration: "18 دقيقة", title: "أساسيات الدفاع عن النفس والخروج الآمن", description: "المسافة والصوت الحازم وفك القبضة من جهة الإبهام للوصول إلى الأمان." },
    "edu-8": { level: "حقوق", duration: "20 دقيقة", title: "حقوق المرأة: الحماية القانونية والمساواة", description: "الحق في المساواة في العمل والموافقة الطبية المستنيرة والاستقلال المالي." },
  },
  ur: {
    "edu-1": { level: "ابتدائی", duration: "12 منٹ", title: "حالات سے آگاہی کے بنیادی اصول", description: "نکلنے کے راستے، روشنی اور اپنے احساس پر اعتماد کرنے کی عادات۔" },
    "edu-2": { level: "لازمی", duration: "15 منٹ", title: "ڈیجیٹل تحفظ اور اینٹی اسٹاکنگ", description: "ڈیوائسز، کلاؤڈ بیک اپ اور لوکیشن شیئرنگ کو غیر مجاز رسائی سے بچانا۔" },
    "edu-3": { level: "کمیونٹی", duration: "10 منٹ", title: "محفوظ سماجی مدد (5 Ds طریقہ)", description: "بغیر جھگڑے عوامی جگہوں پر کسی پریشان فرد کی محفوظ طریقے سے مدد کرنا۔" },
    "edu-4": { level: "درمیانی", duration: "18 منٹ", title: "مالی و قانونی بااختیاری کی بنیادیں", description: "علیحدہ بینک اکاؤنٹ، محفوظ دستاویزات اور مفت قانونی مشاورت۔" },
    "edu-5": { level: "لازمی", duration: "14 منٹ", title: "صحت مند حدود اور ابتدائی انتباہی علامات", description: "واضح ذاتی حدود طے کرنا اور غیر ضروری کنٹرول کو جلدی پہچاننا۔" },
    "edu-6": { level: "درمیانی", duration: "16 منٹ", title: "شواہد کی حفاظت اور رپورٹنگ کے راستے", description: "تاریخ اور وقت کے ساتھ اسکرین شاٹس محفوظ رکھنا اور قانونی راستے جاننا۔" },
    "edu-7": { level: "عملی", duration: "18 منٹ", title: "سیلف ڈیفنس کے بنیادی اصول اور بچاؤ", description: "فاصلہ، مضبوط آواز، محفوظ انداز اور انگوٹھے کی جانب سے گرفت چھڑانا۔" },
    "edu-8": { level: "حقوق", duration: "20 منٹ", title: "خواتین کے حقوق: قانونی تحفظ و خودمختاری", description: "کام کی جگہ مساوات، طبی رضامندی اور مالی خودمختاری۔" },
  },
  hi: {
    "edu-1": { level: "शुरुआती", duration: "12 मिनट", title: "परिस्थितिजन्य जागरूकता की नींव", description: "निकास, रोशनी और अपनी सहज बुद्धि पर भरोसा करने की व्यावहारिक आदतें।" },
    "edu-2": { level: "आवश्यक", duration: "15 मिनट", title: "डिजिटल सुरक्षा और एंटी-स्टॉकिंग", description: "डिवाइस, क्लाउड बैकअप और लोकेशन साझाकरण को सुरक्षित रखना।" },
    "edu-3": { level: "समुदाय", duration: "10 मिनट", title: "सक्रिय और सुरक्षित सहयोग (5 Ds)", description: "सार्वजनिक स्थानों पर बिना विवाद किसी असहज व्यक्ति की मदद करने के तरीके।" },
    "edu-4": { level: "मध्यम", duration: "18 मिनट", title: "वित्तीय और कानूनी सशक्तिकरण", description: "स्वतंत्र बैंकिंग, एन्क्रिप्टेड दस्तावेज़ और निःशुल्क कानूनी सहायता।" },
    "edu-5": { level: "आवश्यक", duration: "14 मिनट", title: "स्वस्थ सीमाएं और शुरुआती चेतावनी संकेत", description: "स्पष्ट व्यक्तिगत सीमाएं बनाना और नियंत्रणकारी व्यवहार पहचानना।" },
    "edu-6": { level: "मध्यम", duration: "16 मिनट", title: "साक्ष्य संरक्षण और रिपोर्टिंग मार्ग", description: "तारीख-समय सहित स्क्रीनशॉट सहेजना और सही रिपोर्टिंग विकल्प जानना।" },
    "edu-7": { level: "व्यावहारिक", duration: "18 मिनट", title: "आत्मरक्षा की मूल बातें और बचाव", description: "दूरी, तेज़ आवाज़, संतुलित मुद्रा और सुरक्षित रूप से बाहर निकलना।" },
    "edu-8": { level: "अधिकार", duration: "20 मिनट", title: "महिला अधिकार: कानूनी सुरक्षा और स्वायत्तता", description: "कार्यस्थल समानता, चिकित्सा सहमति और वित्तीय स्वतंत्रता।" },
  },
  zh: {
    "edu-1": { level: "入门", duration: "12 分钟", title: "情境安全意识基础", description: "进入陌生场所时自然留意出口、照明并相信直觉。" },
    "edu-2": { level: "必修", duration: "15 分钟", title: "数字安全与防追踪习惯", description: "保护个人设备、云备份和共享位置免受未授权访问。" },
    "edu-3": { level: "社区", duration: "10 分钟", title: "安全旁观者互助（5D 原则）", description: "以温和非对抗的方式在公共场合协助感到不安的人。" },
    "edu-4": { level: "进阶", duration: "18 分钟", title: "财务与法律自主基础", description: "建立独立账户、加密备份重要证件并了解免费法律援助。" },
    "edu-5": { level: "必修", duration: "14 分钟", title: "健康边界与早期预警信号", description: "建立清晰的个人与数字边界，及早识别过度控制模式。" },
    "edu-6": { level: "进阶", duration: "16 分钟", title: "证据留存与正式报告渠道", description: "保留带时间戳的完整截图并区分不同机构申诉途径。" },
    "edu-7": { level: "实操", duration: "18 分钟", title: "防身基础：意识、降级与脱险", description: "保持空间距离、坚定发声并沿拇指方向挣脱抓握。" },
    "edu-8": { level: "权益", duration: "20 分钟", title: "女性权益：法律保护、职场平等与自主权", description: "了解平等就业、医疗知情同意、反骚扰法与财产权益。" },
  },
  pa: {
    "edu-1": { level: "ਸ਼ੁਰੂਆਤੀ", duration: "12 ਮਿੰਟ", title: "ਸਥਿਤੀ ਸੰਬੰਧੀ ਸੁਚੇਤਨਾ ਦੀਆਂ ਨੀਂਹਾਂ", description: "ਡਰ ਵਿੱਚ ਜੀਏ ਬਿਨਾਂ ਅਣਜਾਣ ਥਾਵਾਂ 'ਤੇ ਨਿਕਾਸ, ਰੌਸ਼ਨੀ ਅਤੇ ਸੂਝ 'ਤੇ ਭਰੋਸਾ ਕਰਨ ਦੀਆਂ ਆਦਤਾਂ।" },
    "edu-2": { level: "ਜ਼ਰੂਰੀ", duration: "15 ਮਿੰਟ", title: "ਡਿਜੀਟਲ ਸੁਰੱਖਿਆ ਅਤੇ ਐਂਟੀ-ਸਟਾਕਿੰਗ", description: "ਆਪਣੇ ਡਿਵਾਈਸ, ਕਲਾਊਡ ਬੈਕਅੱਪ ਅਤੇ ਲੋਕੇਸ਼ਨ ਸ਼ੇਅਰਿੰਗ ਨੂੰ ਅਣਅਧਿਕਾਰਤ ਪਹੁੰਚ ਤੋਂ ਬਚਾਉਣਾ।" },
    "edu-3": { level: "ਭਾਈਚਾਰਾ", duration: "10 ਮਿੰਟ", title: "ਸੁਰੱਖਿਅਤ ਸਹਿਯੋਗ (5 Ds ਤਰੀਕਾ)", description: "ਜਨਤਕ ਥਾਵਾਂ 'ਤੇ ਕਿਸੇ ਅਸਹਿਜ ਵਿਅਕਤੀ ਦੀ ਬਿਨਾਂ ਤਕਰਾਰ ਸੁਰੱਖਿਅਤ ਮਦਦ ਕਰਨ ਦੇ ਤਰੀਕੇ।" },
    "edu-4": { level: "ਦਰਮਿਆਨਾ", duration: "18 ਮਿੰਟ", title: "ਵਿੱਤੀ ਅਤੇ ਕਾਨੂੰਨੀ ਸਸ਼ਕਤੀਕਰਨ", description: "ਆਜ਼ਾਦ ਬੈਂਕਿੰਗ, ਐਨਕ੍ਰਿਪਟਡ ਦਸਤਾਵੇਜ਼ ਅਤੇ ਮੁਫ਼ਤ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ ਬਾਰੇ ਜਾਣਕਾਰੀ।" },
    "edu-5": { level: "ਜ਼ਰੂਰੀ", duration: "14 ਮਿੰਟ", title: "ਸਿਹਤਮੰਦ ਹੱਦਾਂ ਅਤੇ ਸ਼ੁਰੂਆਤੀ ਚੇਤਾਵਨੀ ਸੰਕੇਤ", description: "ਸਪੱਸ਼ਟ ਨਿੱਜੀ ਤੇ ਡਿਜੀਟਲ ਹੱਦਾਂ ਤੈਅ ਕਰਨਾ ਅਤੇ ਕੰਟਰੋਲ ਕਰਨ ਵਾਲੇ ਵਿਵਹਾਰ ਨੂੰ ਜਲਦੀ ਪਛਾਣਨਾ।" },
    "edu-6": { level: "ਦਰਮਿਆਨਾ", duration: "16 ਮਿੰਟ", title: "ਸਬੂਤ ਸੰਭਾਲ ਅਤੇ ਰਿਪੋਰਟਿੰਗ ਮਾਰਗ", description: "ਤਾਰੀਖ਼-ਸਮੇਂ ਸਮੇਤ ਡਿਜੀਟਲ ਜਾਂ ਦਫ਼ਤਰੀ ਸਬੂਤ ਸੁਰੱਖਿਅਤ ਕਰਨਾ ਅਤੇ ਸਹੀ ਰਿਪੋਰਟਿੰਗ ਵਿਕਲਪ ਜਾਣਨਾ।" },
    "edu-7": { level: "ਅਮਲੀ", duration: "18 ਮਿੰਟ", title: "ਆਤਮ-ਰੱਖਿਆ ਦੀਆਂ ਮੂਲ ਗੱਲਾਂ ਅਤੇ ਬਚਾਅ", description: "ਆਵਾਜ਼, ਦੂਰੀ, ਸੰਤੁਲਿਤ ਖੜੋਤ, ਅੰਗੂਠੇ ਵਾਲੇ ਪਾਸਿਓਂ ਪਕੜ ਛੁਡਾਉਣਾ ਅਤੇ ਸਟਾਫ਼ ਵਾਲੀ ਥਾਂ ਨਿਕਲਣਾ।" },
    "edu-8": { level: "ਅਧਿਕਾਰ", duration: "20 ਮਿੰਟ", title: "ਔਰਤਾਂ ਦੇ ਅਧਿਕਾਰ: ਕਾਨੂੰਨੀ ਸੁਰੱਖਿਆ ਅਤੇ ਖ਼ੁਦਮੁਖ਼ਤਿਆਰੀ", description: "ਕੰਮ ਵਾਲੀ ਥਾਂ ਬਰਾਬਰੀ, ਡਾਕਟਰੀ ਸਹਿਮਤੀ ਅਤੇ ਵਿੱਤੀ ਆਜ਼ਾਦੀ।" },
  },
};

const HEALTH_OVERRIDES = {
  de: {
    "health-1": { category: "Vorsorge", title: "Jährlicher Check-up & Vorsorge-Checkliste", summary: "Wichtige Fragen für das Arztgespräch zu Blutwerten, Blutdruck und Vorsorgeintervallen." },
    "health-2": { category: "Zyklusgesundheit", title: "Zyklusmuster verstehen & abklären", summary: "Zyklusphasen verfolgen und starke Schmerzen oder Blutungen ärztlich abklären lassen." },
    "health-3": { category: "Mentale Gesundheit", title: "Stress, Burnout & Erholung bewältigen", summary: "Atemübungen, Schlafhygiene und Wege zu traumasensibler psychotherapeutischer Hilfe." },
    "health-4": { category: "Mutterschaft & Wochenbett", title: "Wohlbefinden & Unterstützung nach der Geburt", summary: "Körperliche Erholung, postpartale Stimmungslage und verlässliche Hilfsnetzwerke." },
    "health-5": { category: "Ernährung & Energie", title: "Eisen, Energie & tägliche Nährstoffbalance", summary: "Warum Eisen, Vitamin B12, Vitamin D und Flüssigkeit für Energie und Konzentration zählen." },
    "health-6": { category: "Langzeitgesundheit", title: "Knochen, Herz & Perimenopause verstehen", summary: "Präventive Bewegung und frühes Erkennen hormoneller Übergangsphasen." },
    "health-7": { category: "Hormonelle Gesundheit", title: "PCOS- & Endometriose-Aufklärung", summary: "Strukturierte Symptomprotokolle und gezielte Fragen vorbereiten, wenn Beschwerden anhalten." },
    "health-8": { category: "Mutterschutz & Geburt", title: "Rechte in Schwangerschaft & Mutterschaft", summary: "Vorsorgeplanung, Warnzeichen für Notfälle und Rechte auf Schutz am Arbeitsplatz." },
  },
  fr: {
    "health-1": { category: "Prévention", title: "Bilan annuel et dépistages recommandés", summary: "Questions utiles sur les analyses sanguines, la tension et le suivi préventif." },
    "health-2": { category: "Santé menstruelle", title: "Comprendre son cycle et quand consulter", summary: "Suivre les variations du cycle et consulter en cas de douleurs sévères." },
    "health-3": { category: "Santé mentale", title: "Gérer stress, épuisement et récupération", summary: "Exercices de respiration, sommeil et accompagnement thérapeutique adapté." },
    "health-4": { category: "Post-partum", title: "Bien-être et soutien après l'accouchement", summary: "Récupération physique, changements d'humeur et réseaux de soutien." },
    "health-5": { category: "Nutrition & Énergie", title: "Fer, énergie et équilibre nutritionnel", summary: "Rôle du fer, vitamine B12, vitamine D et hydratation au quotidien." },
    "health-6": { category: "Long terme", title: "Os, cœur et périménopause", summary: "Habitudes préventives et repérage précoce des transitions hormonales." },
    "health-7": { category: "Santé hormonale", title: "Plaidoyer SOPK & Endométriose", summary: "Préparer un suivi structuré des symptômes et des questions précises pour le médecin." },
    "health-8": { category: "Maternité", title: "Grossesse et droits aux soins maternels", summary: "Signes d'alerte nécessitant un avis urgent, consentement éclairé et aménagements." },
  },
  es: {
    "health-1": { category: "Cuidado preventivo", title: "Lista anual de chequeo y controles", summary: "Preguntas clave sobre análisis de sangre, presión y revisiones periódicas." },
    "health-2": { category: "Salud menstrual", title: "Entender el ciclo y cuándo consultar", summary: "Registrar síntomas irregulares o dolor intenso que requiera valoración médica." },
    "health-3": { category: "Salud mental", title: "Manejo del estrés y recuperación", summary: "Técnicas de respiración, higiene del sueño y apoyo psicológico." },
    "health-4": { category: "Posparto", title: "Bienestar posparto y redes de apoyo", summary: "Recuperación física, cambios emocionales y apoyo comunitario tras el parto." },
    "health-5": { category: "Nutrición y energía", title: "Hierro, energía y equilibrio diario", summary: "Importancia del hierro, vitamina B12, vitamina D e hidratación." },
    "health-6": { category: "Largo plazo", title: "Salud ósea, cardíaca y perimenopausia", summary: "Hábitos preventivos y señales tempranas de cambios hormonales." },
    "health-7": { category: "Salud hormonal", title: "SOP y Endometriosis: guía para consulta", summary: "Prepara registros claros y preguntas diagnósticas cuando persiste el dolor pélvico." },
    "health-8": { category: "Maternidad", title: "Embarazo y derechos de atención materna", summary: "Signos de alarma urgentes, consentimiento informado y adaptaciones laborales." },
  },
  ar: {
    "health-1": { category: "الرعاية الوقائية", title: "قائمة الفحص السنوي والوقاية", summary: "أسئلة مهمة للطبيب حول تحاليل الدم وضغط الدم ومواعيد الفحص الدوري." },
    "health-2": { category: "الصحة الإنجابية", title: "فهم نمط الدورة ومتى تجب الاستشارة", summary: "متابعة طول الدورة وتحديد الألم الشديد الذي يستدعي تقييمًا طبيًا." },
    "health-3": { category: "الصحة النفسية", title: "إدارة التوتر والإرهاق والتعافي", summary: "تمارين التنفس وجودة النوم وإرشادات الوصول إلى دعم نفسي متخصص." },
    "health-4": { category: "ما بعد الولادة", title: "العافية والدعم بعد الولادة", summary: "التعافي الجسدي وتغيرات المزاج وبناء شبكة دعم عملية." },
    "health-5": { category: "التغذية والحيوية", title: "الحديد والطاقة والتوازن الغذائي", summary: "أهمية الحديد وفيتامين B12 وفيتامين D والترطيب للطاقة اليومية." },
    "health-6": { category: "الصحة طويلة المدى", title: "صحة العظام والقلب وما قبل انقطاع الطمث", summary: "عادات وقائية لقوة العظام وفهم التغيرات الهرمونية." },
    "health-7": { category: "الصحة الهرمونية", title: "التوعية بمتلازمة تكيس المبايض وبطانة الرحم", summary: "تجهيز سجلات الأعراض والأسئلة التشخيصية عند استمرار الألم أو اضطراب الدورة." },
    "health-8": { category: "رعاية الأمومة", title: "الحمل وحقوق رعاية الأمومة", summary: "علامات التحذير العاجلة والموافقة الطبية المستنيرة وحقوق التسهيلات المهنية." },
  },
  ur: {
    "health-1": { category: "احتیاطی دیکھ بھال", title: "سالانہ صحت معائنہ چیک لسٹ", summary: "خون کے ٹیسٹ، بلڈ پریشر اور عمر کے مطابق اسکریننگ سے متعلق ڈاکٹر کے سوالات۔" },
    "health-2": { category: "ماہواری صحت", title: "سائیکل پیٹرن اور ڈاکٹر سے رجوع کا وقت", summary: "بے قاعدہ علامات یا شدید درد کو نظرانداز کرنے کے بجائے طبی مشورہ لینا۔" },
    "health-3": { category: "ذہنی صحت", title: "تناؤ، تھکن اور بحالی کا انتظام", summary: "سانس کی مشقیں، بہتر نیند اور ماہر کونسلنگ تک رسائی۔" },
    "health-4": { category: "زچگی کے بعد", title: "زچگی کے بعد صحت اور سہارا", summary: "جسمانی بحالی، مزاج کی تبدیلیاں اور خاندانی/کمیونٹی مدد۔" },
    "health-5": { category: "غذائیت و توانائی", title: "آئرن، توانائی اور روزمرہ غذائی توازن", summary: "آئرن، وٹامن B12 اور وٹامن D کی اہمیت اور متوازن خوراک۔" },
    "health-6": { category: "طویل مدتی صحت", title: "ہڈیوں، دل کی صحت اور ہارمونی تبدیلیاں", summary: "ہڈیوں کی مضبوطی اور درمیانی عمر کی ہارمونی تبدیلیوں سے آگاہی۔" },
    "health-7": { category: "ہارمونی صحت", title: "PCOS اور اینڈومیٹریوسس آگاہی", summary: "مسلسل درد یا بے قاعدہ سائیکل کے لیے منظم علامات کا ریکارڈ اور واضح سوالات۔" },
    "health-8": { category: "زچگی کے حقوق", title: "حمل اور زچگی کی دیکھ بھال کے حقوق", summary: "فوری طبی انتباہی علامات، باخبر رضامندی اور کام/تعلیم میں سہولیات۔" },
  },
  hi: {
    "health-1": { category: "निवारक देखभाल", title: "वार्षिक स्वास्थ्य जांच चेकलिस्ट", summary: "रक्त जांच, रक्तचाप और उम्र के अनुसार स्क्रीनिंग के लिए डॉक्टर से पूछने वाले प्रश्न।" },
    "health-2": { category: "मासिक धर्म स्वास्थ्य", title: "चक्र पैटर्न समझें और कब जांच कराएं", summary: "अनियमित लक्षण या तेज़ दर्द होने पर समय पर चिकित्सकीय सलाह लेना।" },
    "health-3": { category: "मानसिक स्वास्थ्य", title: "तनाव, थकान और रिकवरी प्रबंधन", summary: "श्वास अभ्यास, नींद की आदतें और परामर्श सहायता प्राप्त करना।" },
    "health-4": { category: "प्रसवोत्तर सहायता", title: "प्रसव के बाद स्वास्थ्य और सहायता नेटवर्क", summary: "शारीरिक रिकवरी, मूड परिवर्तन और व्यावहारिक पारिवारिक सहयोग।" },
    "health-5": { category: "पोषण व ऊर्जा", title: "आयरन, ऊर्जा और दैनिक पोषण संतुलन", summary: "महिलाओं की ऊर्जा के लिए आयरन, विटामिन B12 और विटामिन D का महत्व।" },
    "health-6": { category: "दीर्घकालिक स्वास्थ्य", title: "हड्डी, हृदय स्वास्थ्य और पेरीमेनोपॉज़", summary: "हड्डियों की मजबूती और हार्मोनल बदलावों की शुरुआती पहचान।" },
    "health-7": { category: "हार्मोनल स्वास्थ्य", title: "PCOS और एंडोमेट्रियोसिस जागरूकता", summary: "लगातार दर्द या अनियमित चक्र के लिए व्यवस्थित लक्षण लॉग और जांच प्रश्न तैयार करें।" },
    "health-8": { category: "मातृ देखभाल", title: "गर्भावस्था और मातृ देखभाल अधिकार", summary: "गंभीर चेतावनी संकेत, सूचित सहमति और कार्यस्थल/शैक्षणिक सुविधाएं।" },
  },
  zh: {
    "health-1": { category: "预防保健", title: "年度体检与筛查清单", summary: "就诊前准备血常规、血压及年龄相关常规筛查问题。" },
    "health-2": { category: "生殖与经期健康", title: "了解周期规律与就医时机", summary: "追踪周期变化，严重痛经或异常出血应及时就医评估。" },
    "health-3": { category: "心理健康", title: "压力管理、倦怠恢复与心理支持", summary: "呼吸放松练习、规律睡眠以及寻求专业心理咨询建议。" },
    "health-4": { category: "产后支持", title: "产后身心恢复与支持网络", summary: "识别产后身体恢复节点与情绪变化，协调可靠支持。" },
    "health-5": { category: "营养与活力", title: "铁质、精力与日常营养均衡", summary: "了解铁、维生素 B12、维生素 D 和水分补充对精力的影响。" },
    "health-6": { category: "长期健康", title: "骨骼、心脏健康与围绝经期常识", summary: "坚持抗阻运动保护骨密度，关注中年激素过渡变化。" },
    "health-7": { category: "内分泌健康", title: "PCOS 与子宫内膜异位症就诊指南", summary: "系统记录盆腔疼痛与周期变化，准备针对性的诊断与检查提问。" },
    "health-8": { category: "孕产权益", title: "孕期与产科护理知情权益", summary: "了解需立即就医的危急征兆、知情同意权及职场/学业合理便利。" },
  },
  pa: {
    "health-1": { category: "ਰੋਕਥਾਮ ਦੇਖਭਾਲ", title: "ਸਾਲਾਨਾ ਸਿਹਤ ਜਾਂਚ ਅਤੇ ਸਕ੍ਰੀਨਿੰਗ ਚੈੱਕਲਿਸਟ", summary: "ਖ਼ੂਨ ਦੀ ਜਾਂਚ, ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ ਅਤੇ ਉਮਰ ਅਨੁਸਾਰ ਸਕ੍ਰੀਨਿੰਗ ਲਈ ਡਾਕਟਰ ਤੋਂ ਪੁੱਛਣ ਵਾਲੇ ਸਵਾਲ।" },
    "health-2": { category: "ਮਾਹਵਾਰੀ ਸਿਹਤ", title: "ਚੱਕਰ ਦੇ ਪੈਟਰਨ ਸਮਝਣਾ ਅਤੇ ਡਾਕਟਰ ਨੂੰ ਮਿਲਣ ਦਾ ਸਮਾਂ", summary: "ਅਨਿਯਮਿਤ ਲੱਛਣਾਂ ਜਾਂ ਗੰਭੀਰ ਦਰਦ ਨੂੰ ਅਣਦੇਖਾ ਕਰਨ ਦੀ ਬਜਾਏ ਸਮੇਂ ਸਿਰ ਡਾਕਟਰੀ ਜਾਂਚ ਕਰਵਾਉਣਾ।" },
    "health-3": { category: "ਮਾਨਸਿਕ ਸਿਹਤ", title: "ਤਣਾਅ, ਥਕਾਵਟ ਅਤੇ ਸਦਮੇ ਤੋਂ ਉਭਰਨਾ", summary: "ਸਾਹ ਲੈਣ ਦੀਆਂ ਕਸਰਤਾਂ, ਨੀਂਦ ਦੀਆਂ ਆਦਤਾਂ ਅਤੇ ਮਾਹਰ ਕਾਊਂਸਲਿੰਗ ਪ੍ਰਾਪਤ ਕਰਨਾ।" },
    "health-4": { category: "ਜਣੇਪੇ ਤੋਂ ਬਾਅਦ", title: "ਜਣੇਪੇ ਤੋਂ ਬਾਅਦ ਸਿਹਤ ਅਤੇ ਸਹਾਇਤਾ ਨੈੱਟਵਰਕ", summary: "ਸਰੀਰਕ ਰਿਕਵਰੀ, ਮੂਡ ਵਿੱਚ ਬਦਲਾਅ ਅਤੇ ਭਰੋਸੇਮੰਦ ਪਰਿਵਾਰਕ/ਭਾਈਚਾਰਕ ਸਹਾਇਤਾ।" },
    "health-5": { category: "ਪੋਸ਼ਣ ਅਤੇ ਊਰਜਾ", title: "ਆਇਰਨ, ਊਰਜਾ ਅਤੇ ਰੋਜ਼ਾਨਾ ਪੋਸ਼ਣ ਸੰਤੁਲਨ", summary: "ਔਰਤਾਂ ਦੀ ਊਰਜਾ ਅਤੇ ਤੰਦਰੁਸਤੀ ਲਈ ਆਇਰਨ, ਵਿਟਾਮਿਨ B12 ਅਤੇ ਵਿਟਾਮਿਨ D ਦੀ ਮਹੱਤਤਾ।" },
    "health-6": { category: "ਲੰਬੇ ਸਮੇਂ ਦੀ ਸਿਹਤ", title: "ਹੱਡੀਆਂ, ਦਿਲ ਦੀ ਸਿਹਤ ਅਤੇ ਪੈਰੀਮੇਨੋਪਾਜ਼", summary: "ਹੱਡੀਆਂ ਦੀ ਮਜ਼ਬੂਤੀ ਅਤੇ ਦਰਮਿਆਨੀ ਉਮਰ ਦੇ ਹਾਰਮੋਨਲ ਬਦਲਾਵਾਂ ਦੀ ਸ਼ੁਰੂਆਤੀ ਪਛਾਣ।" },
    "health-7": { category: "ਹਾਰਮੋਨਲ ਸਿਹਤ", title: "PCOS ਅਤੇ ਐਂਡੋਮੈਟਰੀਓਸਿਸ ਜਾਗਰੂਕਤਾ", summary: "ਲਗਾਤਾਰ ਦਰਦ ਜਾਂ ਅਨਿਯਮਿਤ ਚੱਕਰ ਲਈ ਵਿਵਸਥਿਤ ਲੱਛਣ ਰਿਕਾਰਡ ਅਤੇ ਜਾਂਚ ਸਵਾਲ ਤਿਆਰ ਕਰੋ।" },
    "health-8": { category: "ਮਾਤਰੀ ਦੇਖਭਾਲ", title: "ਗਰਭ-ਅਵਸਥਾ ਅਤੇ ਜਣੇਪਾ ਦੇਖਭਾਲ ਦੇ ਅਧਿਕਾਰ", summary: "ਤੁਰੰਤ ਡਾਕਟਰੀ ਚੇਤਾਵਨੀ ਸੰਕੇਤ, ਸੂਚਿਤ ਸਹਿਮਤੀ ਅਤੇ ਕੰਮ/ਪੜ੍ਹਾਈ ਵਿੱਚ ਸਹੂਲਤਾਂ।" },
  },
};

const AI_TOPIC_PROMPTS = {
  en: {
    safety: [
      "How do I create a commute safety plan?",
      "What should I check when staying at a hotel alone?",
      "How can I prepare before traveling alone to a new city?",
    ],
    privacy: [
      "How can I secure my social media privacy?",
      "Which phone location settings should I audit?",
      "How do I check for unknown Bluetooth trackers?",
    ],
    wellness: [
      "What should I ask at an annual wellness checkup?",
      "How should I track cycle symptoms before a doctor visit?",
      "What grounding techniques help manage acute stress?",
    ],
    bystander: [
      "What are the 5 Ds of active bystander support?",
      "How should I document online harassment safely?",
      "How can I support a friend who feels unsafe?",
    ],
  },
  de: {
    safety: [
      "Wie erstelle ich einen Sicherheitsplan für meinen Arbeitsweg?",
      "Worauf sollte ich beim Alleinreisen im Hotel achten?",
      "Wie bereite ich eine Alleinreise in eine neue Stadt vor?",
    ],
    privacy: [
      "Wie schütze ich meine Privatsphäre in sozialen Medien?",
      "Welche Standort-Einstellungen am Handy sollte ich prüfen?",
      "Wie erkenne ich unbekannte Bluetooth-Tracker?",
    ],
    wellness: [
      "Welche Fragen sollte ich bei der jährlichen Vorsorge stellen?",
      "Wie dokumentiere ich Zyklussymptome vor einem Arztbesuch?",
      "Welche Übungen helfen bei akutem Stress zur Beruhigung?",
    ],
    bystander: [
      "Was sind die 5 Ds der sicheren Zivilcourage?",
      "Wie dokumentiere ich Online-Belästigung sicher?",
      "Wie unterstütze ich eine Freundin, die sich unsicher fühlt?",
    ],
  },
  fr: {
    safety: [
      "Comment préparer un plan de sécurité pour mes trajets ?",
      "Que vérifier en séjournant seule à l'hôtel ?",
      "Comment se préparer avant de voyager seule ?",
    ],
    privacy: [
      "Comment sécuriser la confidentialité de mes réseaux sociaux ?",
      "Quels paramètres de localisation vérifier sur mon téléphone ?",
      "Comment détecter des traceurs Bluetooth inconnus ?",
    ],
    wellness: [
      "Quelles questions poser lors d'un bilan de santé annuel ?",
      "Comment noter mes symptômes avant un rendez-vous médical ?",
      "Quelles techniques d'ancrage aident en cas de stress aigu ?",
    ],
    bystander: [
      "Quels sont les 5 D de l'intervention de témoin ?",
      "Comment documenter le harcèlement en ligne en sécurité ?",
      "Comment soutenir une amie qui ne se sent pas en sécurité ?",
    ],
  },
  es: {
    safety: [
      "¿Cómo hago un plan de seguridad para mis trayectos?",
      "¿Qué debo revisar al hospedarme sola en un hotel?",
      "¿Cómo prepararme antes de viajar sola a otra ciudad?",
    ],
    privacy: [
      "¿Cómo protejo la privacidad de mis redes sociales?",
      "¿Qué ajustes de ubicación del teléfono debo revisar?",
      "¿Cómo detecto rastreadores Bluetooth desconocidos?",
    ],
    wellness: [
      "¿Qué preguntar en mi chequeo médico anual?",
      "¿Cómo registrar síntomas del ciclo antes de ir al médico?",
      "¿Qué técnicas ayudan a calmar el estrés agudo?",
    ],
    bystander: [
      "¿Qué son las 5 D del apoyo seguro como testigo?",
      "¿Cómo documento el acoso en línea de forma segura?",
      "¿Cómo apoyo a una amiga que se siente insegura?",
    ],
  },
  ar: {
    safety: [
      "كيف أضع خطة تنقل آمنة ليومي؟",
      "ما الأمور التي أتحقق منها عند الإقامة في فندق بمفردي؟",
      "كيف أستعد قبل السفر وحدي إلى مدينة جديدة؟",
    ],
    privacy: [
      "كيف أحمي خصوصية حساباتي على التواصل الاجتماعي؟",
      "ما إعدادات الموقع في هاتفي التي يجب مراجعتها؟",
      "كيف أكتشف أجهزة تتبع البلوتوث المجهولة؟",
    ],
    wellness: [
      "ما الأسئلة المهمة في الفحص الطبي السنوي؟",
      "كيف أتابع أعراض الدورة قبل زيارة الطبيب؟",
      "ما تمارين التهدئة المفيدة وقت التوتر الشديد؟",
    ],
    bystander: [
      "ما هي استراتيجية 5 Ds للتدخل الآمن لمساعدة الآخرين؟",
      "كيف أوثق التحرش الإلكتروني بطريقة آمنة؟",
      "كيف أساند صديقة تشعر بعدم الأمان؟",
    ],
  },
  ur: {
    safety: [
      "اپنے روزمرہ سفر کے لیے حفاظتی منصوبہ کیسے بناؤں؟",
      "اکیلے ہوٹل میں ٹھہرنے پر کن باتوں کا خیال رکھوں؟",
      "نئے شہر کے اکیلے سفر کی تیاری کیسے کروں؟",
    ],
    privacy: [
      "سوشل میڈیا اکاؤنٹس کی پرائیویسی کیسے محفوظ بناؤں؟",
      "فون کی کون سی لوکیشن سیٹنگز چیک کرنی چاہئیں؟",
      "نامعلوم بلوٹوتھ ٹریکرز کی جانچ کیسے کروں؟",
    ],
    wellness: [
      "سالانہ میڈیکل چیک اپ میں ڈاکٹر سے کیا سوالات پوچھوں؟",
      "ڈاکٹر کے پاس جانے سے پہلے سائیکل علامات کیسے ریکارڈ کروں؟",
      "شدید ذہنی دباؤ کم کرنے کی آسان مشقیں کیا ہیں؟",
    ],
    bystander: [
      "محفوظ سماجی مدد کے 5 Ds اصول کیا ہیں؟",
      "آن لائن ہراسانی کے ثبوت محفوظ طریقے سے کیسے جمع کروں؟",
      "اگر کسی دوست کو خطرہ محسوس ہو تو اس کی مدد کیسے کروں؟",
    ],
  },
  hi: {
    safety: [
      "दैनिक यात्रा के लिए सुरक्षा योजना कैसे बनाएं?",
      "अकेले होटल में रुकते समय क्या जांचना चाहिए?",
      "नए शहर की अकेली यात्रा से पहले कैसे तैयारी करें?",
    ],
    privacy: [
      "सोशल मीडिया की गोपनीयता कैसे सुरक्षित रखें?",
      "फ़ोन की कौन-सी लोकेशन सेटिंग्स जांचनी चाहिए?",
      "अज्ञात ब्लूटूथ ट्रैकर कैसे पहचानें?",
    ],
    wellness: [
      "वार्षिक स्वास्थ्य जांच में डॉक्टर से क्या पूछें?",
      "डॉक्टर विज़िट से पहले चक्र लक्षण कैसे ट्रैक करें?",
      "तीव्र तनाव शांत करने के लिए कौन-सी तकनीक मदद करती है?",
    ],
    bystander: [
      "सुरक्षित सहयोग के 5 Ds क्या हैं?",
      "ऑनलाइन उत्पीड़न को सुरक्षित रूप से कैसे रिकॉर्ड करें?",
      "असुरक्षित महसूस कर रही सहेली की मदद कैसे करें?",
    ],
  },
  zh: {
    safety: [
      "如何制定日常通勤安全计划？",
      "独自入住酒店时应该检查哪些安全事项？",
      "独自前往陌生城市前如何做好安全准备？",
    ],
    privacy: [
      "如何全面加强社交媒体账号的隐私设置？",
      "手机中哪些位置权限设置需要定期检查？",
      "如何排查身边的未知蓝牙追踪器？",
    ],
    wellness: [
      "年度健康体检时应该向医生咨询哪些问题？",
      "就诊前如何有条理地记录经期与症状变化？",
      "出现急性焦虑或压力时有哪些实用的平复方法？",
    ],
    bystander: [
      "安全旁观者互助的 5D 原则具体是什么？",
      "如何安全地留存网络骚扰的完整证据？",
      "当朋友感到不安全时我该如何支持她？",
    ],
  },
  pa: {
    safety: [
      "ਮੈਂ ਰੋਜ਼ਾਨਾ ਸਫ਼ਰ ਲਈ ਸੁਰੱਖਿਆ ਯੋਜਨਾ ਕਿਵੇਂ ਬਣਾਵਾਂ?",
      "ਇਕੱਲੇ ਹੋਟਲ ਵਿੱਚ ਠਹਿਰਨ ਵੇਲੇ ਮੈਨੂੰ ਕਿਹੜੀਆਂ ਗੱਲਾਂ ਜਾਂਚਣੀਆਂ ਚਾਹੀਦੀਆਂ ਹਨ?",
      "ਨਵੇਂ ਸ਼ਹਿਰ ਦੀ ਇਕੱਲੀ ਯਾਤਰਾ ਤੋਂ ਪਹਿਲਾਂ ਤਿਆਰੀ ਕਿਵੇਂ ਕਰੀਏ?",
    ],
    privacy: [
      "ਮੈਂ ਆਪਣੇ ਸੋਸ਼ਲ ਮੀਡੀਆ ਦੀ ਗੁਪਤਤਾ ਕਿਵੇਂ ਸੁਰੱਖਿਅਤ ਕਰ ਸਕਦੀ ਹਾਂ?",
      "ਫ਼ੋਨ ਦੀਆਂ ਕਿਹੜੀਆਂ ਲੋਕੇਸ਼ਨ ਸੈਟਿੰਗਾਂ ਦੀ ਜਾਂਚ ਕਰਨੀ ਚਾਹੀਦੀ ਹੈ?",
      "ਮੈਂ ਅਣਜਾਣ ਬਲੂਟੁੱਥ ਟਰੈਕਰਾਂ ਦੀ ਜਾਂਚ ਕਿਵੇਂ ਕਰਾਂ?",
    ],
    wellness: [
      "ਸਾਲਾਨਾ ਸਿਹਤ ਜਾਂਚ ਵਿੱਚ ਡਾਕਟਰ ਤੋਂ ਕੀ ਪੁੱਛਣਾ ਚਾਹੀਦਾ ਹੈ?",
      "ਡਾਕਟਰ ਨੂੰ ਮਿਲਣ ਤੋਂ ਪਹਿਲਾਂ ਮਾਹਵਾਰੀ ਲੱਛਣ ਕਿਵੇਂ ਰਿਕਾਰਡ ਕਰੀਏ?",
      "ਤੇਜ਼ ਤਣਾਅ ਨੂੰ ਸ਼ਾਂਤ ਕਰਨ ਲਈ ਕਿਹੜੀਆਂ ਤਕਨੀਕਾਂ ਮਦਦ ਕਰਦੀਆਂ ਹਨ?",
    ],
    bystander: [
      "ਸੁਰੱਖਿਅਤ ਸਹਿਯੋਗ ਦੇ 5 Ds ਨਿਯਮ ਕੀ ਹਨ?",
      "ਮੈਂ ਆਨਲਾਈਨ ਪਰੇਸ਼ਾਨੀ ਦੇ ਸਬੂਤ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਕਿਵੇਂ ਸੰਭਾਲਾਂ?",
      "ਜਦੋਂ ਕੋਈ ਸਹੇਲੀ ਅਸੁਰੱਖਿਅਤ ਮਹਿਸੂਸ ਕਰੇ ਤਾਂ ਮੈਂ ਉਸਦੀ ਮਦਦ ਕਿਵੇਂ ਕਰ ਸਕਦੀ ਹਾਂ?",
    ],
  },
};

export function getLocalizedContent(langCode) {
  const resMap = RESOURCE_OVERRIDES[langCode] || {};
  const resDetailMap = RESOURCE_CHECKLIST_OVERRIDES[langCode] || {};
  const eduMap = EDUCATION_OVERRIDES[langCode] || {};
  const eduDetailMap = EDUCATION_DETAIL_OVERRIDES[langCode] || {};
  const quizMap = QUIZ_OVERRIDES[langCode] || {};
  const healthMap = HEALTH_OVERRIDES[langCode] || {};
  const healthDetailMap = HEALTH_DETAIL_OVERRIDES[langCode] || {};
  const refOverrides = EMERGENCY_REF_OVERRIDES[langCode] || [];

  return {
    safetyResources: SAFETY_RESOURCES.map((item) => ({
      ...item,
      ...(resMap[item.id] || {}),
      ...(resDetailMap[item.id] || {}),
    })),
    educationModules: EDUCATION_MODULES.map((mod) => ({
      ...mod,
      ...(eduMap[mod.id] || {}),
      ...(eduDetailMap[mod.id] || {}),
      quiz: EDUCATION_QUIZZES[mod.id]
        ? { ...EDUCATION_QUIZZES[mod.id], ...(quizMap[mod.id] || {}) }
        : undefined,
    })),
    womensHealthTopics: WOMENS_HEALTH_TOPICS.map((topic) => ({
      ...topic,
      ...(healthMap[topic.id] || {}),
      ...(healthDetailMap[topic.id] || {}),
    })),
    pcosCards: PCOS_CARDS_TRANSLATIONS[langCode] || PCOS_CARDS_TRANSLATIONS.en,
    focusNotes: FOCUS_NOTES_TRANSLATIONS[langCode] || FOCUS_NOTES_TRANSLATIONS.en,
    aiPrompts: AI_TOPIC_PROMPTS[langCode] || AI_TOPIC_PROMPTS.en,
    emergencyRefNumbers: EMERGENCY_REFERENCE_NUMBERS.map((entry, idx) => ({
      ...entry,
      ...(refOverrides[idx] || {}),
    })),
    emergencyRegions: EMERGENCY_REGIONS,
  };
}
