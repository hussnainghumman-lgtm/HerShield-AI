// Translations of the Education "What would you do?" questions.
// Options keep the same order as data/educationQuizzes.js, so the
// correct-answer index there stays valid in every language.
const q = (question, options, explanation) => ({ question, options, explanation });

export const QUIZ_OVERRIDES = {
  de: {
    "edu-1": q(
      "Sie betreten ein volles Café in einer fremden Stadt. Welche schnelle Gewohnheit aus dieser Lektion hilft?",
      [
        "Mit dem Gesicht zur Wand sitzen, um nicht aufzufallen.",
        "Unauffällig den Hauptausgang, einen zweiten Ausgang und das Personal wahrnehmen.",
        "Beide Kopfhörer einsetzen, damit Sie niemand anspricht.",
      ],
      "Ein kurzer Blick auf Ausgänge und Personal gibt Ihnen Optionen, falls sich etwas falsch anfühlt. Freie Sinne helfen ebenfalls."
    ),
    "edu-2": q(
      "Eine Nachricht Ihres Ex-Partners zeigt, dass er weiß, wo Sie gestern Abend waren. Was ist ein guter erster Schritt?",
      [
        "Einen Screenshot mit sichtbarer Uhrzeit machen und dann Standortfreigaben und Tracker prüfen.",
        "Antworten und fragen, woher er das weiß.",
        "Die Nachricht löschen, um sie nicht mehr sehen zu müssen.",
      ],
      "Sichern Sie zuerst den Beweis. Prüfen Sie dann, wie Ihr Standort geteilt wird, etwa über Familienfreigabe, Karten-Apps oder einen unbekannten Bluetooth-Tracker."
    ),
    "edu-3": q(
      "Im Bus beugt sich ein Mann immer wieder über eine junge Frau, die sich sichtlich unwohl fühlt. Wie können Sie mit wenig Risiko helfen?",
      [
        "Den Mann laut vor allen zurechtweisen.",
        "Wegschauen, das geht Sie nichts an.",
        "Sie etwas Alltägliches fragen, etwa nach der Uhrzeit oder der nächsten Haltestelle.",
      ],
      "Eine einfache Ablenkungsfrage unterbricht die Situation, ohne sie zu verschärfen. Sie können auch Fahrer oder Personal informieren und später bei ihr nachfragen."
    ),
    "edu-4": q(
      "Welcher Schritt macht Sie unabhängiger, bevor ein Notfall eintritt?",
      [
        "Den Partner alle wichtigen Dokumente an einem Ort aufbewahren lassen.",
        "Verschlüsselte Kopien von Ausweis und wichtigen Dokumenten sowie ein eigenes Sparkonto haben.",
        "Erst bei einem Problem nach Rechtsberatung suchen.",
      ],
      "Eigene Dokumente, eigenes Geld und ein Kontakt zur Rechtsberatung bedeuten, dass Sie im Ernstfall auf niemanden angewiesen sind."
    ),
    "edu-5": q(
      "Ein neuer Partner will Ihren Handy-Code und ist verärgert, wenn Sie ohne ihn Freundinnen treffen. Wie nennt diese Lektion das?",
      [
        "Frühe Warnzeichen für kontrollierendes Verhalten.",
        "Ein normales Zeichen, dass er sich sehr kümmert.",
        "Etwas, das Sie lösen, indem Sie sich mehr erklären.",
      ],
      "Überwachung und Isolation von Freundinnen und Freunden sind frühe Warnzeichen. Gesunde Beziehungen respektieren Ihre Privatsphäre, Ihre Freundschaften und Ihr Nein. Ein kurzer, ruhiger Satz reicht; Sie müssen sich nicht rechtfertigen."
    ),
    "edu-6": q(
      "Jemand belästigt Sie über ein Social-Media-Konto. Was sollten Sie tun, bevor Sie es blockieren?",
      [
        "Sofort blockieren und den Chat löschen.",
        "Die Nachrichten öffentlich posten, um andere zu warnen.",
        "Vollständige Screenshots mit Benutzername, Profil-Link und Datum machen.",
      ],
      "Vollständige Screenshots mit Benutzernamen, Links und Zeitstempeln sichern Beweise für eine Meldung. Bewahren Sie sie mit datierten Notizen privat und gesichert auf."
    ),
    "edu-7": q(
      "Jemand packt Sie im Parkhaus am Handgelenk und Sie können sich losreißen. Was ist jetzt Ihr Ziel?",
      [
        "Bleiben und kämpfen, damit die Person eine Lektion lernt.",
        "Schnell weg in Richtung Licht, Menschen oder Personal.",
        "Stehen bleiben und abwarten, was die Person tut.",
      ],
      "Selbstverteidigung heißt, in Sicherheit zu kommen, nicht einen Kampf zu gewinnen. Nutzen Sie schon zwei Sekunden Abstand, um zu Licht, Menschen oder Personal zu gelangen, und holen Sie dann Hilfe."
    ),
    "edu-8": q(
      "Ihr Vorgesetzter macht bei der Arbeit immer wieder sexuelle Bemerkungen. Welchen ersten Schritt empfiehlt diese Lektion?",
      [
        "Datierte schriftliche Notizen führen und sich an die Personalabteilung, eine Ombudsstelle oder Rechtsberatung wenden.",
        "Ignorieren, das gehört eben zum Job.",
        "Sofort kündigen, ohne jemandem davon zu erzählen.",
      ],
      "Sie haben das Recht, ohne sexuelle Belästigung zu arbeiten. Datierte Aufzeichnungen und die richtigen Stellen wie Personalabteilung, Ombudsstelle oder Rechtsberatung helfen Ihnen, dieses Recht durchzusetzen."
    ),
  },
  fr: {
    "edu-1": q(
      "Vous entrez dans un café bondé, dans une ville que vous ne connaissez pas. Quelle habitude rapide de cette leçon aide ?",
      [
        "Vous asseoir face au mur pour ne pas attirer l'attention.",
        "Repérer discrètement la sortie principale, une seconde sortie et le personnel.",
        "Mettre vos deux écouteurs pour que personne ne vous parle.",
      ],
      "Un rapide coup d'œil aux sorties et au personnel vous donne des options si quelque chose vous semble anormal. Garder vos sens disponibles aide aussi."
    ),
    "edu-2": q(
      "Un message de votre ex montre qu'il sait où vous étiez hier soir. Quel est un bon premier réflexe ?",
      [
        "Faire une capture d'écran avec l'heure visible, puis vérifier le partage de position et les traceurs.",
        "Lui répondre pour demander comment il le sait.",
        "Supprimer le message pour ne plus le voir.",
      ],
      "Conservez d'abord la preuve. Vérifiez ensuite comment votre position est partagée : partage familial, applis de cartes ou traceur Bluetooth inconnu."
    ),
    "edu-3": q(
      "Dans le bus, un homme se penche sans cesse vers une jeune femme visiblement mal à l'aise. Comment aider sans prendre de risque ?",
      [
        "Réprimander l'homme à voix haute devant tout le monde.",
        "Détourner le regard, ce ne sont pas vos affaires.",
        "Lui poser une question banale, comme l'heure ou le prochain arrêt.",
      ],
      "Une simple question de diversion interrompt la situation sans l'aggraver. Vous pouvez aussi prévenir le chauffeur ou le personnel, puis prendre de ses nouvelles ensuite."
    ),
    "edu-4": q(
      "Quelle mesure vous rend plus autonome avant toute urgence ?",
      [
        "Laisser votre partenaire garder tous vos documents importants au même endroit.",
        "Garder des copies chiffrées de vos papiers d'identité et documents clés, et avoir votre propre compte d'épargne.",
        "Attendre d'avoir un problème pour chercher une aide juridique.",
      ],
      "Avoir vos propres documents, votre propre argent et un contact d'aide juridique prêt vous évite de dépendre de quelqu'un en cas de crise."
    ),
    "edu-5": q(
      "Un nouveau partenaire veut le code de votre téléphone et se fâche quand vous voyez vos amies sans lui. Comment cette leçon appelle-t-elle cela ?",
      [
        "Des signes précoces de comportement de contrôle.",
        "Un signe normal qu'il tient beaucoup à vous.",
        "Un problème à régler en vous justifiant davantage.",
      ],
      "La surveillance et l'isolement de vos proches sont des signes d'alerte précoces. Une relation saine respecte votre vie privée, vos amitiés et votre « non ». Une phrase courte et calme suffit, sans vous justifier."
    ),
    "edu-6": q(
      "Quelqu'un vous harcèle via un compte de réseau social. Que faire avant de le bloquer ?",
      [
        "Le bloquer tout de suite et supprimer la conversation.",
        "Publier ses messages pour prévenir les autres.",
        "Faire des captures d'écran complètes avec le nom d'utilisateur, le lien du profil et les dates.",
      ],
      "Des captures complètes avec noms d'utilisateur, liens et horodatages conservent les preuves utiles pour un signalement. Rangez-les avec des notes datées dans un endroit privé et sauvegardé."
    ),
    "edu-7": q(
      "Quelqu'un vous saisit le poignet dans un parking et vous parvenez à vous dégager. Quel est votre objectif maintenant ?",
      [
        "Rester et vous battre pour lui donner une leçon.",
        "Partir vite vers la lumière, du monde ou un lieu avec du personnel.",
        "Rester immobile et attendre de voir ce qu'il fait.",
      ],
      "L'autodéfense vise à rejoindre un lieu sûr, pas à gagner un combat. Profitez de deux secondes d'avance pour aller vers la lumière, du monde ou du personnel, puis demandez de l'aide."
    ),
    "edu-8": q(
      "Votre responsable fait sans cesse des remarques à caractère sexuel au travail. Quelle première étape cette leçon propose-t-elle ?",
      [
        "Prendre des notes écrites datées et vous adresser aux RH, à un médiateur ou à un service d'aide juridique.",
        "Ignorer, cela fait partie du travail.",
        "Démissionner tout de suite sans en parler à personne.",
      ],
      "Vous avez le droit de travailler sans harcèlement sexuel. Des notes datées et les bons interlocuteurs, comme les RH, un médiateur ou une aide juridique, vous aident à faire valoir ce droit."
    ),
  },
  es: {
    "edu-1": q(
      "Entras en una cafetería llena en una ciudad que no conoces. ¿Qué hábito rápido de esta lección te ayuda?",
      [
        "Sentarte de cara a la pared para no llamar la atención.",
        "Fijarte discretamente en la salida principal, una segunda salida y dónde está el personal.",
        "Ponerte los dos auriculares para que nadie te hable.",
      ],
      "Un vistazo rápido a las salidas y al personal te da opciones si algo no te da buena espina. Tener los sentidos libres también ayuda."
    ),
    "edu-2": q(
      "Un mensaje de tu ex muestra que sabe dónde estuviste anoche. ¿Cuál es un buen primer paso?",
      [
        "Hacer una captura con la hora visible y luego revisar quién ve tu ubicación y si hay rastreadores.",
        "Responderle y preguntarle cómo lo sabe.",
        "Borrar el mensaje para no tener que verlo.",
      ],
      "Primero guarda la prueba. Después revisa cómo se comparte tu ubicación: ubicación familiar, apps de mapas o un rastreador Bluetooth desconocido."
    ),
    "edu-3": q(
      "En el autobús, un hombre se inclina una y otra vez sobre una joven que parece incómoda. ¿Cómo puedes ayudar con poco riesgo?",
      [
        "Regañar al hombre en voz alta delante de todos.",
        "Mirar a otro lado, no es asunto tuyo.",
        "Preguntarle algo casual, como la hora o la próxima parada.",
      ],
      "Una pregunta sencilla para distraer interrumpe el momento sin empeorarlo. También puedes avisar al conductor o al personal y preguntarle después cómo está."
    ),
    "edu-4": q(
      "¿Qué paso te hace más independiente antes de cualquier emergencia?",
      [
        "Dejar que tu pareja guarde todos tus documentos importantes en un solo lugar.",
        "Tener copias cifradas de tu identificación y documentos clave, y tu propia cuenta de ahorro.",
        "Esperar a tener un problema para buscar asesoría legal.",
      ],
      "Tener tus propios documentos, tu propio dinero y un contacto de asesoría legal listo significa que no dependes de nadie en una crisis."
    ),
    "edu-5": q(
      "Tu nueva pareja quiere el código de tu móvil y se enfada cuando ves a tus amigas sin él. ¿Cómo lo llama esta lección?",
      [
        "Señales tempranas de comportamiento controlador.",
        "Una señal normal de que le importas mucho.",
        "Algo que debes arreglar dando más explicaciones.",
      ],
      "Vigilarte y alejarte de tus amistades son señales de alerta tempranas. Una relación sana respeta tu privacidad, tus amistades y tu «no». Basta una frase corta y tranquila; no tienes que justificarte."
    ),
    "edu-6": q(
      "Alguien te acosa desde una cuenta de redes sociales. ¿Qué deberías hacer antes de bloquearla?",
      [
        "Bloquearla enseguida y borrar el chat.",
        "Publicar sus mensajes para advertir a otras personas.",
        "Hacer capturas de pantalla completas con el usuario, el enlace del perfil y las fechas.",
      ],
      "Las capturas completas con usuarios, enlaces y horas guardan las pruebas que puedes necesitar para denunciar. Guárdalas con notas fechadas en un lugar privado y con copia de seguridad."
    ),
    "edu-7": q(
      "Alguien te agarra de la muñeca en un aparcamiento y consigues soltarte. ¿Cuál es tu objetivo ahora?",
      [
        "Quedarte y pelear para que aprenda la lección.",
        "Alejarte rápido hacia la luz, la gente o un lugar con personal.",
        "Quedarte quieta y esperar a ver qué hace.",
      ],
      "La defensa personal busca llegar a un lugar seguro, no ganar una pelea. Aprovecha incluso dos segundos de distancia para ir hacia la luz, la gente o el personal, y luego pide ayuda."
    ),
    "edu-8": q(
      "Tu jefe hace comentarios sexuales en el trabajo una y otra vez. ¿Qué primer paso sugiere esta lección?",
      [
        "Llevar notas escritas con fecha y acudir a Recursos Humanos, a una defensoría o a un servicio de asesoría legal.",
        "Ignorarlo, es parte del trabajo.",
        "Renunciar enseguida sin contárselo a nadie.",
      ],
      "Tienes derecho a trabajar sin acoso sexual. Los registros con fecha y los canales adecuados, como Recursos Humanos, una defensoría o asesoría legal, te ayudan a hacer valer ese derecho."
    ),
  },
  ar: {
    "edu-1": q(
      "تدخلين مقهى مزدحمًا في مدينة لا تعرفينها. أي عادة سريعة من هذا الدرس تساعدك؟",
      [
        "الجلوس ووجهك إلى الحائط حتى لا تلفتي الانتباه.",
        "ملاحظة المخرج الرئيسي ومخرج ثانٍ ومكان الموظفين بهدوء.",
        "وضع سماعتي الأذن كلتيهما حتى لا يكلمك أحد.",
      ],
      "نظرة سريعة إلى المخارج والموظفين تمنحك خيارات إذا شعرتِ بأن شيئًا ليس على ما يرام. إبقاء حواسك منتبهة يساعد أيضًا."
    ),
    "edu-2": q(
      "رسالة من شريكك السابق تُظهر أنه يعرف أين كنتِ الليلة الماضية. ما الخطوة الأولى المناسبة؟",
      [
        "التقاط صورة للشاشة يظهر فيها الوقت، ثم مراجعة مشاركة الموقع وأجهزة التتبع.",
        "الرد عليه وسؤاله كيف عرف.",
        "حذف الرسالة حتى لا تضطري لرؤيتها.",
      ],
      "احتفظي بالدليل أولًا. ثم تحققي من طريقة مشاركة موقعك، مثل مشاركة العائلة أو تطبيقات الخرائط أو جهاز تتبع بلوتوث غير معروف."
    ),
    "edu-3": q(
      "في الحافلة، يواصل رجل الانحناء نحو شابة تبدو منزعجة. ما طريقة قليلة المخاطر للمساعدة؟",
      [
        "توبيخ الرجل بصوت عالٍ أمام الجميع.",
        "النظر بعيدًا، فالأمر لا يعنيك.",
        "سؤالها شيئًا عاديًا، مثل الوقت أو المحطة التالية.",
      ],
      "سؤال بسيط لتشتيت الانتباه يقطع الموقف دون تصعيده. يمكنك أيضًا إبلاغ السائق أو الموظفين، ثم الاطمئنان عليها بعد ذلك."
    ),
    "edu-4": q(
      "أي خطوة تجعلك أكثر استقلالية قبل أي طارئ؟",
      [
        "ترك شريكك يحتفظ بكل وثائقك المهمة في مكان واحد.",
        "الاحتفاظ بنسخ مشفرة من هويتك ووثائقك المهمة، وامتلاك حساب ادخار خاص بك.",
        "الانتظار حتى تحدث مشكلة قبل البحث عن مساعدة قانونية.",
      ],
      "امتلاك وثائقك ومالك الخاص وجهة اتصال للمساعدة القانونية جاهزة يعني أنك لن تعتمدي على أحد في الأزمات."
    ),
    "edu-5": q(
      "شريك جديد يريد رمز هاتفك وينزعج عندما تلتقين صديقاتك من دونه. بماذا يصف هذا الدرس ذلك؟",
      [
        "علامات مبكرة على سلوك متحكّم.",
        "علامة طبيعية على أنه يهتم كثيرًا.",
        "شيء عليك إصلاحه بشرح نفسك أكثر.",
      ],
      "المراقبة وعزلك عن صديقاتك علامات تحذير مبكرة. العلاقة الصحية تحترم خصوصيتك وصداقاتك وكلمة «لا». جملة قصيرة وهادئة تكفي، ولا داعي لكثرة التبرير."
    ),
    "edu-6": q(
      "شخص يضايقك عبر حساب على وسائل التواصل. ماذا تفعلين قبل حظره؟",
      [
        "حظره فورًا وحذف المحادثة.",
        "نشر رسائله علنًا لتحذير الآخرين.",
        "التقاط صور كاملة للشاشة تُظهر اسم المستخدم ورابط الحساب والتواريخ.",
      ],
      "الصور الكاملة التي تُظهر أسماء المستخدمين والروابط والتواريخ تحفظ الأدلة التي قد تحتاجينها للإبلاغ. احفظيها مع ملاحظات مؤرخة في مكان خاص ومنسوخ احتياطيًا."
    ),
    "edu-7": q(
      "أمسك شخص بمعصمك في موقف سيارات واستطعتِ الإفلات. ما هدفك الآن؟",
      [
        "البقاء والقتال ليتعلم درسًا.",
        "الابتعاد بسرعة نحو الضوء أو الناس أو مكان فيه موظفون.",
        "الوقوف بلا حركة وانتظار ما سيفعله.",
      ],
      "الدفاع عن النفس يهدف إلى الوصول إلى الأمان، لا إلى الفوز في عراك. استغلي حتى ثانيتين من المسافة للتوجه نحو الضوء أو الناس أو الموظفين، ثم اطلبي المساعدة."
    ),
    "edu-8": q(
      "مديرك يكرر تعليقات جنسية في العمل. ما الخطوة الأولى التي يقترحها هذا الدرس؟",
      [
        "تدوين ملاحظات مكتوبة مؤرخة واللجوء إلى الموارد البشرية أو أمين المظالم أو خدمة مساعدة قانونية.",
        "تجاهل الأمر لأنه جزء من العمل.",
        "الاستقالة فورًا دون إخبار أحد.",
      ],
      "من حقك أن تعملي دون تحرش جنسي. السجلات المؤرخة والجهات المناسبة، مثل الموارد البشرية أو أمين المظالم أو المساعدة القانونية، تساعدك على المطالبة بهذا الحق."
    ),
  },
  ur: {
    "edu-1": q(
      "آپ کسی انجان شہر کے ایک بھرے ہوئے کیفے میں داخل ہوتی ہیں۔ اس سبق کی کون سی فوری عادت مدد کرتی ہے؟",
      [
        "دیوار کی طرف منہ کر کے بیٹھنا تاکہ کسی کی نظر نہ پڑے۔",
        "خاموشی سے مرکزی دروازہ، دوسرا راستہ اور عملے کی جگہ دیکھ لینا۔",
        "دونوں ایئربڈز لگا لینا تاکہ کوئی بات نہ کرے۔",
      ],
      "نکلنے کے راستوں اور عملے پر ایک نظر آپ کو آپشن دیتی ہے اگر کچھ ٹھیک نہ لگے۔ اپنے حواس کو آزاد رکھنا بھی مدد کرتا ہے۔"
    ),
    "edu-2": q(
      "سابق ساتھی کے پیغام سے پتا چلتا ہے کہ اسے معلوم ہے آپ کل رات کہاں تھیں۔ پہلا اچھا قدم کیا ہے؟",
      [
        "وقت کے ساتھ اسکرین شاٹ لیں، پھر لوکیشن شیئرنگ اور ٹریکرز چیک کریں۔",
        "جواب دے کر پوچھیں کہ اسے کیسے پتا چلا۔",
        "پیغام مٹا دیں تاکہ اسے دیکھنا نہ پڑے۔",
      ],
      "پہلے ثبوت محفوظ کریں۔ پھر دیکھیں کہ آپ کی لوکیشن کیسے شیئر ہو رہی ہے، جیسے فیملی شیئرنگ، میپ ایپس یا کوئی نامعلوم بلوٹوتھ ٹریکر۔"
    ),
    "edu-3": q(
      "بس میں ایک آدمی بار بار ایک نوجوان خاتون پر جھک رہا ہے جو بے چین لگ رہی ہے۔ کم خطرے والا مدد کا طریقہ کیا ہے؟",
      [
        "سب کے سامنے اونچی آواز میں آدمی کو ڈانٹنا۔",
        "نظر پھیر لینا، یہ آپ کا مسئلہ نہیں۔",
        "اس سے کوئی عام سی بات پوچھنا، جیسے وقت یا اگلا اسٹاپ۔",
      ],
      "توجہ ہٹانے والا ایک سادہ سوال صورتحال کو بڑھائے بغیر روک دیتا ہے۔ آپ ڈرائیور یا عملے کو بھی بتا سکتی ہیں اور بعد میں اس کا حال پوچھ سکتی ہیں۔"
    ),
    "edu-4": q(
      "کسی بھی ہنگامی صورتحال سے پہلے کون سا قدم آپ کو زیادہ خودمختار بناتا ہے؟",
      [
        "اپنے سارے اہم کاغذات ساتھی کے پاس ایک جگہ رکھوانا۔",
        "شناختی کارڈ اور اہم کاغذات کی انکرپٹڈ کاپیاں اور اپنا بچت اکاؤنٹ رکھنا۔",
        "مسئلہ پیدا ہونے تک قانونی مدد تلاش کرنے کا انتظار کرنا۔",
      ],
      "اپنے کاغذات، اپنی رقم اور قانونی مدد کا رابطہ تیار ہونے کا مطلب ہے کہ مشکل وقت میں آپ کو کسی پر انحصار نہیں کرنا پڑے گا۔"
    ),
    "edu-5": q(
      "نیا ساتھی آپ کے فون کا پاس کوڈ مانگتا ہے اور جب آپ اس کے بغیر دوستوں سے ملتی ہیں تو ناراض ہوتا ہے۔ یہ سبق اسے کیا کہتا ہے؟",
      [
        "کنٹرول کرنے والے رویے کی ابتدائی علامات۔",
        "ایک عام نشانی کہ وہ بہت پروا کرتا ہے۔",
        "ایسی بات جو آپ کو مزید وضاحت دے کر ٹھیک کرنی چاہیے۔",
      ],
      "نگرانی اور دوستوں سے دور کرنا ابتدائی خطرے کی علامات ہیں۔ صحت مند رشتہ آپ کی پرائیویسی، دوستیوں اور آپ کے \"نہیں\" کا احترام کرتا ہے۔ ایک مختصر اور پرسکون جملہ کافی ہے، زیادہ وضاحت کی ضرورت نہیں۔"
    ),
    "edu-6": q(
      "کوئی سوشل میڈیا اکاؤنٹ سے آپ کو ہراساں کر رہا ہے۔ اسے بلاک کرنے سے پہلے کیا کرنا چاہیے؟",
      [
        "فوراً بلاک کر کے چیٹ مٹا دینا۔",
        "دوسروں کو خبردار کرنے کے لیے اس کے پیغامات عوامی طور پر پوسٹ کرنا۔",
        "پوری اسکرین کے اسکرین شاٹ لینا جن میں یوزرنیم، پروفائل لنک اور تاریخیں نظر آئیں۔",
      ],
      "یوزرنیم، لنک اور وقت والے مکمل اسکرین شاٹ وہ ثبوت محفوظ رکھتے ہیں جو رپورٹ کے لیے درکار ہو سکتا ہے۔ انہیں تاریخ وار نوٹس کے ساتھ کسی نجی اور بیک اپ والی جگہ رکھیں۔"
    ),
    "edu-7": q(
      "پارکنگ میں کوئی آپ کی کلائی پکڑ لیتا ہے اور آپ چھڑا لیتی ہیں۔ اب آپ کا مقصد کیا ہے؟",
      [
        "رک کر لڑنا تاکہ اسے سبق ملے۔",
        "تیزی سے روشنی، لوگوں یا عملے والی جگہ کی طرف چلی جانا۔",
        "ساکت کھڑے ہو کر دیکھنا کہ وہ آگے کیا کرتا ہے۔",
      ],
      "اپنے دفاع کا مقصد محفوظ جگہ تک پہنچنا ہے، لڑائی جیتنا نہیں۔ دو سیکنڈ کا فاصلہ بھی ملے تو روشنی، لوگوں یا عملے کی طرف جائیں اور پھر مدد کے لیے کال کریں۔"
    ),
    "edu-8": q(
      "آپ کا مینیجر کام پر بار بار جنسی تبصرے کرتا ہے۔ یہ سبق پہلا کون سا قدم تجویز کرتا ہے؟",
      [
        "تاریخ کے ساتھ تحریری نوٹس رکھیں اور ایچ آر، محتسب یا قانونی مدد کی سروس سے رجوع کریں۔",
        "نظر انداز کریں کیونکہ یہ نوکری کا حصہ ہے۔",
        "کسی کو بتائے بغیر فوراً نوکری چھوڑ دیں۔",
      ],
      "آپ کو جنسی ہراسانی کے بغیر کام کرنے کا حق ہے۔ تاریخ وار ریکارڈ اور درست ادارے، جیسے ایچ آر، محتسب یا قانونی مدد، اس حق کو منوانے میں مدد دیتے ہیں۔"
    ),
  },
  hi: {
    "edu-1": q(
      "आप किसी अनजान शहर के भरे हुए कैफ़े में जाती हैं। इस पाठ की कौन-सी छोटी आदत मदद करती है?",
      [
        "दीवार की ओर मुँह करके बैठना ताकि किसी का ध्यान न जाए।",
        "चुपचाप मुख्य निकास, दूसरा निकास और स्टाफ़ कहाँ है, यह देख लेना।",
        "दोनों ईयरबड लगा लेना ताकि कोई बात न करे।",
      ],
      "निकास और स्टाफ़ पर एक नज़र आपको विकल्प देती है, अगर कुछ ठीक न लगे। अपनी इंद्रियों को खुला रखना भी मदद करता है।"
    ),
    "edu-2": q(
      "पूर्व साथी के एक संदेश से पता चलता है कि उसे मालूम है कि आप कल रात कहाँ थीं। पहला सही कदम क्या है?",
      [
        "समय दिखाते हुए स्क्रीनशॉट लें, फिर लोकेशन शेयरिंग और ट्रैकर जाँचें।",
        "जवाब देकर पूछें कि उसे कैसे पता चला।",
        "संदेश मिटा दें ताकि उसे देखना न पड़े।",
      ],
      "पहले सबूत सुरक्षित करें। फिर देखें कि आपकी लोकेशन कैसे शेयर हो रही है, जैसे फ़ैमिली शेयरिंग, मैप ऐप या कोई अनजान ब्लूटूथ ट्रैकर।"
    ),
    "edu-3": q(
      "बस में एक आदमी बार-बार एक युवती की ओर झुक रहा है जो असहज दिख रही है। कम जोखिम में मदद कैसे करें?",
      [
        "सबके सामने ज़ोर से आदमी को डाँटना।",
        "नज़रें फेर लेना, यह आपका मामला नहीं।",
        "उससे कोई सामान्य बात पूछना, जैसे समय या अगला स्टॉप।",
      ],
      "ध्यान भटकाने वाला एक आसान सवाल स्थिति को बिगाड़े बिना रोक देता है। आप ड्राइवर या स्टाफ़ को भी बता सकती हैं और बाद में उसका हाल पूछ सकती हैं।"
    ),
    "edu-4": q(
      "किसी भी आपात स्थिति से पहले कौन-सा कदम आपको ज़्यादा आत्मनिर्भर बनाता है?",
      [
        "अपने सभी ज़रूरी दस्तावेज़ साथी के पास एक जगह रखवाना।",
        "पहचान पत्र और ज़रूरी दस्तावेज़ों की एन्क्रिप्टेड कॉपी और अपना बचत खाता रखना।",
        "कोई समस्या आने तक कानूनी सहायता ढूँढने का इंतज़ार करना।",
      ],
      "अपने दस्तावेज़, अपना पैसा और कानूनी सहायता का संपर्क तैयार हो, तो संकट में आपको किसी पर निर्भर नहीं रहना पड़ता।"
    ),
    "edu-5": q(
      "नया साथी आपके फ़ोन का पासकोड माँगता है और जब आप उसके बिना दोस्तों से मिलती हैं तो नाराज़ होता है। यह पाठ इसे क्या कहता है?",
      [
        "नियंत्रण करने वाले व्यवहार के शुरुआती संकेत।",
        "एक सामान्य संकेत कि वह बहुत परवाह करता है।",
        "कुछ ऐसा जिसे आपको और सफ़ाई देकर ठीक करना चाहिए।",
      ],
      "निगरानी और दोस्तों से दूर करना शुरुआती चेतावनी संकेत हैं। स्वस्थ रिश्ता आपकी निजता, आपकी दोस्ती और आपके \"ना\" का सम्मान करता है। एक छोटा, शांत वाक्य काफ़ी है; ज़्यादा सफ़ाई देने की ज़रूरत नहीं।"
    ),
    "edu-6": q(
      "कोई सोशल मीडिया अकाउंट से आपको परेशान कर रहा है। ब्लॉक करने से पहले क्या करना चाहिए?",
      [
        "तुरंत ब्लॉक करके चैट मिटा देना।",
        "दूसरों को सावधान करने के लिए उसके संदेश सार्वजनिक रूप से पोस्ट करना।",
        "पूरी स्क्रीन के स्क्रीनशॉट लेना जिनमें यूज़रनेम, प्रोफ़ाइल लिंक और तारीख़ें दिखें।",
      ],
      "यूज़रनेम, लिंक और समय वाले पूरे स्क्रीनशॉट वह सबूत बचाते हैं जो शिकायत के लिए ज़रूरी हो सकता है। इन्हें तारीख़ वाले नोट्स के साथ किसी निजी और बैकअप वाली जगह रखें।"
    ),
    "edu-7": q(
      "पार्किंग में कोई आपकी कलाई पकड़ लेता है और आप छुड़ा लेती हैं। अब आपका लक्ष्य क्या है?",
      [
        "रुककर लड़ना ताकि उसे सबक मिले।",
        "जल्दी से रोशनी, लोगों या स्टाफ़ वाली जगह की ओर निकल जाना।",
        "स्थिर खड़े रहकर देखना कि वह आगे क्या करता है।",
      ],
      "आत्मरक्षा का मक़सद सुरक्षित जगह तक पहुँचना है, लड़ाई जीतना नहीं। दो सेकंड की दूरी मिले तो भी रोशनी, लोगों या स्टाफ़ की ओर जाएँ, फिर मदद के लिए कॉल करें।"
    ),
    "edu-8": q(
      "आपका मैनेजर काम पर बार-बार यौन टिप्पणियाँ करता है। यह पाठ पहला कौन-सा कदम सुझाता है?",
      [
        "तारीख़ के साथ लिखित नोट्स रखें और एचआर, लोकपाल या कानूनी सहायता सेवा से संपर्क करें।",
        "अनदेखा करें, क्योंकि यह नौकरी का हिस्सा है।",
        "किसी को बताए बिना तुरंत नौकरी छोड़ दें।",
      ],
      "आपको यौन उत्पीड़न के बिना काम करने का अधिकार है। तारीख़ वाले रिकॉर्ड और सही माध्यम, जैसे एचआर, लोकपाल या कानूनी सहायता, इस अधिकार को पाने में मदद करते हैं।"
    ),
  },
  zh: {
    "edu-1": q(
      "您走进一座陌生城市里一家人很多的咖啡馆。本课的哪个小习惯能帮到您？",
      [
        "面对墙坐，以免引人注意。",
        "悄悄留意主出口、另一个出口和工作人员的位置。",
        "戴上两只耳机，这样就没人和您说话。",
      ],
      "快速看一眼出口和工作人员，万一感觉不对，您就有选择。保持感官畅通也有帮助。"
    ),
    "edu-2": q(
      "前任发来的消息显示他知道您昨晚在哪里。第一步该怎么做？",
      [
        "截图并保留时间，然后检查位置共享和追踪器。",
        "回复他，问他是怎么知道的。",
        "删除消息，免得再看到。",
      ],
      "先保留证据。然后检查您的位置是怎么被共享的，例如家人共享、地图应用或陌生的蓝牙追踪器。"
    ),
    "edu-3": q(
      "公交车上，一名男子不断凑近一位看起来很不自在的年轻女子。怎样以低风险的方式帮忙？",
      [
        "当众大声斥责那名男子。",
        "移开视线，这不关您的事。",
        "随口问她一个问题，比如时间或下一站。",
      ],
      "一个简单的转移注意力的问题能打断局面而不使其升级。您也可以告诉司机或工作人员，事后再关心一下她。"
    ),
    "edu-4": q(
      "在任何紧急情况发生之前，哪一步能让您更独立？",
      [
        "让伴侣把您所有重要文件放在一个地方保管。",
        "保存身份证件和重要文件的加密副本，并拥有自己的储蓄账户。",
        "等出了问题再去找法律援助。",
      ],
      "备好自己的文件、自己的钱和法律援助联系方式，危机时就不必依赖任何人。"
    ),
    "edu-5": q(
      "新伴侣想要您的手机密码，您不带他去见朋友时他就不高兴。本课把这称为什么？",
      [
        "控制行为的早期警示信号。",
        "他非常在乎您的正常表现。",
        "需要您多解释几句来解决的事。",
      ],
      "监视您、让您远离朋友都是早期警示信号。健康的关系尊重您的隐私、友谊和您的“不”。一句简短平静的话就够了，不必过多解释。"
    ),
    "edu-6": q(
      "有人通过社交媒体账号骚扰您。拉黑之前应该做什么？",
      [
        "立刻拉黑并删除聊天记录。",
        "公开发布对方的消息来提醒别人。",
        "截取完整屏幕，显示用户名、主页链接和日期。",
      ],
      "包含用户名、链接和时间的完整截图能保留举报可能需要的证据。把它们和带日期的笔记一起存放在私密且有备份的地方。"
    ),
    "edu-7": q(
      "在停车场有人抓住您的手腕，您设法挣脱了。现在您的目标是什么？",
      [
        "留下来打一架，给对方一个教训。",
        "迅速前往有灯光、有人或有工作人员的地方。",
        "站着不动，看对方接下来做什么。",
      ],
      "自卫的目的是到达安全的地方，而不是打赢。哪怕只有两秒的距离，也要朝灯光、人群或工作人员移动，然后求助。"
    ),
    "edu-8": q(
      "您的上司在工作中反复发表性暗示言论。本课建议的第一步是什么？",
      [
        "保留注明日期的书面记录，并求助于人力资源部门、监察专员或法律援助机构。",
        "忽略它，这是工作的一部分。",
        "不告诉任何人就立刻辞职。",
      ],
      "您有权在没有性骚扰的环境中工作。带日期的记录和合适的渠道，例如人力资源部门、监察专员或法律援助，能帮助您维护这项权利。"
    ),
  },
  pa: {
    "edu-1": q(
      "ਤੁਸੀਂ ਕਿਸੇ ਅਣਜਾਣ ਸ਼ਹਿਰ ਵਿੱਚ ਭੀੜ-ਭੜੱਕੇ ਵਾਲੇ ਕੈਫ਼ੇ ਵਿੱਚ ਜਾਂਦੇ ਹੋ। ਇਸ ਪਾਠ ਦੀ ਕਿਹੜੀ ਤੇਜ਼ ਆਦਤ ਮਦਦ ਕਰਦੀ ਹੈ?",
      [
        "ਧਿਆਨ ਨਾ ਖਿੱਚਣ ਲਈ ਕੰਧ ਵੱਲ ਮੂੰਹ ਕਰਕੇ ਬੈਠਣਾ।",
        "ਹੌਲੀ ਜਿਹੇ ਮੁੱਖ ਨਿਕਾਸ, ਦੂਜੇ ਨਿਕਾਸ ਅਤੇ ਸਟਾਫ਼ ਦੀ ਥਾਂ 'ਤੇ ਨਜ਼ਰ ਰੱਖਣਾ।",
        "ਦੋਵੇਂ ਈਅਰਬਡਸ ਲਗਾ ਲੈਣਾ ਤਾਂ ਜੋ ਕੋਈ ਤੁਹਾਡੇ ਨਾਲ ਗੱਲ ਨਾ ਕਰੇ।",
      ],
      "ਨਿਕਾਸ ਅਤੇ ਸਟਾਫ਼ 'ਤੇ ਇੱਕ ਤੇਜ਼ ਨਜ਼ਰ ਰੱਖਣ ਨਾਲ ਜੇਕਰ ਕੁਝ ਗਲਤ ਲੱਗੇ ਤਾਂ ਤੁਹਾਡੇ ਕੋਲ ਵਿਕਲਪ ਹੁੰਦੇ ਹਨ। ਆਪਣੀਆਂ ਇੰਦਰੀਆਂ ਨੂੰ ਸੁਚੇਤ ਰੱਖਣਾ ਵੀ ਮਦਦ ਕਰਦਾ ਹੈ।"
    ),
    "edu-2": q(
      "ਤੁਹਾਡੇ ਸਾਬਕਾ ਸਾਥੀ ਦਾ ਸੁਨੇਹਾ ਦਰਸਾਉਂਦਾ ਹੈ ਕਿ ਉਸਨੂੰ ਪਤਾ ਹੈ ਤੁਸੀਂ ਕੱਲ੍ਹ ਰਾਤ ਕਿੱਥੇ ਸੀ। ਪਹਿਲਾ ਚੰਗਾ ਕਦਮ ਕੀ ਹੈ?",
      [
        "ਸਮਾਂ ਦਿਖਾਉਂਦੇ ਹੋਏ ਸਕ੍ਰੀਨਸ਼ਾਟ ਲਓ, ਫਿਰ ਲੋਕੇਸ਼ਨ ਸ਼ੇਅਰਿੰਗ ਅਤੇ ਟਰੈਕਰਾਂ ਦੀ ਜਾਂਚ ਕਰੋ।",
        "ਜਵਾਬ ਦਿਓ ਅਤੇ ਪੁੱਛੋ ਕਿ ਉਸਨੂੰ ਕਿਵੇਂ ਪਤਾ ਲੱਗਾ।",
        "ਸੁਨੇਹਾ ਮਿਟਾ ਦਿਓ ਤਾਂ ਜੋ ਤੁਹਾਨੂੰ ਇਹ ਦੇਖਣਾ ਨਾ ਪਵੇ।",
      ],
      "ਪਹਿਲਾਂ ਸਬੂਤ ਸੁਰੱਖਿਅਤ ਰੱਖੋ। ਫਿਰ ਜਾਂਚ ਕਰੋ ਕਿ ਤੁਹਾਡੀ ਲੋਕੇਸ਼ਨ ਕਿਵੇਂ ਸਾਂਝੀ ਹੋ ਰਹੀ ਹੈ, ਜਿਵੇਂ ਫੈਮਿਲੀ ਸ਼ੇਅਰਿੰਗ, ਮੈਪ ਐਪਸ ਜਾਂ ਕੋਈ ਅਣਜਾਣ ਬਲੂਟੁੱਥ ਟਰੈਕਰ।"
    ),
    "edu-3": q(
      "ਬੱਸ ਵਿੱਚ ਇੱਕ ਆਦਮੀ ਵਾਰ-ਵਾਰ ਇੱਕ ਨੌਜਵਾਨ ਔਰਤ ਵੱਲ ਝੁਕ ਰਿਹਾ ਹੈ ਜੋ ਅਸਹਿਜ ਦਿਖਾਈ ਦੇ ਰਹੀ ਹੈ। ਘੱਟ ਜੋਖ਼ਮ ਨਾਲ ਮਦਦ ਕਰਨ ਦਾ ਤਰੀਕਾ ਕੀ ਹੈ?",
      [
        "ਸਭ ਦੇ ਸਾਹਮਣੇ ਉੱਚੀ ਆਵਾਜ਼ ਵਿੱਚ ਉਸ ਆਦਮੀ ਨੂੰ ਝਿੜਕਣਾ।",
        "ਨਜ਼ਰ ਫੇਰ ਲੈਣਾ, ਇਹ ਤੁਹਾਡਾ ਮਾਮਲਾ ਨਹੀਂ ਹੈ।",
        "ਉਸ ਔਰਤ ਨੂੰ ਕੋਈ ਆਮ ਗੱਲ ਪੁੱਛਣਾ, ਜਿਵੇਂ ਸਮਾਂ ਜਾਂ ਅਗਲਾ ਸਟਾਪ।",
      ],
      "ਧਿਆਨ ਵੰਡਾਉਣ ਵਾਲਾ ਇੱਕ ਸਾਧਾਰਨ ਸਵਾਲ ਸਥਿਤੀ ਨੂੰ ਵਧਾਏ ਬਿਨਾਂ ਉਸ ਪਲ ਨੂੰ ਤੋੜ ਦਿੰਦਾ ਹੈ। ਤੁਸੀਂ ਡਰਾਈਵਰ ਜਾਂ ਸਟਾਫ਼ ਨੂੰ ਵੀ ਦੱਸ ਸਕਦੇ ਹੋ, ਅਤੇ ਬਾਅਦ ਵਿੱਚ ਉਸਦਾ ਹਾਲ ਪੁੱਛ ਸਕਦੇ ਹੋ।"
    ),
    "edu-4": q(
      "ਕਿਸੇ ਵੀ ਐਮਰਜੈਂਸੀ ਤੋਂ ਪਹਿਲਾਂ ਕਿਹੜਾ ਕਦਮ ਤੁਹਾਨੂੰ ਵਧੇਰੇ ਆਤਮ-ਨਿਰਭਰ ਬਣਾਉਂਦਾ ਹੈ?",
      [
        "ਆਪਣੇ ਸਾਥੀ ਨੂੰ ਤੁਹਾਡੇ ਸਾਰੇ ਜ਼ਰੂਰੀ ਦਸਤਾਵੇਜ਼ ਇੱਕ ਥਾਂ ਰੱਖਣ ਦੇਣਾ।",
        "ਆਪਣੇ ਪਛਾਣ-ਪੱਤਰ ਅਤੇ ਮੁੱਖ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀਆਂ ਐਨਕ੍ਰਿਪਟਡ ਕਾਪੀਆਂ ਰੱਖਣਾ, ਅਤੇ ਆਪਣਾ ਬੱਚਤ ਖਾਤਾ ਹੋਣਾ।",
        "ਕੋਈ ਸਮੱਸਿਆ ਆਉਣ ਤੱਕ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ ਦੀ ਭਾਲ ਨਾ ਕਰਨਾ।",
      ],
      "ਆਪਣੇ ਦਸਤਾਵੇਜ਼, ਆਪਣੇ ਪੈਸੇ ਅਤੇ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ ਦਾ ਸੰਪਰਕ ਤਿਆਰ ਰੱਖਣ ਦਾ ਮਤਲਬ ਹੈ ਕਿ ਸੰਕਟ ਵੇਲੇ ਤੁਹਾਨੂੰ ਕਿਸੇ 'ਤੇ ਨਿਰਭਰ ਨਹੀਂ ਰਹਿਣਾ ਪੈਂਦਾ।"
    ),
    "edu-5": q(
      "ਇੱਕ ਨਵਾਂ ਸਾਥੀ ਤੁਹਾਡਾ ਫ਼ੋਨ ਪਾਸਕੋਡ ਚਾਹੁੰਦਾ ਹੈ ਅਤੇ ਜਦੋਂ ਤੁਸੀਂ ਉਸ ਤੋਂ ਬਿਨਾਂ ਸਹੇਲੀਆਂ ਨੂੰ ਮਿਲਦੇ ਹੋ ਤਾਂ ਨਾਰਾਜ਼ ਹੁੰਦਾ ਹੈ। ਇਹ ਪਾਠ ਇਸਨੂੰ ਕੀ ਕਹਿੰਦਾ ਹੈ?",
      [
        "ਕੰਟਰੋਲ ਕਰਨ ਵਾਲੇ ਵਿਵਹਾਰ ਦੇ ਸ਼ੁਰੂਆਤੀ ਚੇਤਾਵਨੀ ਸੰਕੇਤ।",
        "ਇੱਕ ਆਮ ਸੰਕੇਤ ਕਿ ਉਹ ਤੁਹਾਡੀ ਬਹੁਤ ਪਰਵਾਹ ਕਰਦਾ ਹੈ।",
        "ਕੋਈ ਅਜਿਹੀ ਗੱਲ ਜਿਸਨੂੰ ਤੁਹਾਨੂੰ ਹੋਰ ਸਫ਼ਾਈਆਂ ਦੇ ਕੇ ਠੀਕ ਕਰਨਾ ਚਾਹੀਦਾ ਹੈ।",
      ],
      "ਨਿਗਰਾਨੀ ਕਰਨਾ ਅਤੇ ਤੁਹਾਨੂੰ ਦੋਸਤਾਂ ਤੋਂ ਦੂਰ ਕਰਨਾ ਸ਼ੁਰੂਆਤੀ ਚੇਤਾਵਨੀ ਸੰਕੇਤ ਹਨ। ਸਿਹਤਮੰਦ ਰਿਸ਼ਤੇ ਤੁਹਾਡੀ ਨਿੱਜਤਾ, ਦੋਸਤੀਆਂ ਅਤੇ ਤੁਹਾਡੀ \"ਨਾਂਹ\" ਦਾ ਸਤਿਕਾਰ ਕਰਦੇ ਹਨ। ਇੱਕ ਛੋਟਾ, ਸ਼ਾਂਤ ਵਾਕ ਕਾਫ਼ੀ ਹੈ; ਵਾਧੂ ਸਫ਼ਾਈ ਦੇਣ ਦੀ ਲੋੜ ਨਹੀਂ।"
    ),
    "edu-6": q(
      "ਕੋਈ ਵਿਅਕਤੀ ਸੋਸ਼ਲ ਮੀਡੀਆ ਖਾਤੇ ਰਾਹੀਂ ਤੁਹਾਨੂੰ ਤੰਗ ਕਰ ਰਿਹਾ ਹੈ। ਉਸਨੂੰ ਬਲਾਕ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਤੁਹਾਨੂੰ ਕੀ ਕਰਨਾ ਚਾਹੀਦਾ ਹੈ?",
      [
        "ਤੁਰੰਤ ਬਲਾਕ ਕਰੋ ਅਤੇ ਚੈਟ ਮਿਟਾ ਦਿਓ।",
        "ਦੂਜਿਆਂ ਨੂੰ ਚੇਤਾਵਨੀ ਦੇਣ ਲਈ ਉਸਦੇ ਸੁਨੇਹੇ ਜਨਤਕ ਤੌਰ 'ਤੇ ਪੋਸਟ ਕਰੋ।",
        "ਯੂਜ਼ਰਨੇਮ, ਪ੍ਰੋਫਾਈਲ ਲਿੰਕ ਅਤੇ ਤਾਰੀਖਾਂ ਦਿਖਾਉਂਦੇ ਹੋਏ ਪੂਰੇ ਸਕ੍ਰੀਨਸ਼ਾਟ ਲਓ।",
      ],
      "ਯੂਜ਼ਰਨੇਮ, ਲਿੰਕ ਅਤੇ ਸਮੇਂ ਸਮੇਤ ਪੂਰੇ ਸਕ੍ਰੀਨਸ਼ਾਟ ਉਹ ਸਬੂਤ ਸੁਰੱਖਿਅਤ ਰੱਖਦੇ ਹਨ ਜੋ ਸ਼ਿਕਾਇਤ ਲਈ ਲੋੜੀਂਦੇ ਹੋ ਸਕਦੇ ਹਨ। ਇਹਨਾਂ ਨੂੰ ਤਾਰੀਖ਼ ਵਾਲੇ ਨੋਟਸ ਨਾਲ ਕਿਸੇ ਨਿੱਜੀ ਤੇ ਸੁਰੱਖਿਅਤ ਥਾਂ 'ਤੇ ਸੰਭਾਲੋ।"
    ),
    "edu-7": q(
      "ਕਾਰ ਪਾਰਕ ਵਿੱਚ ਕੋਈ ਤੁਹਾਡੀ ਗੁੱਟ ਫੜ ਲੈਂਦਾ ਹੈ ਅਤੇ ਤੁਸੀਂ ਛੁਡਾਉਣ ਵਿੱਚ ਕਾਮਯਾਬ ਹੋ ਜਾਂਦੇ ਹੋ। ਹੁਣ ਤੁਹਾਡਾ ਟੀਚਾ ਕੀ ਹੈ?",
      [
        "ਉੱਥੇ ਰੁਕ ਕੇ ਲੜਨਾ ਤਾਂ ਜੋ ਉਸਨੂੰ ਸਬਕ ਮਿਲੇ।",
        "ਤੇਜ਼ੀ ਨਾਲ ਰੌਸ਼ਨੀ, ਲੋਕਾਂ ਜਾਂ ਸਟਾਫ਼ ਵਾਲੀ ਥਾਂ ਵੱਲ ਨਿਕਲ ਜਾਣਾ।",
        "ਉੱਥੇ ਹੀ ਖੜ੍ਹੇ ਰਹਿ ਕੇ ਦੇਖਣਾ ਕਿ ਉਹ ਅੱਗੇ ਕੀ ਕਰਦਾ ਹੈ।",
      ],
      "ਆਤਮ-ਰੱਖਿਆ ਦਾ ਮਕਸਦ ਸੁਰੱਖਿਅਤ ਥਾਂ 'ਤੇ ਪਹੁੰਚਣਾ ਹੈ, ਲੜਾਈ ਜਿੱਤਣਾ ਨਹੀਂ। ਦੋ ਸਕਿੰਟ ਦੀ ਵਿੱਥ ਮਿਲਦੇ ਹੀ ਰੌਸ਼ਨੀ, ਲੋਕਾਂ ਜਾਂ ਸਟਾਫ਼ ਵੱਲ ਵਧੋ, ਫਿਰ ਮਦਦ ਲਈ ਕਾਲ ਕਰੋ।"
    ),
    "edu-8": q(
      "ਤੁਹਾਡਾ ਮੈਨੇਜਰ ਕੰਮ ਵਾਲੀ ਥਾਂ 'ਤੇ ਵਾਰ-ਵਾਰ ਜਿਨਸੀ ਟਿੱਪਣੀਆਂ ਕਰਦਾ ਹੈ। ਇਹ ਪਾਠ ਕਿਹੜਾ ਪਹਿਲਾ ਕਦਮ ਸੁਝਾਉਂਦਾ ਹੈ?",
      [
        "ਤਾਰੀਖ਼ ਸਮੇਤ ਲਿਖਤੀ ਨੋਟਸ ਰੱਖੋ ਅਤੇ HR, ਓਮਬਡਸਪਰਸਨ ਜਾਂ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ ਸੇਵਾ ਕੋਲ ਜਾਓ।",
        "ਇਸਨੂੰ ਅਣਦੇਖਾ ਕਰੋ, ਕਿਉਂਕਿ ਇਹ ਨੌਕਰੀ ਦਾ ਹਿੱਸਾ ਹੈ।",
        "ਕਿਸੇ ਨੂੰ ਦੱਸੇ ਬਿਨਾਂ ਤੁਰੰਤ ਨੌਕਰੀ ਛੱਡ ਦਿਓ।",
      ],
      "ਤੁਹਾਨੂੰ ਜਿਨਸੀ ਪਰੇਸ਼ਾਨੀ ਤੋਂ ਮੁਕਤ ਕੰਮ ਕਰਨ ਦਾ ਅਧਿਕਾਰ ਹੈ। ਤਾਰੀਖ਼ ਵਾਲੇ ਰਿਕਾਰਡ ਅਤੇ ਸਹੀ ਮਾਧਿਅਮ, ਜਿਵੇਂ HR, ਓਮਬਡਸਪਰਸਨ ਜਾਂ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ, ਤੁਹਾਡੇ ਇਸ ਅਧਿਕਾਰ ਦੀ ਰੱਖਿਆ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਨ।"
    ),
  },
};
