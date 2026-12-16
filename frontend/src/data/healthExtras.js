// "When to see a doctor" for each Women's Health topic, in 9 languages.
//   urgent – get help now (emergency number / maternity unit / crisis line)
//   soon   – make an appointment with a doctor soon
// Based on NHS guidance (sources below), checked December 2026. Wording is
// kept general on purpose: this is information, not a diagnosis.

export const HEALTH_SOURCES = {
  "health-1": { name: "NHS: Bleeding between periods or after sex", url: "https://www.nhs.uk/symptoms/vaginal-bleeding-between-periods-or-after-sex/" },
  "health-2": { name: "NHS: Heavy periods", url: "https://www.nhs.uk/conditions/heavy-periods/" },
  "health-3": { name: "NHS: Where to get urgent help for mental health", url: "https://www.nhs.uk/nhs-services/mental-health-services/where-to-get-urgent-help-for-mental-health/" },
  "health-4": { name: "NHS: Postnatal depression", url: "https://www.nhs.uk/mental-health/conditions/post-natal-depression/overview/" },
  "health-5": { name: "NHS: Iron deficiency anaemia", url: "https://www.nhs.uk/conditions/iron-deficiency-anaemia/" },
  "health-6": { name: "NHS: Heart attack · Postmenopausal bleeding", url: "https://www.nhs.uk/conditions/heart-attack/", url2: "https://www.nhs.uk/conditions/post-menopausal-bleeding/" },
  "health-7": { name: "NHS: Endometriosis", url: "https://www.nhs.uk/conditions/endometriosis/" },
  "health-8": { name: "NHS: Pregnancy symptoms you need to get help for", url: "https://www.nhs.uk/pregnancy/common-symptoms/pregnancy-symptoms-you-need-to-get-help-for/" },
};

// Topics where a mental-health support line is shown.
export const MENTAL_HEALTH_TOPICS = new Set(["health-3", "health-4"]);

const EN = {
  "health-1": {
    urgent: [],
    soon: [
      "Bleeding between periods, after sex or after the menopause – even once.",
      "A new lump or a change in how your breast looks or feels.",
      "Tiredness, breathlessness or a racing heartbeat that doesn't go away.",
    ],
  },
  "health-2": {
    urgent: ["Very heavy bleeding (soaking a pad or tampon every hour) or feeling faint or dizzy."],
    soon: [
      "Periods so heavy they affect your daily life, or changing pads every 1–2 hours.",
      "Period pain so bad it stops you doing everyday things.",
      "Bleeding between periods or after sex.",
    ],
  },
  "health-3": {
    urgent: ["Thoughts of ending your life or harming yourself: call the emergency number or a crisis line now."],
    soon: [
      "Low mood, worry or poor sleep most days for more than 2 weeks.",
      "Feeling you can't cope with work, study or daily life.",
    ],
  },
  "health-4": {
    urgent: [
      "Thoughts of harming yourself or your baby: call the emergency number now.",
      "Heavy bleeding or large clots after birth, or a high temperature.",
    ],
    soon: [
      "Low mood, anxiety or trouble bonding with your baby that lasts beyond the first 2 weeks.",
      "Pain, swelling or redness around a wound or stitches.",
    ],
  },
  "health-5": {
    urgent: [],
    soon: [
      "Tiredness, shortness of breath, noticeable heartbeats or paler skin than usual.",
      "Heavy periods together with feeling tired all the time.",
    ],
  },
  "health-6": {
    urgent: ["Chest pain or pressure, maybe spreading to your arm, neck, jaw or back, or with sweating or feeling sick: call the emergency number now."],
    soon: [
      "Any bleeding after the menopause, even a small amount or only once.",
      "A bone that broke after a minor fall or bump.",
    ],
  },
  "health-7": {
    urgent: [],
    soon: [
      "Period or pelvic pain that stops you doing everyday things.",
      "Pain during or after sex, or when going to the toilet during your period.",
      "Very irregular or missed periods, or trouble getting pregnant.",
    ],
  },
  "health-8": {
    urgent: [
      "Bleeding from the vagina or severe tummy pain.",
      "Your baby is moving less than usual.",
      "A severe headache, blurred vision or sudden swelling of your face, hands or feet.",
    ],
    soon: ["Itching, especially on your hands and feet, or sickness that stops you keeping fluids down."],
  },
};

const DE = {
  "health-1": { urgent: [], soon: [
    "Blutungen zwischen den Perioden, nach dem Sex oder nach den Wechseljahren – auch nur einmal.",
    "Ein neuer Knoten oder eine Veränderung am Aussehen oder Gefühl deiner Brust.",
    "Müdigkeit, Atemnot oder Herzrasen, die nicht weggehen.",
  ] },
  "health-2": { urgent: ["Sehr starke Blutung (eine Binde oder ein Tampon pro Stunde durchgeblutet) oder Schwindel bzw. Ohnmachtsgefühl."], soon: [
    "Perioden, die so stark sind, dass sie deinen Alltag beeinträchtigen, oder Wechsel alle 1–2 Stunden.",
    "Regelschmerzen, die dich an alltäglichen Dingen hindern.",
    "Blutungen zwischen den Perioden oder nach dem Sex.",
  ] },
  "health-3": { urgent: ["Gedanken, dir das Leben zu nehmen oder dir zu schaden: Ruf jetzt den Notruf oder ein Krisentelefon an."], soon: [
    "Gedrückte Stimmung, Sorgen oder schlechter Schlaf an den meisten Tagen über mehr als 2 Wochen.",
    "Das Gefühl, Arbeit, Studium oder Alltag nicht mehr zu schaffen.",
  ] },
  "health-4": { urgent: [
    "Gedanken, dir oder deinem Baby zu schaden: Ruf jetzt den Notruf an.",
    "Starke Blutung oder große Blutklumpen nach der Geburt oder hohes Fieber.",
  ], soon: [
    "Gedrückte Stimmung, Angst oder Schwierigkeiten, eine Bindung zum Baby aufzubauen, die über die ersten 2 Wochen hinaus anhalten.",
    "Schmerzen, Schwellung oder Rötung an einer Wunde oder Naht.",
  ] },
  "health-5": { urgent: [], soon: [
    "Müdigkeit, Atemnot, spürbares Herzklopfen oder blassere Haut als sonst.",
    "Starke Perioden zusammen mit ständiger Müdigkeit.",
  ] },
  "health-6": { urgent: ["Schmerzen oder Druck in der Brust, evtl. ausstrahlend in Arm, Hals, Kiefer oder Rücken, oder mit Schweiß oder Übelkeit: Ruf jetzt den Notruf an."], soon: [
    "Jede Blutung nach den Wechseljahren, auch wenig oder nur einmal.",
    "Ein Knochenbruch nach einem leichten Sturz oder Stoß.",
  ] },
  "health-7": { urgent: [], soon: [
    "Regel- oder Unterleibsschmerzen, die dich an alltäglichen Dingen hindern.",
    "Schmerzen beim oder nach dem Sex oder beim Toilettengang während der Periode.",
    "Sehr unregelmäßige oder ausbleibende Perioden oder Schwierigkeiten, schwanger zu werden.",
  ] },
  "health-8": { urgent: [
    "Blutung aus der Scheide oder starke Bauchschmerzen.",
    "Dein Baby bewegt sich weniger als sonst.",
    "Starke Kopfschmerzen, verschwommenes Sehen oder plötzliche Schwellungen an Gesicht, Händen oder Füßen.",
  ], soon: ["Juckreiz, besonders an Händen und Füßen, oder Übelkeit, bei der du keine Flüssigkeit bei dir behältst."] },
};

const FR = {
  "health-1": { urgent: [], soon: [
    "Des saignements entre les règles, après un rapport ou après la ménopause – même une seule fois.",
    "Une nouvelle grosseur ou un changement d'aspect ou de sensation d'un sein.",
    "Une fatigue, un essoufflement ou un cœur qui s'emballe qui ne passent pas.",
  ] },
  "health-2": { urgent: ["Saignement très abondant (une serviette ou un tampon traversé chaque heure) ou sensation de malaise ou de vertige."], soon: [
    "Des règles si abondantes qu'elles gênent votre quotidien, ou un changement toutes les 1 à 2 heures.",
    "Des douleurs de règles qui vous empêchent de faire les choses du quotidien.",
    "Des saignements entre les règles ou après un rapport.",
  ] },
  "health-3": { urgent: ["Des pensées de mettre fin à vos jours ou de vous faire du mal : appelez maintenant le numéro d'urgence ou une ligne de crise."], soon: [
    "Humeur basse, inquiétude ou mauvais sommeil presque tous les jours pendant plus de 2 semaines.",
    "Le sentiment de ne plus faire face au travail, aux études ou au quotidien.",
  ] },
  "health-4": { urgent: [
    "Des pensées de vous faire du mal ou de faire du mal à votre bébé : appelez maintenant le numéro d'urgence.",
    "Saignement abondant ou gros caillots après l'accouchement, ou forte fièvre.",
  ], soon: [
    "Humeur basse, anxiété ou difficulté à créer un lien avec votre bébé qui durent au-delà des 2 premières semaines.",
    "Douleur, gonflement ou rougeur autour d'une plaie ou de points de suture.",
  ] },
  "health-5": { urgent: [], soon: [
    "Fatigue, essoufflement, battements de cœur perceptibles ou peau plus pâle que d'habitude.",
    "Des règles abondantes avec une fatigue permanente.",
  ] },
  "health-6": { urgent: ["Douleur ou pression dans la poitrine, parfois vers le bras, le cou, la mâchoire ou le dos, ou avec sueurs ou nausées : appelez maintenant le numéro d'urgence."], soon: [
    "Tout saignement après la ménopause, même léger ou une seule fois.",
    "Un os cassé après une petite chute ou un léger choc.",
  ] },
  "health-7": { urgent: [], soon: [
    "Des douleurs de règles ou pelviennes qui vous empêchent de faire les choses du quotidien.",
    "Des douleurs pendant ou après un rapport, ou aux toilettes pendant les règles.",
    "Des règles très irrégulières ou absentes, ou des difficultés à tomber enceinte.",
  ] },
  "health-8": { urgent: [
    "Des saignements vaginaux ou une forte douleur au ventre.",
    "Votre bébé bouge moins que d'habitude.",
    "Un fort mal de tête, une vision floue ou un gonflement soudain du visage, des mains ou des pieds.",
  ], soon: ["Des démangeaisons, surtout aux mains et aux pieds, ou des vomissements qui vous empêchent de garder les liquides."] },
};

const ES = {
  "health-1": { urgent: [], soon: [
    "Sangrado entre reglas, después de tener relaciones o después de la menopausia, aunque sea una vez.",
    "Un bulto nuevo o un cambio en cómo se ve o se siente tu pecho.",
    "Cansancio, falta de aire o el corazón acelerado que no desaparecen.",
  ] },
  "health-2": { urgent: ["Sangrado muy abundante (empapar una compresa o tampón cada hora) o sensación de mareo o desmayo."], soon: [
    "Reglas tan abundantes que afectan tu día a día, o cambiar la compresa cada 1–2 horas.",
    "Dolor de regla que te impide hacer tus cosas diarias.",
    "Sangrado entre reglas o después de tener relaciones.",
  ] },
  "health-3": { urgent: ["Pensamientos de quitarte la vida o de hacerte daño: llama ahora al número de emergencias o a una línea de crisis."], soon: [
    "Ánimo bajo, preocupación o mal sueño casi todos los días durante más de 2 semanas.",
    "Sentir que no puedes con el trabajo, los estudios o el día a día.",
  ] },
  "health-4": { urgent: [
    "Pensamientos de hacerte daño o de hacer daño a tu bebé: llama ahora al número de emergencias.",
    "Sangrado abundante o coágulos grandes después del parto, o fiebre alta.",
  ], soon: [
    "Ánimo bajo, ansiedad o dificultad para crear vínculo con tu bebé que duran más de las 2 primeras semanas.",
    "Dolor, hinchazón o enrojecimiento alrededor de una herida o puntos.",
  ] },
  "health-5": { urgent: [], soon: [
    "Cansancio, falta de aire, latidos que notas o piel más pálida de lo normal.",
    "Reglas abundantes junto con cansancio constante.",
  ] },
  "health-6": { urgent: ["Dolor o presión en el pecho, que puede extenderse al brazo, cuello, mandíbula o espalda, o con sudor o náuseas: llama ahora al número de emergencias."], soon: [
    "Cualquier sangrado después de la menopausia, aunque sea poco o una sola vez.",
    "Un hueso roto tras una caída o golpe leve.",
  ] },
  "health-7": { urgent: [], soon: [
    "Dolor de regla o pélvico que te impide hacer tus cosas diarias.",
    "Dolor durante o después de las relaciones, o al ir al baño durante la regla.",
    "Reglas muy irregulares o ausentes, o dificultad para quedarte embarazada.",
  ] },
  "health-8": { urgent: [
    "Sangrado vaginal o dolor fuerte de barriga.",
    "Tu bebé se mueve menos de lo habitual.",
    "Dolor de cabeza fuerte, visión borrosa o hinchazón repentina de cara, manos o pies.",
  ], soon: ["Picor, sobre todo en manos y pies, o vómitos que no te dejan retener líquidos."] },
};

const AR = {
  "health-1": { urgent: [], soon: [
    "نزيف بين الدورات أو بعد الجماع أو بعد انقطاع الطمث – ولو مرة واحدة.",
    "كتلة جديدة أو تغيّر في شكل الثدي أو ملمسه.",
    "تعب أو ضيق نفَس أو تسارع في ضربات القلب لا يزول.",
  ] },
  "health-2": { urgent: ["نزيف شديد جدًا (تشبّع فوطة أو سدادة كل ساعة) أو شعور بالدوار أو الإغماء."], soon: [
    "دورة غزيرة لدرجة أنها تؤثر في حياتك اليومية، أو تغيير الفوطة كل ساعة إلى ساعتين.",
    "ألم دورة شديد يمنعك من القيام بأمورك اليومية.",
    "نزيف بين الدورات أو بعد الجماع.",
  ] },
  "health-3": { urgent: ["أفكار بإنهاء حياتك أو إيذاء نفسك: اتصلي الآن برقم الطوارئ أو بخط أزمات."], soon: [
    "مزاج منخفض أو قلق أو نوم سيئ معظم الأيام لأكثر من أسبوعين.",
    "الشعور بأنك لا تستطيعين التعامل مع العمل أو الدراسة أو الحياة اليومية.",
  ] },
  "health-4": { urgent: [
    "أفكار بإيذاء نفسك أو طفلك: اتصلي الآن برقم الطوارئ.",
    "نزيف شديد أو جلطات كبيرة بعد الولادة، أو حرارة مرتفعة.",
  ], soon: [
    "مزاج منخفض أو قلق أو صعوبة في الارتباط بطفلك تستمر بعد أول أسبوعين.",
    "ألم أو تورم أو احمرار حول جرح أو غرز.",
  ] },
  "health-5": { urgent: [], soon: [
    "تعب أو ضيق نفَس أو ضربات قلب ملحوظة أو بشرة أشحب من المعتاد.",
    "دورة غزيرة مع شعور دائم بالتعب.",
  ] },
  "health-6": { urgent: ["ألم أو ضغط في الصدر قد يمتد إلى الذراع أو الرقبة أو الفك أو الظهر، أو مع تعرّق أو غثيان: اتصلي الآن برقم الطوارئ."], soon: [
    "أي نزيف بعد انقطاع الطمث، ولو قليلًا أو مرة واحدة.",
    "كسر عظم بعد سقطة أو صدمة بسيطة.",
  ] },
  "health-7": { urgent: [], soon: [
    "ألم دورة أو ألم في الحوض يمنعك من القيام بأمورك اليومية.",
    "ألم أثناء الجماع أو بعده، أو عند دخول الحمّام أثناء الدورة.",
    "دورات غير منتظمة جدًا أو غائبة، أو صعوبة في الحمل.",
  ] },
  "health-8": { urgent: [
    "نزيف من المهبل أو ألم شديد في البطن.",
    "طفلك يتحرك أقل من المعتاد.",
    "صداع شديد أو تشوّش في الرؤية أو تورم مفاجئ في الوجه أو اليدين أو القدمين.",
  ], soon: ["حكة، خاصة في اليدين والقدمين، أو قيء يمنعك من الاحتفاظ بالسوائل."] },
};

const UR = {
  "health-1": { urgent: [], soon: [
    "ماہواری کے درمیان، ہمبستری کے بعد یا سن یاس کے بعد خون آنا – چاہے ایک بار ہی ہو۔",
    "چھاتی میں نئی گلٹی یا اس کی شکل یا احساس میں تبدیلی۔",
    "تھکن، سانس پھولنا یا دل کی تیز دھڑکن جو ختم نہ ہو۔",
  ] },
  "health-2": { urgent: ["بہت زیادہ خون آنا (ہر گھنٹے پیڈ یا ٹیمپون بھر جانا) یا چکر یا بے ہوشی جیسا محسوس ہونا۔"], soon: [
    "ماہواری اتنی زیادہ کہ روزمرہ زندگی متاثر ہو، یا ہر 1–2 گھنٹے میں پیڈ بدلنا۔",
    "ماہواری کا درد جو روزمرہ کام کرنے سے روک دے۔",
    "ماہواری کے درمیان یا ہمبستری کے بعد خون آنا۔",
  ] },
  "health-3": { urgent: ["اپنی جان لینے یا خود کو نقصان پہنچانے کے خیالات: ابھی ایمرجنسی نمبر یا کرائسس لائن پر کال کریں۔"], soon: [
    "2 ہفتوں سے زیادہ اکثر دنوں میں اداسی، فکر یا خراب نیند۔",
    "یہ محسوس ہونا کہ آپ کام، پڑھائی یا روزمرہ زندگی نہیں سنبھال پا رہیں۔",
  ] },
  "health-4": { urgent: [
    "خود کو یا اپنے بچے کو نقصان پہنچانے کے خیالات: ابھی ایمرجنسی نمبر پر کال کریں۔",
    "پیدائش کے بعد بہت زیادہ خون یا بڑے لوتھڑے، یا تیز بخار۔",
  ], soon: [
    "اداسی، گھبراہٹ یا بچے سے تعلق بنانے میں مشکل جو پہلے 2 ہفتوں کے بعد بھی رہے۔",
    "زخم یا ٹانکوں کے گرد درد، سوجن یا سرخی۔",
  ] },
  "health-5": { urgent: [], soon: [
    "تھکن، سانس پھولنا، دل کی دھڑکن محسوس ہونا یا جلد معمول سے زیادہ پیلی ہونا۔",
    "زیادہ ماہواری کے ساتھ ہر وقت تھکن۔",
  ] },
  "health-6": { urgent: ["سینے میں درد یا دباؤ، جو بازو، گردن، جبڑے یا کمر تک پھیل سکتا ہے، یا پسینے یا متلی کے ساتھ: ابھی ایمرجنسی نمبر پر کال کریں۔"], soon: [
    "سن یاس کے بعد کوئی بھی خون، چاہے تھوڑا یا ایک بار ہو۔",
    "معمولی گرنے یا چوٹ سے ہڈی ٹوٹ جانا۔",
  ] },
  "health-7": { urgent: [], soon: [
    "ماہواری یا پیڑو کا درد جو روزمرہ کام سے روک دے۔",
    "ہمبستری کے دوران یا بعد میں درد، یا ماہواری کے دوران بیت الخلا جاتے وقت درد۔",
    "بہت بے قاعدہ یا رکی ہوئی ماہواری، یا حمل ٹھہرنے میں مشکل۔",
  ] },
  "health-8": { urgent: [
    "اندام نہانی سے خون آنا یا پیٹ میں شدید درد۔",
    "بچہ معمول سے کم حرکت کر رہا ہو۔",
    "شدید سر درد، دھندلا نظر آنا یا چہرے، ہاتھوں یا پیروں پر اچانک سوجن۔",
  ], soon: ["خارش، خاص طور پر ہاتھوں اور پیروں پر، یا ایسی الٹیاں کہ پانی بھی نہ رکے۔"] },
};

const HI = {
  "health-1": { urgent: [], soon: [
    "माहवारी के बीच, संबंध के बाद या रजोनिवृत्ति के बाद ख़ून आना – भले एक बार ही हो।",
    "स्तन में नई गांठ या उसके दिखने या महसूस होने में बदलाव।",
    "थकान, साँस फूलना या तेज़ धड़कन जो ठीक न हो।",
  ] },
  "health-2": { urgent: ["बहुत ज़्यादा ख़ून आना (हर घंटे पैड या टैम्पोन भर जाना) या चक्कर या बेहोशी जैसा लगना।"], soon: [
    "माहवारी इतनी ज़्यादा कि रोज़मर्रा की ज़िंदगी पर असर पड़े, या हर 1–2 घंटे में पैड बदलना।",
    "माहवारी का दर्द जो रोज़ के काम करने से रोक दे।",
    "माहवारी के बीच या संबंध के बाद ख़ून आना।",
  ] },
  "health-3": { urgent: ["अपनी जान लेने या ख़ुद को नुकसान पहुँचाने के विचार: अभी आपातकालीन नंबर या क्राइसिस लाइन पर कॉल करें।"], soon: [
    "2 हफ़्तों से ज़्यादा, ज़्यादातर दिनों में उदासी, चिंता या ख़राब नींद।",
    "ऐसा लगना कि आप काम, पढ़ाई या रोज़मर्रा की ज़िंदगी नहीं संभाल पा रहीं।",
  ] },
  "health-4": { urgent: [
    "ख़ुद को या अपने बच्चे को नुकसान पहुँचाने के विचार: अभी आपातकालीन नंबर पर कॉल करें।",
    "जन्म के बाद बहुत ज़्यादा ख़ून या बड़े थक्के, या तेज़ बुख़ार।",
  ], soon: [
    "उदासी, घबराहट या बच्चे से जुड़ाव में मुश्किल जो पहले 2 हफ़्तों के बाद भी बनी रहे।",
    "घाव या टाँकों के आसपास दर्द, सूजन या लालिमा।",
  ] },
  "health-5": { urgent: [], soon: [
    "थकान, साँस फूलना, धड़कन महसूस होना या त्वचा सामान्य से ज़्यादा पीली होना।",
    "ज़्यादा माहवारी के साथ हर समय थकान।",
  ] },
  "health-6": { urgent: ["सीने में दर्द या दबाव, जो बाँह, गर्दन, जबड़े या पीठ तक फैल सकता है, या पसीने या मितली के साथ: अभी आपातकालीन नंबर पर कॉल करें।"], soon: [
    "रजोनिवृत्ति के बाद कोई भी ख़ून, भले थोड़ा या एक बार हो।",
    "हल्का गिरने या चोट से हड्डी टूट जाना।",
  ] },
  "health-7": { urgent: [], soon: [
    "माहवारी या पेड़ू का दर्द जो रोज़ के काम से रोक दे।",
    "संबंध के दौरान या बाद में दर्द, या माहवारी में शौचालय जाते समय दर्द।",
    "बहुत अनियमित या रुकी हुई माहवारी, या गर्भधारण में मुश्किल।",
  ] },
  "health-8": { urgent: [
    "योनि से ख़ून आना या पेट में तेज़ दर्द।",
    "बच्चा सामान्य से कम हिल रहा हो।",
    "तेज़ सिरदर्द, धुंधला दिखना या चेहरे, हाथों या पैरों में अचानक सूजन।",
  ], soon: ["खुजली, ख़ासकर हाथों और पैरों पर, या ऐसी उल्टी कि पानी भी न रुके।"] },
};

const ZH = {
  "health-1": { urgent: [], soon: [
    "经期之间、性生活后或绝经后出血——哪怕只有一次。",
    "乳房出现新的肿块，或外观、触感发生变化。",
    "持续不退的疲劳、气短或心跳加速。",
  ] },
  "health-2": { urgent: ["出血量非常大（每小时浸透一片卫生巾或棉条），或感到头晕、快要昏倒。"], soon: [
    "经量大到影响日常生活，或每 1–2 小时就要更换卫生巾。",
    "痛经严重到无法进行日常活动。",
    "经期之间或性生活后出血。",
  ] },
  "health-3": { urgent: ["有结束生命或伤害自己的念头：请立即拨打紧急电话或危机热线。"], soon: [
    "超过 2 周的大多数日子里情绪低落、担忧或睡眠不好。",
    "感觉无法应付工作、学习或日常生活。",
  ] },
  "health-4": { urgent: [
    "有伤害自己或宝宝的念头：请立即拨打紧急电话。",
    "产后大量出血或有大血块，或高烧。",
  ], soon: [
    "情绪低落、焦虑或难以与宝宝建立亲密感，持续超过最初 2 周。",
    "伤口或缝线周围疼痛、肿胀或发红。",
  ] },
  "health-5": { urgent: [], soon: [
    "疲劳、气短、明显心跳或皮肤比平时苍白。",
    "经量大并且总是感到疲劳。",
  ] },
  "health-6": { urgent: ["胸痛或胸闷，可能放射到手臂、颈部、下颌或背部，或伴有出汗、恶心：请立即拨打紧急电话。"], soon: [
    "绝经后任何出血，即使量很少或只有一次。",
    "轻微跌倒或碰撞后就骨折。",
  ] },
  "health-7": { urgent: [], soon: [
    "痛经或盆腔痛影响日常活动。",
    "性生活时或之后疼痛，或经期上厕所时疼痛。",
    "月经非常不规律或停经，或难以怀孕。",
  ] },
  "health-8": { urgent: [
    "阴道出血或严重腹痛。",
    "宝宝胎动比平时少。",
    "严重头痛、视物模糊，或面部、手、脚突然肿胀。",
  ], soon: ["瘙痒（尤其是手和脚），或呕吐到喝水也留不住。"] },
};

const PA = {
  "health-1": { urgent: [], soon: [
    "ਮਾਹਵਾਰੀ ਦੇ ਵਿਚਕਾਰ, ਸਬੰਧਾਂ ਤੋਂ ਬਾਅਦ ਜਾਂ ਮੀਨੋਪਾਜ਼ ਤੋਂ ਬਾਅਦ ਖ਼ੂਨ ਆਉਣਾ — ਭਾਵੇਂ ਸਿਰਫ਼ ਇੱਕ ਵਾਰ ਹੀ ਹੋਵੇ।",
    "ਛਾਤੀ ਵਿੱਚ ਨਵੀਂ ਗੰਢ ਜਾਂ ਇਸ ਦੇ ਦਿੱਖਣ ਜਾਂ ਮਹਿਸੂਸ ਹੋਣ ਵਿੱਚ ਬਦਲਾਅ।",
    "ਥਕਾਵਟ, ਸਾਹ ਫੁੱਲਣਾ ਜਾਂ ਦਿਲ ਦੀ ਤੇਜ਼ ਧੜਕਣ ਜੋ ਠੀਕ ਨਾ ਹੋਵੇ।",
  ] },
  "health-2": { urgent: ["ਬਹੁਤ ਜ਼ਿਆਦਾ ਖ਼ੂਨ ਆਉਣਾ (ਹਰ ਘੰਟੇ ਪੈਡ ਜਾਂ ਟੈਂਪੋਨ ਭਰ ਜਾਣਾ) ਜਾਂ ਚੱਕਰ ਆਉਣਾ ਜਾਂ ਬੇਹੋਸ਼ੀ ਮਹਿਸੂਸ ਹੋਣਾ।"], soon: [
    "ਮਾਹਵਾਰੀ ਇੰਨੀ ਜ਼ਿਆਦਾ ਕਿ ਰੋਜ਼ਾਨਾ ਜੀਵਨ 'ਤੇ ਅਸਰ ਪਵੇ, ਜਾਂ ਹਰ 1–2 ਘੰਟਿਆਂ ਵਿੱਚ ਪੈਡ ਬਦਲਣਾ ਪਵੇ।",
    "ਮਾਹਵਾਰੀ ਦਾ ਦਰਦ ਇੰਨਾ ਤੇਜ਼ ਕਿ ਰੋਜ਼ਾਨਾ ਕੰਮ ਕਰਨੇ ਮੁਸ਼ਕਲ ਹੋ ਜਾਣ।",
    "ਮਾਹਵਾਰੀ ਦੇ ਵਿਚਕਾਰ ਜਾਂ ਸਬੰਧਾਂ ਤੋਂ ਬਾਅਦ ਖ਼ੂਨ ਆਉਣਾ।",
  ] },
  "health-3": { urgent: ["ਆਪਣੀ ਜਾਨ ਲੈਣ ਜਾਂ ਆਪਣੇ ਆਪ ਨੂੰ ਨੁਕਸਾਨ ਪਹੁੰਚਾਉਣ ਦੇ ਵਿਚਾਰ: ਹੁਣੇ ਐਮਰਜੈਂਸੀ ਨੰਬਰ ਜਾਂ ਸੰਕਟ ਲਾਈਨ 'ਤੇ ਕਾਲ ਕਰੋ।"], soon: [
    "2 ਹਫ਼ਤਿਆਂ ਤੋਂ ਵੱਧ ਸਮੇਂ ਤੱਕ ਜ਼ਿਆਦਾਤਰ ਦਿਨਾਂ ਵਿੱਚ ਉਦਾਸੀ, ਚਿੰਤਾ ਜਾਂ ਮਾੜੀ ਨੀਂਦ।",
    "ਇਹ ਮਹਿਸੂਸ ਹੋਣਾ ਕਿ ਤੁਸੀਂ ਕੰਮ, ਪੜ੍ਹਾਈ ਜਾਂ ਰੋਜ਼ਾਨਾ ਜ਼ਿੰਦਗੀ ਨਹੀਂ ਸੰਭਾਲ ਸਕਦੇ।",
  ] },
  "health-4": { urgent: [
    "ਆਪਣੇ ਆਪ ਨੂੰ ਜਾਂ ਆਪਣੇ ਬੱਚੇ ਨੂੰ ਨੁਕਸਾਨ ਪਹੁੰਚਾਉਣ ਦੇ ਵਿਚਾਰ: ਹੁਣੇ ਐਮਰਜੈਂਸੀ ਨੰਬਰ 'ਤੇ ਕਾਲ ਕਰੋ।",
    "ਜਣੇਪੇ ਤੋਂ ਬਾਅਦ ਭਾਰੀ ਖ਼ੂਨ ਵਹਾਅ ਜਾਂ ਵੱਡੇ ਥੱਕੇ, ਜਾਂ ਤੇਜ਼ ਬੁਖ਼ਾਰ।",
  ], soon: [
    "ਉਦਾਸੀ, ਘਬਰਾਹਟ ਜਾਂ ਬੱਚੇ ਨਾਲ ਜੁੜਨ ਵਿੱਚ ਮੁਸ਼ਕਲ ਜੋ ਪਹਿਲੇ 2 ਹਫ਼ਤਿਆਂ ਤੋਂ ਬਾਅਦ ਵੀ ਬਣੀ ਰਹੇ।",
    "ਜ਼ਖ਼ਮ ਜਾਂ ਟਾਂਕਿਆਂ ਦੇ ਆਲੇ-ਦੁਆਲੇ ਦਰਦ, ਸੋਜ ਜਾਂ ਲਾਲੀ।",
  ] },
  "health-5": { urgent: [], soon: [
    "ਥਕਾਵਟ, ਸਾਹ ਫੁੱਲਣਾ, ਦਿਲ ਦੀ ਧੜਕਣ ਮਹਿਸੂਸ ਹੋਣਾ ਜਾਂ ਚਮੜੀ ਆਮ ਨਾਲੋਂ ਜ਼ਿਆਦਾ ਪੀਲੀ ਲੱਗਣਾ।",
    "ਭਾਰੀ ਮਾਹਵਾਰੀ ਦੇ ਨਾਲ ਹਰ ਸਮੇਂ ਥਕਾਵਟ ਮਹਿਸੂਸ ਹੋਣਾ।",
  ] },
  "health-6": { urgent: ["ਛਾਤੀ ਵਿੱਚ ਦਰਦ ਜਾਂ ਦਬਾਅ, ਜੋ ਬਾਂਹ, ਗਰਦਨ, ਜਬਾੜੇ ਜਾਂ ਪਿੱਠ ਤੱਕ ਫੈਲ ਸਕਦਾ ਹੈ, ਜਾਂ ਪਸੀਨੇ ਜਾਂ ਮਤਲੀ ਦੇ ਨਾਲ: ਹੁਣੇ ਐਮਰਜੈਂਸੀ ਨੰਬਰ 'ਤੇ ਕਾਲ ਕਰੋ।"], soon: [
    "ਮੀਨੋਪਾਜ਼ ਤੋਂ ਬਾਅਦ ਕੋਈ ਵੀ ਖ਼ੂਨ ਆਉਣਾ, ਭਾਵੇਂ ਥੋੜ੍ਹਾ ਜਾਂ ਸਿਰਫ਼ ਇੱਕ ਵਾਰ ਹੋਵੇ।",
    "ਮਾਮੂਲੀ ਡਿੱਗਣ ਜਾਂ ਸੱਟ ਲੱਗਣ ਤੋਂ ਬਾਅਦ ਹੱਡੀ ਟੁੱਟ ਜਾਣਾ।",
  ] },
  "health-7": { urgent: [], soon: [
    "ਮਾਹਵਾਰੀ ਜਾਂ ਪੇਡੂ ਦਾ ਦਰਦ ਜੋ ਤੁਹਾਨੂੰ ਰੋਜ਼ਾਨਾ ਕੰਮ ਕਰਨ ਤੋਂ ਰੋਕੇ।",
    "ਸਬੰਧਾਂ ਦੌਰਾਨ ਜਾਂ ਬਾਅਦ ਵਿੱਚ ਦਰਦ, ਜਾਂ ਮਾਹਵਾਰੀ ਦੌਰਾਨ ਟਾਇਲਟ ਜਾਣ ਵੇਲੇ ਦਰਦ।",
    "ਬਹੁਤ ਅਨਿਯਮਿਤ ਜਾਂ ਰੁਕੀ ਹੋਈ ਮਾਹਵਾਰੀ, ਜਾਂ ਗਰਭ ਧਾਰਨ ਵਿੱਚ ਮੁਸ਼ਕਲ।",
  ] },
  "health-8": { urgent: [
    "ਯੋਨੀ ਤੋਂ ਖ਼ੂਨ ਆਉਣਾ ਜਾਂ ਪੇਟ ਵਿੱਚ ਤੇਜ਼ ਦਰਦ।",
    "ਤੁਹਾਡਾ ਬੱਚਾ ਆਮ ਨਾਲੋਂ ਘੱਟ ਹਿਲਜੁਲ ਕਰ ਰਿਹਾ ਹੈ।",
    "ਤੇਜ਼ ਸਿਰਦਰਦ, ਧੁੰਦਲਾ ਦਿਖਣਾ ਜਾਂ ਚਿਹਰੇ, ਹੱਥਾਂ ਜਾਂ ਪੈਰਾਂ 'ਤੇ ਅਚਾਨਕ ਸੋਜ।",
  ], soon: ["ਖ਼ਾਰਸ਼, ਖ਼ਾਸ ਕਰਕੇ ਹੱਥਾਂ ਅਤੇ ਪੈਰਾਂ 'ਤੇ, ਜਾਂ ਅਜਿਹੀ ਉਲਟੀ ਕਿ ਪਾਣੀ ਵੀ ਅੰਦਰ ਨਾ ਰਹੇ।"] },
};

export const HEALTH_EXTRAS = { en: EN, de: DE, fr: FR, es: ES, ar: AR, ur: UR, hi: HI, zh: ZH, pa: PA };

export function healthExtras(lang, id) {
  return (HEALTH_EXTRAS[lang] || EN)[id] || EN[id] || null;
}
