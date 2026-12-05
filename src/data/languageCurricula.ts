import type { LearningLanguage, LearningModule, Lesson } from '../types/skillquest';

type Multi = Record<LearningLanguage, string>;

interface LangLessonSeed {
  topicKey: string;
  sessionCount: number;
  title: Multi;
  objective: Multi;
  conceptSummary: Multi;
  sessionOutline: Record<LearningLanguage, string[]>;
  visualExample: string;
  exerciseTitle: Multi;
  exercisePrompt: Multi;
  exerciseSteps: Record<LearningLanguage, string[]>;
  exerciseHint: Multi;
  quizQuestion: Multi;
  quizOptions: Record<LearningLanguage, string[]>;
  quizCorrectIndex: number;
  quizExplanation: Multi;
}

interface LangTrackBlueprint {
  moduleTitles: [Multi, Multi, Multi];
  moduleSummaries: [Multi, Multi, Multi];
  lessons: LangLessonSeed[];
}

function m(en: string, ar: string, fr: string, es: string, de: string, tr: string): Multi {
  return { en, ar, fr, es, de, tr };
}

function arr(
  en: string[],
  ar: string[],
  fr: string[],
  es: string[],
  de: string[],
  tr: string[]
): Record<LearningLanguage, string[]> {
  return { en, ar, fr, es, de, tr };
}

const LANGUAGE_TRACKS: Record<string, LangTrackBlueprint> = {
  'sub-lang-english': {
    moduleTitles: [
      m('Alphabet, Sounds & First Words', 'الحروف الإنجليزية والأصوات والكلمات الأولى', 'Alphabet, sons et premiers mots', 'Alfabeto, sonidos y primeras palabras', 'Alphabet, Laute & erste Wörter', 'Alfabe, Sesler ve İlk Kelimeler'),
      m('Everyday Grammar & Daily Phrases', 'القواعد اليومية والعبارات التواصلية', 'Grammaire quotidienne et phrases utiles', 'Gramática diaria y frases cotidianas', 'Alltagsgrammatik & Redewendungen', 'Günlük Dilbilgisi ve İfadeler'),
      m('Real Conversations & Workplace English', 'المحادثات الواقعية وإنجليزية العمل', 'Dialogues réels et anglais professionnel', 'Diálogos reales e inglés laboral', 'Echte Dialoge & Berufsenglisch', 'Gerçek Diyaloglar ve İş İngilizcesi'),
    ],
    moduleSummaries: [
      m('Master the 26 A–Z letters, vowel/consonant sounds, and foundational vocabulary.', 'إتقان الحروف الـ26 من A إلى Z ونطق الحروف المتحركة والساكنة وبناء أول رصيد كلمات.', 'Maîtrisez les 26 lettres A–Z, voyelles/consonnes et vos premiers mots.', 'Domina las 26 letras A–Z, vocales, consonantes y vocabulario esencial.', 'Beherrsche die 26 Buchstaben A–Z, Vokale/Konsonanten und Grundwortschatz.', '26 harfi (A–Z), sesli/sessiz harf okunuşlarını ve temel kelimeleri öğren.'),
      m('Build clean present-tense sentences using articles (a/an/the), pronouns, and polite requests.', 'بناء جمل سليمة في المضارع باستخدام أدوات التعريف (a/an/the) والضمائر والطلب المهذب.', 'Construisez des phrases au présent avec a/an/the, pronoms et formules polies.', 'Construye oraciones claras con a/an/the, pronombres y peticiones corteses.', 'Bilde klare Präsenssätze mit a/an/the, Pronomen und höflichen Bitten.', 'a/an/the tanımlıkları, zamirler ve kibar isteklerle düzgün cümleler kur.'),
      m('Hold natural daily conversations, ask questions, and write concise workplace updates.', 'إدارة محادثات يومية طبيعية وطرح الأسئلة وكتابة رسائل عمل واضحة ومختصرة.', 'Menez des dialogues naturels, posez des questions et rédigez des messages pro.', 'Mantén conversaciones cotidianas, haz preguntas y redacta actualizaciones laborales.', 'Führe natürliche Alltagsgespräche, stelle Fragen und schreibe klare Arbeits-Updates.', 'Doğal günlük diyaloglar kur, soru sor ve kısa iş mesajları yaz.'),
    ],
    lessons: [
      {
        topicKey: 'alphabet-vowels',
        sessionCount: 8,
        title: m('A–Z Alphabet & Short Vowel Sounds', 'حروف اللغة الإنجليزية (A–Z) وأصوات الحروف المتحركة', 'Alphabet A–Z et voyelles courtes', 'Alfabeto A–Z y vocales cortas', 'A–Z Alphabet & kurze Vokale', 'A–Z Alfabesi ve Kısa Ünlü Sesler'),
        objective: m('Recognize all 26 English letters and pronounce short A, E, I, O, U accurately in starter words.', 'التعرّف على الحروف الإنجليزية الـ26 ونطق الحروف المتحركة القصيرة (A, E, I, O, U) بدقة في كلمات أساسية.', 'Reconnaître les 26 lettres et prononcer les voyelles courtes A, E, I, O, U.', 'Reconocer las 26 letras y pronunciar las vocales cortas A, E, I, O, U.', 'Alle 26 Buchstaben erkennen und kurze Vokale (A, E, I, O, U) sauber aussprechen.', '26 İngilizce harfi tanı ve A, E, I, O, U kısa ünlülerini doğru telaffuz et.'),
        conceptSummary: m('Every English word starts with 21 consonants + 5 vowels (A, E, I, O, U). Short vowels power everyday words like Cat, Pen, Sit, Dog, Sun.', 'تتكون الإنجليزية من 21 حرفاً ساكناً و5 حروف متحركة (A, E, I, O, U) تشكّل أساس نطق كلمات مثل Cat وPen وSit وDog وSun.', 'L’anglais combine 21 consonnes et 5 voyelles (A, E, I, O, U) : Cat, Pen, Sit, Dog, Sun.', 'El inglés une 21 consonantes y 5 vocales (A, E, I, O, U): Cat, Pen, Sit, Dog, Sun.', 'Englisch besteht aus 21 Konsonanten und 5 Vokalen (A, E, I, O, U): Cat, Pen, Sit, Dog, Sun.', 'İngilizce 21 ünsüz ve 5 ünlü harften (A, E, I, O, U) oluşur: Cat, Pen, Sit, Dog, Sun.'),
        sessionOutline: arr(
          ['Why A–Z sounds matter', '26 Letters Upper & Lowercase', '5 Vowels: A E I O U', 'Short Vowel Word Lab (Cat, Pen, Sit)', 'Consonant Blends (sh, ch, th)', 'Common Mispronunciation vs Clear Sound', 'Read-Aloud Sound Drill', 'Quick Alphabet Check'],
          ['أهمية النطق الصحيح للحروف', 'الحروف الكبيرة والصغيرة (A–Z)', 'الحروف المتحركة الخمسة (A E I O U)', 'أمثلة مصوّرة (Cat, Pen, Sit, Dog, Sun)', 'التركيبات الساكنة (sh, ch, th)', 'أخطاء النطق الشائعة وتصحيحها', 'تدريب القراءة الصوتية', 'مراجعة الحروف والأصوات'],
          ['Importance de la phonétique', 'Les 26 lettres A–Z', 'Les 5 voyelles A E I O U', 'Mots illustrés (Cat, Pen, Sit)', 'Digrammes (sh, ch, th)', 'Pièges de prononciation', 'Exercice de lecture orale', 'Synthèse alphabet'],
          ['Importancia de los sonidos', 'Las 26 letras A–Z', 'Las 5 vocales A E I O U', 'Palabras clave (Cat, Pen, Sit)', 'Dígrafos (sh, ch, th)', 'Errores comunes vs sonido claro', 'Práctica de lectura en voz alta', 'Resumen del alfabeto'],
          ['Warum Laute zählen', 'Die 26 Buchstaben A–Z', '5 Vokale A E I O U', 'Wortlabor (Cat, Pen, Sit)', 'Konsonantencluster (sh, ch, th)', 'Häufige Aussprachefehler', 'Lautlese-Übung', 'Alphabet-Check'],
          ['Harf seslerinin önemi', '26 Büyük/Küçük Harf A–Z', '5 Ünlü: A E I O U', 'Örnek Kelimeler (Cat, Pen, Sit)', 'Sessiz birleşimler (sh, ch, th)', 'Yaygın telaffuz hataları', 'Sesli okuma alıştırması', 'Alfabe kontrolü']
        ),
        visualExample: 'Vowels: A /æ/ Cat · E /ɛ/ Pen · I /ɪ/ Sit · O /ɒ/ Dog · U /ʌ/ Sun',
        exerciseTitle: m('Build Your 5-Vowel Sound Bank', 'بناء بنك الكلمات للحروف المتحركة الخمسة', 'Créer votre banque de 5 voyelles', 'Crea tu banco de 5 vocales', '5-Vokal-Wortbank erstellen', '5 Ünlü Kelime Bankası Kur'),
        exercisePrompt: m('Write one simple English word each for short A, E, I, O, U and read each word syllable by syllable.', 'اكتب كلمة إنجليزية بسيطة لكل حرف متحرك قصير (A, E, I, O, U) مع نطقها بصوت واضح.', 'Écrivez un mot anglais pour chaque voyelle courte A, E, I, O, U.', 'Escribe una palabra en inglés por cada vocal corta A, E, I, O, U.', 'Schreibe je ein einfaches englisches Wort für A, E, I, O, U.', 'Kısa A, E, I, O, U ünlüleri için birer İngilizce kelime yaz.'),
        exerciseSteps: arr(
          ['Write words for A, E, I', 'Add words for O and U', 'Mark the vowel sound in each word'],
          ['اكتب كلمات للحروف A وE وI', 'أضف كلمات للحرفين O وU', 'حدّد صوت الحرف المتحرك في كل كلمة'],
          ['Écrire les mots pour A, E, I', 'Ajouter O et U', 'Souligner chaque voyelle'],
          ['Escribe palabras con A, E, I', 'Añade palabras con O y U', 'Señala la vocal corta'],
          ['Wörter für A, E, I notieren', 'O und U ergänzen', 'Vokallaut markieren'],
          ['A, E, I için kelimeler yaz', 'O ve U kelimelerini ekle', 'Ünlü sesini işaretle']
        ),
        exerciseHint: m('Example set: Map (A), Bed (E), Cup (U).', 'مثال مساعد: Map وBed وFish وBox وCup.', 'Exemple : Map, Bed, Fish, Box, Cup.', 'Ejemplo: Map, Bed, Fish, Box, Cup.', 'Beispiel: Map, Bed, Fish, Box, Cup.', 'Örnek: Map, Bed, Fish, Box, Cup.'),
        quizQuestion: m('Which group contains ONLY English vowels?', 'أي مجموعة تحتوي فقط على الحروف المتحركة الإنجليزية؟', 'Quel groupe contient UNIQUEMENT les voyelles anglaises ?', '¿Qué grupo contiene SOLO vocales inglesas?', 'Welche Gruppe enthält NUR englische Vokale?', 'Hangi grup SADECE İngilizce ünlü harfleri içerir?'),
        quizOptions: arr(
          ['A, E, I, O, U', 'A, B, C, D, E', 'B, C, F, G, H', 'E, I, S, T, U'],
          ['A, E, I, O, U', 'A, B, C, D, E', 'B, C, F, G, H', 'E, I, S, T, U'],
          ['A, E, I, O, U', 'A, B, C, D, E', 'B, C, F, G, H', 'E, I, S, T, U'],
          ['A, E, I, O, U', 'A, B, C, D, E', 'B, C, F, G, H', 'E, I, S, T, U'],
          ['A, E, I, O, U', 'A, B, C, D, E', 'B, C, F, G, H', 'E, I, S, T, U'],
          ['A, E, I, O, U', 'A, B, C, D, E', 'B, C, F, G, H', 'E, I, S, T, U']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('English has 5 main vowels: A, E, I, O, U.', 'تضم اللغة الإنجليزية 5 حروف متحركة أساسية هي: A, E, I, O, U.', 'Les 5 voyelles principales sont A, E, I, O, U.', 'Las 5 vocales principales son A, E, I, O, U.', 'Die 5 Hauptvokale sind A, E, I, O, U.', 'İngilizcedeki 5 ana ünlü A, E, I, O, U harfleridir.'),
      },
      {
        topicKey: 'greetings-articles',
        sessionCount: 7,
        title: m('Greetings, Pronouns & Articles (a / an / the)', 'التحيات والضمائر وأدوات التعريف (a / an / the)', 'Salutations, pronoms et articles (a/an/the)', 'Saludos, pronombres y artículos (a/an/the)', 'Begrüßungen, Pronomen & Artikel (a/an/the)', 'Selamlaşma, Zamirler ve Tanımlıklar'),
        objective: m('Introduce yourself politely and choose a, an, or the before everyday nouns.', 'التعريف بنفسك بأسلوب مهذب واختيار أداة التعريف المناسبة (a أو an أو the) قبل الأسماء اليومية.', 'Se présenter poliment et choisir a, an ou the devant un nom.', 'Presentarse con cortesía y elegir a, an o the correctamente.', 'Sich höflich vorstellen und a, an oder the richtig einsetzen.', 'Kendini kibarca tanıt ve a, an veya the tanımlıklarını doğru seç.'),
        conceptSummary: m('Use "an" before vowel sounds (an apple, an hour), "a" before consonant sounds (a rabbit, a book), and "the" for something specific.', 'نستخدم an قبل الأصوات المتحركة (an apple) وa قبل الساكنة (a rabbit / a book) وthe عند تحديد شيء معين.', '« an » devant un son voyelle (an apple), « a » devant une consonne (a rabbit), « the » pour du précis.', 'Usa "an" ante sonido vocal (an apple), "a" ante consonante (a book) y "the" para algo específico.', '"an" steht vor Vokallauten (an apple), "a" vor Konsonanten (a book), "the" für Bestimmtes.', 'Sesli harf okunuşundan önce "an", ünsüzden önce "a", belirli şeyler için "the" kullanılır.'),
        sessionOutline: arr(
          ['First Greeting Formula', 'Subject Pronouns (I, You, We, They, He, She)', 'Rule of A vs An (Apple vs Rabbit)', 'When to Use The', 'Self-Introduction Dialogue', 'Common Article Errors vs Fixes', 'Guided Sentence Builder'],
          ['عبارات التحية والتعارف الأولى', 'ضمائر الفاعل (I, You, He, She, We, They)', 'الفرق بين a و an مع أمثلة مصوّرة', 'متى نستخدم أداة التعريف the؟', 'حوار تعارف بسيط وعملي', 'أخطاء شائعة في أدوات التعريف', 'بناء جمل تعريفية كاملة'],
          ['Formules de salutation', 'Pronoms sujets', 'Règle a vs an (Apple / Rabbit)', 'Emploi de the', 'Dialogue de présentation', 'Erreurs fréquentes vs corrections', 'Synthèse de phrases'],
          ['Fórmulas de saludo', 'Pronombres personales', 'Regla a vs an', 'Cuándo usar the', 'Diálogo de presentación', 'Errores frecuentes y solución', 'Construcción guiada'],
          ['Erste Begrüßung', 'Personalpronomen', 'Regel a vs an', 'Verwendung von the', 'Vorstellungsdialog', 'Häufige Fehler vermeiden', 'Satzbau-Training'],
          ['İlk selamlaşma kalıpları', 'Kişi zamirleri', 'A ve An farkı (an apple / a rabbit)', 'The kullanımı', 'Tanışma diyaloğu', 'Yaygın tanımlık hataları', 'Cümle kurma pratiği']
        ),
        visualExample: 'Hello, I am Omar. I see a rabbit and an apple on the desk.',
        exerciseTitle: m('Write a 3-Line Self-Introduction', 'كتابة تعارف شخصي من 3 جمل', 'Rédiger une présentation en 3 phrases', 'Escribe una presentación de 3 líneas', '3-Satz-Vorstellung schreiben', '3 Cümlelik Kendini Tanıtma Yaz'),
        exercisePrompt: m('Greet someone, share your city or goal, and write two phrases using "a" and "an" correctly.', 'رحّب بالمتحدث، اذكر اسمك وهدفك، ثم اكتب كلمتين إنجليزيتين مع a وan بشكل صحيح.', 'Saluez, indiquez votre objectif, puis utilisez correctement « a » et « an ».', 'Saluda, di tu objetivo y escribe frases usando correctamente "a" y "an".', 'Begrüße jemanden, nenne dein Ziel und nutze „a“ sowie „an“ richtig.', 'Selam ver, hedefini belirt ve "a" ile "an" kullanan iki ifade yaz.'),
        exerciseSteps: arr(
          ['Write your greeting + name', 'Add one sentence with "a"', 'Add one sentence with "an"'],
          ['اكتب التحية والاسم بالإنجليزية', 'أضف جملة تحتوي على a', 'أضف جملة تحتوي على an'],
          ['Écrire salutation + nom', 'Ajouter une phrase avec « a »', 'Ajouter une phrase avec « an »'],
          ['Escribe saludo + nombre', 'Incluye una frase con "a"', 'Incluye una frase con "an"'],
          ['Gruß + Name schreiben', 'Einen Satz mit „a“ ergänzen', 'Einen Satz mit „an“ ergänzen'],
          ['Selam ve ad yaz', '"a" ile bir cümle ekle', '"an" ile bir cümle ekle']
        ),
        exerciseHint: m('Check the sound of the next word, not just the spelling (e.g., an hour, a university).', 'انتبه لنطق أول الكلمة: نقول an umbrella لكن a book.', 'Faites attention au son initial : an hour, a book.', 'Fíjate en el sonido inicial: an umbrella, a book.', 'Achte auf den Anlaut: an apple, a house.', 'Kelimenin yazılışına değil ilk sesine bak: an apple, a book.'),
        quizQuestion: m('Choose the correct option: "I eat ___ orange and read ___ book."', 'اختر الإجابة الصحيحة: "I eat ___ orange and read ___ book."', 'Choisissez : « I eat ___ orange and read ___ book. »', 'Elige: "I eat ___ orange and read ___ book."', 'Wähle: "I eat ___ orange and read ___ book."', 'Doğruyu seç: "I eat ___ orange and read ___ book."'),
        quizOptions: arr(
          ['an / a', 'a / an', 'an / an', 'the / an'],
          ['an / a', 'a / an', 'an / an', 'the / an'],
          ['an / a', 'a / an', 'an / an', 'the / an'],
          ['an / a', 'a / an', 'an / an', 'the / an'],
          ['an / a', 'a / an', 'an / an', 'the / an'],
          ['an / a', 'a / an', 'an / an', 'the / an']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"orange" starts with a vowel sound (an orange), while "book" starts with /b/ (a book).', 'كلمة orange تبدأ بصوت متحرك فنقول an orange، بينما book تبدأ بحرف ساكن فنقول a book.', '« orange » commence par une voyelle (an), « book » par une consonne (a).', '"orange" empieza con sonido vocal (an) y "book" con consonante (a).', '„orange“ beginnt vokalisch (an), „book“ konsonantisch (a).', '"orange" ünlüyle başlar (an), "book" ünsüzle başlar (a).'),
      },
      {
        topicKey: 'numbers-to-be',
        sessionCount: 7,
        title: m('Numbers, Time & Verb "To Be" (am / is / are)', 'الأرقام والوقت وفعل الكينونة (am / is / are)', 'Nombres, heure et verbe « To Be »', 'Números, hora y verbo "To Be"', 'Zahlen, Zeit & Verb „To Be“', 'Sayılar, Saat ve "To Be" Fiili'),
        objective: m('Count smoothly, ask daily prices/times, and pair am/is/are with pronouns cleanly.', 'استخدام الأرقام في الحياة اليومية وربط أفعال الكينونة (am / is / are) بالضمائر بدقة.', 'Compter, demander l’heure/prix et conjuguer am/is/are sans faute.', 'Contar, preguntar precios y conjugar am/is/are correctamente.', 'Sicher zählen, Uhrzeiten nennen und am/is/are korrekt konjugieren.', 'Sayıları kullan, saat/fiyat sor ve am/is/are fiilini doğru çekimle.'),
        conceptSummary: m('I am · He/She/It is · You/We/They are. Invert them to form fast questions ("Are you ready?").', 'القاعدة الذهبية: I am وHe/She/It is وYou/We/They are. وللسؤال نعكس الترتيب: Are you ready?', 'I am · He/She/It is · You/We/They are. Inversez pour questionner (Are you ready ?).', 'I am · He/She/It is · You/We/They are. Invierte para preguntar (Are you ready?).', 'I am · He/She/It is · You/We/They are. Für Fragen umstellen (Are you ready?).', 'I am · He/She/It is · You/We/They are. Soru sormak için yer değiştir (Are you ready?).'),
        sessionOutline: arr(
          ['Why "To Be" Is Everywhere', 'am / is / are Matching Chart', 'Numbers 1 to 100 Patterns', 'Asking Time & Prices', 'Yes/No Questions & Negatives', 'Common Verb Mismatches', 'Practical Daily Roleplay'],
          ['أهمية فعل الكينونة في كل جملة', 'جدول ربط الضمائر مع am / is / are', 'الأرقام من 1 إلى 100 بسهولة', 'السؤال عن الوقت والسعر', 'تحويل الجملة إلى نفي أو سؤال', 'أخطاء مطابقة الفعل والفاعل', 'تطبيق حوار يومي متكامل'],
          ['Pourquoi « To Be » est clé', 'Tableau am / is / are', 'Nombres de 1 à 100', 'Demander l’heure et le prix', 'Questions et négations', 'Erreurs fréquentes d’accord', 'Mise en situation'],
          ['Importancia de "To Be"', 'Tabla am / is / are', 'Números del 1 al 100', 'Preguntar hora y precios', 'Preguntas y negaciones', 'Errores comunes', 'Diálogo práctico'],
          ['Bedeutung von „To Be“', 'Tabelle am / is / are', 'Zahlen 1 bis 100', 'Uhrzeit & Preise fragen', 'Fragen & Verneinung', 'Typische Fehler', 'Alltagstraining'],
          ['"To Be" neden temel?', 'am / is / are Tablosu', '1–100 Sayı kalıpları', 'Saat ve fiyat sorma', 'Soru ve olumsuzlama', 'Sık yapılan uyum hataları', 'Günlük pratik']
        ),
        visualExample: 'Are you at the shop? Yes, I am. The coffee is 5 dollars.',
        exerciseTitle: m('Positive, Negative & Question Trio', 'تدريب الجملة المثبتة والمنفية والسؤال', 'Trio Affirmatif, Négatif et Question', 'Trío Afirmativo, Negativo y Pregunta', 'Dreiklang: Aussage, Verneinung, Frage', 'Olumlu, Olumsuz ve Soru Üçlüsü'),
        exercisePrompt: m('Take one sentence with "is" or "are" and rewrite it as a negative sentence and a question.', 'اختر جملة إنجليزية تستخدم is أو are ثم أعد كتابتها في صيغة النفي وصيغة السؤال.', 'Prenez une phrase avec is/are et récrivez-la au négatif et à l’interrogatif.', 'Toma una oración con is/are y reescríbela en negativo y pregunta.', 'Forme aus einem Satz mit is/are eine Verneinung und eine Frage.', 'is veya are içeren bir cümleyi olumsuz ve soru şekline çevir.'),
        exerciseSteps: arr(
          ['Write a positive statement', 'Turn it into a negative statement', 'Invert subject and verb for a question'],
          ['اكتب جملة خبرية صحيحة', 'حوّلها إلى نفي باستخدام not', 'اعكس الفاعل والفعل لتكوين سؤال'],
          ['Écrire une phrase affirmative', 'La mettre à la forme négative', 'Inverser pour créer la question'],
          ['Escribe una frase afirmativa', 'Pásala a forma negativa', 'Invierte sujeto y verbo para preguntar'],
          ['Aussagesatz schreiben', 'Verneinung bilden', 'Für die Frage umstellen'],
          ['Olumlu cümle yaz', 'not ekleyerek olumsuz yap', 'Soru için özne ile fiili yer değiştir']
        ),
        exerciseHint: m('Example: They are students -> They are not students -> Are they students?', 'مثال: She is ready -> She is not ready -> Is she ready?', 'Exemple : She is ready -> She isn’t ready -> Is she ready?', 'Ejemplo: He is here -> He is not here -> Is he here?', 'Beispiel: Du bist bereit -> You are ready -> Are you ready?', 'Örnek: They are here -> They are not here -> Are they here?'),
        quizQuestion: m('Which question is grammatically correct?', 'أي سؤال مما يلي صحيح قواعدياً؟', 'Quelle question est correcte ?', '¿Qué pregunta es correcta?', 'Welche Frage ist grammatikalisch richtig?', 'Hangi soru dilbilgisi açısından doğrudur?'),
        quizOptions: arr(
          ['Are they ready for class?', 'Is they ready for class?', 'They are ready for class?', 'Am they ready for class?'],
          ['Are they ready for class?', 'Is they ready for class?', 'They are ready for class?', 'Am they ready for class?'],
          ['Are they ready for class?', 'Is they ready for class?', 'They are ready for class?', 'Am they ready for class?'],
          ['Are they ready for class?', 'Is they ready for class?', 'They are ready for class?', 'Am they ready for class?'],
          ['Are they ready for class?', 'Is they ready for class?', 'They are ready for class?', 'Am they ready for class?'],
          ['Are they ready for class?', 'Is they ready for class?', 'They are ready for class?', 'Am they ready for class?']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"They" always pairs with "are", and questions put "Are" before "they".', 'الضمير they يأخذ دائماً are، وعند تكوين السؤال نضع Are في البداية.', '« They » prend toujours « are », placé en tête de question.', '"They" siempre va con "are", y en preguntas va al inicio.', '„They“ verlangt „are“, das bei Fragen am Satzanfang steht.', '"They" zamiri "are" alır ve sorularda başa gelir.'),
      },
      {
        topicKey: 'present-past-verbs',
        sessionCount: 8,
        title: m('Daily Actions: Present Simple & Past Tense', 'الأفعال اليومية: المضارع البسيط والماضي', 'Actions quotidiennes : Présent et Passé', 'Acciones diarias: Presente y Pasado', 'Alltagshandlungen: Gegenwart & Vergangenheit', 'Günlük Eylemler: Geniş ve Geçmiş Zaman'),
        objective: m('Describe routines in Present Simple and report completed actions in Simple Past.', 'التعبير عن العادات اليومية بالمضارع البسيط وسرد الأحداث المنتهية في الماضي البسيط.', 'Décrire ses routines au présent et raconter des faits passés au prétérit.', 'Describir rutinas en presente simple y contar hechos en pasado simple.', 'Routinen im Simple Present beschreiben und Abgeschlossenes im Simple Past berichten.', 'Günlük rutinleri Simple Present ile, tamamlanmış olayları Simple Past ile anlat.'),
        conceptSummary: m('Present habits add -s for he/she/it ("She works daily"). Past regular verbs add -ed ("worked"), while key irregulars change ("went", "saw").', 'في المضارع نضيف -s مع he/she/it (She works)، وفي الماضي المنتظم نضيف -ed (worked) مع حفظ أهم الأفعال الشاذة مثل went وsaw.', 'Au présent, ajoutez -s à he/she/it ; au passé régulier ajoutez -ed (worked), et retenez went/saw.', 'En presente agrega -s con he/she/it; en pasado regular agrega -ed (worked) y memoriza went/saw.', 'Im Präsens -s bei he/she/it; im Präteritum -ed bei regelmäßigen Verben, dazu Unregelmäßige wie went/saw.', 'Geniş zamanda he/she/it için -s; geçmiş zamanda düzenli fiillere -ed eklenir, went/saw düzensizdir.'),
        sessionOutline: arr(
          ['Why Verb Tense Shapes Clarity', 'Present Simple Routine Formula', 'The He/She/It -s Rule', 'Past Simple (-ed) & Irregular Verbs', 'Time Signals (Every day vs Yesterday)', 'Mistakes to Avoid with Did + Base Verb', 'Before/After Timeline Story', 'Tense Transformation Recap'],
          ['أهمية الزمن لتوضيح المعنى', 'صيغة المضارع البسيط للروتين', 'قاعدة إضافة s مع المفرد الغائب', 'الماضي البسيط والأفعال الشاذة (went, did)', 'كلمات الزمن (every day مقابل yesterday)', 'خطأ شائع مع did والفعل المجرّد', 'حكاية خط زمني ليومك', 'خلاصة مقارنة الأزمنة'],
          ['Clarté des temps', 'Routine au présent simple', 'Règle du -s (he/she/it)', 'Passé (-ed) et irréguliers', 'Marqueurs temporels', 'Erreur classique après « did »', 'Récit chronologique', 'Bilan des temps'],
          ['Claridad temporal', 'Fórmula del Presente Simple', 'La -s de 3.ª persona', 'Pasado Simple e irregulares', 'Expresiones de tiempo', 'Error común tras "did"', 'Historia de rutina vs ayer', 'Resumen final'],
          ['Klarheit durch Zeitformen', 'Simple-Present-Routine', 'Die -s-Regel (he/she/it)', 'Simple Past & Unregelmäßige', 'Signalwörter (daily vs yesterday)', 'Fehler bei „did“ + Infinitiv', 'Tagesablauf erzählen', 'Zeiten-Check'],
          ['Zamanların netliğe etkisi', 'Simple Present rutin kalıbı', 'He/She/It -s kuralı', 'Geçmiş zaman (-ed) ve düzensizler', 'Zaman zarfları (daily / yesterday)', 'Did sonrası yalın fiil kuralı', 'Zaman çizelgesi örneği', 'Zaman özeti']
        ),
        visualExample: 'Daily: She writes notes. Yesterday: She wrote a clean summary.',
        exerciseTitle: m('Routine vs Yesterday Contrast', 'مقارنة بين روتينك اليومي وأمس', 'Contraste Routine vs Hier', 'Contraste Rutina vs Ayer', 'Gestern vs Alltag', 'Günlük Rutin ve Dün Karşılaştırması'),
        exercisePrompt: m('Write two English sentences about a habit you do every week and two sentences about something you finished yesterday.', 'اكتب جملتين عن عادة أسبوعية لك بالمضارع، وجملتين عما أنجزته أمس بالماضي البسيط.', 'Écrivez deux phrases sur une habitude hebdomadaire et deux sur ce que vous avez fini hier.', 'Escribe dos frases de rutina semanal y dos de lo que terminaste ayer.', 'Schreibe zwei Sätze über deine Routine und zwei über etwas von gestern.', 'Haftalık bir alışkanlığın hakkında iki, dün bitirdiğin bir iş hakkında iki cümle yaz.'),
        exerciseSteps: arr(
          ['Write 2 Present Simple sentences', 'Convert or write 2 Past Simple sentences', 'Highlight the time marker in each'],
          ['اكتب جملتين في المضارع البسيط', 'اكتب جملتين في الماضي البسيط', 'حدّد علامة الزمن في كل جملة'],
          ['2 phrases au présent simple', '2 phrases au passé simple', 'Surligner les marqueurs temporels'],
          ['Escribe 2 frases en presente', 'Escribe 2 frases en pasado', 'Marca cada expresión temporal'],
          ['2 Sätze im Simple Present', '2 Sätze im Simple Past', 'Zeitangaben markieren'],
          ['2 geniş zaman cümlesi yaz', '2 geçmiş zaman cümlesi yaz', 'Zaman ifadelerini vurgula']
        ),
        exerciseHint: m('Never keep -ed after "did": say "Did you go?" instead of "Did you went?".', 'لا نجمع بين did والفعل الماضي؛ نقول: Did you work yesterday?', 'Après « did », le verbe reste à l’infinitif : Did you work?', 'Tras "did" usa el verbo base: Did you go?', 'Nach „did“ folgt der Infinitiv: Did you work?', '"Did" sonrasında fiil yalın kalır: Did you go?'),
        quizQuestion: m('Which sentence correctly describes yesterday?', 'أي جملة تصف حدثاً في الماضي بشكل صحيح؟', 'Quelle phrase décrit correctement hier ?', '¿Qué frase describe bien el pasado?', 'Welcher Satz beschreibt gestern korrekt?', 'Hangi cümle dünü doğru anlatır?'),
        quizOptions: arr(
          ['We finished the lesson yesterday.', 'We finish the lesson yesterday.', 'We did finished the lesson yesterday.', 'We finishes the lesson yesterday.'],
          ['We finished the lesson yesterday.', 'We finish the lesson yesterday.', 'We did finished the lesson yesterday.', 'We finishes the lesson yesterday.'],
          ['We finished the lesson yesterday.', 'We finish the lesson yesterday.', 'We did finished the lesson yesterday.', 'We finishes the lesson yesterday.'],
          ['We finished the lesson yesterday.', 'We finish the lesson yesterday.', 'We did finished the lesson yesterday.', 'We finishes the lesson yesterday.'],
          ['We finished the lesson yesterday.', 'We finish the lesson yesterday.', 'We did finished the lesson yesterday.', 'We finishes the lesson yesterday.'],
          ['We finished the lesson yesterday.', 'We finish the lesson yesterday.', 'We did finished the lesson yesterday.', 'We finishes the lesson yesterday.']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('Time marker "yesterday" requires the Past Simple verb "finished".', 'وجود كلمة yesterday يتطلب استخدام الماضي البسيط finished.', 'Le marqueur « yesterday » impose le passé simple « finished ».', '"Yesterday" exige el pasado simple "finished".', '„Yesterday“ verlangt das Simple Past „finished“.', '"Yesterday" zaman belirteci Simple Past (finished) gerektirir.'),
      },
      {
        topicKey: 'everyday-dialogues',
        sessionCount: 7,
        title: m('Real-World Dialogues: Café, Travel & Questions', 'محادثات واقعية: المقهى والسفر وطرح الأسئلة', 'Dialogues réels : Café, voyage et questions', 'Diálogos reales: Café, viajes y preguntas', 'Alltagsdialoge: Café, Reisen & Fragen', 'Gerçek Diyaloglar: Kafe, Seyahat ve Sorular'),
        objective: m('Ask polite questions using Wh-words and "Could I..." in restaurants, transport, and stores.', 'طرح أسئلة مهذبة باستخدام أدوات الاستفهام و"Could I..." في المطاعم والمواصلات والمتاجر.', 'Poser des questions polies avec les mots en Wh- et « Could I... ».', 'Hacer preguntas corteses con Wh- y "Could I..." en tiendas y cafés.', 'Höfliche Fragen mit W-Wörtern und „Could I...“ im Alltag stellen.', 'Kafe, ulaşım ve mağazalarda kibar sorular (Could I / Wh-) sor.'),
        conceptSummary: m('Wh-words (Who, What, Where, When, Why, How) plus polite modals ("Could I have...?", "Excuse me, where is...?") unlock confident travel dialogues.', 'أدوات الاستفهام الست (What, Where, When, Why, Who, How) مع الصيغ المهذبة (Could I have...?) تفتح لك باب المحادثة الواثقة.', 'Les mots Wh- + modaux polis (« Could I have... ? ») fluidifient chaque interaction.', 'Las palabras Wh- + modales corteses ("Could I have...?") hacen natural cualquier diálogo.', 'W-Wörter + höfliche Modalverben („Could I have...?“) machen Alltagsgespräche mühelos.', 'Wh- soru kelimeleri ve "Could I..." kalıpları akıcı diyalog sağlar.'),
        sessionOutline: arr(
          ['Why Polite Phrasing Changes Tone', '6 Core Wh- Question Words', 'Ordering & Requesting ("Could I...")', 'Full Café Mini-Dialogue', 'Asking for Directions Clearly', 'Blunt vs Polite Phrasing', 'Dialogue Completion Drill'],
          ['أثر الأسلوب المهذب في الحوار', 'أدوات الاستفهام الستة (Who, What, Where...)', 'الطلب المهذب في المقهى والمطعم', 'حوار تطبيقي كامل في المقهى', 'السؤال عن الاتجاهات والمحطة', 'مقارنة الطلب المباشر مقابل المهذب', 'إتمام الحوار السياقي'],
          ['Importance de la politesse', 'Les 6 mots interrogatifs Wh-', 'Commander poliment', 'Dialogue complet au café', 'Demander son chemin', 'Ton sec vs poli', 'Jeu de rôle guidé'],
          ['Importancia del tono cortés', 'Las 6 palabras Wh-', 'Pedir con "Could I..."', 'Diálogo completo en café', 'Pedir direcciones', 'Directo vs cortés', 'Práctica de diálogo'],
          ['Tonfall & Höflichkeit', 'Die 6 W-Fragewörter', 'Bestellen mit „Could I...“', 'Café-Dialog Schritt für Schritt', 'Nach dem Weg fragen', 'Direkt vs höflich', 'Dialogübung'],
          ['Kibar üslubun etkisi', '6 Temel Soru Kelimesi (Wh-)', 'Sipariş kalıpları (Could I...)', 'Kafe diyaloğu örneği', 'Yol tarifi sorma', 'Kaba ve kibar ifade farkı', 'Diyalog tamamlama']
        ),
        visualExample: 'Excuse me, could I have a green tea, please? Where is the train station?',
        exerciseTitle: m('Order & Ask Directions Dialogue', 'حوار طلب مشروب والسؤال عن الطريق', 'Dialogue commande et itinéraire', 'Diálogo de pedido y dirección', 'Bestellung & Wegbeschreibung', 'Sipariş ve Yol Sorma Diyaloğu'),
        exercisePrompt: m('Write a 4-line polite English conversation ordering a drink and asking where the exit is.', 'اكتب حواراً إنجليزياً مهذباً من 4 أسطر لطلب مشروب والسؤال عن مكان المخرج.', 'Rédigez un court dialogue de 4 répliques pour commander et demander la sortie.', 'Escribe un diálogo cortés de 4 líneas pidiendo algo y preguntando por la salida.', 'Schreibe einen 4-zeiligen Dialog: Getränk bestellen und nach dem Ausgang fragen.', 'İçecek sipariş eden ve çıkışı soran 4 satırlık kibar bir diyalog yaz.'),
        exerciseSteps: arr(
          ['Start with "Excuse me"', 'Order an item with "Could I have..."', 'Ask a "Where is..." question'],
          ['ابدأ بعبارة Excuse me', 'اطلب المشروب بصيغة Could I have...', 'اسأل عن المكان بـ Where is...'],
          ['Commencer par « Excuse me »', 'Commander avec « Could I have... »', 'Poser une question avec « Where is... »'],
          ['Empieza con "Excuse me"', 'Pide con "Could I have..."', 'Pregunta con "Where is..."'],
          ['Mit „Excuse me“ beginnen', 'Mit „Could I have...“ bestellen', 'Nach dem Ort mit „Where is...“ fragen'],
          ['"Excuse me" ile başla', '"Could I have..." ile sipariş ver', '"Where is..." ile yön sor']
        ),
        exerciseHint: m('Pair "please" and "thank you" naturally in your lines.', 'احرص على إضافة please وthank you بشكل طبيعي.', 'N’oubliez pas « please » et « thank you ».', 'Incluye "please" y "thank you".', 'Vergiss „please“ und „thank you“ nicht.', '"please" ve "thank you" ifadelerini doğal biçimde ekle.'),
        quizQuestion: m('Which request sounds most polite to a café worker?', 'أي صيغة طلب تبدو أكثر تهذيباً؟', 'Quelle demande est la plus polie ?', '¿Qué petición suena más cortés?', 'Welche Bitte klingt am höflichsten?', 'Hangi rica en kibar tondadır?'),
        quizOptions: arr(
          ['Could I have a bottle of water, please?', 'Give me water now.', 'Water here.', 'I want water.'],
          ['Could I have a bottle of water, please?', 'Give me water now.', 'Water here.', 'I want water.'],
          ['Could I have a bottle of water, please?', 'Give me water now.', 'Water here.', 'I want water.'],
          ['Could I have a bottle of water, please?', 'Give me water now.', 'Water here.', 'I want water.'],
          ['Could I have a bottle of water, please?', 'Give me water now.', 'Water here.', 'I want water.'],
          ['Could I have a bottle of water, please?', 'Give me water now.', 'Water here.', 'I want water.']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"Could I have..., please?" is respectful, clear, and natural in everyday English.', 'عبارة "Could I have..., please?" واضحة ومحترمة وشائعة في المحادثات اليومية.', '« Could I have..., please? » est poli et naturel.', '"Could I have..., please?" es amable y natural.', '„Could I have..., please?“ ist höflich und idiomatisch.', '"Could I have..., please?" günlük İngilizcede kibar ve doğaldır.'),
      },
      {
        topicKey: 'workplace-clarity',
        sessionCount: 8,
        title: m('Workplace Communication: Clear Updates & Emails', 'تواصل العمل: كتابة الرسائل والتحديثات بوضوح', 'Communication pro : Messages et e-mails clairs', 'Comunicación laboral: Mensajes y correos claros', 'Berufskommunikation: Klare Updates & E-Mails', 'İş İletişimi: Net Güncellemeler ve E-postalar'),
        objective: m('Structure concise workplace messages using Action + Deadline + Blocker.', 'صياغة رسائل وتقارير عمل موجزة تعتمد على الإجراء والموعد وأي عائق.', 'Structurer des messages pro concis avec Action + Échéance + Blocage.', 'Estructurar mensajes laborales breves con Acción + Plazo + Bloqueo.', 'Prägnante Arbeits-Updates nach Aktion + Frist + Blocker verfassen.', 'Eylem + Tarih + Engel yapısıyla kısa ve net iş mesajları yaz.'),
        conceptSummary: m('Lead with the outcome, state what changed, and end with one concrete next step so teammates read fast and reply without confusion.', 'ابدأ بالخلاصة والنتيجة، واذكر التحديث بوضوح، واختم بالخطوة المطلوبة لتوفير وقت الفريق.', 'Commencez par l’essentiel, précisez le statut et terminez par l’action attendue.', 'Empieza por el resultado, indica el estado y cierra con el siguiente paso concreto.', 'Starte mit dem Ergebnis, nenne den Stand und schließe mit dem nächsten Schritt.', 'Sonuçla başla, durumu netleştir ve beklenen sonraki adımla bitir.'),
        sessionOutline: arr(
          ['Why Clear Workplace English Accelerates Trust', '3-Part Message Blueprint', 'Clear Subject Lines', 'Action Verbs + Concrete Dates', 'Vague Paragraph vs Crisp Update', 'Polite Follow-Up Phrasing', 'Rewrite Practice Workshop', 'Fluency Mastery Checklist'],
          ['أثر الوضوح اللغوي في بيئة العمل', 'هيكلة الرسالة المهنية من 3 أجزاء', 'صياغة عنوان بريد واضح ومحدد', 'أفعال الإنجاز والتواريخ الدقيقة', 'الرسالة الغامضة مقابل التحديث الاحترافي', 'صيغة متابعة مهذبة وفعالة', 'ورشة إعادة صياغة رسالة عمل', 'قائمة إتقان التواصل المهني'],
          ['Impact de la clarté pro', 'Structure en 3 temps', 'Objets d’e-mail précis', 'Verbes d’action et dates', 'Flou vs message structuré', 'Relance polie', 'Atelier de réécriture', 'Check-list finale'],
          ['Claridad en el trabajo', 'Estructura de 3 partes', 'Asuntos efectivos', 'Verbos de acción y plazos', 'Texto vago vs mensaje claro', 'Seguimiento cortés', 'Taller de reescritura', 'Lista de dominio'],
          ['Klarheit im Beruf', '3-Teile-Nachrichtenaufbau', 'Prägnante Betreffzeilen', 'Aktionsverben & Termine', 'Unklar vs strukturiert', 'Höfliches Nachfassen', 'Umschreib-Übung', 'Checkliste'],
          ['İş yerinde netliğin gücü', '3 Bölümlü Mesaj Yapısı', 'Net konu satırları', 'Eylem fiilleri ve kesin tarihler', 'Belirsiz vs Net Güncelleme', 'Kibar takip ifadeleri', 'Yeniden yazım atölyesi', 'Akıcılık kontrol listesi']
        ),
        visualExample: 'Subject: Design Review · Done: Draft v1 · Next: Confirm colors by Thursday.',
        exerciseTitle: m('Transform a Messy Note Into a Pro Update', 'تحويل رسالة عشوائية إلى تحديث عمل احترافي', 'Transformer une note floue en message pro', 'Transforma una nota vaga en actualización clara', 'Unklare Notiz in Profi-Update wandeln', 'Dağınık Notu Profesyonel Mesaja Çevir'),
        exercisePrompt: m('Rewrite: "Hey I looked at the file, maybe done soon, tell me what you think" into a clear 3-line workplace update.', 'أعد صياغة الرسالة: "Hey I looked at the file, maybe done soon, tell me what you think" إلى رسالة مهنية واضحة من 3 أسطر.', 'Récrivez « Hey I looked at the file, maybe done soon... » en 3 lignes professionnelles claires.', 'Reescribe "Hey I looked at the file, maybe done soon..." en una actualización laboral clara.', 'Formuliere „Hey I looked at the file, maybe done soon...“ in ein klares 3-Zeilen-Update um.', '"Hey I looked at the file, maybe done soon..." ifadesini net bir 3 satırlık iş mesajına dönüştür.'),
        exerciseSteps: arr(
          ['Write a specific subject or opening line', 'State exact status + completion date', 'End with one clear question or next step'],
          ['اكتب عنواناً أو افتتاحية واضحة', 'حدّد ما تم إنجازه والموعد الدقيق', 'اختم بسؤال واحد محدد أو خطوة تالية'],
          ['Ajouter un objet précis', 'Donner l’avancement + la date', 'Terminer par une question claire'],
          ['Pon un asunto específico', 'Indica estado exacto y fecha', 'Cierra con un siguiente paso'],
          ['Klaren Betreff wählen', 'Status + Datum angeben', 'Mit klarer Rückfrage schließen'],
          ['Net bir konu/giriş yaz', 'Durum ve kesin tarih ekle', 'Tek net adımla bitir']
        ),
        exerciseHint: m('Example: "Done: Reviewed report v1. Next: Final edits by Friday at 2 PM. Please confirm section 2."', 'استبدل "maybe soon" بيوم وساعة محددين.', 'Remplacez « maybe soon » par une date et une heure précises.', 'Reemplaza "maybe soon" por un día y hora específicos.', 'Ersetze „maybe soon“ durch Tag und Uhrzeit.', '"maybe soon" yerine kesin gün ve saat belirt.'),
        quizQuestion: m('What makes a workplace update immediately actionable?', 'ما الذي يجعل رسالة العمل قابلة للتنفيذ فوراً؟', 'Qu’est-ce qui rend un message pro immédiatement actionnable ?', '¿Qué hace accionable una actualización laboral?', 'Was macht ein Arbeits-Update sofort umsetzbar?', 'Bir iş güncellemesini hemen uygulanabilir kılan nedir?'),
        quizOptions: arr(
          ['Clear status, specific deadline, and exact next step', 'Long background story with no dates', 'Starting without a subject line', 'Using vague words like "maybe later"'],
          ['حالة واضحة وموعد محدد وخطوة تالية دقيقة', 'قصة طويلة بدون تواريخ', 'البدء بدون موضوع أو عنوان', 'استخدام عبارات غامضة مثل لاحقاً'],
          ['Statut clair, échéance précise et prochaine étape', 'Long texte sans dates', 'Aucun objet', 'Mots vagues comme « peut-être »'],
          ['Estado claro, plazo específico y siguiente paso exacto', 'Historia larga sin fechas', 'Sin asunto', 'Palabras vagas'],
          ['Klarer Status, feste Frist und nächster Schritt', 'Lange Geschichte ohne Datum', 'Kein Betreff', 'Vage Formulierungen'],
          ['Net durum, kesin tarih ve açık sonraki adım', 'Tarihsiz uzun arka plan', 'Konu satırsız başlangıç', 'Belirsiz ifadeler']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('Specificity removes follow-up delays and respects everyone’s time.', 'التحديد الواضح للموعد والخطوة التالية يمنع الالتباس ويختصر الوقت.', 'La précision évite les allers-retours inutiles.', 'La precisión evita retrasos y malentendidos.', 'Präzision spart Rückfragen und Zeit.', 'Netlik ve kesin tarih iletişim gecikmelerini önler.'),
      },
    ],
  },

  'sub-lang-arabic': {
    moduleTitles: [
      m('Arabic Alphabet (أ–ي), Forms & Short Vowels', 'الأبجدية العربية (أ–ي)، أشكال الحروف والحركات', 'Alphabet arabe (أ–ي), formes et voyelles', 'Alfabeto árabe (أ–ي), formas y vocales', 'Arabisches Alphabet (أ–ي), Formen & Vokale', 'Arap Alfabesi (أ–ي), Harf Biçimleri ve Harekeler'),
      m('Essential Vocabulary, Pronouns & Nominal Sentences', 'المفردات الأساسية، الضمائر والجملة الاسمية', 'Vocabulaire clé, pronoms et phrase nominale', 'Vocabulario base, pronombres y oración nominal', 'Grundwortschatz, Pronomen & Nominalsatz', 'Temel Kelimeler, Zamirler ve İsim Cümlesi'),
      m('Daily Conversations, Verbs & Fluent Expression', 'المحادثات اليومية والأفعال والتعبير الفصيح', 'Dialogues quotidiens, verbes et fluidité', 'Diálogos diarios, verbos y expresión fluida', 'Alltagsdialoge, Verben & flüssiger Ausdruck', 'Günlük Diyaloglar, Fiiller ve Akıcı İfade'),
    ],
    moduleSummaries: [
      m('Read the 28 Arabic letters right-to-left, see connected forms, and master Fatha, Kasra, Damma.', 'قراءة الحروف الـ28 من اليمين لليسار ومعرفة شكل الحرف أول ووسط وآخر الكلمة وإتقان الحركات القصيرة.', 'Lisez les 28 lettres de droite à gauche, leurs formes liées et Fatha, Kasra, Damma.', 'Lee las 28 letras de derecha a izquierda, formas conectadas y vocales cortas.', 'Lies die 28 Buchstaben von rechts nach links samt Verbundenheitsformen und Vokalen.', '28 Arap harfini sağdan sola oku, birleşik biçimleri ve üstün/esre/ötre harekelerini öğren.'),
      m('Combine common nouns, personal pronouns (أنا / أنت / هو / هي), and clean beginner sentences.', 'الجمع بين الأسماء اليومية والضمائر (أنا، أنت، هو، هي) وبناء جمل اسمية صحيحة.', 'Assemblez noms courants, pronoms (أنا، أنت) et phrases nominales claires.', 'Combina sustantivos diarios, pronombres (أنا، أنت) y frases nominales.', 'Verbinde Grundvokabeln, Pronomen (أنا، أنت) und einfache Nominalsätze.', 'Günlük isimleri, zamirleri (أنا، أنت) ve isim cümlelerini birleştir.'),
      m('Hold polite Arabic greetings, travel questions, and present-tense daily conversations.', 'إدارة حوارات الترحيب والسفر والسوق والتعبير بالفعل المضارع بطلاقة ووضوح.', 'Menez des salutations polies, questions de voyage et dialogues au présent.', 'Mantén saludos corteses, preguntas de viaje y conversaciones en presente.', 'Führe höfliche Begrüßungen, Reisefragen und Alltagsdialoge im Präsens.', 'Kibar selamlaşma, seyahat soruları ve şimdiki zaman diyalogları kur.'),
    ],
    lessons: [
      {
        topicKey: 'ar-alphabet-1',
        sessionCount: 8,
        title: m('Arabic Alphabet (أ to ي) & Right-to-Left Flow', 'الحروف العربية (أ إلى ي) واتجاه الكتابة من اليمين', 'Alphabet arabe (أ à ي) et lecture droite-gauche', 'Alfabeto árabe (أ a ي) de derecha a izquierda', 'Arabisches Alphabet (أ–ي) & Schreibrichtung', 'Arap Alfabesi (أ–ي) ve Sağdan Sola Akış'),
        objective: m('Identify foundational Arabic letters, dot placements, and right-to-left reading order.', 'تمييز الحروف المتشابهة في الرسم عبر عدد وموضع النقاط والقراءة الصحيحة من اليمين إلى اليسار.', 'Identifier les lettres arabes, la place des points et la lecture de droite à gauche.', 'Identificar las letras árabes, la posición de los puntos y la lectura derecha-izquierda.', 'Arabische Buchstaben anhand der Punktierung unterscheiden und rechts-nach-links lesen.', 'Arap harflerini noktalarına göre ayırt et ve sağdan sola okuma düzenini kavra.'),
        conceptSummary: m('Arabic has 28 letters read right-to-left. Dot groups make families instant to recognize: ب (1 below), ت (2 above), ث (3 above).', 'تُقرأ العربية من اليمين لليسار وتضم 28 حرفاً؛ تمييز النقاط يسهّل الحفظ: ب (نقطة تحت)، ت (نقطتان فوق)، ث (3 فوق).', 'L’arabe compte 28 lettres lues de droite à gauche : ب (1 point bas), ت (2 haut), ث (3 haut).', 'El árabe tiene 28 letras de derecha a izquierda: ب (1 punto abajo), ت (2 arriba), ث (3 arriba).', 'Arabisch hat 28 Buchstaben rechts-nach-links: ب (1 unten), ت (2 oben), ث (3 oben).', 'Arapça sağdan sola 28 harften oluşur: ب (altta 1), ت (üstte 2), ث (üstte 3 nokta).'),
        sessionOutline: arr(
          ['Right-to-Left Reading Mindset', 'The First Boat Family: ب ت ث', 'Non-Connecting Letters (ا د ذ ر ز و)', 'Throat Letters: ح خ ع غ', 'Reading 3-Letter Starter Words (باب / بيت)', 'Mirror Confusion Mistakes vs Fixes', 'Guided Dot-Spotting Practice', 'Alphabet Foundations Summary'],
          ['أساس القراءة من اليمين إلى اليسار', 'عائلة الحروف المتشابهة: ب ت ث', 'الحروف التي لا تتصل بما بعدها (ا د ذ ر ز و)', 'الحروف الحلقية: ح خ ع غ', 'قراءة كلمات ثلاثية سهلة (باب / بيت)', 'الخلط الشائع في النقاط وكيفية تجنّبه', 'تطبيق تمييز الحروف والكلمات', 'خلاصة الأبجدية الأولى'],
          ['Lecture de droite à gauche', 'Famille des points : ب ت ث', 'Lettres non-liées (ا د ذ ر ز و)', 'Lettres gutturales ح خ', 'Lire des mots courts (باب / بيت)', 'Erreurs de points fréquentes', 'Exercice d’identification', 'Bilan alphabet'],
          ['Lectura derecha-izquierda', 'Familia de puntos: ب ت ث', 'Letras no conectables (ا د ذ ر ز و)', 'Sonidos de garganta ح خ', 'Leer palabras base (باب / بيت)', 'Confusiones de puntos y solución', 'Práctica visual de letras', 'Resumen inicial'],
          ['Rechts-nach-links-Lesen', 'Buchstabenfamilie ب ت ث', 'Nicht verbindende Buchstaben (ا د ذ ر ز و)', 'Kehllaute ح خ', 'Erste Wörter lesen (باب / بيت)', 'Verwechslungen vermeiden', 'Punkt-Erkennungsübung', 'Alphabet-Zusammenfassung'],
          ['Sağdan sola okuma mantığı', 'Noktalı harf ailesi: ب ت ث', 'Sonrasıyla birleşmeyen harfler (ا د ذ ر ز و)', 'Boğaz harfleri ح خ', 'İlk kısa kelimeler (باب / بيت)', 'Nokta karıştırma hataları', 'Harf tanıma alıştırması', 'Alfabe özeti']
        ),
        visualExample: 'بَاب (Baab = Door) · بَيْت (Bayt = House) · كِتَاب (Kitaab = Book)',
        exerciseTitle: m('Sort Dot Families & Build Starter Words', 'تصنيف عائلات النقاط وقراءة أول الكلمات', 'Classer les lettres par points', 'Clasifica letras por puntos', 'Buchstaben nach Punkten sortieren', 'Harfleri Noktalarına Göre Ayır'),
        exercisePrompt: m('Identify how many dots and where they sit for ب, ت, ث, ن, ي and write one short Arabic word.', 'حدّد عدد النقاط وموضعها في الحروف (ب، ت، ث، ن، ي) ثم اكتب كلمة عربية قصيرة مقروءة.', 'Précisez les points de ب, ت, ث, ن, ي et écrivez un mot arabe court.', 'Indica los puntos de ب, ت, ث, ن, ي y escribe una palabra árabe corta.', 'Nenne die Punkte von ب, ت, ث, ن, ي und schreibe ein kurzes arabisches Wort.', 'ب, ت, ث, ن, ي harflerinin nokta yerlerini yaz ve kısa bir Arapça kelime oluştur.'),
        exerciseSteps: arr(
          ['List the dot position for ب, ت, ث', 'Contrast ن and ي', 'Write بيت or كتاب clearly'],
          ['حدّد موضع نقاط ب وت وث', 'قارن بين ن وي', 'اكتب كلمة بيت أو كتاب'],
          ['Indiquer les points de ب, ت, ث', 'Comparer ن et ي', 'Écrire بيت ou كتاب'],
          ['Señala puntos de ب, ت, ث', 'Compara ن con ي', 'Escribe بيت o كتاب'],
          ['Punkte für ب, ت, ث angeben', 'ن und ي vergleichen', 'بيت oder كتاب schreiben'],
          ['ب, ت, ث noktalarını belirt', 'ن ile ي harflerini karşılaştır', 'بيت veya كتاب yaz']
        ),
        exerciseHint: m('Remember: ب has 1 dot below, while ن has 1 dot above!', 'تذكّر: الباء نقطتها تحت، والنون نقطتها فوق.', 'Astuce : ب a 1 point en bas, ن a 1 point en haut.', 'Pista: ب lleva 1 punto abajo y ن 1 punto arriba.', 'Tipp: ب hat 1 Punkt unten, ن hat 1 Punkt oben.', 'İpucu: ب altta 1 nokta, ن üstte 1 nokta taşır.'),
        quizQuestion: m('Which Arabic letter has TWO dots ABOVE?', 'أي حرف عربي يحتوي على نقطتين من الأعلى؟', 'Quelle lettre arabe porte DEUX points AU-DESSUS ?', '¿Qué letra árabe tiene DOS puntos ARRIBA?', 'Welcher arabische Buchstabe hat ZWEI Punkte OBEN?', 'Hangi Arap harfinin ÜSTÜNDE iki nokta vardır?'),
        quizOptions: arr(
          ['ت (Taa)', 'ب (Baa)', 'ث (Thaa)', 'ج (Jeem)'],
          ['ت (تاء)', 'ب (باء)', 'ث (ثاء)', 'ج (جيم)'],
          ['ت (Taa)', 'ب (Baa)', 'ث (Thaa)', 'ج (Jeem)'],
          ['ت (Taa)', 'ب (Baa)', 'ث (Thaa)', 'ج (Jeem)'],
          ['ت (Taa)', 'ب (Baa)', 'ث (Thaa)', 'ج (Jeem)'],
          ['ت (Taa)', 'ب (Baa)', 'ث (Thaa)', 'ج (Jeem)']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('ت (Taa) carries two dots above, ب has one below, and ث has three above.', 'حرف التاء (ت) له نقطتان فوقه، والباء نقطة تحتها، والثاء ثلاث نقاط.', 'ت porte 2 points en haut, ب 1 en bas et ث 3 en haut.', 'ت tiene 2 puntos arriba, ب 1 abajo y ث 3 arriba.', 'ت hat 2 Punkte oben, ب 1 unten, ث 3 oben.', 'ت harfinin üstünde 2, ب altında 1, ث üstünde 3 nokta vardır.'),
      },
      {
        topicKey: 'ar-harakaat-forms',
        sessionCount: 7,
        title: m('Connected Letter Forms & Harakaat (َ ِ ُ)', 'أشكال الحرف في الكلمة والحركات القصيرة (الفتحة والكسرة والضمة)', 'Formes des lettres et voyelles courtes (Harakaat)', 'Formas conectadas y vocales cortas (Harakaat)', 'Verbundene Buchstabenformen & Harakaat', 'Bitişik Harf Biçimleri ve Harekeler (َ ِ ُ)'),
        objective: m('Connect letters across start, middle, and end positions and read Fatha, Kasra, Damma.', 'ربط الحروف في بداية ووسط ونهاية الكلمة وقراءة الفتحة والكسرة والضمة بدقة.', 'Lier les lettres en début, milieu et fin de mot et lire Fatha, Kasra, Damma.', 'Conectar letras al inicio, medio y final, y leer Fatha, Kasra, Damma.', 'Buchstaben am Wortanfang/-mitte/-ende verbinden und Fatha, Kasra, Damma lesen.', 'Harfleri başta, ortada, sonda birleştir ve üstün, esre, ötreyi oku.'),
        conceptSummary: m('Fatha (ـَ = a), Kasra (ـِ = i), and Damma (ـُ = u) sit above or below letters to guide pronunciation. Example: كَتَبَ (ka-ta-ba).', 'الحركات القصيرة تحدد النطق: الفتحة (ـَ) للأعلى، الكسرة (ـِ) للأسفل، والضمة (ـُ) مثل كَتَبَ.', 'Fatha (ـَ = a), Kasra (ـِ = i), Damma (ـُ = u) guident la prononciation : كَتَبَ.', 'Fatha (ـَ = a), Kasra (ـِ = i), Damma (ـُ = u) guían la lectura: كَتَبَ.', 'Fatha (ـَ = a), Kasra (ـِ = i), Damma (ـُ = u) steuern den Klang: كَتَبَ.', 'Fatha (ـَ = a), Kesra (ـِ = i), Damma (ـُ = u) sesleri belirler: كَتَبَ.'),
        sessionOutline: arr(
          ['How Arabic Letters Connect', 'Initial, Medial & Final Shapes (كـ / ـكـ / ـك)', 'The 3 Short Vowels: Fatha, Kasra, Damma', 'Sukoon & Long Vowels (ا و ي)', 'Decoding Real Words (قَلَم / كُتُب)', 'Breaking the 6 Non-Linkers Mistake', 'Vocalized Word Practice'],
          ['كيف تتصل الحروف لتكوين كلمة؟', 'أشكال الحرف أول ووسط وآخر الكلمة (كـ / ـكـ / ـك)', 'الحركات الثلاث: الفتحة والكسرة والضمة', 'السكون والمدود الطويلة (ا و ي)', 'قراءة كلمات مشكولة (قَلَم / كُتُب)', 'خطأ وصل الحروف غير المتصلة بما بعدها', 'تدريب تشكيل وقراءة الكلمات'],
          ['Comment les lettres se lient', 'Formes initiale, médiane, finale', 'Les 3 voyelles brèves', 'Soukoun et voyelles longues', 'Lire قَلَم et كُتُب', 'Ne pas lier après ا د ذ ر ز و', 'Lecture guidée'],
          ['Cómo se unen las letras', 'Formas inicial, media y final', 'Las 3 vocales cortas', 'Sukún y vocales largas', 'Decodificar قَلَم y كُتُب', 'Error con las 6 letras no enlazables', 'Práctica vocalizada'],
          ['Wie Buchstaben sich verbinden', 'Anfangs-, Mittel- und Endform', 'Die 3 Kurzvokale', 'Sukun & Langvokale', 'Wörter lesen (قَلَم / كُتُب)', 'Trennungsbuchstaben nicht falsch verbinden', 'Leseübung'],
          ['Harflerin birleşme mantığı', 'Başta, ortada ve sonda biçimler', '3 Kısa Hareke (Üstün, Esre, Ötre)', 'Cezim ve Uzun Ünlüler', 'Kelime okuma (قَلَم / كُتُب)', 'Birleşmeyen harf hataları', 'Harekeli okuma çalışması']
        ),
        visualExample: 'كَـتَـبَ (Ka-ta-ba = He wrote) · كُـتُـب (Ku-tub = Books) · قَـلَـم (Qa-lam = Pen)',
        exerciseTitle: m('Read & Sound Out Vocalized Words', 'تفكيك وقراءة كلمات مشكولة بالحركات', 'Décomposer et lire des mots voyellés', 'Lee palabras con marcas vocálicas', 'Vokalisierte Wörter zerlegen', 'Harekeli Kelimeleri Çözümle'),
        exercisePrompt: m('Break down the sounds of كَتَبَ and مُعَلِّم and write what each short vowel mark represents.', 'حلّل أصوات كلمتي «كَتَبَ» و«مُعَلِّم» واشرح دور كل حركة قصيرة فيهما.', 'Décomposez les sons de كَتَبَ et مُعَلِّم en expliquant chaque voyelle.', 'Descompón los sonidos de كَتَبَ y مُعَلِّم explicando cada vocal.', 'Zerlege كَتَبَ und مُعَلِّم lautlich und erkläre jedes Vokalzeichen.', 'كَتَبَ ve مُعَلِّم kelimelerinin seslerini çözümle ve harekelerini açıkla.'),
        exerciseSteps: arr(
          ['Identify the first letter + mark', 'Read syllable by syllable right-to-left', 'State the meaning in your own words'],
          ['حدّد الحرف الأول وحركته', 'اقرأ المقطع الصوتي من اليمين لليسار', 'اشرح معنى الكلمة بجملة بسيطة'],
          ['Identifier chaque consonne + voyelle', 'Lire de droite à gauche', 'Donner la signification'],
          ['Identifica letra y marca', 'Lee sílaba a sílaba', 'Explica su significado'],
          ['Buchstabe + Zeichen benennen', 'Silbe für Silbe lesen', 'Bedeutung angeben'],
          ['Harfi ve harekeyi belirle', 'Sağdan sola hece hece oku', 'Anlamını yaz']
        ),
        exerciseHint: m('Kasra ALWAYS sits underneath the letter; Fatha and Damma sit above.', 'الكسرة تُوضع دائماً تحت الحرف، بينما الفتحة والضمة فوقه.', 'La Kasra est toujours SOUS la lettre ; Fatha et Damma au-dessus.', 'La Kasra va siempre DEBAJO; Fatha y Damma van arriba.', 'Kasra steht immer UNTER dem Buchstaben; Fatha und Damma darüber.', 'Esre her zaman harfin ALTINDA, üstün ve ötre ise üstündedir.'),
        quizQuestion: m('Which vowel mark sits BELOW the Arabic letter and sounds like short "i"?', 'أي حركة تقع تحت الحرف وتُعطيه صوت الكسر؟', 'Quelle voyelle se place SOUS la lettre avec un son « i » ?', '¿Qué vocal va DEBAJO de la letra con sonido "i"?', 'Welches Zeichen steht UNTER dem Buchstaben und klingt wie „i“?', 'Harfin ALTINA konulan ve "i" sesi veren hareke hangisidir?'),
        quizOptions: arr(
          ['Kasra (ـِ)', 'Fatha (ـَ)', 'Damma (ـُ)', 'Shadda (ـّ)'],
          ['الكسرة (ـِ)', 'الفتحة (ـَ)', 'الضمة (ـُ)', 'الشدة (ـّ)'],
          ['Kasra (ـِ)', 'Fatha (ـَ)', 'Damma (ـُ)', 'Shadda (ـّ)'],
          ['Kasra (ـِ)', 'Fatha (ـَ)', 'Damma (ـُ)', 'Shadda (ـّ)'],
          ['Kasra (ـِ)', 'Fatha (ـَ)', 'Damma (ـُ)', 'Shadda (ـّ)'],
          ['Kesra / Esre (ـِ)', 'Fetha / Üstün (ـَ)', 'Damma / Ötre (ـُ)', 'Şedde (ـّ)']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('Kasra sits beneath the letter and gives the /i/ sound.', 'الكسرة تُكتب تحت الحرف وتنطق /i/.', 'La Kasra se place sous la lettre.', 'La Kasra se escribe debajo de la letra.', 'Das Kasra steht unter dem Buchstaben.', 'Esre (Kesra) harfin altına yazılır ve i/ı sesi verir.'),
      },
      {
        topicKey: 'ar-greetings-pronouns',
        sessionCount: 7,
        title: m('Polite Greetings & Pronouns (أنا / أنت / نحن)', 'التحيات العربية والضمائر الأساسية (أنا / أنت / نحن)', 'Salutations polies et pronoms (أنا / أنت)', 'Saludos corteses y pronombres (أنا / أنت)', 'Höfliche Begrüßung & Pronomen', 'Kibar Selamlaşma ve Zamirler'),
        objective: m('Greet respectfully with السلام عليكم and introduce yourself with أنا، أنتَ، أنتِ، نحن.', 'إتقان تحية السلام عليكم، أهلاً وسهلاً، واستخدام الضمائر أنا وأنتَ وأنتِ ونحن في الجمل.', 'Saluer avec السلام عليكم et utiliser أنا، أنتَ، أنتِ، نحن.', 'Saludar con السلام عليكم y usar أنا، أنتَ، أنتِ، نحن.', 'Mit السلام عليكم begrüßen und أنا، أنتَ، أنتِ، نحن einsetzen.', 'السلام عليكم diyerek selamlaş ve أنا، أنتَ، أنتِ، نحن zamirlerini kullan.'),
        conceptSummary: m('Arabic pronouns distinguish masculine أنتَ (anta) and feminine أنتِ (anti). Paired with أَنَا (I) and نَحْنُ (we), you can introduce yourself instantly.', 'تفرق العربية بين المخاطب المذكر «أنتَ» والمؤنث «أنتِ»، ومع «أنا» و«نحن» تبني تعارفاً صحيحاً فوراً.', 'L’arabe distingue أنتَ (masculin) et أنتِ (féminin), avec أَنَا (je) et نَحْنُ (nous).', 'El árabe distingue أنتَ (masc.) y أنتِ (fem.), junto a أَنَا (yo) y نَحْنُ (nosotros).', 'Arabisch unterscheidet أنتَ (m) und أنتِ (w) neben أَنَا (ich) und نَحْنُ (wir).', 'Arapçada erkek için أنتَ, kadın için أنتِ kullanılır; أَنَا ben, نَحْنُ biz demektir.'),
        sessionOutline: arr(
          ['Warm Cultural Greetings', 'Personal Pronouns Map', 'Masculine vs Feminine "You" (أنتَ / أنتِ)', 'Saying Your Name & Origin', 'Morning vs Evening Greetings', 'Pronoun Mix-Ups vs Fixes', 'Intro Dialogue Practice'],
          ['أدب التحية والترحيب العربي', 'خريطة الضمائر المنفصلة', 'الفرق بين أنتَ للمذكر وأنتِ للمؤنث', 'التعريف بالاسم والبلد', 'تحية الصباح والمساء والرد عليها', 'أخطاء الضمائر الشائعة', 'تطبيق حوار تعارف قصير'],
          ['Salutations culturelles', 'Carte des pronoms', 'أنتَ vs أنتِ', 'Dire son nom et sa ville', 'Matin et soir', 'Erreurs à éviter', 'Dialogue guidé'],
          ['Saludos culturales', 'Mapa de pronombres', 'أنتَ vs أنتِ', 'Decir nombre y origen', 'Mañana y tarde', 'Errores comunes', 'Práctica de diálogo'],
          ['Kulturelle Begrüßung', 'Pronomen-Übersicht', 'أنتَ vs أنتِ', 'Name & Herkunft nennen', 'Morgen- & Abendgruß', 'Verwechslungen meiden', 'Vorstellungsdialog'],
          ['Kültürel selamlaşma', 'Zamir haritası', 'أنتَ ve أنتِ farkı', 'Ad ve ülke söyleme', 'Sabah ve akşam selamları', 'Yaygın zamir hataları', 'Tanışma diyaloğu']
        ),
        visualExample: 'السَّلامُ عَلَيْكُم · أَهْلاً وَسَهْلاً · أَنَا طَالِب · نَحْنُ نَتَعَلَّمُ العَرَبِيَّة',
        exerciseTitle: m('Write a Bilingual Arabic Greeting Exchange', 'كتابة حوار ترحيب عربي متكامل', 'Écrire un échange de salutation en arabe', 'Escribe un diálogo de saludo en árabe', 'Arabischen Begrüßungsdialog schreiben', 'Arapça Selamlaşma Diyaloğu Yaz'),
        exercisePrompt: m('Write a 3-line dialogue using السلام عليكم, أهلاً بك, and أنا [your name / role].', 'اكتب حواراً من 3 جمل يتضمن: السلام عليكم، أهلاً وسهلاً، وجملة تبدأ بالضمير «أنا».', 'Écrivez un échange de 3 lignes avec السلام عليكم, أهلاً بك et أنا...', 'Escribe 3 líneas usando السلام عليكم, أهلاً بك y أنا...', 'Schreibe 3 Zeilen mit السلام عليكم, أهلاً بك und أنا...', 'السلام عليكم, أهلاً بك ve أنا kullanarak 3 satırlık bir diyalog yaz.'),
        exerciseSteps: arr(
          ['Write greeting + reply', 'Introduce yourself with أنا', 'Ask politely: كيف حالك؟'],
          ['اكتب التحية والرد عليها', 'عرّف بنفسك مستخدماً أنا', 'اسأل بلطف: كيف حالك؟'],
          ['Salutation + réponse', 'Se présenter avec أنا', 'Demander كيف حالك؟'],
          ['Saludo + respuesta', 'Preséntate con أنا', 'Pregunta كيف حالك؟'],
          ['Gruß + Antwort', 'Mit أنا vorstellen', 'Höflich fragen: كيف حالك؟'],
          ['Selam ve cevap yaz', 'أنا ile kendini tanıt', 'كيف حالك؟ diye sor']
        ),
        exerciseHint: m('Reply to السلام عليكم with وعليكم السلام.', 'الرد الكامل على السلام عليكم هو وعليكم السلام.', 'On répond à السلام عليكم par وعليكم السلام.', 'A السلام عليكم se responde وعليكم السلام.', 'Auf السلام عليكم antwortet man وعليكم السلام.', 'السلام عليكم selamına وعليكم السلام diye yanıt verilir.'),
        quizQuestion: m('What is the Arabic pronoun for "We"?', 'ما الضمير العربي الذي يدل على المتكلمين «نحن»؟', 'Quel pronom arabe signifie « Nous » ?', '¿Qué pronombre árabe significa "Nosotros"?', 'Welches arabische Pronomen bedeutet „Wir“?', 'Arapçada "Biz" anlamına gelen zamir hangisidir?'),
        quizOptions: arr(
          ['نَحْنُ (Nahnu)', 'أَنَا (Ana)', 'هُوَ (Huwa)', 'أَنْتَ (Anta)'],
          ['نَحْنُ', 'أَنَا', 'هُوَ', 'أَنْتَ'],
          ['نَحْنُ (Nahnu)', 'أَنَا (Ana)', 'هُوَ (Huwa)', 'أَنْتَ (Anta)'],
          ['نَحْنُ (Nahnu)', 'أَنَا (Ana)', 'هُوَ (Huwa)', 'أَنْتَ (Anta)'],
          ['نَحْنُ (Nahnu)', 'أَنَا (Ana)', 'هُوَ (Huwa)', 'أَنْتَ (Anta)'],
          ['نَحْنُ (Nahnu)', 'أَنَا (Ana)', 'هُوَ (Huwa)', 'أَنْتَ (Anta)']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('نَحْنُ means "we", أَنَا means "I", and هُوَ means "he".', '«نحن» تدل على الجمع المتكلم، و«أنا» للمفرد، و«هو» للغائب المذكر.', 'نَحْنُ = nous, أَنَا = je, هُوَ = il.', 'نَحْنُ = nosotros, أَنَا = yo, هُوَ = él.', 'نَحْنُ = wir, أَنَا = ich, هُوَ = er.', 'نَحْنُ biz, أَنَا ben, هُوَ o (erkek) demektir.'),
      },
      {
        topicKey: 'ar-nominal-sentence',
        sessionCount: 7,
        title: m('Nominal Sentences & Definiteness (الـ)', 'الجملة الاسمية والتعريف بأل (الـ)', 'Phrase nominale et article défini (الـ)', 'Oración nominal y artículo (الـ)', 'Nominalsatz & bestimmter Artikel (الـ)', 'İsim Cümlesi ve Belirlilik Takısı (الـ)'),
        objective: m('Build clear Arabic sentences without needing "is/are" and apply الـ + gender agreement.', 'بناء جمل اسمية واضحة (المبتدأ والخبر) دون فعل مساعد وإتقان ال التعريف والمطابقة في التذكير والتأنيث.', 'Former des phrases nominales sans « être » et utiliser الـ avec accord en genre.', 'Formar oraciones nominales y usar الـ con concordancia de género.', 'Nominalsätze ohne „sein“ bilden und den Artikel الـ mit Genus-Anpassung nutzen.', '"Olmak" fiiline ihtiyaç duymadan isim cümlesi kur ve الـ takısını uyumlu kullan.'),
        conceptSummary: m('In Arabic, "The book is useful" needs no word for "is": الْكِتَابُ مُفِيدٌ (Al-kitaabu mufeedun). Definite nouns take الـ; feminine adjectives often add ة.', 'الجملة الاسمية تتكون من مبتدأ وخبر دون ترجمة "is": الكِتَابُ مُفِيدٌ. ونضيف «الـ» للتعريف و«ة» للتأنيث غالباً.', '« Le livre est utile » se dit sans « est » : الْكِتَابُ مُفِيدٌ. الـ définit le nom ; ة marque le féminin.', '"El libro es útil" no lleva verbo ser: الْكِتَابُ مُفِيدٌ. الـ define y ة marca femenino.', 'Im Nominalsatz entfällt „ist“: الْكِتَابُ مُفِيدٌ. الـ macht bestimmt, ة markiert Femininum.', 'Arapça isim cümlesinde "is/dir" kelimesi gerekmez: الْكِتَابُ مُفِيدٌ. الـ belirtir, ة dişilik ekler.'),
        sessionOutline: arr(
          ['Why Arabic Skips "Is" in Present Tense', 'Subject (المبتدأ) + Predicate (الخبر)', 'Using الـ (Al-) for "The"', 'Sun vs Moon Letters Intro', 'Masculine vs Feminine (ة)', 'Wrong Gender Agreement vs Correct', 'Build 3 Clean Sentences'],
          ['سر بناء الجملة الاسمية مباشرة', 'المبتدأ والخبر في جمل واضحة', 'إضافة أل التعريف (الـ)', 'تمييز اللام الشمسية والقمرية', 'المطابقة بين المذكر والمؤنث (ة)', 'تصحيح أخطاء المطابقة الشائعة', 'بناء 3 جمل اسمية متقنة'],
          ['Phrase sans « être »', 'Sujet + Attribut', 'L’article الـ', 'Lettres solaires et lunaires', 'Accord masculin/féminin (ة)', 'Erreurs d’accord', 'Construire 3 phrases'],
          ['Oración sin verbo ser', 'Sujeto y predicado', 'Uso de الـ', 'Letras solares y lunares', 'Concordancia con ة', 'Errores de concordancia', 'Crear 3 oraciones'],
          ['Sätze ohne „sein“', 'Subjekt + Prädikat', 'Der Artikel الـ', 'Sonnen- & Mondbuchstaben', 'Genus-Kongruenz (ة)', 'Typische Fehler vermeiden', '3 Sätze bauen'],
          ['İsim cümlesinin mantığı', 'Mübteda + Haber yapısı', 'الـ (El) belirlilik takısı', 'Şemsî ve Kamerî harfler', 'Eril/Dişil uyumu (ة)', 'Uyum hatalarını düzeltme', '3 cümle kurma pratiği']
        ),
        visualExample: 'البَيْتُ جَمِيلٌ (The house is beautiful) · المَدْرَسَةُ جَمِيلَةٌ (The school is beautiful)',
        exerciseTitle: m('Craft Masculine & Feminine Nominal Sentences', 'بناء جملتين اسميتين للمذكر والمؤنث', 'Créer des phrases nominales M/F', 'Crea oraciones nominales M/F', 'Nominalsätze (m/w) bilden', 'Eril ve Dişil İsim Cümleleri Kur'),
        exercisePrompt: m('Write one masculine and one feminine Arabic nominal sentence using الـ and matching adjective endings.', 'اكتب جملة اسمية للمذكر (مثل: الدرسُ سهلٌ) وأخرى للمؤنث باستخدام التاء المربوطة (ة).', 'Écrivez une phrase nominale masculine et une féminine avec الـ et ة.', 'Escribe una oración nominal masculina y otra femenina con الـ y ة.', 'Schreibe je einen maskulinen und femininen Nominalsatz mit الـ und ة.', 'الـ ve uyumlu sıfatlarla biri eril biri dişil iki isim cümlesi yaz.'),
        exerciseSteps: arr(
          ['Choose one masculine noun + الـ', 'Add matching adjective', 'Repeat with a feminine noun + ة'],
          ['اختر اسماً مذكراً مع الـ', 'أضف خبراً مناسباً', 'كرر الأمر مع اسم مؤنث ينتهي بـ ة'],
          ['Choisir un nom masculin + الـ', 'Ajouter l’adjectif', 'Répéter au féminin avec ة'],
          ['Elige sustantivo masc. + الـ', 'Añade adjetivo', 'Repite en femenino con ة'],
          ['Maskulines Nomen + الـ wählen', 'Adjektiv ergänzen', 'Dasselbe feminin mit ة'],
          ['Eril isim + الـ seç', 'Uygun sıfat ekle', 'Dişil isim + ة ile tekrarla']
        ),
        exerciseHint: m('Example: الكِتَابُ جَدِيدٌ / السَّيَّارَةُ جَدِيدَةٌ.', 'مثال: القلمُ جديدٌ / الورقةُ جديدةٌ.', 'Exemple : الكِتَابُ جَدِيدٌ / المَدِينَةُ جَدِيدَةٌ.', 'Ejemplo: الكِتَابُ جَدِيدٌ / الطَّاوِلَةُ جَدِيدَةٌ.', 'Beispiel: الكِتَابُ جَدِيدٌ / المَدِينَةُ جَدِيدَةٌ.', 'Örnek: الكِتَابُ جَدِيدٌ / السَّيَّارَةُ جَدِيدَةٌ.'),
        quizQuestion: m('Which phrase correctly pairs a feminine noun with a matching adjective?', 'أي عبارة تحقق المطابقة الصحيحة للمؤنث؟', 'Quelle expression accorde correctement le féminin ?', '¿Qué frase concuerda bien en femenino?', 'Welcher Ausdruck passt im Femininum korrekt?', 'Hangi tamlama dişil uyumu doğru kurar?'),
        quizOptions: arr(
          ['المَدْرَسَةُ كَبِيرَةٌ (The school is big)', 'المَدْرَسَةُ كَبِيرٌ', 'الكِتَابُ كَبِيرَةٌ', 'البَيْتُ كَبِيرَةٌ'],
          ['المَدْرَسَةُ كَبِيرَةٌ', 'المَدْرَسَةُ كَبِيرٌ', 'الكِتَابُ كَبِيرَةٌ', 'البَيْتُ كَبِيرَةٌ'],
          ['المَدْرَسَةُ كَبِيرَةٌ', 'المَدْرَسَةُ كَبِيرٌ', 'الكِتَابُ كَبِيرَةٌ', 'البَيْتُ كَبِيرَةٌ'],
          ['المَدْرَسَةُ كَبِيرَةٌ', 'المَدْرَسَةُ كَبِيرٌ', 'الكِتَابُ كَبِيرَةٌ', 'البَيْتُ كَبِيرَةٌ'],
          ['المَدْرَسَةُ كَبِيرَةٌ', 'المَدْرَسَةُ كَبِيرٌ', 'الكِتَابُ كَبِيرَةٌ', 'البَيْتُ كَبِيرَةٌ'],
          ['المَدْرَسَةُ كَبِيرَةٌ (Okul büyüktür)', 'المَدْرَسَةُ كَبِيرٌ', 'الكِتَابُ كَبِيرَةٌ', 'البَيْتُ كَبِيرَةٌ']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('Both المَدْرَسَةُ (noun) and كَبِيرَةٌ (adjective) carry feminine ة.', 'كل من المبتدأ «المدرسة» والخبر «كبيرة» يتطابقان في التأنيث بـ ة.', 'Les deux mots s’accordent au féminin avec ة.', 'Tanto el sustantivo como el adjetivo llevan ة femenina.', 'Beide Wörter tragen das feminine ة.', 'Hem isim hem sıfat dişil ة ekini taşır.'),
      },
      {
        topicKey: 'ar-everyday-verbs',
        sessionCount: 8,
        title: m('Everyday Present Verbs & Questions (أين / كم / هل)', 'أفعال الحاضر وأدوات الاستفهام (أين / كم / هل)', 'Verbes au présent et questions (أين / كم / هل)', 'Verbos en presente y preguntas (أين / كم / هل)', 'Präsensverben & Fragewörter (أين / كم / هل)', 'Şimdiki Zaman Fiilleri ve Soru Kalıpları'),
        objective: m('Use common present verbs (أريد، أذهب، أقرأ) and ask prices, places, and yes/no questions.', 'توظيف أفعال يومية شائعة (أريد، أذهب، أدرس) والسؤال بـ أين وكم وهل بثقة.', 'Utiliser les verbes courants (أريد، أذهب) et poser des questions avec أين، كم، هل.', 'Usar verbos comunes (أريد، أذهب) y preguntar con أين، كم، هل.', 'Gängige Verben (أريد، أذهب) nutzen und mit أين، كم، هل fragen.', 'Günlük fiilleri (أريد، أذهب) kullan ve أين, كم, هل ile soru sor.'),
        conceptSummary: m('Prefix أَ (a-) marks "I" in present verbs: أَقْرَأُ (I read), أُحِبُّ (I like). Pair with أَيْنَ (where) and بِكَمْ (how much) for real-life errands.', 'حرف الألف في بداية المضارع يدل على المتكلم: أقرأ، أكتب، أريد. ومع «أين» و«بكم» تدير أي موقف يومي.', 'Le préfixe أَ indique « je » (أَقْرَأُ = je lis). Avec أَيْنَ et بِكَمْ, vous gérez le quotidien.', 'El prefijo أَ indica "yo" (أَقْرَأُ). Combínalo con أَيْنَ (dónde) y بِكَمْ (cuánto).', 'Das Präfix أَ markiert „ich“ (أَقْرَأُ). Kombiniere es mit أَيْنَ (wo) und بِكَمْ (wie viel).', 'Fiilin başındaki أَ "ben" anlamı verir (أَقْرَأُ = okurum). أَيْنَ (nerede) ve بِكَمْ (ne kadar) ile soru sor.'),
        sessionOutline: arr(
          ['Verb Prefixes: I (أ), You (ت), We (ن)', 'Top 5 Daily Verbs (أريد، أذهب، أدرس، أعمل، أشرب)', 'Asking Where? (أين؟) & How Much? (بكم؟)', 'Yes/No with هل؟ (Hal)', 'Full Market Mini-Dialogue', 'Common Prefix Mix-Ups', 'Guided Question Writing', 'Dialogue Fluency Recap'],
          ['سوابق الفعل المضارع (أ، ت، ن، ي)', 'أهم 5 أفعال يومية (أريد، أذهب، أدرس، أعمل، أشرب)', 'السؤال عن المكان (أين) والسعر (بكم)', 'أسئلة نعم أو لا باستخدام «هل»', 'حوار عملي كامل في السوق', 'تصحيح أخطاء الضمير والفعل', 'تطبيق كتابة سؤال وجواب', 'خلاصة المحادثة اليومية'],
          ['Préfixes verbaux (أ، ت، ن)', '5 verbes clés du quotidien', 'Demander أين et بكم', 'Questions oui/non avec هل', 'Dialogue au marché', 'Erreurs de préfixes', 'Rédiger un échange', 'Synthèse'],
          ['Prefijos verbales (أ، ت، ن)', '5 verbos diarios clave', 'Preguntar أين y بكم', 'Preguntas con هل', 'Diálogo en el mercado', 'Errores de prefijos', 'Práctica escrita', 'Resumen final'],
          ['Verbpräfixe (أ، ت، ن)', '5 wichtige Alltagsverben', 'Fragen mit أين & بكم', 'Ja/Nein-Fragen mit هل', 'Markt-Dialog', 'Präfix-Fehler vermeiden', 'Fragen formulieren', 'Dialog-Check'],
          ['Şimdiki zaman ön ekleri (أ، ت، ن)', '5 temel günlük fiil', 'Nerede (أين) ve Ne kadar (بكم)', 'هل ile evet/hayır soruları', 'Çarşı diyaloğu', 'Ön ek hataları', 'Soru yazma pratiği', 'Akıcılık özeti']
        ),
        visualExample: 'أُرِيدُ قَهْوَةً مِنْ فَضْلِكَ · بِكَمْ هَذَا؟ · أَيْنَ المَكْتَبَةُ؟',
        exerciseTitle: m('Market Question & Answer Practice', 'تطبيق سؤال وجواب في السوق', 'Pratique questions/réponses au marché', 'Práctica de preguntas en el mercado', 'Markt-Fragen üben', 'Pazarda Soru-Cevap Pratiği'),
        exercisePrompt: m('Write one polite request starting with أُرِيدُ and one question starting with بِكَمْ or أَيْنَ.', 'اكتب طلباً مهذباً يبدأ بـ «أُرِيدُ...» وسؤالاً يبدأ بـ «بِكَمْ» أو «أَيْنَ».', 'Écrivez une demande polie avec أُرِيدُ et une question avec بِكَمْ ou أَيْنَ.', 'Escribe una petición con أُرِيدُ y una pregunta con بِكَمْ o أَيْنَ.', 'Schreibe eine Bitte mit أُرِيدُ und eine Frage mit بِكَمْ oder أَيْنَ.', 'أُرِيدُ ile bir rica ve بِكَمْ veya أَيْنَ ile bir soru yaz.'),
        exerciseSteps: arr(
          ['Write what you want with أُرِيدُ + مِنْ فَضْلِكَ', 'Ask price or location', 'Add a polite reply'],
          ['اكتب طلبك مع أُرِيدُ و«من فضلك»', 'اسأل عن السعر أو المكان', 'أضف رداً مناسباً'],
          ['Demander avec أُرِيدُ + مِنْ فَضْلِكَ', 'Poser la question', 'Ajouter une réponse'],
          ['Pide con أُرِيدُ + مِنْ فَضْلِكَ', 'Pregunta precio o lugar', 'Añade respuesta'],
          ['Mit أُرِيدُ + مِنْ فَضْلِكَ bitten', 'Preis oder Ort fragen', 'Antwort ergänzen'],
          ['أُرِيدُ + مِنْ فَضْلِكَ ile iste', 'Fiyat veya yer sor', 'Kibar yanıt ekle']
        ),
        exerciseHint: m('Include مِنْ فَضْلِكَ (please) and شُكْراً (thank you).', 'لا تنسَ استخدام «من فضلك» و«شكراً».', 'Pensez à مِنْ فَضْلِكَ et شُكْراً.', 'Añade مِنْ فَضْلِكَ y شُكْراً.', 'Nutze مِنْ فَضْلِكَ und شُكْراً.', 'مِنْ فَضْلِكَ ve شُكْراً ifadelerini ekle.'),
        quizQuestion: m('How do you ask "Where is the station?" in Arabic?', 'كيف تسأل «أين المحطة؟» بالعربية؟', 'Comment demander « Où est la gare ? » en arabe ?', '¿Cómo se pregunta "¿Dónde está la estación?" en árabe?', 'Wie fragt man auf Arabisch „Wo ist der Bahnhof?“?', 'Arapçada "İstasyon nerede?" nasıl sorulur?'),
        quizOptions: arr(
          ['أَيْنَ المَحَطَّةُ؟', 'كَمْ المَحَطَّةُ؟', 'مَتَى المَحَطَّةُ؟', 'مَنْ المَحَطَّةُ؟'],
          ['أَيْنَ المَحَطَّةُ؟', 'كَمْ المَحَطَّةُ؟', 'مَتَى المَحَطَّةُ؟', 'مَنْ المَحَطَّةُ؟'],
          ['أَيْنَ المَحَطَّةُ؟', 'كَمْ المَحَطَّةُ؟', 'مَتَى المَحَطَّةُ؟', 'مَنْ المَحَطَّةُ؟'],
          ['أَيْنَ المَحَطَّةُ؟', 'كَمْ المَحَطَّةُ؟', 'مَتَى المَحَطَّةُ؟', 'مَنْ المَحَطَّةُ؟'],
          ['أَيْنَ المَحَطَّةُ؟', 'كَمْ المَحَطَّةُ؟', 'مَتَى المَحَطَّةُ؟', 'مَنْ المَحَطَّةُ؟'],
          ['أَيْنَ المَحَطَّةُ؟', 'كَمْ المَحَطَّةُ؟', 'مَتَى المَحَطَّةُ؟', 'مَنْ المَحَطَّةُ؟']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('أَيْنَ asks for location ("where"), whereas كَمْ asks "how much" and مَتَى asks "when".', '«أين» تُستخدم للسؤال عن المكان، بينما «كم» للعدد/السعر و«متى» للزمان.', 'أَيْنَ sert à demander un lieu (« où »).', 'أَيْنَ pregunta por un lugar ("dónde").', 'أَيْنَ fragt nach dem Ort („wo“).', 'أَيْنَ yer sormak için ("nerede") kullanılır.'),
      },
      {
        topicKey: 'ar-fluency-dialogue',
        sessionCount: 8,
        title: m('Fluent Paragraphs & Formal Arabic Expression', 'تكوين الفقرات المترابطة والتعبير الفصيح', 'Paragraphes fluides et expression formelle', 'Párrafos fluidos y expresión formal', 'Zusammenhängende Texte & formelles Arabisch', 'Akıcı Paragraflar ve Resmi Arapça İfade'),
        objective: m('Connect ideas smoothly with connectors (أولاً، ثم، لأن، لذلك) in spoken and written Arabic.', 'ربط الأفكار بسلاسة باستخدام أدوات الربط (أولاً، ثم، لأن، لذلك) في الحديث والكتابة.', 'Relier vos idées avec أولاً، ثم، لأن، لذلك à l’oral et à l’écrit.', 'Conectar ideas con أولاً، ثم، لأن، لذلك al hablar y escribir.', 'Gedanken mit أولاً، ثم، لأن، لذلك fließend verknüpfen.', 'أولاً, ثم, لأن, لذلك bağlaçlarıyla akıcı konuş ve yaz.'),
        conceptSummary: m('Linking words turn isolated sentences into polished Arabic: أَوَّلاً (First), ثُمَّ (Then), لِأَنَّ (Because), لِذَلِكَ (Therefore).', 'أدوات الربط تحوّل الجمل القصيرة إلى أسلوب عربي بليغ: أَوَّلاً، ثُمَّ، لِأَنَّ، لِذَلِكَ.', 'Les connecteurs (أَوَّلاً، ثُمَّ، لِأَنَّ، لِذَلِكَ) donnent du souffle et de la logique à votre arabe.', 'Los conectores (أَوَّلاً، ثُمَّ، لِأَنَّ، لِذَلِكَ) unen frases aisladas en párrafos fluidos.', 'Konnektoren (أَوَّلاً، ثُمَّ، لِأَنَّ، لِذَلِكَ) verwandeln Einzelsätze in flüssiges Arabisch.', 'أولاً, ثم, لأن, لذلك bağlaçları kısa cümleleri akıcı metne dönüştürür.'),
        sessionOutline: arr(
          ['Why Connectors Elevate Fluency', 'Core Sequence & Cause Connectors', 'Structuring a Formal Introduction', 'Expressing Goals & Reasons (لِأَنَّ)', 'Disconnected Sentences vs Linked Paragraph', 'Polite Closing Formulas', 'Paragraph Composition Task', 'Arabic Track Graduation Check'],
          ['دور أدوات الربط في الفصاحة', 'أدوات الترتيب والسبب والنتيجة', 'بناء تقديم مهني متماسك', 'التعبير عن السبب والهدف (لأن / لكي)', 'مقارنة الجمل المفككة بالفقرة المترابطة', 'خواتيم الرسائل الرسمية الراقية', 'تمرين كتابة فقرة قصيرة متكاملة', 'تقييم إتمام مسار العربية'],
          ['Rôle des connecteurs', 'Séquence, cause et conséquence', 'Présentation formelle', 'Exprimer le but avec لأن', 'Phrases isolées vs paragraphe lié', 'Formules de clôture', 'Rédiger un paragraphe', 'Validation du parcours'],
          ['Importancia de conectores', 'Conectores de orden y causa', 'Presentación formal', 'Expresar razones con لأن', 'Frases sueltas vs párrafo unido', 'Cierres formales', 'Redacción guiada', 'Evaluación final'],
          ['Bedeutung von Konnektoren', 'Reihenfolge & Ursache', 'Formelle Vorstellung', 'Gründe mit لأن nennen', 'Einzelsätze vs Absatz', 'Höfliche Schlussformeln', 'Kurzen Absatz schreiben', 'Abschlusstest'],
          ['Bağlaçların akıcılığa etkisi', 'Sıra ve neden-sonuç bağlaçları', 'Resmi tanıtım yapısı', 'لأن ile gerekçe belirtme', 'Kopuk vs Bağlı Paragraf', 'Resmi kapanış ifadeleri', 'Paragraf yazma çalışması', 'Arapça parkuru değerlendirmesi']
        ),
        visualExample: 'أَوَّلاً أَقْرَأُ الدَّرْسَ، ثُمَّ أُطَبِّقُ التَّمْرِينَ لِأَنَّ المُمَارَسَةَ تُقَوِّي اللُّغَةَ.',
        exerciseTitle: m('Write a 3-Sentence Connected Paragraph', 'كتابة فقرة مترابطة من 3 جمل', 'Écrire un paragraphe relié de 3 phrases', 'Escribe un párrafo conectado de 3 frases', '3-Satz-Absatz mit Konnektoren', '3 Cümlelik Bağlı Paragraf Yaz'),
        exercisePrompt: m('Describe your learning goal using at least two Arabic connectors such as أَوَّلاً، ثُمَّ، or لِأَنَّ.', 'اكتب فقرة قصيرة تصف هدفك من تعلّم العربية مستخدماً أداتَي ربط على الأقل (مثل: أولاً، ثم، لأن).', 'Décrivez votre objectif en utilisant au moins deux connecteurs arabes (أولاً، ثم، لأن).', 'Describe tu meta usando al menos dos conectores árabes (أولاً، ثم، لأن).', 'Beschreibe dein Lernziel mit mindestens zwei Konnektoren (أولاً، ثم، لأن).', 'En az iki Arapça bağlaç (أولاً، ثم، لأن) kullanarak öğrenme hedefini anlat.'),
        exerciseSteps: arr(
          ['Start with an introduction or أَوَّلاً', 'Add reason with لِأَنَّ', 'Conclude with لِذَلِكَ or ثُمَّ'],
          ['ابدأ بتعريف أو «أولاً»', 'أضف السبب بـ «لأن»', 'اختم بالنتيجة بـ «لذلك» أو «ثم»'],
          ['Débuter avec أَوَّلاً', 'Justifier avec لِأَنَّ', 'Conclure avec لِذَلِكَ'],
          ['Inicia con أَوَّلاً', 'Explica motivo con لِأَنَّ', 'Cierra con لِذَلِكَ'],
          ['Mit أَوَّلاً beginnen', 'Mit لِأَنَّ begründen', 'Mit لِذَلِكَ abschließen'],
          ['أَوَّلاً ile başla', 'لِأَنَّ ile sebep belirt', 'لِذَلِكَ ile sonuçlandır']
        ),
        exerciseHint: m('Keep sentences short and clear around each connector.', 'احرص على أن تكون كل جملة قصيرة وواضحة قبل أداة الربط وبعدها.', 'Gardez des propositions courtes autour de chaque connecteur.', 'Usa frases breves alrededor de cada conector.', 'Halte die Teilsätze kurz und klar.', 'Bağlaçların öncesi ve sonrasında kısa, net cümleler kur.'),
        quizQuestion: m('Which connector means "because" in Arabic?', 'أي أداة ربط تُفيد التعليل وتعني «بسبب / لأن»؟', 'Quel connecteur signifie « parce que » en arabe ?', '¿Qué conector significa "porque" en árabe?', 'Welcher Konnektor bedeutet auf Arabisch „weil“?', 'Arapçada "çünkü" anlamına gelen bağlaç hangisidir?'),
        quizOptions: arr(
          ['لِأَنَّ (Li-anna)', 'أَوَّلاً (Awwalan)', 'ثُمَّ (Thumma)', 'مَتَى (Mataa)'],
          ['لِأَنَّ', 'أَوَّلاً', 'ثُمَّ', 'مَتَى'],
          ['لِأَنَّ (Li-anna)', 'أَوَّلاً (Awwalan)', 'ثُمَّ (Thumma)', 'مَتَى (Mataa)'],
          ['لِأَنَّ (Li-anna)', 'أَوَّلاً (Awwalan)', 'ثُمَّ (Thumma)', 'مَتَى (Mataa)'],
          ['لِأَنَّ (Li-anna)', 'أَوَّلاً (Awwalan)', 'ثُمَّ (Thumma)', 'مَتَى (Mataa)'],
          ['لِأَنَّ (Li-anna)', 'أَوَّلاً (Awwalan)', 'ثُمَّ (Thumma)', 'مَتَى (Mataa)']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('لِأَنَّ introduces a reason ("because"), while أَوَّلاً means "first" and ثُمَّ means "then".', '«لأن» تُستعمل لذكر السبب، بينما «أولاً» للبدء و«ثم» للترتيب.', 'لِأَنَّ introduit la cause (« parce que »).', 'لِأَنَّ expresa causa ("porque").', 'لِأَنَّ leitet einen Grund ein („weil“).', 'لِأَنَّ sebep bildirir ("çünkü").'),
      },
    ],
  },

  'sub-lang-french': {
    moduleTitles: [
      m('French Alphabet, Accents & Key Sounds', 'الأبجدية الفرنسية وعلامات النطق والأصوات الأساسية', 'Alphabet français, accents et phonétique', 'Alfabeto francés, acentos y sonidos', 'Französisches Alphabet, Akzente & Laute', 'Fransız Alfabesi, Aksanlar ve Sesler'),
      m('Gendered Articles, Être / Avoir & Everyday Words', 'أدوات التعريف وأفعال الكينونة والملكية والمفردات', 'Articles, être / avoir et mots du quotidien', 'Artículos, être / avoir y vocabulario diario', 'Artikel, être / avoir & Grundwortschatz', 'Tanımlıklar, Être / Avoir ve Günlük Kelimeler'),
      m('Café Dialogues, Verbs & Workplace French', 'محادثات المقهى والسفر والفرنسية المهنية', 'Dialogues au café, verbes et français pro', 'Diálogos en café, verbos y francés laboral', 'Café-Dialoge, Verben & Berufsfranzösisch', 'Kafe Diyalogları, Fiiller ve İş Fransızcası'),
    ],
    moduleSummaries: [
      m('Pronounce French letters, silent endings, é/è/ê/ç accents, and nasal vowels cleanly.', 'إتقان نطق الحروف الفرنسية والعلامات الصوتية (é, è, ç) والحروف الصامتة نهاية الكلمة.', 'Maîtrisez l’alphabet, les lettres muettes, les accents (é, è, ç) et les sons nasals.', 'Pronuncia letras francesas, finales mudas, acentos (é, è, ç) y vocales nasales.', 'Lerne Aussprache, stumme Endungen, Akzente (é, è, ç) und Nasallaute sicher.', 'Fransız harflerini, okunmayan son harfleri ve é/è/ê/ç aksanlarını doğru seslendir.'),
      m('Choose le/la/un/une confidently and conjugate être and avoir in everyday statements.', 'التمييز بين المذكر والمؤنث (le/la وun/une) وتصريف فعلَي être وavoir في جمل يومية.', 'Accordez le/la/un/une et conjuguez être et avoir avec aisance.', 'Domina le/la/un/une y conjuga être y avoir en frases cotidianas.', 'Wähle le/la/un/une sicher und konjugiere être sowie avoir im Alltag.', 'le/la/un/une ayrımını yap ve être ile avoir fiillerini günlük cümlelerde çekimle.'),
      m('Order politely with "Je voudrais...", ask directions, and write crisp workplace messages.', 'طلب المشروبات والسؤال عن الاتجاهات بـ "Je voudrais..." وكتابة رسائل عمل فرنسية واضحة.', 'Commandez avec « Je voudrais... », demandez votre route et rédigez des e-mails pro.', 'Pide con "Je voudrais...", pregunta direcciones y redacta mensajes laborales.', 'Bestelle höflich mit „Je voudrais...“, frage nach dem Weg und schreibe Berufs-Updates.', '"Je voudrais..." ile sipariş ver, yol sor ve net iş mesajları yaz.'),
    ],
    lessons: [
      {
        topicKey: 'fr-alphabet-accents',
        sessionCount: 8,
        title: m('Alphabet, Accents (é / è / ç) & Silent Endings', 'الحروف الفرنسية واللكنات (é / è / ç) والحروف الصامتة', 'Alphabet, accents (é / è / ç) et finales muettes', 'Alfabeto, acentos (é / è / ç) y letras mudas', 'Alphabet, Akzente (é / è / ç) & stumme Endungen', 'Alfabe, Aksanlar (é / è / ç) ve Sessiz Sonlar'),
        objective: m('Read French letters, distinguish é vs è and ç, and avoid pronouncing silent final -s/-t/-e.', 'قراءة الحروف الفرنسية والتمييز بين é وè وç وتجنّب نطق الحروف الصامتة في آخر الكلمة.', 'Lire les lettres, distinguer é/è/ç et ne pas prononcer les finales muettes (-s, -t, -e).', 'Leer letras francesas, distinguir é/è/ç y respetar consonantes finales mudas.', 'Buchstaben lesen, é/è/ç unterscheiden und stumme Endbuchstaben weglassen.', 'Fransızca harfleri oku, é/è/ç farkını kavra ve sessiz son harfleri okuma.'),
        conceptSummary: m('In French, é sounds closed (/e/ like café), è opens (/ɛ/ like mère), ç sounds like /s/ (garçon), and most final s/t/e are silent.', 'في الفرنسية: é صوته حاد كـ café، وè مفتوح كـ mère، وç يُنطق س مثل français، وغالباً لا ننطق آخر حرف s أو t.', 'é se prononce fermé (café), è ouvert (mère), ç vaut « s » (français), et les -s/-t finaux sont souvent muets.', 'é suena cerrado (café), è abierto (mère), ç suena /s/ (français), y s/t finales suelen ser mudas.', 'é klingt geschlossen (café), è offen (mère), ç wie „s“ (français); finales s/t bleibt meist stumm.', 'é kapalı (café), è açık (mère), ç /s/ gibi (français) okunur; sondaki s/t genelde okunmaz.'),
        sessionOutline: arr(
          ['Why French Spelling Looks Different From Sound', 'A–Z French Alphabet Sounds', 'The 4 Key Marks: é, è, ê, ç', 'Silent Final Letters (s, t, d, x)', 'Nasal Vowels Intro (on / an / in)', 'Over-Pronouncing Endings vs Smooth Flow', 'Word Reading Lab (Café, Français, Chat)', 'Pronunciation Recap'],
          ['لماذا يختلف الرسم الفرنسي عن النطق أحياناً؟', 'نطق الحروف الفرنسية A–Z', 'علامات النطق الأربع: é, è, ê, ç', 'الحروف الصامتة في نهاية الكلمة (s, t, d)', 'مقدمة للأصوات الأنفية (on / an / in)', 'أخطاء نطق نهاية الكلمات', 'تطبيق قراءة كلمات (Café, Français, Chat)', 'خلاصة الصوتيات الفرنسية'],
          ['Graphie vs phonétique', 'Alphabet français A–Z', 'Les accents é, è, ê, ç', 'Consonnes finales muettes', 'Voyelles nasales (on/an/in)', 'Pièges de prononciation', 'Atelier de lecture (Café, Chat)', 'Bilan phonétique'],
          ['Escritura vs sonido', 'Alfabeto francés A–Z', 'Los signos é, è, ê, ç', 'Letras mudas finales', 'Vocales nasales (on/an/in)', 'Errores al pronunciar finales', 'Práctica (Café, Français, Chat)', 'Resumen sonoro'],
          ['Schriftbild vs Aussprache', 'Französisches Alphabet A–Z', 'Akzente é, è, ê, ç', 'Stumme Endkonsonanten', 'Nasalvokale (on/an/in)', 'Typische Aussprachefehler', 'Wortlabor (Café, Chat)', 'Laut-Check'],
          ['Yazım ve okunuş farkı', 'Fransızca Alfabe A–Z', '4 Temel İşaret: é, è, ê, ç', 'Okunmayan son harfler', 'Geniz ünlüleri (on/an/in)', 'Son harf telaffuz hataları', 'Kelime okuma (Café, Chat)', 'Ses özeti']
        ),
        visualExample: 'Café (ka-fé) · Français (fran-sè) · Un chat (un sha — silent t!)',
        exerciseTitle: m('Mark Silent Letters & Accents', 'تحديد الحروف الصامتة وعلامات النطق', 'Repérer lettres muettes et accents', 'Identifica letras mudas y acentos', 'Stumme Buchstaben & Akzente markieren', 'Sessiz Harfleri ve Aksanları İşaretle'),
        exercisePrompt: m('Explain how to pronounce "café", "garçon", and "petit", pointing out which final letters stay silent.', 'اشرح طريقة نطق الكلمات: café وgarçon وpetit وحدّد الحروف التي لا تُنطق في آخرها.', 'Expliquez la prononciation de café, garçon et petit en indiquant les lettres muettes.', 'Explica cómo se pronuncian café, garçon y petit señalando las letras mudas.', 'Erkläre die Aussprache von café, garçon und petit samt stummen Endbuchstaben.', 'café, garçon ve petit kelimelerinin okunuşunu ve sessiz harflerini açıkla.'),
        exerciseSteps: arr(
          ['Describe the accent sound in café & garçon', 'Identify the silent letter in petit', 'Write one short French greeting'],
          ['اشرح نطق é في café وç في garçon', 'حدّد الحرف الصامت في petit', 'اكتب تحية فرنسية قصيرة'],
          ['Expliquer é (café) et ç (garçon)', 'Repérer le t muet de petit', 'Écrire une salutation'],
          ['Explica é y ç', 'Señala la t muda en petit', 'Escribe un saludo breve'],
          ['é und ç erklären', 'Stummes t in petit nennen', 'Kurzen Gruß schreiben'],
          ['é ve ç sesini açıkla', 'petit sonundaki sessiz t harfini belirt', 'Kısa bir selamlaşma yaz']
        ),
        exerciseHint: m('The cedilla under ç changes a hard /k/ sound before a/o/u into soft /s/.', 'العلامة تحت حرف ç تجعله يُنطق "س" بدلاً من "ك" في مثل garçon.', 'La cédille sous ç donne le son « s » devant a/o/u.', 'La cedilla ç suaviza el sonido a /s/.', 'Die Cedille macht aus c vor a/o/u ein weiches „s“.', 'ç altındaki çengel c harfini yumuşatarak /s/ gibi okutur.'),
        quizQuestion: m('How does "ç" sound in the word "français"?', 'كيف يُنطق حرف "ç" في كلمة "français"؟', 'Quel son produit « ç » dans « français » ?', '¿Cómo suena "ç" en "français"?', 'Wie klingt „ç“ im Wort „français“?', '"français" kelimesindeki "ç" harfi nasıl okunur?'),
        quizOptions: arr(
          ['Soft /s/ sound', 'Hard /k/ sound', 'Always silent', 'Like English /sh/'],
          ['صوت السين /s/ ناعم', 'صوت الكاف /k/', 'صامت تماماً', 'مثل ش /sh/'],
          ['Son /s/ doux', 'Son /k/ dur', 'Toujours muet', 'Son /ch/'],
          ['Sonido suave /s/', 'Sonido fuerte /k/', 'Siempre mudo', 'Como /sh/'],
          ['Weicher /s/-Laut', 'Harter /k/-Laut', 'Immer stumm', 'Wie /sch/'],
          ['Yumuşak /s/ sesi', 'Sert /k/ sesi', 'Her zaman sessiz', '/ş/ gibi']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('The cedilla (ç) always turns c into an /s/ sound before a, o, u.', 'تُغيّر العلامة تحت الحرف صوت c إلى /s/ مثل كلمة français.', 'La cédille donne toujours le son /s/.', 'La cedilla produce siempre el sonido /s/.', 'Die Cedille erzeugt immer einen /s/-Laut.', 'ç işareti c harfine her zaman /s/ sesi verir.'),
      },
      {
        topicKey: 'fr-articles-nouns',
        sessionCount: 7,
        title: m('Articles (le / la / un / une) & First Nouns', 'أدوات المعرفة والنكرة (le / la / un / une) والأسماء', 'Articles (le / la / un / une) et premiers noms', 'Artículos (le / la / un / une) y sustantivos', 'Artikel (le / la / un / une) & erste Nomen', 'Tanımlıklar (le / la / un / une) ve İlk İsimler'),
        objective: m('Pair masculine/feminine nouns with le/la/l’ and un/une accurately.', 'تحديد جنس الاسم في الفرنسية واختيار الأداة الصحيحة le أو la أو l’ أو un أو une.', 'Associer noms masculins et féminins avec le/la/l’ et un/une.', 'Emparejar sustantivos masculinos y femeninos con le/la/l’ y un/une.', 'Maskuline und feminine Nomen sicher mit le/la/l’ und un/une verbinden.', 'Eril ve dişil isimleri le/la/l’ ve un/une ile doğru eşleştir.'),
        conceptSummary: m('Masculine nouns take un / le (un livre, le café); feminine take une / la (une pomme, la maison). Before vowels, le/la shorten to l’ (l’école).', 'للمذكر نستخدم un وle (le livre)، وللمؤنث une وla (la pomme). وأمام الحرف المتحرك تصبح l’ مثل l’école.', 'Masculin : un / le ; féminin : une / la ; devant voyelle : l’ (l’école, l’hôtel).', 'Masculino: un / le; femenino: une / la; ante vocal: l’ (l’école).', 'Maskulin: un / le; Feminin: une / la; vor Vokal: l’ (l’école).', 'Eril: un / le; dişil: une / la; sesli harften önce l’ (l’école) olur.'),
        sessionOutline: arr(
          ['Why Every French Noun Has Gender', 'Definite: le, la, l’, les', 'Indefinite: un, une, des', 'Visual Word Pairs (Un lapin / Une pomme)', 'Elision Rule (l’ami, l’eau)', 'Common Gender Traps', 'Quick Article Matching'],
          ['لماذا لكل اسم جنس في الفرنسية؟', 'أدوات التعريف: le, la, l’, les', 'أدوات النكرة: un, une, des', 'كلمات مصوّرة (un lapin / une pomme)', 'قاعدة الاختصار l’ قبل المتحرك', 'فخوخ شائعة في المذكر والمؤنث', 'تطبيق مطابقة الأدوات'],
          ['Genre des noms', 'Définis : le, la, l’, les', 'Indéfinis : un, une, des', 'Mots illustrés (lapin / pomme)', 'Élision l’ devant voyelle', 'Pièges classiques', 'Exercices d’articles'],
          ['Género de sustantivos', 'Definidos: le, la, l’, les', 'Indefinidos: un, une, des', 'Vocabulario visual', 'Regla de elisión l’', 'Trampas frecuentes', 'Práctica de artículos'],
          ['Genus französischer Nomen', 'Bestimmte Artikel le/la/l’/les', 'Unbestimmte Artikel un/une/des', 'Bildvokabeln', 'Elision mit l’', 'Häufige Artikel-Fehler', 'Artikel-Training'],
          ['Fransızcada isim cinsiyeti', 'Belirli tanımlıklar le, la, l’, les', 'Belirsiz tanımlıklar un, une, des', 'Görsel kelimeler', 'Sesli önünde l’ kuralı', 'Yaygın cinsiyet hataları', 'Tanımlık eşleştirme']
        ),
        visualExample: 'Un livre (a book) · Une table (a table) · L’eau (the water)',
        exerciseTitle: m('Sort 4 French Everyday Nouns', 'تصنيف 4 أسماء فرنسية مع أدواتها', 'Classer 4 noms français avec leur article', 'Clasifica 4 sustantivos con su artículo', '4 Nomen mit Artikel zuordnen', '4 Fransızca İsmi Tanımlığıyla Eşle'),
        exercisePrompt: m('Write two masculine phrases with "le/un" and two feminine phrases with "la/une" (or l’ before a vowel).', 'اكتب اسمين مذكرين بأداة le/un واسمين مؤنثين بأداة la/une (أو l’ قبل المتحرك).', 'Écrivez deux groupes masculins (le/un) et deux féminins (la/une ou l’).', 'Escribe dos frases masculinas (le/un) y dos femeninas (la/une o l’).', 'Schreibe zwei maskuline (le/un) und zwei feminine Phrasen (la/une oder l’).', 'le/un ile iki eril, la/une (veya l’) ile iki dişil tamlama yaz.'),
        exerciseSteps: arr(
          ['Write 2 masculine nouns + articles', 'Write 2 feminine nouns + articles', 'Note one example using l’'],
          ['اكتب اسمين مذكرين مع الأداة', 'اكتب اسمين مؤنثين مع الأداة', 'أضف مثالاً يستخدم l’'],
          ['2 noms masculins + article', '2 noms féminins + article', '1 exemple avec l’'],
          ['2 nombres masculinos + artículo', '2 nombres femeninos + artículo', '1 ejemplo con l’'],
          ['2 maskuline Nomen + Artikel', '2 feminine Nomen + Artikel', '1 Beispiel mit l’'],
          ['2 eril isim + tanımlık', '2 dişil isim + tanımlık', 'l’ kullanan 1 örnek ekle']
        ),
        exerciseHint: m('Words ending in -tion or -té (la solution, la liberté) are almost always feminine!', 'الكلمات المنتهية بـ -tion غالباً مؤنثة مثل la solution.', 'Les mots en -tion sont presque toujours féminins.', 'Las palabras en -tion suelen ser femeninas.', 'Wörter auf -tion sind fast immer feminin.', '-tion ile biten kelimeler neredeyse her zaman dişildir.'),
        quizQuestion: m('Which form correctly says "the school" (école starts with a vowel)?', 'أي صيغة صحيحة لكلمة «المدرسة» (école تبدأ بحرف متحرك)؟', 'Quelle forme signifie correctement « l’école » ?', '¿Cuál es la forma correcta para "la escuela" (école)?', 'Welche Form für „die Schule“ (école) ist korrekt?', '"Okul" (école) kelimesi için doğru tanımlık hangisidir?'),
        quizOptions: arr(
          ['l’école', 'le école', 'la école', 'un école'],
          ['l’école', 'le école', 'la école', 'un école'],
          ['l’école', 'le école', 'la école', 'un école'],
          ['l’école', 'le école', 'la école', 'un école'],
          ['l’école', 'le école', 'la école', 'un école'],
          ['l’école', 'le école', 'la école', 'un école']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('Before a vowel or silent h, "le" and "la" contract into "l’".', 'أمام الحرف المتحرك تتحول la أو le إلى l’ مثل l’école.', 'Devant une voyelle, la devient l’ : l’école.', 'Ante vocal, la/le se contrae a l’: l’école.', 'Vor Vokal wird la/le zu l’ gekürzt.', 'Sesli harften önce le/la kısalıp l’ olur.'),
      },
      {
        topicKey: 'fr-etre-avoir',
        sessionCount: 7,
        title: m('Greetings & Core Verbs: Être & Avoir', 'التحيات وتصريف الفعلين الأساسيين: Être و Avoir', 'Salutations, Être et Avoir', 'Saludos y verbos Être y Avoir', 'Begrüßungen, Être & Avoir', 'Selamlaşma ve Temel Fiiller: Être ve Avoir'),
        objective: m('Greet naturally with Bonjour / Merci and use Je suis (I am) and J’ai (I have).', 'الترحيب بـ Bonjour واستخدام «Je suis» (أنا أكون) و«J’ai» (أنا أملك) في مواقف يومية.', 'Saluer avec Bonjour et conjuguer être (Je suis) et avoir (J’ai).', 'Saludar con Bonjour y usar Je suis y J’ai con soltura.', 'Mit Bonjour grüßen und Je suis sowie J’ai korrekt anwenden.', 'Bonjour ile selamlaş, Je suis (benim) ve J’ai (var) kalıplarını kullan.'),
        conceptSummary: m('Être (je suis, tu es, il/elle est) expresses identity or mood. Avoir (j’ai, tu as, il/elle a) expresses age, possession, and hunger ("J’ai faim").', 'فعل être (je suis) يعبّر عن الهوية والحال، وفعل avoir (j’ai) يعبّر عن الملكية والعمر وحتى الجوع (J’ai faim).', 'Être (je suis, tu es) dit qui on est ; Avoir (j’ai, tu as) dit ce qu’on possède ou son âge.', 'Être (je suis) expresa identidad; Avoir (j’ai) expresa posesión, edad o sensación.', 'Être (je suis) beschreibt Identität/Zustand, Avoir (j’ai) Besitz und Alter.', 'Être kimlik/durum bildirir (je suis); Avoir sahiplik ve yaş bildirir (j’ai).'),
        sessionOutline: arr(
          ['Why Être & Avoir Unlock 50% of Daily Speech', 'Être Table (je suis, tu es, il est...)', 'Avoir Table (j’ai, tu as, il a...)', 'Greeting & Introducing Yourself', 'Age & Hunger Use Avoir (not Être!)', 'English Translation Trap (I am 20 vs J’ai 20 ans)', 'Build Your Intro Lines'],
          ['لماذا يشكّل être وavoir نصف الحديث اليومي؟', 'تصريف être في الحاضر', 'تصريف avoir في الحاضر', 'التعريف بالاسم والجنسية', 'لماذا نستخدم avoir للعمر والجوع؟', 'خطأ شائع: ترجمة "أنا عمري" بـ je suis بدل j’ai', 'صياغة جمل تعارف كاملة'],
          ['Rôle clé d’être et avoir', 'Tableau être au présent', 'Tableau avoir au présent', 'Se présenter poliment', 'Âge et faim avec avoir', 'Piège « J’ai 20 ans »', 'Mise en pratique'],
          ['Por qué être y avoir son vitales', 'Tabla de être', 'Tabla de avoir', 'Presentación básica', 'Edad y hambre con avoir', 'Error común: edad con être', 'Práctica personal'],
          ['Warum être & avoir zentral sind', 'Être im Präsens', 'Avoir im Präsens', 'Sich vorstellen', 'Alter & Hunger mit avoir', 'Fehlerfalle „J’ai 20 ans“', 'Eigene Sätze bilden'],
          ['Être ve Avoir neden temel?', 'Être şimdiki zaman tablosu', 'Avoir şimdiki zaman tablosu', 'Kendini tanıtma', 'Yaş ve açlıkta Avoir kuralı', 'Hata tuzağı: J’ai 20 ans', 'Tanıtım cümleleri yazma']
        ),
        visualExample: 'Bonjour ! Je suis Nadia et j’ai vingt ans. J’ai un livre.',
        exerciseTitle: m('Introduce Yourself with Je suis & J’ai', 'التعريف بالنفس باستخدام Je suis و J’ai', 'Se présenter avec Je suis et J’ai', 'Preséntate con Je suis y J’ai', 'Vorstellung mit Je suis & J’ai', 'Je suis ve J’ai ile Kendini Tanıt'),
        exercisePrompt: m('Write one sentence with "Je suis..." (name or profession) and one with "J’ai..." (item, pet, or age).', 'اكتب جملة فرنسية تبدأ بـ «Je suis...» (اسمك أو صفتك) وأخرى بـ «J’ai...» (شيء تملكه أو عمرك).', 'Écrivez une phrase avec « Je suis... » et une autre avec « J’ai... ».', 'Escribe una frase con "Je suis..." y otra con "J’ai...".', 'Schreibe je einen Satz mit „Je suis...“ und „J’ai...“.', '"Je suis..." ile bir ve "J’ai..." ile bir Fransızca cümle yaz.'),
        exerciseSteps: arr(
          ['Greet with Bonjour', 'Write a Je suis sentence', 'Write a J’ai sentence'],
          ['ابدأ بتحية Bonjour', 'أضف جملة Je suis...', 'أضف جملة J’ai...'],
          ['Commencer par Bonjour', 'Phrase avec Je suis', 'Phrase avec J’ai'],
          ['Saluda con Bonjour', 'Frase con Je suis', 'Frase con J’ai'],
          ['Mit Bonjour grüßen', 'Satz mit Je suis', 'Satz mit J’ai'],
          ['Bonjour ile selam ver', 'Je suis cümlesi yaz', 'J’ai cümlesi ekle']
        ),
        exerciseHint: m('Never forget the apostrophe in J’ai (Je + ai).', 'نختصر je ai إلى J’ai بالفاصلة العليا.', 'Toujours contracter je + ai en « J’ai ».', 'Contrae siempre je + ai en "J’ai".', '„je ai“ wird immer zu „J’ai“ zusammengezogen.', '"je ai" birleşince her zaman "J’ai" olur.'),
        quizQuestion: m('How do you say "I am hungry" naturally in French?', 'كيف تعبّر عن «أنا جائع» بشكل صحيح بالفرنسية؟', 'Comment dit-on « j’ai faim » ?', '¿Cómo se dice "tengo hambre" en francés?', 'Wie sagt man „Ich habe Hunger“ auf Französisch?', 'Fransızcada "Açım" doğal olarak nasıl söylenir?'),
        quizOptions: arr(
          ['J’ai faim', 'Je suis faim', 'Tu as faim', 'Il est faim'],
          ['J’ai faim', 'Je suis faim', 'Tu as faim', 'Il est faim'],
          ['J’ai faim', 'Je suis faim', 'Tu as faim', 'Il est faim'],
          ['J’ai faim', 'Je suis faim', 'Tu as faim', 'Il est faim'],
          ['J’ai faim', 'Je suis faim', 'Tu as faim', 'Il est faim'],
          ['J’ai faim', 'Je suis faim', 'Tu as faim', 'Il est faim']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('French uses avoir (J’ai) for age, hunger (faim), and thirst (soif).', 'الفرنسية تستعمل فعل الملكية avoir مع الجوع والعطش والعمر: J’ai faim.', 'En français on utilise « avoir » : j’ai faim, j’ai soif.', 'El francés usa "avoir": J’ai faim.', 'Französisch verwendet „avoir“: J’ai faim.', 'Fransızcada açlık, susuzluk ve yaş için avoir (J’ai) kullanılır.'),
      },
      {
        topicKey: 'fr-er-verbs',
        sessionCount: 7,
        title: m('Numbers, Days & Regular -er Verbs (Parler)', 'الأرقام والأيام وتصريف أفعال -er مثل Parler', 'Nombres, jours et verbes en -er (Parler)', 'Números, días y verbos regulares -er', 'Zahlen, Tage & Verben auf -er (Parler)', 'Sayılar, Günler ve -er Fiilleri (Parler)'),
        objective: m('Count 1–20, name days of the week, and conjugate regular -er verbs cleanly.', 'العد من 1 إلى 20 ومعرفة أيام الأسبوع وتصريف أفعال المجموعة الأولى (-er) مثل parler وtravailler.', 'Compter jusqu’à 20, nommer les jours et conjuguer les verbes en -er.', 'Contar 1–20, nombrar los días y conjugar verbos regulares en -er.', 'Bis 20 zählen, Wochentage nennen und -er-Verben richtig beugen.', '1–20 say, gün adlarını öğren ve düzenli -er fiillerini çekimle.'),
        conceptSummary: m('Drop -er from parler -> stem parl-. Add -e, -es, -e, -ons, -ez, -ent. Bonus: je parle, tu parles, il parle, ils parlent all sound identical!', 'للتصريف نحذف -er ونضيف النهايات (-e, -es, -e, -ons, -ez, -ent). الجميل أن النطق في المفرد والجمع الغائب متطابق: parl.', 'On retire -er (parl-) et on ajoute -e, -es, -e, -ons, -ez, -ent.', 'Quita -er (parl-) y añade -e, -es, -e, -ons, -ez, -ent.', 'Stamm parl- + Endungen -e, -es, -e, -ons, -ez, -ent.', '-er atılır, gövdeye -e, -es, -e, -ons, -ez, -ent eklenir.'),
        sessionOutline: arr(
          ['Why -er Verbs Cover Most French Actions', 'The 6 Present Endings (-e, -es, -e, -ons, -ez, -ent)', 'Silent Ending Secret', 'Numbers 1–20 & Days of the Week', 'Polite Negation (ne ... pas)', 'Common Mistake: Pronouncing "-ent"', 'Conjugate & Use in Daily Life'],
          ['أهمية أفعال المجموعة الأولى -er', 'النهايات الست في الحاضر (-e, -es, -e, -ons, -ez, -ent)', 'سر النهاية الصامتة في النطق', 'الأرقام 1–20 وأيام الأسبوع', 'تكوين النفي بـ ne ... pas', 'خطأ نطق -ent مع الجمع ils', 'تطبيق جملة مثبتة وأخرى منفية'],
          ['Pourquoi les verbes en -er dominent', 'Les 6 terminaisons du présent', 'Le secret des terminaisons muettes', 'Nombres 1–20 et jours', 'La négation ne ... pas', 'Ne pas prononcer « -ent »', 'Mise en pratique'],
          ['Importancia de verbos -er', 'Las 6 terminaciones', 'El secreto de la pronunciación', 'Números y días', 'Negación ne ... pas', 'Error al pronunciar "-ent"', 'Oraciones prácticas'],
          ['Warum -er-Verben so häufig sind', 'Die 6 Präsens-Endungen', 'Stumme Endungen richtig sprechen', 'Zahlen 1–20 & Wochentage', 'Verneinung mit ne ... pas', 'Endung „-ent“ nicht sprechen', 'Übungssätze'],
          ['-er fiillerinin yaygınlığı', '6 Şimdiki zaman eki', 'Okunmayan ek sırrı', '1–20 Sayılar ve Günler', 'ne ... pas olumsuzu', '"-ent" ekini okuma hatası', 'Günlük cümle pratiği']
        ),
        visualExample: 'Je parle français · Nous travaillons lundi · Je ne parle pas vite.',
        exerciseTitle: m('Use an -er Verb in Positive & Negative', 'استخدام فعل -er في الإثبات والنفي', 'Utiliser un verbe en -er au positif et négatif', 'Usa un verbo -er en positivo y negativo', '-er-Verb positiv & negativ anwenden', '-er Fiilini Olumlu ve Olumsuz Kullan'),
        exercisePrompt: m('Write two French sentences using parler or travailler: one positive (Je ...) and one negative (Je ne ... pas).', 'اكتب جملتين بفعل parler أو travailler: جملة مثبتة وأخرى منفية بـ ne ... pas.', 'Écrivez deux phrases avec parler ou travailler : une affirmative et une négative (ne... pas).', 'Escribe dos frases con parler o travailler: una afirmativa y otra con ne... pas.', 'Schreibe zwei Sätze mit parler/travailler: einen positiven und einen mit ne... pas.', 'parler veya travailler ile biri olumlu biri ne ... pas olumsuz iki cümle yaz.'),
        exerciseSteps: arr(
          ['Conjugate the verb with Je or Nous', 'Add a day of the week', 'Wrap the verb with ne ... pas for negation'],
          ['صرّف الفعل مع Je أو Nous', 'أضف يوماً من أيام الأسبوع', 'ضع الفعل بين ne و pas للنفي'],
          ['Conjuguer avec Je ou Nous', 'Ajouter un jour', 'Encadrer avec ne ... pas'],
          ['Conjuga con Je o Nous', 'Añade un día', 'Rodea el verbo con ne ... pas'],
          ['Mit Je oder Nous beugen', 'Wochentag ergänzen', 'Verb mit ne ... pas verneinen'],
          ['Je veya Nous ile çekimle', 'Bir gün adı ekle', 'Fiili ne ... pas içine al']
        ),
        exerciseHint: m('Example: Je travaille lundi / Je ne travaille pas dimanche.', 'مثال: Je travaille lundi و Je ne travaille pas dimanche.', 'Exemple : Je travaille lundi / Je ne travaille pas dimanche.', 'Ejemplo: Je parle français / Je ne parle pas vite.', 'Beispiel: Je travaille lundi / Je ne travaille pas dimanche.', 'Örnek: Je travaille lundi / Je ne travaille pas dimanche.'),
        quizQuestion: m('What is the correct ending for "Nous" with regular -er verbs?', 'ما النهاية الصحيحة مع الضمير "Nous" لأفعال -er؟', 'Quelle est la terminaison de « Nous » pour un verbe en -er ?', '¿Cuál es la terminación de "Nous" en verbos -er?', 'Welche Endung erhält „Nous“ bei regelmäßigen -er-Verben?', 'Düzenli -er fiillerinde "Nous" zamiri hangi eki alır?'),
        quizOptions: arr(
          ['-ons (Nous parlons)', '-ez (Nous parlez)', '-es (Nous parles)', '-ent (Nous parlent)'],
          ['-ons (Nous parlons)', '-ez (Nous parlez)', '-es (Nous parles)', '-ent (Nous parlent)'],
          ['-ons (Nous parlons)', '-ez (Nous parlez)', '-es (Nous parles)', '-ent (Nous parlent)'],
          ['-ons (Nous parlons)', '-ez (Nous parlez)', '-es (Nous parles)', '-ent (Nous parlent)'],
          ['-ons (Nous parlons)', '-ez (Nous parlez)', '-es (Nous parles)', '-ent (Nous parlent)'],
          ['-ons (Nous parlons)', '-ez (Nous parlez)', '-es (Nous parles)', '-ent (Nous parlent)']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"Nous" always takes -ons in present tense (nous parlons, nous travaillons).', 'الضمير Nous يأخذ دائماً النهاية -ons في المضارع.', '« Nous » prend toujours -ons au présent.', '"Nous" siempre lleva -ons en presente.', '„Nous“ endet im Präsens auf -ons.', '"Nous" şimdiki zamanda her zaman -ons eki alır.'),
      },
      {
        topicKey: 'fr-cafe-travel',
        sessionCount: 7,
        title: m('Café & Travel Dialogues ("Je voudrais...")', 'حوارات المقهى والسفر («Je voudrais...»)', 'Dialogues au café et voyage (« Je voudrais... »)', 'Diálogos en café y viajes ("Je voudrais...")', 'Café- & Reisedialoge („Je voudrais...“)', 'Kafe ve Seyahat Diyalogları ("Je voudrais...")'),
        objective: m('Order food, ask "Où est... ?", and ask "C’est combien ?" politely in France.', 'طلب الطعام والشراب بأدب باستخدام «Je voudrais...» والسؤال عن المكان «Où est...» والسعر.', 'Commander avec « Je voudrais... », demander le chemin et le prix.', 'Pedir comida, preguntar "Où est... ?" y "C’est combien ?" con cortesía.', 'Mit „Je voudrais...“ bestellen sowie nach Ort („Où est...“) und Preis fragen.', '"Je voudrais..." ile sipariş ver, "Où est..." ve "C’est combien ?" sor.'),
        conceptSummary: m('"Je voudrais..." (I would like) replaces blunt "Je veux" (I want). Combine with "s’il vous plaît" and "Excusez-moi, où est... ?".', 'صيغة «Je voudrais» أكثر تهذيباً من «Je veux»، ومع «s’il vous plaît» تصبح محادثتك راقية في المقهى والسفر.', '« Je voudrais... » est poli et naturel ; ajoutez « s’il vous plaît » et « Excusez-moi ».', '"Je voudrais..." es mucho más cortés que "Je veux". Añade "s’il vous plaît".', '„Je voudrais...“ klingt deutlich höflicher als „Je veux“. Ergänze „s’il vous plaît“.', '"Je voudrais..." kaba "Je veux" yerine kibar istek bildirir; "s’il vous plaît" ile tamamla.'),
        sessionOutline: arr(
          ['Why Politeness Opens Doors in French', 'Polite Order Formula: Je voudrais...', 'Asking Prices (C’est combien ?)', 'Asking Directions (Où est la gare ?)', 'Full Parisian Bakery Dialogue', 'Blunt Command vs Polite French', 'Dialogue Roleplay'],
          ['أثر التحية والأدب في الحوار الفرنسي', 'الطلب بأسلوب مهذب: Je voudrais...', 'السؤال عن السعر: C’est combien ?', 'السؤال عن المحطة والمكان: Où est... ?', 'حوار متكامل داخل مخبز أو مقهى', 'الفرق بين الأمر المباشر والطلب المهذب', 'تطبيق حوار سفر ومقهى'],
          ['L’importance de « Bonjour »', 'Formule « Je voudrais... »', 'Demander le prix', 'Demander son chemin', 'Dialogue en boulangerie', 'Sec vs poli', 'Mise en scène'],
          ['Cortesía al entrar en una tienda', 'Fórmula "Je voudrais..."', 'Preguntar precios', 'Pedir direcciones', 'Diálogo completo en panadería', 'Tono seco vs cortés', 'Práctica de diálogo'],
          ['Höflichkeit beim Eintreten', 'Bestellen mit „Je voudrais...“', 'Nach dem Preis fragen', 'Nach dem Weg fragen', 'Bäckerei-Dialog', 'Direkt vs höflich', 'Rollenspiel'],
          ['Fransızcada kibar girişin önemi', '"Je voudrais..." kalıbı', 'Fiyat sorma (C’est combien ?)', 'Yön sorma (Où est... ?)', 'Fırın/kafe diyaloğu', 'Sert vs Kibar üslup', 'Diyalog pratiği']
        ),
        visualExample: 'Bonjour ! Je voudrais un croissant et un café, s’il vous plaît. C’est combien ?',
        exerciseTitle: m('Write a 4-Line Bakery & Direction Dialogue', 'حوار مخبز وسؤال عن الاتجاه', 'Dialogue boulangerie et itinéraire', 'Diálogo de panadería y dirección', 'Bäckerei- & Wegdialog schreiben', 'Fırın ve Yol Sorma Diyaloğu Yaz'),
        exercisePrompt: m('Write a polite French exchange greeting the staff, ordering one item with "Je voudrais", and asking the price.', 'اكتب حواراً فرنسياً لطيفاً من 3–4 أسطر: تحية Bonjour، طلب باستخدام Je voudrais، والسؤال عن السعر.', 'Rédigez 3–4 répliques polies : Bonjour, commande avec « Je voudrais », et question sur le prix.', 'Escribe 3–4 líneas saludando, pidiendo con "Je voudrais" y preguntando el precio.', 'Schreibe 3–4 höfliche Zeilen mit Bonjour, „Je voudrais“ und der Preisfrage.', 'Bonjour ile başlayan, "Je voudrais" ile sipariş veren ve fiyat soran 3–4 satır yaz.'),
        exerciseSteps: arr(
          ['Start with Bonjour + s’il vous plaît', 'Use Je voudrais + item', 'Ask C’est combien ? and thank with Merci'],
          ['ابدأ بـ Bonjour وأضف s’il vous plaît', 'استعمل Je voudrais مع اسم الصنف', 'اسأل C’est combien ? واختم بـ Merci'],
          ['Bonjour + s’il vous plaît', 'Utiliser Je voudrais', 'Demander C’est combien ? et dire Merci'],
          ['Empieza con Bonjour + s’il vous plaît', 'Usa Je voudrais', 'Pregunta C’est combien ? y di Merci'],
          ['Bonjour + s’il vous plaît', 'Mit Je voudrais bestellen', 'C’est combien ? und Merci'],
          ['Bonjour + s’il vous plaît yaz', 'Je voudrais ile iste', 'C’est combien ? sor ve Merci de']
        ),
        exerciseHint: m('Always greet with "Bonjour" before asking any question in French shops.', 'في المتاجر الفرنسية يُستحسن البدء دائماً بـ Bonjour قبل الطلب.', 'En France, commencez toujours par « Bonjour ».', 'Empieza siempre con "Bonjour" antes de pedir.', 'Beginne in Geschäften immer zuerst mit „Bonjour“.', 'Mağazalarda söze her zaman önce "Bonjour" ile başla.'),
        quizQuestion: m('Which French phrase politely means "I would like a tea, please"?', 'أي عبارة فرنسية تعني بأدب «أود شاياً من فضلك»؟', 'Quelle phrase signifie poliment « Je voudrais un thé » ?', '¿Qué frase significa cortésmente "Quisiera un té, por favor"?', 'Wie bestellt man höflich „Ich hätte gern einen Tee, bitte“?', '"Bir çay alabilir miyim lütfen?" ifadesinin kibar Fransızcası nedir?'),
        quizOptions: arr(
          ['Je voudrais un thé, s’il vous plaît.', 'Je veux thé.', 'Donne un thé.', 'Thé merci non.'],
          ['Je voudrais un thé, s’il vous plaît.', 'Je veux thé.', 'Donne un thé.', 'Thé merci non.'],
          ['Je voudrais un thé, s’il vous plaît.', 'Je veux thé.', 'Donne un thé.', 'Thé merci non.'],
          ['Je voudrais un thé, s’il vous plaît.', 'Je veux thé.', 'Donne un thé.', 'Thé merci non.'],
          ['Je voudrais un thé, s’il vous plaît.', 'Je veux thé.', 'Donne un thé.', 'Thé merci non.'],
          ['Je voudrais un thé, s’il vous plaît.', 'Je veux thé.', 'Donne un thé.', 'Thé merci non.']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"Je voudrais..., s’il vous plaît" is the standard polite request across French-speaking places.', 'صيغة «Je voudrais..., s’il vous plaît» هي العبارة المهذبة القياسية.', '« Je voudrais..., s’il vous plaît » est la formule polie par excellence.', '"Je voudrais..., s’il vous plaît" es la fórmula cortés estándar.', '„Je voudrais..., s’il vous plaît“ ist die höfliche Standardform.', '"Je voudrais..., s’il vous plaît" standart kibar istek kalıbıdır.'),
      },
      {
        topicKey: 'fr-workplace-emails',
        sessionCount: 8,
        title: m('Workplace French: Polite Emails & Project Status', 'الفرنسية المهنية: رسائل البريد ومتابعة المشاريع', 'Français professionnel : E-mails et suivi de projet', 'Francés laboral: Correos y seguimiento', 'Berufsfranzösisch: E-Mails & Projektstatus', 'İş Fransızcası: Kibar E-postalar ve Proje Durumu'),
        objective: m('Write clear French workplace emails with professional greetings, clear status, and closing.', 'كتابة رسائل عمل فرنسية منظمة تتضمن افتتاحية مهنية، حالة العمل، وخاتمة رسمية مهذبة.', 'Rédiger un e-mail professionnel en français avec formule d’appel, statut clair et politesse.', 'Redactar correos laborales claros en francés con saludo, estado y despedida.', 'Klare französische Berufs-E-Mails mit Anrede, Status und Grußformel schreiben.', 'Fransızcada kibar hitap, net durum ve kapanış içeren iş e-postası yaz.'),
        conceptSummary: m('Open with "Bonjour [Nom]," state the point concisely ("Voici la mise à jour..."), and close cleanly with "Cordialement,". ', 'افتتح الرسالة بـ «Bonjour»، ثم اعرض التحديث بوضوح، واختم بـ «Cordialement» (مع أطيب التحيات).', 'Commencez par « Bonjour », annoncez « Voici la mise à jour... » et signez « Cordialement, ».', 'Abre con "Bonjour", resume "Voici la mise à jour..." y cierra con "Cordialement,".', 'Starte mit „Bonjour“, gib den Stand an („Voici la mise à jour...“) und schließe „Cordialement,“.', '"Bonjour" ile başla, güncellemeyi sun ("Voici la mise à jour...") ve "Cordialement," ile bitir.'),
        sessionOutline: arr(
          ['Formal vs Friendly Tone (Vous vs Tu)', 'Email Opening & Subject Patterns', 'Sharing Status (En cours / Terminé)', 'Making Polite Requests (Pourriez-vous...)', 'Overly Informal vs Professional Email', 'Clean Closings (Cordialement / Merci)', 'Drafting a Status Email', 'French Track Mastery Check'],
          ['الفرق بين صيغة الاحترام Vous و Tu', 'افتتاحية البريد والموضوع الواضح', 'توضيح حالة المهمة (قيد التنفيذ / مكتمل)', 'صياغة طلب مهذب بـ Pourriez-vous...', 'رسالة غير رسمية مقابل رسالة مهنية', 'خواتيم البريد (Cordialement / Bien à vous)', 'كتابة رسالة متابعة مشروع كاملة', 'مراجعة إتقان مسار الفرنسية'],
          ['Vouvoiement (Vous) vs Tutoiement (Tu)', 'Objet et ouverture', 'Donner l’avancement', 'Demander avec « Pourriez-vous... »', 'Familier vs Professionnel', 'Formules de politesse finales', 'Rédiger un e-mail complet', 'Bilan du parcours'],
          ['Tratamiento Vous vs Tu', 'Asunto y apertura', 'Informar progreso', 'Pedir con "Pourriez-vous..."', 'Informal vs Profesional', 'Cierres formales', 'Redacción guiada', 'Evaluación del nivel'],
          ['Siezen (Vous) vs Duzen (Tu)', 'Betreff & Anrede', 'Status melden', 'Höfliche Bitten (Pourriez-vous...)', 'Umgangssprachlich vs Profi', 'Grußformeln (Cordialement)', 'E-Mail verfassen', 'Abschluss-Check'],
          ['Resmi hitap (Vous vs Tu)', 'Konu ve giriş kalıpları', 'Durum bildirme (En cours / Terminé)', '"Pourriez-vous..." ile kibar rica', 'Samimi vs Profesyonel üslup', 'Kibar kapanış (Cordialement)', 'Durum e-postası yazma', 'Fransızca parkuru kontrolü']
        ),
        visualExample: 'Objet : Point projet · Bonjour Camille, la maquette est prête. Cordialement,',
        exerciseTitle: m('Compose a 4-Line French Status Email', 'كتابة رسالة عمل فرنسية من 4 أسطر', 'Rédiger un e-mail de statut de 4 lignes', 'Redacta un correo de estado de 4 líneas', '4-Zeilen-Status-E-Mail auf Französisch', '4 Satırlık Fransızca Durum E-postası Yaz'),
        exercisePrompt: m('Write a short professional email in French using Bonjour, one clear update (est prêt / en cours), and Cordialement.', 'اكتب رسالة بريد فرنسية قصيرة تتضمن Bonjour، وتحديثاً واضحاً (مثل est prêt أو en cours)، وخاتمة Cordialement.', 'Écrivez un court e-mail pro avec Bonjour, l’état du projet et Cordialement.', 'Escribe un correo breve con Bonjour, estado del proyecto y Cordialement.', 'Schreibe eine kurze E-Mail mit Bonjour, Projektstatus und Cordialement.', 'Bonjour, proje durumu ve Cordialement içeren kısa bir iş e-postası yaz.'),
        exerciseSteps: arr(
          ['Write Subject + "Bonjour [Name],"', 'Give status using "est prêt" or "est terminé"', 'Close politely with "Cordialement,"'],
          ['اكتب الموضوع و«Bonjour [الاسم]»', 'وضّح الحالة بعبارة «est prêt» أو «en cours»', 'اختم بـ «Cordialement»'],
          ['Objet + Bonjour', 'Indiquer l’avancement', 'Terminer par Cordialement'],
          ['Asunto + Bonjour', 'Dar estado del proyecto', 'Cerrar con Cordialement'],
          ['Betreff + Bonjour', 'Status angeben', 'Mit Cordialement schließen'],
          ['Konu + Bonjour yaz', 'Durumu belirt', 'Cordialement ile kapat']
        ),
        exerciseHint: m('Use "vous" in professional emails unless invited to use "tu".', 'استخدم ضمير الاحترام vous في رسائل العمل الأولى.', 'Privilégiez le vouvoiement « vous » au travail.', 'Usa "vous" en correos laborales formales.', 'Verwende im Beruf im Zweifel „vous“.', 'İş e-postalarında resmi "vous" formunu tercih et.'),
        quizQuestion: m('Which sign-off is standard for a polite French workplace email?', 'ما الخاتمة القياسية المهذبة لرسالة عمل بالفرنسية؟', 'Quelle formule termine poliment un e-mail professionnel ?', '¿Qué despedida es estándar en un correo laboral francés?', 'Welche Schlussformel passt zu einer französischen Geschäfts-E-Mail?', 'Fransızca iş e-postaları için standart kibar kapanış hangisidir?'),
        quizOptions: arr(
          ['Cordialement,', 'Salut toi !', 'Vite réponds.', 'Ciao maintenant'],
          ['Cordialement,', 'Salut toi !', 'Vite réponds.', 'Ciao maintenant'],
          ['Cordialement,', 'Salut toi !', 'Vite réponds.', 'Ciao maintenant'],
          ['Cordialement,', 'Salut toi !', 'Vite réponds.', 'Ciao maintenant'],
          ['Cordialement,', 'Salut toi !', 'Vite réponds.', 'Ciao maintenant'],
          ['Cordialement,', 'Salut toi !', 'Vite réponds.', 'Ciao maintenant']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"Cordialement," (Kind regards) is clear, respectful, and universal in business French.', 'عبارة Cordialement هي الخاتمة الاحترافية الأوسع استخداماً في الفرنسية.', '« Cordialement, » est la formule professionnelle standard.', '"Cordialement," es la despedida profesional estándar.', '„Cordialement,“ entspricht einem höflichen „Mit freundlichen Grüßen“.', '"Cordialement," iş Fransızcasında standart saygılı kapanıştır.'),
      },
    ],
  },

  'sub-lang-spanish': {
    moduleTitles: [
      m('Alphabet, Ñ / RR Sounds & Stress Accents', 'الأبجدية الإسبانية وصوت Ñ وRR وعلامات النبر', 'Alfabeto, sonidos Ñ / RR y tildes', 'Alfabeto español, ñ/rr y acentuación', 'Alphabet, Ñ/RR-Laute & Betonung', 'İspanyol Alfabesi, Ñ/RR Sesleri ve Vurgu'),
      m('Articles, Gender & Ser vs Estar', 'أدوات التعريف والجنس والفرق بين Ser و Estar', 'Artículos, género y Ser vs Estar', 'Artículos, género y Ser vs Estar', 'Artikel, Genus & Ser vs Estar', 'Tanımlıklar, Cinsiyet ve Ser / Estar Farkı'),
      m('Everyday Verbs, Dialogues & Workplace Spanish', 'الأفعال اليومية والمحادثات وإسبانية العمل', 'Verbes du quotidien, dialogues et espagnol pro', 'Verbos diarios, diálogos y español laboral', 'Alltagsverben, Dialoge & Berufsspanisch', 'Günlük Fiiller, Diyaloglar ve İş İspanyolcası'),
    ],
    moduleSummaries: [
      m('Read the Spanish alphabet phonetically—every vowel has one crisp consistent sound.', 'قراءة الحروف الإسبانية صوتياً بدقة، حيث يمتلك كل حرف متحرك صوتاً واحداً ثابتاً وواضحاً.', 'Lisez l’espagnol phonétiquement : chaque voyelle garde un son clair et régulier.', 'Domina la lectura fonética del español: cada vocal tiene un sonido único y claro.', 'Lerne das spanische Alphabet lautgetreu: Jeder Vokal hat exakt einen klaren Klang.', 'İspanyol alfabesini fonetik olarak oku; her ünlünün tek ve net bir sesi vardır.'),
      m('Master el/la/un/una and know instantly when to choose Ser vs Estar.', 'إتقان أدوات التعريف والتذكير والتأنيث ومعرفة متى نستخدم فعل الكينونة Ser أو Estar.', 'Maîtrisez el/la/un/una et distinguez clairement Ser d’Estar.', 'Domina el/la/un/une y distingue cuándo usar Ser frente a Estar.', 'Beherrsche el/la/un/una und unterscheide sicher zwischen Ser und Estar.', 'el/la/un/una ayrımını öğren ve Ser ile Estar farkını kavra.'),
      m('Handle greetings, café orders, travel questions, and concise Spanish workplace emails.', 'التعريف بالنفس والطلب في المقهى والسؤال في السفر وكتابة رسائل عمل إسبانية.', 'Gérez salutations, commandes au café, voyages et messages professionnels en espagnol.', 'Mantén saludos, pedidos en café, preguntas de viaje y correos profesionales.', 'Führe Begrüßungen, Café-Bestellungen, Reisedialoge und Berufskommunikation.', 'Selamlaşma, kafe siparişi, seyahat soruları ve net iş e-postaları yaz.'),
    ],
    lessons: [
      {
        topicKey: 'es-alphabet-phonetics',
        sessionCount: 8,
        title: m('Spanish Alphabet, 5 Pure Vowels & Ñ / LL / RR', 'الحروف الإسبانية والأصوات المتحركة الخمسة وحرف Ñ', 'Alphabet espagnol, 5 voyelles et Ñ / LL / RR', 'El alfabeto, las 5 vocales y Ñ / LL / RR', 'Spanisches Alphabet, 5 Vokale & Ñ / LL / RR', 'İspanyol Alfabesi, 5 Saf Ünlü ve Ñ / LL / RR'),
        objective: m('Pronounce Spanish vowels A, E, I, O, U consistently and read ñ, ll, j, h accurately.', 'نطق الحروف المتحركة الخمسة بثبات وإتقان قراءة الحروف الخاصة ñ وll وj وh الصامتة.', 'Prononcer les 5 voyelles pures A, E, I, O, U et maîtriser ñ, ll, j et le h muet.', 'Pronunciar las 5 vocales puras y dominar ñ, ll, j y la h muda.', 'Die 5 reinen Vokale sprechen und ñ, ll, j sowie das stumme h richtig lesen.', '5 saf ünlüyü sabit telaffuz et ve ñ, ll, j ile sessiz h harflerini doğru oku.'),
        conceptSummary: m('Spanish is phonetic! "h" is always silent (hola = o-la), "j" sounds like /kh/ (trabajo), "ñ" sounds like /ny/ (mañana), and "á/é/í/ó/ú" marks word stress.', 'الإسبانية لغة تُقرأ كما تُكتب غالباً: حرف h صامت دائماً (hola)، وñ يُنطق ny، وj قريب من الخاء، والشرطة á تحدد النبرة.', 'L’espagnol est phonétique : « h » est toujours muet (hola), « ñ » vaut /gn/, et la tilde marque l’accent tonique.', 'El español es fonético: la h es muda (hola), la ñ suena /ny/ y la tilde marca la sílaba fuerte.', 'Spanisch ist lauttreu: „h“ ist stumm (hola), „ñ“ klingt wie „nj“ und Akzente zeigen Betonung.', 'İspanyolca fonetiktir: h her zaman sessizdir (hola), ñ /ny/ okunur, vurgu işareti heceyi gösterir.'),
        sessionOutline: arr(
          ['Why Spanish Is One of the Easiest Languages to Read', 'The 5 Pure Vowels (A E I O U)', 'Special Letters: Ñ, LL, RR', 'Silent H (Hola) & Soft/Hard C, G, J', 'Reading Stress Accents (Café, País)', 'English Vowel Drift Mistakes', 'Word Pronunciation Practice', 'Alphabet Foundations Check'],
          ['لماذا قراءة الإسبانية سهلة ومنتظمة؟', 'الحروف المتحركة الخمسة النقية (A E I O U)', 'الحروف الخاصة: Ñ و LL و RR', 'حرف H الصامت ونطق J و C', 'فهم علامات التشديد الصوتي (Café / País)', 'أخطاء النطق الشائعة وتصحيحها', 'تطبيق نطق كلمات أساسية', 'مراجعة الأبجدية الإسبانية'],
          ['Une langue phonétique', 'Les 5 voyelles pures', 'Lettres spéciales : Ñ, LL, RR', 'Le H muet et le J', 'L’accent tonique (tilde)', 'Pièges d’accentuation', 'Atelier de lecture', 'Synthèse'],
          ['Idioma fonético y regular', 'Las 5 vocales puras', 'Letras clave: Ñ, LL, RR', 'La H muda y el sonido J', 'Reglas simples de tilde', 'Errores frecuentes', 'Lectura de palabras clave', 'Resumen final'],
          ['Warum Spanisch lauttreu ist', 'Die 5 reinen Vokale', 'Besondere Laute: Ñ, LL, RR', 'Stummes H & J-Laut', 'Betonungszeichen (Tilde)', 'Typische Aussprachefehler', 'Wort-Ausspracheübung', 'Alphabet-Check'],
          ['İspanyolcanın okuma kolaylığı', '5 Saf Ünlü (A E I O U)', 'Özel harfler: Ñ, LL, RR', 'Sessiz H ve J sesi', 'Vurgu işaretleri', 'Yaygın telaffuz hataları', 'Kelime okuma pratiği', 'Alfabe özeti']
        ),
        visualExample: 'Hola (o-la) · Mañana (ma-nya-na) · Perro (dog) · Café (ka-FÉ)',
        exerciseTitle: m('Decode 3 Spanish Words Phonetically', 'تفكيك نطق 3 كلمات إسبانية صوتياً', 'Décoder 3 mots espagnols', 'Decodifica 3 palabras españolas', '3 spanische Wörter lautlich zerlegen', '3 İspanyolca Kelimeyi Fonetik Çözümle'),
        exercisePrompt: m('Explain how "hola", "mañana", and "amigo" are pronounced and identify any silent or special letters.', 'اشرح طريقة نطق: hola وmañana وamigo، مع ذكر الحرف الصامت أو الحرف الخاص في كل كلمة.', 'Expliquez la prononciation de hola, mañana et amigo en signalant lettres muettes ou spéciales.', 'Explica la pronunciación de hola, mañana y amigo indicando letras mudas o especiales.', 'Erkläre die Aussprache von hola, mañana und amigo samt stummen/besonderen Lauten.', 'hola, mañana ve amigo kelimelerinin okunuşunu ve özel/sessiz harflerini açıkla.'),
        exerciseSteps: arr(
          ['Note the silent h in hola', 'Describe the ñ sound in mañana', 'Write out syllables for amigo'],
          ['أشر إلى صمت حرف h في hola', 'اشرح صوت حرف ñ في mañana', 'قطّع كلمة amigo إلى مقاطع'],
          ['Signaler le h muet de hola', 'Expliquer le ñ de mañana', 'Découper amigo'],
          ['Señala la h muda en hola', 'Explica la ñ en mañana', 'Divide amigo en sílabas'],
          ['Stummes h in hola nennen', 'ñ in mañana erklären', 'amigo in Silben teilen'],
          ['hola içindeki sessiz h’yi belirt', 'mañana içindeki ñ sesini açıkla', 'amigo kelimesini hecele']
        ),
        exerciseHint: m('Always drop the /h/ sound at the start of hola, hotel, and hora.', 'تذكّر: حرف h في بداية hola لا يُنطق إطلاقاً.', 'Le h initial de hola, hotel, hora est toujours muet.', 'La h de hola, hotel y hora nunca suena.', 'Das h in hola, hotel, hora bleibt immer stumm.', 'hola, hotel, hora kelimelerindeki h asla okunmaz.'),
        quizQuestion: m('Which letter in "hola" is completely silent in Spanish?', 'أي حرف في كلمة «hola» صامت تماماً ولا يُنطق؟', 'Quelle lettre de « hola » est totalement muette ?', '¿Qué letra de "hola" es completamente muda?', 'Welcher Buchstabe in „hola“ ist völlig stumm?', '"hola" kelimesindeki hangi harf tamamen sessizdir?'),
        quizOptions: arr(
          ['h', 'o', 'l', 'a'],
          ['h', 'o', 'l', 'a'],
          ['h', 'o', 'l', 'a'],
          ['h', 'o', 'l', 'a'],
          ['h', 'o', 'l', 'a'],
          ['h', 'o', 'l', 'a']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('The letter "h" is always silent in standard Spanish.', 'حرف h صامت دائماً في الإسبانية الفصحى، فتُنطق hola مثل أولا.', 'Le h est toujours muet en espagnol standard.', 'La h es siempre muda en español.', 'Das „h“ ist im Spanischen immer stumm.', 'h harfi İspanyolcada her zaman sessizdir.'),
      },
      {
        topicKey: 'es-articles-ser-estar',
        sessionCount: 7,
        title: m('Articles (el / la) & Ser vs Estar Essentials', 'أدوات التعريف (el / la) والفرق بين Ser و Estar', 'Articles (el / la) et Ser vs Estar', 'Artículos (el / la) y Ser vs Estar', 'Artikel (el / la) & Ser vs Estar', 'Tanımlıklar (el / la) ve Ser / Estar Farkı'),
        objective: m('Match nouns with el/la and choose correctly between permanent Ser and state/location Estar.', 'مطابقة الأسماء مع el و la، والاختيار السليم بين Ser (الصفة الدائمة/الهوية) و Estar (الحالة/المكان).', 'Accorder el/la et choisir entre Ser (identité/permanent) et Estar (état/lieu).', 'Usar el/la correctamente y distinguir Ser de Estar.', 'Nomen mit el/la verbinden und Ser (Wesen) von Estar (Zustand/Ort) trennen.', 'İsimleri el/la ile eşleştir ve Ser (kalıcı) ile Estar (durum/konum) fiillerini doğru seç.'),
        conceptSummary: m('Nouns ending in -o are usually masculine (el libro), and -a feminine (la mesa). Use SER for identity/origin ("Soy Ana") and ESTAR for feelings/place ("Estoy en casa").', 'الأسماء المنتهية بـ -o غالباً مذكرة (el libro) وبـ -a مؤنثة (la mesa). نستخدم SER للهوية والأصل، وESTAR للمكان والشعور المؤقت.', 'Fin en -o = masculin (el), en -a = féminin (la). SER pour identité/origine ; ESTAR pour lieu/humeur.', 'En -o suelen ser masculinos (el) y en -a femeninos (la). SER = identidad; ESTAR = lugar o estado.', 'Auf -o meist maskulin (el), auf -a feminin (la). SER für Identität, ESTAR für Ort/Befinden.', '-o bitenler genelde eril (el), -a bitenler dişildir (la). SER kimlik, ESTAR konum/hal bildirir.'),
        sessionOutline: arr(
          ['El / La / Los / Las Gender Pattern', 'Un / Una Indefinite Nouns', 'When to Use SER (Identity, Job, Origin)', 'When to Use ESTAR (Location, Mood)', 'Same Adjective, Different Meaning (Ser listo vs Estar listo)', 'Classic Beginner Mistake on Location', 'Side-by-Side Sentence Practice'],
          ['قاعدة -o للمذكر (el) و -a للمؤنث (la)', 'أدوات النكرة (un / una)', 'متى نستخدم فعل SER (الهوية والأصل والصفة)؟', 'متى نستخدم فعل ESTAR (المكان والمشاعر)؟', 'كلمة واحدة ومعنيان (Ser listo مقابل Estar listo)', 'خطأ شائع عند تحديد المكان بـ Ser', 'بناء جمل باستخدام Ser و Estar'],
          ['Genre (-o / -a) et el / la', 'Articles un / una', 'Emplois de SER', 'Emplois d’ESTAR', 'Nuances de sens', 'Erreur classique sur le lieu', 'Pratique comparée'],
          ['Género (-o / -a) y artículos', 'Indefinidos un / una', 'Usos de SER', 'Usos de ESTAR', 'Cambios de significado', 'Error común de ubicación', 'Práctica guiada'],
          ['Genus-Regel (-o / -a)', 'Unbestimmte Artikel un/una', 'Einsatz von SER', 'Einsatz von ESTAR', 'Bedeutungsunterschiede', 'Häufiger Ortsfehler', 'Vergleichsübung'],
          ['-o / -a Cinsiyet kuralı', 'un / una Belirsiz tanımlıklar', 'SER Kullanımı (Kimlik/Köken)', 'ESTAR Kullanımı (Konum/Hal)', 'Anlam farkları', 'Konum cümlelerinde sık hata', 'Karşılaştırmalı cümleler']
        ),
        visualExample: 'Soy estudiante (I am a student · Ser) · Estoy en Madrid (I am in Madrid · Estar)',
        exerciseTitle: m('Write One Ser & One Estar Sentence', 'كتابة جملة بـ Ser وأخرى بـ Estar', 'Écrire une phrase avec Ser et une avec Estar', 'Escribe una frase con Ser y otra con Estar', 'Je einen Satz mit Ser & Estar bilden', 'Bir Ser ve Bir Estar Cümlesi Yaz'),
        exercisePrompt: m('Introduce your origin or role using "Soy..." and state where you are or how you feel using "Estoy...".', 'عرّف عن نفسك أو مهنتك بـ «Soy...» ثم اذكر مكانك أو شعورك بـ «Estoy...».', 'Indiquez votre rôle/origine avec « Soy... » et votre lieu/état avec « Estoy... ».', 'Indica tu origen/rol con "Soy..." y tu ubicación/estado con "Estoy...".', 'Nenne Rolle/Herkunft mit „Soy...“ und Ort/Befinden mit „Estoy...“.', '"Soy..." ile kendini tanıt, "Estoy..." ile yerini veya nasıl hissettiğini yaz.'),
        exerciseSteps: arr(
          ['Write a "Soy..." sentence', 'Add an "Estoy..." location or mood', 'Include at least one el/la noun'],
          ['اكتب جملة تبدأ بـ Soy', 'أضف جملة تبدأ بـ Estoy للمكان أو الشعور', 'وظّف اسماً مسبوقاً بـ el أو la'],
          ['Écrire une phrase « Soy... »', 'Ajouter « Estoy... »', 'Inclure el ou la'],
          ['Escribe frase "Soy..."', 'Añade frase "Estoy..."', 'Incluye el o la'],
          ['„Soy...“-Satz schreiben', '„Estoy...“-Satz ergänzen', 'el oder la einbauen'],
          ['"Soy..." cümlesi yaz', '"Estoy..." cümlesi ekle', 'el veya la kullan']
        ),
        exerciseHint: m('For location, ALWAYS choose Estar—even for permanent places like "Madrid está en España".', 'للمكان نختار دائماً Estar حتى للمدن والدول.', 'Pour localiser un lieu, on emploie toujours Estar.', 'La ubicación física siempre usa Estar.', 'Für Ortsangaben gilt immer Estar.', 'Konum belirtirken kalıcı yerlerde bile daima Estar kullanılır.'),
        quizQuestion: m('Which sentence correctly states location ("I am in the office")?', 'أي جملة تذكر المكان بشكل صحيح («أنا في المكتب»)?', 'Quelle phrase exprime correctement le lieu ?', '¿Qué frase expresa correctamente ubicación?', 'Welcher Satz gibt den Ort richtig an?', 'Konum bildiren doğru İspanyolca cümle hangisidir?'),
        quizOptions: arr(
          ['Estoy en la oficina.', 'Soy en la oficina.', 'Estoy el oficina.', 'Soy un oficina.'],
          ['Estoy en la oficina.', 'Soy en la oficina.', 'Estoy el oficina.', 'Soy un oficina.'],
          ['Estoy en la oficina.', 'Soy en la oficina.', 'Estoy el oficina.', 'Soy un oficina.'],
          ['Estoy en la oficina.', 'Soy en la oficina.', 'Estoy el oficina.', 'Soy un oficina.'],
          ['Estoy en la oficina.', 'Soy en la oficina.', 'Estoy el oficina.', 'Soy un oficina.'],
          ['Estoy en la oficina.', 'Soy en la oficina.', 'Estoy el oficina.', 'Soy un oficina.']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('Location always requires Estar ("Estoy en..."), and oficina is feminine ("la oficina").', 'تحديد المكان يعتمد على Estar وoficina مؤنث فتأخذ la.', 'Le lieu exige Estar et « oficina » prend « la ».', 'La ubicación usa Estar y "la oficina".', 'Orte brauchen Estar, und „oficina“ ist feminin (la).', 'Konum için Estar ve dişil "la oficina" kullanılır.'),
      },
      {
        topicKey: 'es-present-verbs',
        sessionCount: 7,
        title: m('Daily Verbs (-ar / -er / -ir) & Numbers 1–20', 'الأفعال اليومية (-ar / -er / -ir) والأرقام', 'Verbes réguliers (-ar/-er/-ir) et nombres', 'Verbos regulares (-ar/-er/-ir) y números', 'Regelmäßige Verben (-ar/-er/-ir) & Zahlen', 'Günlük Fiiller (-ar/-er/-ir) ve Sayılar'),
        objective: m('Conjugate everyday -ar verbs (hablar, trabajar) and use numbers in daily routines.', 'تصريف الأفعال المنتظمة في الحاضر (hablar, trabajar, comer) واستعمال الأرقام في الحياة اليومية.', 'Conjuguer les verbes réguliers (-ar/-er/-ir) et utiliser les nombres 1–20.', 'Conjugar verbos regulares en presente y usar los números 1–20.', 'Regelmäßige Verben im Präsens beugen und Zahlen 1–20 sicher anwenden.', 'Düzenli fiilleri şimdiki zamanda çekimle ve günlük sayıları kullan.'),
        conceptSummary: m('For -ar verbs like hablar (to speak): yo hablo, tú hablas, él/ella habla, nosotros hablamos, ellos hablan.', 'لأفعال -ar مثل hablar نحذف ar ونضيف: -o (yo)، -as (tú)، -a (él/ella)، -amos (nosotros).', 'Pour parler (-ar) : hablo, hablas, habla, hablamos, hablan.', 'Para -ar: yo hablo, tú hablas, él habla, nosotros hablamos, ellos hablan.', 'Für -ar-Verben: hablo, hablas, habla, hablamos, hablan.', '-ar fiilleri: hablo, hablas, habla, hablamos, hablan eklerini alır.'),
        sessionOutline: arr(
          ['3 Spanish Verb Families (-ar, -er, -ir)', 'Full -ar Conjugation Chart (Hablar)', 'Quick -er & -ir Pattern Comparison', 'Numbers 1 to 20 & Asking Age/Quantity', 'Dropping Subject Pronouns Naturally', 'Mix-Up Between -as and -a', 'Daily Routine Sentences'],
          ['عائلات الأفعال الثلاث (-ar, -er, -ir)', 'تصريف مجموعة -ar بالكامل (hablar)', 'مقارنة سريعة مع -er و -ir', 'الأرقام 1 إلى 20 والكميات', 'حذف الضمير اختيارياً لوضوح النهاية', 'التمييز بين النهايتين -as و -a', 'كتابة جملتين عن روتينك'],
          ['3 groupes de verbes (-ar, -er, -ir)', 'Conjugaison de hablar (-ar)', 'Modèles -er et -ir', 'Nombres 1 à 20', 'Omission naturelle du pronom', 'Confusion -as vs -a', 'Routines quotidiennes'],
          ['3 conjugaciones (-ar, -er, -ir)', 'Tabla presente de hablar', 'Comparación -er / -ir', 'Números del 1 al 20', 'Pronombre opcional', 'Cuidar -as y -a', 'Rutina diaria'],
          ['Die 3 Verbgruppen', 'Präsens von hablar (-ar)', '-er & -ir im Vergleich', 'Zahlen 1 bis 20', 'Pronomen weglassen', 'Endungen -as vs -a', 'Alltagssätze'],
          ['3 Fiil grubu (-ar, -er, -ir)', 'Hablar çekim tablosu', '-er ve -ir farkı', '1–20 Sayılar', 'Özne zamirini düşürme', '-as / -a ayrımı', 'Günlük rutin cümleleri']
        ),
        visualExample: 'Hablo español cada día · Trabajamos ocho horas · Tengo dos libros.',
        exerciseTitle: m('Build Your Daily Routine in Spanish', 'وصف روتينك اليومي بالإسبانية', 'Décrire sa routine en espagnol', 'Describe tu rutina diaria en español', 'Alltagsroutine auf Spanisch schreiben', 'İspanyolca Günlük Rutin Yaz'),
        exercisePrompt: m('Write two present-tense Spanish sentences with trabajar, estudiar, or hablar using yo or nosotros.', 'اكتب جملتين بالمضارع الإسباني بفعل trabajar أو estudiar أو hablar مع yo أو nosotros.', 'Écrivez deux phrases au présent avec trabajar, estudiar ou hablar.', 'Escribe dos frases en presente con trabajar, estudiar o hablar.', 'Schreibe zwei Präsenssätze mit trabajar, estudiar oder hablar.', 'trabajar, estudiar veya hablar fiilleriyle iki şimdiki zaman cümlesi yaz.'),
        exerciseSteps: arr(
          ['Pick yo (-o) or nosotros (-amos)', 'Attach verb stem accurately', 'Add a number or time word'],
          ['اختر yo (-o) أو nosotros (-amos)', 'صرّف الفعل بدقة', 'أضف رقماً أو وقتاً يومياً'],
          ['Choisir yo (-o) ou nosotros (-amos)', 'Conjuguer correctement', 'Ajouter un nombre ou moment'],
          ['Elige yo (-o) o nosotros (-amos)', 'Conjuga bien el verbo', 'Añade un número o momento'],
          ['yo (-o) oder nosotros (-amos) wählen', 'Verb beugen', 'Zahl oder Zeitangabe ergänzen'],
          ['yo (-o) veya nosotros (-amos) seç', 'Fiili doğru çekimle', 'Bir sayı veya zaman ekle']
        ),
        exerciseHint: m('Because "-o" already tells the listener "I", saying "Hablo español" is completely natural.', 'يمكنك قول Hablo español مباشرة لأن النهاية -o تدل على أنا.', 'Le pronom « yo » est facultatif : « Hablo español » suffit.', 'En español suele omitirse "yo": "Hablo español".', '„Hablo español“ reicht meist auch ohne „yo“.', '"-o" eki zaten "ben" anlamı taşıdığı için "yo" gizlenebilir.'),
        quizQuestion: m('What is the correct "tú" (you singular) form of "trabajar" (to work)?', 'ما التصريف الصحيح لفعل trabajar مع الضمير tú؟', 'Quelle est la forme « tú » de trabajar ?', '¿Cuál es la forma de "tú" para trabajar?', 'Wie lautet die „tú“-Form von trabajar?', 'trabajar fiilinin "tú" çekimi nedir?'),
        quizOptions: arr(
          ['tú trabajas', 'tú trabajo', 'tú trabaja', 'tú trabajamos'],
          ['tú trabajas', 'tú trabajo', 'tú trabaja', 'tú trabajamos'],
          ['tú trabajas', 'tú trabajo', 'tú trabaja', 'tú trabajamos'],
          ['tú trabajas', 'tú trabajo', 'tú trabaja', 'tú trabajamos'],
          ['tú trabajas', 'tú trabajo', 'tú trabaja', 'tú trabajamos'],
          ['tú trabajas', 'tú trabajo', 'tú trabaja', 'tú trabajamos']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('-ar verbs end in -as for tú (trabajas, hablas).', 'الضمير tú يأخذ دائماً النهاية -as مع أفعال المجموعة -ar.', 'Avec « tú », les verbes en -ar se terminent par -as.', 'Con "tú", los verbos -ar terminan en -as.', '„tú“ bekommt bei -ar-Verben die Endung -as.', '"tú" öznesi -ar fiillerinde -as eki alır.'),
      },
      {
        topicKey: 'es-dialogues',
        sessionCount: 7,
        title: m('Café, Shopping & Travel Dialogues', 'محادثات المقهى والتسوق والسفر بالإسبانية', 'Dialogues café, achats et voyage', 'Diálogos en café, compras y viajes', 'Café-, Einkaufs- & Reisedialoge', 'Kafe, Alışveriş ve Seyahat Diyalogları'),
        objective: m('Order politely with "Quisiera..." / "¿Me puede dar...?" and ask "¿Dónde está...?" / "¿Cuánto cuesta?".', 'الطلب بأسلوب مهذب في المقهى والسؤال عن المكان «¿Dónde está... ?» والسعر «¿Cuánto cuesta?».', 'Commander avec « Quisiera... » et demander lieu (« ¿Dónde está? ») et prix (« ¿Cuánto cuesta? »).', 'Pedir con "Quisiera..." y preguntar "¿Dónde está?" y "¿Cuánto cuesta?".', 'Höflich bestellen („Quisiera...“) und nach Ort („¿Dónde está?“) und Preis fragen.', '"Quisiera..." ile sipariş ver, "¿Dónde está?" ve "¿Cuánto cuesta?" sor.'),
        conceptSummary: m('Remember Spanish upside-down question marks (¿...?) signal a question from the very first character! Key phrase: "Por favor, ¿cuánto cuesta?".', 'علامة الاستفهام المقلوبة «¿» في بداية السؤال الإسباني تساعدك على معرفة نغمة السؤال قبل قراءة الكلمة الأولى!', 'Le point d’interrogation inversé « ¿ » annonce la question dès le début de la phrase.', 'El signo de apertura "¿" marca la pregunta desde el inicio.', 'Das umgedrehte „¿“ zeigt sofort am Satzanfang eine Frage an.', 'Ters soru işareti "¿" soruyu daha cümlenin başından belli eder.'),
        sessionOutline: arr(
          ['The Upside-Down Question Mark Rule (¿...?)', 'Polite Requests: Quisiera / Por favor', 'Asking Prices (¿Cuánto cuesta?)', 'Asking Directions (¿Dónde está?)', 'Real Café Mini-Conversation', 'Blunt Commands vs Friendly Requests', 'Dialogue Building Drill'],
          ['علامة الاستفهام المقلوبة في بداية السؤال الإسباني', 'الطلب المهذب: Quisiera / Por favor', 'السؤال عن السعر: ¿Cuánto cuesta?', 'السؤال عن المكان: ¿Dónde está...?', 'حوار متكامل في مقهى إسباني', 'الفرق بين الأسلوب المباشر والمهذب', 'تطبيق كتابة حوار تسوق أو سفر'],
          ['Le signe inversé ¿...?', 'Commander : Quisiera / Por favor', 'Demander le prix', 'Demander son chemin', 'Dialogue complet au café', 'Ton direct vs poli', 'Exercice de dialogue'],
          ['Uso correcto de ¿...?', 'Pedir con Quisiera y Por favor', 'Preguntar precios', 'Pedir direcciones', 'Diálogo en cafetería', 'Directo vs amable', 'Práctica de conversación'],
          ['Fragezeichen ¿...? richtig nutzen', 'Höflich bestellen (Quisiera)', 'Nach dem Preis fragen', 'Nach dem Weg fragen', 'Café-Dialog', 'Direkt vs höflich', 'Dialogübung'],
          ['Ters soru işareti kuralı (¿...?)', 'Quisiera / Por favor kalıpları', 'Fiyat sorma (¿Cuánto cuesta?)', 'Yön sorma (¿Dónde está?)', 'Kafe sohbeti örneği', 'Sert vs Kibar istek', 'Diyalog kurma pratiği']
        ),
        visualExample: '¡Buenos días! Quisiera un café con leche, por favor. ¿Cuánto cuesta?',
        exerciseTitle: m('Order & Ask Price in a Spanish Café', 'حوار طلب وسؤال عن السعر في مقهى', 'Dialogue commande et prix en espagnol', 'Diálogo de pedido y precio en café', 'Spanischer Café-Dialog', 'İspanyolca Kafe Sipariş Diyaloğu'),
        exercisePrompt: m('Write a 3-line Spanish conversation greeting someone, ordering an item politely, and asking where the exit or price is.', 'اكتب حواراً من 3 أسطر يتضمن التحية وطلب مشروب بـ Quisiera وسؤالاً يبدأ بـ ¿.', 'Écrivez un échange de 3 lignes : salutation, commande avec Quisiera et question avec ¿.', 'Escribe 3 líneas: saludo, pedido con Quisiera y pregunta con ¿.', 'Schreibe 3 Zeilen: Begrüßung, Bestellung mit Quisiera und Frage mit ¿.', 'Selam, Quisiera ile sipariş ve ¿ ile başlayan bir soru içeren 3 satır yaz.'),
        exerciseSteps: arr(
          ['Open with ¡Hola! or ¡Buenos días!', 'Order with Quisiera ... por favor', 'Ask with ¿Cuánto cuesta? or ¿Dónde está?'],
          ['ابدأ بـ ¡Buenos días!', 'اطلب بـ Quisiera ... por favor', 'اسأل بـ ¿Cuánto cuesta? أو ¿Dónde está?'],
          ['Saluer avec Buenos días', 'Commander avec Quisiera', 'Poser une question ¿...?'],
          ['Saluda con Buenos días', 'Pide con Quisiera', 'Pregunta con ¿...?'],
          ['Mit Buenos días grüßen', 'Mit Quisiera bestellen', 'Frage mit ¿...? stellen'],
          ['Buenos días ile başla', 'Quisiera ile sipariş ver', '¿...? ile soru sor']
        ),
        exerciseHint: m('Use muchas gracias to wrap up every friendly exchange.', 'اختم الحوار بعبارة muchas gracias (شكراً جزيلاً).', 'Terminez par « muchas gracias ».', 'Cierra con "muchas gracias".', 'Schließe mit „muchas gracias“ ab.', '"muchas gracias" ile kibarca bitir.'),
        quizQuestion: m('What does "¿Dónde está el museo?" ask?', 'ماذا يعني السؤال «¿Dónde está el museo?»؟', 'Que demande « ¿Dónde está el museo? » ?', '¿Qué pregunta "¿Dónde está el museo?"?', 'Was fragt „¿Dónde está el museo?“?', '"¿Dónde está el museo?" sorusu neyi sorar?'),
        quizOptions: arr(
          ['Where is the museum?', 'How much is the museum?', 'When does the museum open?', 'Who is at the museum?'],
          ['أين يقع المتحف؟', 'كم سعر تذكرة المتحف؟', 'متى يفتح المتحف؟', 'مَن في المتحف؟'],
          ['Où est le musée ?', 'Combien coûte le musée ?', 'Quand ouvre le musée ?', 'Qui est au musée ?'],
          ['¿Dónde está el museo?', '¿Cuánto cuesta?', '¿Cuándo abre?', '¿Quién está ahí?'],
          ['Wo ist das Museum?', 'Wie viel kostet das Museum?', 'Wann öffnet es?', 'Wer ist dort?'],
          ['Müze nerede?', 'Müze ne kadar?', 'Müze ne zaman açılır?', 'Müzede kim var?']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"¿Dónde?" asks "where?", paired with Estar for location.', 'كلمة «¿Dónde?» تعني «أين؟» وتأتي مع estar للسؤال عن المكان.', '« ¿Dónde? » signifie « où ? ».', '"¿Dónde?" significa lugar.', '„¿Dónde?“ bedeutet „wo?“.', '"¿Dónde?" "nerede?" anlamına gelir.'),
      },
      {
        topicKey: 'es-workplace-fluency',
        sessionCount: 8,
        title: m('Workplace Spanish: Polite Messages & Connectors', 'إسبانية العمل: الرسائل المهنية وأدوات الربط', 'Espagnol professionnel : Messages et connecteurs', 'Español laboral: Mensajes y conectores', 'Berufsspanisch: Nachrichten & Konnektoren', 'İş İspanyolcası: Kibar Mesajlar ve Bağlaçlar'),
        objective: m('Link ideas smoothly with primero, después, porque and write concise Spanish updates.', 'ربط الجمل بسلاسة بـ primero وdespués وporque وكتابة رسائل وتحديثات عمل واضحة.', 'Relier vos idées (primero, después, porque) et rédiger des messages pro clairs.', 'Conectar ideas con primero, después, porque y redactar mensajes claros.', 'Sätze mit primero, después, porque verknüpfen und klare Updates verfassen.', 'primero, después, porque bağlaçlarıyla akıcı ve net iş mesajları yaz.'),
        conceptSummary: m('Great Spanish emails stay brief: Estimado/a [Name] (or Hola), clear update ("El informe está listo"), connector (porque/para), and "Saludos cordiales,". ', 'في البريد الإسباني نبدأ بـ Hola أو Estimado، نذكر التحديث (está listo)، نربط بـ porque أو para، ونختم بـ Saludos cordiales.', 'Ouvrez par « Estimado/Hola », donnez le statut (« está listo »), reliez avec porque et signez « Saludos cordiales ».', 'Abre con Estimado/Hola, da el estado claro y cierra con "Saludos cordiales,".', 'Starte mit Estimado/Hola, melde den Status und schließe mit „Saludos cordiales,“.', 'Estimado/Hola ile başla, durumu netleştir ve "Saludos cordiales," ile kapat.'),
        sessionOutline: arr(
          ['Formal vs Friendly Spanish (Usted vs Tú)', 'Core Sequencing & Cause Words (primero, después, porque)', 'Writing Clear Project Updates', 'Polite Requests (¿Podría...?)', 'Vague vs Structured Spanish Email', 'Closings (Saludos cordiales / Gracias)', 'Compose a 3-Sentence Update', 'Spanish Fluency Check'],
          ['صيغة الاحترام Usted مقابل الصداقة Tú', 'أدوات الربط والتعليل (primero، después، porque)', 'كتابة تحديث واضح لحالة العمل', 'صيغة الطلب اللبق ¿Podría...?', 'رسالة غير واضحة مقابل رسالة منظمة', 'خواتيم البريد (Saludos cordiales)', 'كتابة رسالة متابعة مشروع كاملة', 'مراجعة إتقان مسار الإسبانية'],
          ['Usted vs Tú au travail', 'Connecteurs primero, después, porque', 'Donner un statut clair', 'Demande polie ¿Podría...?', 'E-mail vague vs structuré', 'Salutations finales', 'Rédiger un message', 'Bilan final'],
          ['Uso de usted frente a tú', 'Conectores primero, después, porque', 'Informar avances', 'Peticiones corteses', 'Correo vago vs profesional', 'Despedidas formales', 'Redactar actualización', 'Chequeo de fluidez'],
          ['Siezen (Usted) vs Duzen (Tú)', 'Konnektoren primero, después, porque', 'Status klar melden', 'Höfliche Bitten', 'Unklar vs klar', 'Grußformeln', 'Update schreiben', 'Abschluss-Check'],
          ['Resmi (Usted) vs Samimi (Tú) üslup', 'Bağlaçlar: primero, después, porque', 'Net proje durumu yazma', '¿Podría...? ile kibar rica', 'Belirsiz vs Net E-posta', 'Kapanışlar (Saludos cordiales)', '3 cümlelik güncelleme yaz', 'İspanyolca kontrolü']
        ),
        visualExample: 'Hola Sofía, primero revisé el documento y después envié la versión final. Saludos cordiales,',
        exerciseTitle: m('Write a Connected Spanish Work Update', 'كتابة تحديث عمل مترابط بالإسبانية', 'Rédiger un message pro connecté', 'Redacta un mensaje laboral conectado', 'Verknüpftes spanisches Update schreiben', 'Bağlı İş Güncellemesi Yaz'),
        exercisePrompt: m('Write 2–3 sentences explaining a finished task and next step using "primero" or "porque", ending with "Saludos cordiales".', 'اكتب 2–3 جمل إسبانية تشرح فيها ما أنجزته وما ستفعله مستخدماً primero أو porque مع خاتمة Saludos cordiales.', 'Écrivez 2–3 phrases expliquant une tâche terminée avec primero ou porque, et signez Saludos cordiales.', 'Escribe 2–3 frases explicando una tarea con primero o porque y cierra con Saludos cordiales.', 'Schreibe 2–3 Sätze mit primero oder porque und schließe mit „Saludos cordiales“.', 'primero veya porque kullanarak 2–3 cümlelik güncelleme yaz ve Saludos cordiales ile bitir.'),
        exerciseSteps: arr(
          ['Greet politely (Hola / Estimado)', 'Connect actions with primero or porque', 'Sign off with Saludos cordiales'],
          ['ابدأ بتحية مهذبة', 'اربط الجمل باستخدام primero أو porque', 'اختم بـ Saludos cordiales'],
          ['Saluer poliment', 'Relier avec primero ou porque', 'Signer Saludos cordiales'],
          ['Saludo inicial', 'Usa primero o porque', 'Despídete con Saludos cordiales'],
          ['Höflich grüßen', 'Mit primero oder porque verbinden', 'Mit Saludos cordiales schließen'],
          ['Kibarca selamla', 'primero veya porque ile bağla', 'Saludos cordiales ile bitir']
        ),
        exerciseHint: m('"El proyecto está listo" = "The project is ready".', 'عبارة «El proyecto está listo» تعني أن المشروع جاهز.', '« El proyecto está listo » signifie « Le projet est prêt ».', 'Usa "está listo" para indicar algo terminado.', '„está listo“ heißt „ist fertig / bereit“.', '"está listo" "hazır" anlamına gelir.'),
        quizQuestion: m('Which Spanish word means "because"?', 'أي كلمة إسبانية تعني «لأن / بسبب»؟', 'Quel mot espagnol signifie « parce que » ?', '¿Qué palabra significa causa/razón?', 'Welches spanische Wort bedeutet „weil“?', 'İspanyolcada "çünkü" anlamına gelen kelime nedir?'),
        quizOptions: arr(
          ['porque', 'primero', 'dónde', 'cuánto'],
          ['porque', 'primero', 'dónde', 'cuánto'],
          ['porque', 'primero', 'dónde', 'cuánto'],
          ['porque', 'primero', 'dónde', 'cuánto'],
          ['porque', 'primero', 'dónde', 'cuánto'],
          ['porque', 'primero', 'dónde', 'cuánto']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"porque" introduces reasons ("because"), while "primero" means "first".', 'كلمة porque تفيد السبب (لأن)، بينما primero تعني أولاً.', '« porque » signifie « parce que ».', '"porque" expresa causa.', '„porque“ bedeutet „weil“.', '"porque" sebep bildiren bağlaçtır ("çünkü").'),
      },
    ],
  },

  'sub-lang-german': {
    moduleTitles: [
      m('Alphabet, Umlauts (ä / ö / ü / ß) & Sounds', 'الأبجدية الألمانية والأحرف الخاصة (ä / ö / ü / ß)', 'Alphabet, trémas (ä / ö / ü / ß) et sons', 'Alfabeto alemán, diéresis (ä / ö / ü / ß) y sonidos', 'Alphabet, Umlaute (ä / ö / ü / ß) & Laute', 'Alman Alfabesi, Umlautlar (ä / ö / ü / ß) ve Sesler'),
      m('Capitalized Nouns, der / die / das & Sein / Haben', 'أدوات التعريف der / die / das والأحرف الكبيرة وفعلَي Sein و Haben', 'Noms, der / die / das, Sein et Haben', 'Sustantivos, der / die / das y Sein / Haben', 'Nomen, der / die / das & Sein / Haben', 'İsimler, der / die / das ve Sein / Haben'),
      m('Verb-Second Word Order, Dialogues & Workplace German', 'قاعدة الفعل في الموضع الثاني والمحادثات وألمانية العمل', 'Ordre des mots (V2), dialogues et allemand pro', 'Orden verbal (V2), diálogos y alemán laboral', 'V2-Satzbau, Dialoge & Berufsdeutsch', 'V2 Fiil Sırası, Diyaloglar ve İş Almancası'),
    ],
    moduleSummaries: [
      m('Read German sounds reliably: ä, ö, ü, ß, ei vs ie, and sch/ch combinations.', 'نطق الحروف الألمانية بدقة: ä وö وü وß، والفرق بين ei وie، وتراكيب sch وch.', 'Lisez les sons allemands avec précision : ä, ö, ü, ß, ei/ie et sch/ch.', 'Lee los sonidos del alemán con precisión: ä, ö, ü, ß, ei frente a ie y sch/ch.', 'Lies deutsche Laute zuverlässig: ä, ö, ü, ß, ei vs ie sowie sch/ch.', 'Alman seslerini (ä, ö, ü, ß, ei/ie, sch/ch) doğru ve tutarlı şekilde oku.'),
      m('Remember ALL German nouns start with a capital letter, learn der/die/das, and master sein/haben.', 'قاعدة مهمة: جميع الأسماء الألمانية تبدأ بحرف كبير، مع إتقان أدوات التعريف der/die/das وفعلَي sein وhaben.', 'Retenez que chaque nom prend une majuscule, accordez der/die/das et conjuguez sein/haben.', 'Recuerda que todo sustantivo va en mayúscula; domina der/die/das y sein/haben.', 'Alle Nomen werden großgeschrieben; lerne der/die/das sowie sein und haben.', 'Almancada tüm isimler büyük harfle başlar; der/die/das ve sein/haben fiillerini öğren.'),
      m('Place the conjugated verb in position #2, order politely in cafés, and write Sie-style work messages.', 'تطبيق قاعدة وضع الفعل المصرف في المركز الثاني وإدارة محادثات السفر وكتابة رسائل عمل رسمية.', 'Placez le verbe en 2e position, commandez au café et écrivez en vouvoiement « Sie ».', 'Coloca el verbo en posición 2, pide en cafés y redacta mensajes formales con "Sie".', 'Setze das Verb auf Position 2, bestelle im Alltag höflich und schreibe Sie-Mails.', 'Fiili 2. sıraya yerleştir, kafede sipariş ver ve resmi "Sie" iş e-postaları yaz.'),
    ],
    lessons: [
      {
        topicKey: 'de-alphabet-umlauts',
        sessionCount: 8,
        title: m('German Alphabet, Umlauts (ä / ö / ü / ß) & ei vs ie', 'الحروف الألمانية والأحرف الخاصة (ä / ö / ü / ß) و ei مقابل ie', 'Alphabet, ä/ö/ü/ß et ei vs ie', 'Alfabeto alemán, ä/ö/ü/ß y ei frente a ie', 'Alphabet, Umlaute (ä / ö / ü / ß) & ei vs ie', 'Alfabe, ä / ö / ü / ß ve ei / ie Farkı'),
        objective: m('Pronounce ä, ö, ü, ß and remember that "ei" sounds like /ai/ while "ie" sounds like long /ee/.', 'نطق الأحرف الخاصة ä وö وü وß والتمييز التام بين ei (آي) وie (إي طويلة).', 'Prononcer ä, ö, ü, ß et distinguer « ei » (/aï/) de « ie » (/i/ long).', 'Pronunciar ä, ö, ü, ß y distinguir "ei" (/ai/) de "ie" (/i/ larga).', 'ä, ö, ü, ß sicher sprechen sowie „ei“ (/ai/) und „ie“ (/iː/) unterscheiden.', 'ä, ö, ü, ß seslerini doğru oku ve "ei" (/ay/) ile "ie" (/ii/) farkını kavra.'),
        conceptSummary: m('Two easy golden rules: (1) Always pronounce the SECOND vowel of ei/ie -> "ei" = /eye/ (mein), "ie" = /ee/ (Wien). (2) ß is double-s (Straße).', 'قاعدتان ذهبيتان: عند التقاء ei أو ie ننطق الثاني (ei = آي مثل mein، وie = إي مثل Wien). وß تُنطق س مزدوجة.', 'Astuce d’or : pour ei/ie, prononcez le son proche du 2e voyelle : « ei » = /aï/ (mein), « ie » = /i/ (Wien). ß = ss.', 'Regla de oro: "ei" suena /ai/ (mein), "ie" suena /i/ larga (Wien) y "ß" equivale a ss.', 'Goldene Regel: „ei“ klingt wie /ai/ (mein), „ie“ wie langes /iː/ (Wien); „ß“ entspricht ss.', 'Altın kural: "ei" = /ay/ (mein), "ie" = uzun /ii/ (Wien), "ß" ise çift s gibi okunur.'),
        sessionOutline: arr(
          ['Why German Spelling Is Predictable', 'A–Z Letters & Sharp Z (/ts/)', 'The 4 Special Characters: ä, ö, ü, ß', 'The Golden Rule: ei vs ie', 'Digraphs: sch, ch, sp/st', 'Swapping ei and ie Mistakes', 'Sound-Out Lab (Straße, Tür, Wien)', 'Phonetics Summary'],
          ['انتظام القواعد الصوتية في الألمانية', 'الأبجدية وحرف Z الذي يُنطق تس (/ts/)', 'الأحرف الخاصة الأربع: ä, ö, ü, ß', 'القاعدة الذهبية للتمييز بين ei و ie', 'التراكيب الصوتية sch و ch و sp/st', 'خطأ عكس نطق ei و ie', 'تدريب نطق (Straße, Tür, Wien)', 'خلاصة الأصوات الألمانية'],
          ['Régularité de l’orthographe', 'Alphabet et Z (/ts/)', 'Les 4 signes : ä, ö, ü, ß', 'La règle d’or : ei vs ie', 'Groupes sch, ch, sp/st', 'Confusion ei / ie', 'Lecture : Straße, Tür, Wien', 'Bilan phonétique'],
          ['Ortografía regular', 'Alfabeto y Z (/ts/)', 'Caracteres ä, ö, ü, ß', 'Regla de oro: ei vs ie', 'Grupos sch, ch, sp/st', 'Confusión entre ei / ie', 'Lectura práctica', 'Resumen sonoro'],
          ['Verlässliche Rechtschreibung', 'Alphabet & Z (/ts/)', 'Die 4 Sonderzeichen: ä, ö, ü, ß', 'Goldene Regel: ei vs ie', 'Lautgruppen sch, ch, sp/st', 'Fehler bei ei/ie meiden', 'Wortlabor: Straße, Tür, Wien', 'Laut-Check'],
          ['Alman yazımının düzeni', 'Alfabe ve /ts/ okunan Z', '4 Özel Karakter: ä, ö, ü, ß', 'ei ve ie Altın Kuralı', 'sch, ch, sp/st sesleri', 'ei / ie karıştırma hatası', 'Kelime okuma (Straße, Tür, Wien)', 'Ses özeti']
        ),
        visualExample: 'Mein Buch (ei = /ai/) · Wien / Bier (ie = /ee/) · Straße (ß = /ss/) · Schule (sch = /sh/)',
        exerciseTitle: m('Compare "ei" and "ie" Word Pairs', 'المقارنة الصوتية بين كلمتي ei و ie', 'Comparer des paires ei vs ie', 'Compara pares con ei frente a ie', 'Wortpaare mit ei & ie vergleichen', 'ei ve ie Kelime Çiftlerini Karşılaştır'),
        exercisePrompt: m('Explain the sound difference between "mein" (ei) and "hier" (ie), and what "ß" sounds like in "Straße".', 'وضّح الفرق في النطق بين «mein» و«hier»، وكيف يُنطق الحرف «ß» في كلمة «Straße».', 'Expliquez la différence de son entre « mein » et « hier », ainsi que le « ß » de « Straße ».', 'Explica la diferencia entre "mein" y "hier", y cómo suena "ß" en "Straße".', 'Erkläre den Klangunterschied zwischen „mein“ und „hier“ sowie das „ß“ in „Straße“.', '"mein" ile "hier" ses farkını ve "Straße" içindeki "ß" sesini açıkla.'),
        exerciseSteps: arr(
          ['Describe the vowel sound in mein', 'Describe the vowel sound in hier', 'Write one German word with ä, ö, or ü'],
          ['حدّد نطق ei في كلمة mein', 'حدّد نطق ie في كلمة hier', 'أضف كلمة ألمانية تحتوي على ä أو ö أو ü'],
          ['Son de ei dans mein', 'Son de ie dans hier', '1 mot avec ä, ö ou ü'],
          ['Sonido de ei en mein', 'Sonido de ie en hier', '1 palabra con ä, ö o ü'],
          ['Klang von ei in mein', 'Klang von ie in hier', '1 Wort mit ä, ö oder ü'],
          ['mein içindeki ei sesini yaz', 'hier içindeki ie sesini yaz', 'ä, ö veya ü içeren 1 kelime ekle']
        ),
        exerciseHint: m('Think: in "ei", the "i" sound comes second ("eye"); in "ie", "e" wins ("ee").', 'تذكّر: في كلمة drei ننطق آي، وفي كلمة vier ننطق إي طويلة.', 'Astuce : « drei » = draï ; « vier » = fiir.', 'Pista: "drei" = drai; "vier" = fir.', 'Tipp: „drei“ = /ai/, „vier“ = /iː/.', 'İpucu: "drei" = /ay/, "vier" = /ii/.'),
        quizQuestion: m('How do you pronounce "ie" in German words like "hier" and "vier"?', 'كيف يُنطق المقطع «ie» في كلمات مثل «hier» و«vier»؟', 'Comment se prononce « ie » dans « hier » ?', '¿Cómo suena "ie" en "hier" y "vier"?', 'Wie wird „ie“ in „hier“ und „vier“ ausgesprochen?', '"hier" ve "vier" kelimelerindeki "ie" nasıl okunur?'),
        quizOptions: arr(
          ['Long /ee/ sound (like "see")', 'Like /ai/ (like "eye")', 'Silent', 'Like /o/'],
          ['صوت مد /iː/ طويل (هير / فير)', 'صوت آي /ai/', 'صامت', 'مثل الضمة /o/'],
          ['Son /i/ long', 'Son /aï/', 'Muet', 'Son /o/'],
          ['Sonido /i/ largo', 'Sonido /ai/', 'Mudo', 'Sonido /o/'],
          ['Langes /iː/', 'Wie /ai/', 'Stumm', 'Wie /o/'],
          ['Uzun /ii/ sesi', '/ay/ sesi gibi', 'Sessiz', '/o/ gibi']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"ie" always produces a long /ee/ sound (/iː/), whereas "ei" makes /ai/.', 'التركيب ie يُنطق دائماً كمد ياء طويل (/iː/) في الألمانية.', '« ie » produit toujours un /i/ long.', '"ie" suena como /i/ larga.', '„ie“ steht im Deutschen für ein langes /iː/.', '"ie" Almancada her zaman uzun /ii/ sesi verir.'),
      },
      {
        topicKey: 'de-nouns-articles',
        sessionCount: 7,
        title: m('Capital Nouns, der / die / das & Sein / Haben', 'الأسماء الكبيرة، أدوات التعريف (der / die / das) و Sein / Haben', 'Majuscules, der/die/das, Sein et Haben', 'Mayúsculas, der/die/das y Sein / Haben', 'Große Nomen, der/die/das & Sein / Haben', 'Büyük Harfli İsimler, der / die / das ve Sein / Haben'),
        objective: m('Capitalize every German noun, pair der/die/das, and conjugate sein & haben.', 'كتابة كل اسم ألماني بحرف كبير واستخدام der/die/das وتصريف الفعلين sein وhaben.', 'Mettre une majuscule à chaque nom, choisir der/die/das et conjuguer sein/haben.', 'Escribir sustantivos en mayúscula, usar der/die/das y conjugar sein/haben.', 'Jedes Nomen großschreiben, der/die/das nutzen und sein/haben konjugieren.', 'Her ismi büyük harfle başlat, der/die/das ve sein/haben fiillerini kullan.'),
        conceptSummary: m('German has 3 genders: der (masc: der Tisch), die (fem: die Lampe, plus ALL plurals!), das (neuter: das Buch). Every noun starts uppercase.', 'في الألمانية 3 أجناس: der للمذكر، وdie للمؤنث والجمع دائماً، وdas للمحايد. وكل اسم يبدأ بحرف كبير حتماً.', '3 genres : der (masc.), die (fém. & pluriel), das (neutre). Chaque nom prend une majuscule.', '3 géneros: der (masc.), die (fem. y plural), das (neutro). Todo sustantivo lleva mayúscula.', '3 Genera: der, die (Fem. & Plural!), das. Alle Nomen beginnen mit Großbuchstaben.', '3 cinsiyet vardır: der (eril), die (dişil ve tüm çoğullar), das (nötr). Her isim büyük harfle başlar.'),
        sessionOutline: arr(
          ['Rule #1: Always Capitalize German Nouns', 'der / die / das + Plural "die"', 'Indefinite ein / eine', 'Sein (ich bin, du bist, er ist, wir sind)', 'Haben (ich habe, du hast, er hat)', 'Lowercase Noun Errors vs Fixes', 'Build 2 Sentences'],
          ['القاعدة الذهبية: الحرف الكبير لكل اسم ألماني', 'أدوات التعريف der و die و das والجمع die', 'أدوات النكرة ein و eine', 'تصريف فعل الكينونة sein (ich bin)', 'تصريف فعل الملكية haben (ich habe)', 'خطأ كتابة الاسم بحرف صغير', 'تكوين جملتين باللغة الألمانية'],
          ['Règle 1 : majuscule aux noms', 'der / die / das + pluriel die', 'ein / eine', 'Sein au présent', 'Haben au présent', 'Oubli de majuscule', 'Construire 2 phrases'],
          ['Regla 1: mayúscula en sustantivos', 'der / die / das y plural die', 'ein / eine', 'Verbo sein', 'Verbo haben', 'Errores de mayúsculas', 'Crear 2 frases'],
          ['Regel 1: Großschreibung der Nomen', 'der / die / das & Plural die', 'ein / eine', 'Konjugation von sein', 'Konjugation von haben', 'Kleinschreib-Fehler', '2 Sätze bilden'],
          ['Kural 1: İsimler daima büyük harf', 'der / die / das ve çoğul die', 'ein / eine belirsiz tanımlıklar', 'Sein (olmak) fiili', 'Haben (sahip olmak) fiili', 'Küçük harf hatasını önleme', '2 cümle kurma']
        ),
        visualExample: 'Ich bin Lena. Ich habe das Buch und der Kaffee ist heiß.',
        exerciseTitle: m('Capitalize Nouns & Use sein / haben', 'تطبيق الحروف الكبيرة و sein و haben', 'Majuscules + sein / haben', 'Mayúsculas + sein / haben', 'Nomen großschreiben + sein / haben', 'İsimleri Büyük Harfle Yaz + sein / haben'),
        exercisePrompt: m('Write one sentence with "Ich bin..." and one with "Ich habe..." making sure every noun is capitalized.', 'اكتب جملة بـ «Ich bin...» وأخرى بـ «Ich habe...» مع مراعاة بدء كل اسم ألماني بحرف كبير.', 'Écrivez une phrase avec « Ich bin... » et une avec « Ich habe... » en mettant une majuscule à chaque nom.', 'Escribe una frase con "Ich bin..." y otra con "Ich habe..." con mayúscula en cada sustantivo.', 'Schreibe je einen Satz mit „Ich bin...“ und „Ich habe...“ samt großgeschriebenen Nomen.', '"Ich bin..." ve "Ich habe..." ile tüm isimleri büyük harfle başlatarak iki cümle yaz.'),
        exerciseSteps: arr(
          ['Write an "Ich bin..." identity sentence', 'Add an "Ich habe..." sentence with a noun', 'Verify uppercase initials on every noun'],
          ['اكتب جملة تعريف بـ Ich bin...', 'أضف جملة بـ Ich habe... مع اسم', 'تأكد من أن كل اسم يبدأ بحرف كبير'],
          ['Phrase « Ich bin... »', 'Phrase « Ich habe... »', 'Vérifier les majuscules des noms'],
          ['Frase "Ich bin..."', 'Frase "Ich habe..."', 'Revisa las mayúsculas'],
          ['„Ich bin...“-Satz', '„Ich habe...“-Satz', 'Großschreibung prüfen'],
          ['"Ich bin..." cümlesi yaz', '"Ich habe..." cümlesi ekle', 'İsimlerin baş harflerini kontrol et']
        ),
        exerciseHint: m('Example: Ich bin Student. Ich habe ein Buch (notice Student and Buch start with capitals).', 'لاحظ أن Student وBuch وTisch تبدأ دائماً بحرف كبير.', 'Exemple : Ich bin Student. Ich habe ein Buch.', 'Ejemplo: Ich bin Student. Ich habe ein Buch.', 'Beispiel: Ich bin Student. Ich habe ein Buch.', 'Örnek: Ich bin Student. Ich habe ein Buch.'),
        quizQuestion: m('Which article is used for ALL plural nouns in German?', 'ما أداة التعريف المستخدمة لجميع الأسماء في صيغة الجمع بالألمانية؟', 'Quel article s’applique à TOUS les noms au pluriel en allemand ?', '¿Qué artículo se usa para TODOS los plurales en alemán?', 'Welcher Artikel gilt im Deutschen für ALLE Plural-Nomen?', 'Almancada TÜM çoğul isimler için hangi tanımlık kullanılır?'),
        quizOptions: arr(
          ['die (e.g., die Bücher)', 'das', 'der', 'ein'],
          ['die (مثل die Bücher)', 'das', 'der', 'ein'],
          ['die (ex. die Bücher)', 'das', 'der', 'ein'],
          ['die (ej. die Bücher)', 'das', 'der', 'ein'],
          ['die (z. B. die Bücher)', 'das', 'der', 'ein'],
          ['die (örn. die Bücher)', 'das', 'der', 'ein']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('Regardless of singular gender (der/die/das), every German plural noun uses "die".', 'بغض النظر عن جنس المفرد، يأخذ كل جمع في الألمانية أداة التعريف die.', 'Quel que soit le genre au singulier, le pluriel prend toujours « die ».', 'Sin importar el género singular, todos los plurales llevan "die".', 'Im Plural haben alle deutschen Nomen den Artikel „die“.', 'Tekil cinsi ne olursa olsun tüm Almanca çoğullar "die" alır.'),
      },
      {
        topicKey: 'de-v2-word-order',
        sessionCount: 7,
        title: m('Numbers, Days & Verb-Second Rule (V2)', 'الأرقام وترتيب الجملة: الفعل في الموضع الثاني', 'Nombres, jours et règle V2 du verbe', 'Números, días y regla del verbo en posición 2', 'Zahlen, Wochentage & V2-Satzstellung', 'Sayılar, Günler ve V2 Fiil Sırası Kuralı'),
        objective: m('Keep the conjugated verb in slot #2 in German statements—even when starting with time.', 'تثبيت الفعل المصرّف في الموضع الثاني دائماً حتى عند بدء الجملة بظرف زمان مثل Heute.', 'Placer le verbe conjugué en 2e position dans toute phrase déclarative.', 'Mantener el verbo conjugado en segunda posición incluso al empezar con tiempo.', 'Das konjugierte Verb in Aussagesätzen konsequent an Position 2 setzen.', 'Cümle zamanla başlasa bile çekimli fiili daima 2. sırada tut.'),
        conceptSummary: m('Standard: "Ich arbeite heute" (Verb #2 = arbeite). Start with time -> "Heute arbeite ich" (Verb STILL #2, subject flips to #3!).', 'القاعدة الأهم في الألمانية: الفعل ثانياً دائماً. «Ich lerne heute» أو «Heute lerne ich»؛ لا نترك الفعل يتأخر للمركز الثالث!', '« Ich arbeite heute » -> si « Heute » passe en 1er, « arbeite » reste 2e : « Heute arbeite ich ».', 'Si empiezas con tiempo, el verbo sigue segundo: "Heute arbeite ich".', 'Position 1: Heute | Position 2: arbeite | Position 3: ich.', 'Zaman başa gelirse fiil yine 2. sıradadır: Heute (1) arbeite (2) ich (3).'),
        sessionOutline: arr(
          ['Why German Verb Position Matters', 'Standard Order: Subject + Verb + Rest', 'The V2 Flip: Time + Verb + Subject', 'Numbers 1–20 & Time Words (Heute, Morgen)', 'Common Present Verbs (lernen, arbeiten, wohnen)', 'The V3 Mistake ("Heute ich lerne...")', 'Sentence Rearrangement Drill'],
          ['أهمية ترتيب الكلمات في الألمانية', 'الجملة العادية: الفاعل + الفعل + الباقي', 'قاعدة الموضع الثاني عند البدء بالوقت (Heute lerne ich)', 'الأرقام 1–20 وظروف الزمن (Heute / Morgen)', 'أفعال يومية مهمة (lernen, arbeiten, wohnen)', 'الخطأ الشهير بوضع الفعل ثالثاً', 'تطبيق قلب الجملة ببدئها بوقت'],
          ['Importance de la place du verbe', 'Ordre standard : Sujet + Verbe', 'Inversion V2 avec le temps', 'Nombres 1–20 et repères', 'Verbes clés (lernen, arbeiten)', 'L’erreur V3 à éviter', 'Atelier de réorganisation'],
          ['Por qué importa el orden verbal', 'Orden estándar', 'Inversión V2 con tiempo', 'Números 1–20 y palabras clave', 'Verbos (lernen, arbeiten)', 'Evitar error V3', 'Práctica de reordenamiento'],
          ['Bedeutung der Verbstellung', 'Grundstellung: Subjekt + Verb', 'V2 nach Zeitangabe', 'Zahlen 1–20 & Zeitwörter', 'Alltagsverben (lernen, arbeiten)', 'Typischer V3-Fehler', 'Umstell-Übung'],
          ['Almancada fiil sırasının önemi', 'Temel sıra: Özne + Fiil', 'Zamanla başlayınca V2 kuralı', '1–20 Sayılar ve Zaman kelimeleri', 'Temel fiiller (lernen, arbeiten)', 'Yaygın V3 hatasından kaçınma', 'Cümle kurma pratiği']
        ),
        visualExample: 'Ich lerne heute Deutsch -> Heute lerne ich Deutsch.',
        exerciseTitle: m('Flip a Sentence Starting With "Heute"', 'إعادة ترتيب جملة تبدأ بكلمة Heute', 'Inverser une phrase commençant par Heute', 'Reordena una frase empezando por Heute', 'V2-Umstellung mit „Heute“ üben', '"Heute" ile Başlayan V2 Cümlesi Kur'),
        exercisePrompt: m('Write a German sentence starting with "Ich" and a time word (heute / morgen), then rewrite it starting with the time word.', 'اكتب جملة تبدأ بـ Ich وتحتوي على heute أو morgen، ثم أعد كتابتها بادئاً بـ Heute مع بقاء الفعل ثانياً.', 'Écrivez une phrase commençant par Ich + heute/morgen, puis récrivez-la en commençant par Heute.', 'Escribe una frase con Ich + heute/morgen y reescríbela empezando con Heute.', 'Schreibe einen Satz mit Ich + heute/morgen und stelle ihn mit Heute an Pos. 1 um.', 'Ich + heute/morgen ile bir cümle yaz, sonra Heute’yi başa alarak V2 kuralıyla yeniden yaz.'),
        exerciseSteps: arr(
          ['Write Subject + Verb + Time', 'Move the Time word to position 1', 'Place the conjugated Verb immediately in position 2'],
          ['اكتب الفاعل + الفعل + الوقت', 'انقل كلمة الوقت إلى الموضع الأول', 'ضع الفعل المصرف مباشرة في الموضع الثاني قبل الفاعل'],
          ['Sujet + Verbe + Temps', 'Placer Temps en 1er', 'Garder Verbe en 2e'],
          ['Sujeto + Verbo + Tiempo', 'Mover Tiempo al inicio', 'Dejar el Verbo segundo'],
          ['Subjekt + Verb + Zeit', 'Zeit auf Position 1 setzen', 'Verb direkt auf Position 2'],
          ['Özne + Fiil + Zaman yaz', 'Zamanı 1. sıraya al', 'Fiili hemen 2. sıraya koy']
        ),
        exerciseHint: m('Count the chunks: [1: Heute] [2: arbeite] [3: ich] [4: viel].', 'عدّ المكونات: 1 Heute، ثم 2 الفعل، ثم 3 الفاعل ich.', 'Comptez : [1: Heute] [2: lerne] [3: ich].', 'Cuenta: [1: Heute] [2: arbeite] [3: ich].', 'Zähle: [1: Heute] [2: lerne] [3: ich].', 'Say: [1: Heute] [2: lerne] [3: ich].'),
        quizQuestion: m('Which German sentence follows the V2 rule correctly?', 'أي جملة ألمانية تطبّق قاعدة الفعل في الموضع الثاني بشكل صحيح؟', 'Quelle phrase respecte la règle V2 ?', '¿Qué oración cumple la regla V2?', 'Welcher Satz befolgt die V2-Regel korrekt?', 'V2 kuralını doğru uygulayan Almanca cümle hangisidir?'),
        quizOptions: arr(
          ['Morgen fahre ich nach Berlin.', 'Morgen ich fahre nach Berlin.', 'Ich morgen fahre nach Berlin.', 'Nach Berlin ich fahre morgen.'],
          ['Morgen fahre ich nach Berlin.', 'Morgen ich fahre nach Berlin.', 'Ich morgen fahre nach Berlin.', 'Nach Berlin ich fahre morgen.'],
          ['Morgen fahre ich nach Berlin.', 'Morgen ich fahre nach Berlin.', 'Ich morgen fahre nach Berlin.', 'Nach Berlin ich fahre morgen.'],
          ['Morgen fahre ich nach Berlin.', 'Morgen ich fahre nach Berlin.', 'Ich morgen fahre nach Berlin.', 'Nach Berlin ich fahre morgen.'],
          ['Morgen fahre ich nach Berlin.', 'Morgen ich fahre nach Berlin.', 'Ich morgen fahre nach Berlin.', 'Nach Berlin ich fahre morgen.'],
          ['Morgen fahre ich nach Berlin.', 'Morgen ich fahre nach Berlin.', 'Ich morgen fahre nach Berlin.', 'Nach Berlin ich fahre morgen.']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('[1: Morgen] [2: fahre] [3: ich] keeps the verb strictly in position 2.', '«Morgen» في الموضع 1 والفعل «fahre» مباشرة في الموضع 2 قبل الضمير «ich».', '[1: Morgen] [2: fahre] [3: ich] garde le verbe en 2e position.', '[1: Morgen] [2: fahre] [3: ich] mantiene el verbo en 2.ª posición.', '[1: Morgen] [2: fahre] [3: ich] hält das Verb auf Position 2.', '[1: Morgen] [2: fahre] [3: ich] dizilimi fiili 2. sırada tutar.'),
      },
      {
        topicKey: 'de-dialogues',
        sessionCount: 7,
        title: m('Greetings, Café Orders & Daily Questions', 'التحيات وطلب المقهى والأسئلة اليومية', 'Salutations, café et questions du quotidien', 'Saludos, café y preguntas diarias', 'Begrüßung, Café & Alltagsfragen', 'Selamlaşma, Kafe Siparişi ve Günlük Sorular'),
        objective: m('Greet smoothly, order politely using "Ich möchte...", and ask "Wo ist...?" / "Wie viel kostet...?".', 'الترحيب بأدب وطلب المشروبات بعبارة «Ich möchte...» والسؤال بـ Wo ist و Wie viel kostet.', 'Saluer, commander avec « Ich möchte... » et demander « Wo ist...? » / « Wie viel kostet...? ».', 'Saludar, pedir con "Ich möchte..." y preguntar "¿Wo ist?" / "¿Wie viel kostet?".', 'Höflich grüßen, mit „Ich möchte...“ bestellen und nach Ort/Preis fragen.', 'Kibarca selam ver, "Ich möchte..." ile sipariş ver, "Wo ist" ve "Wie viel kostet" sor.'),
        conceptSummary: m('"Ich möchte..." (I would like) + "...bitte" (please) + "Danke schön" creates polite everyday German.', 'صيغة «Ich möchte... bitte» تعني «أود ... من فضلك» وهي الطريقة المهذبة المعتمدة في ألمانيا والنمسا وسويسرا.', '« Ich möchte..., bitte » et « Danke schön » assurent une politesse impeccable.', '"Ich möchte..., bitte" y "Danke schön" son esenciales para pedir con educación.', '„Ich möchte..., bitte“ und „Danke schön“ sind die höflichen Schlüssel im Alltag.', '"Ich möchte..., bitte" ve "Danke schön" günlük Almancanın en temel kibar kalıplarıdır.'),
        sessionOutline: arr(
          ['Guten Morgen / Tag / Abend', 'Polite Order: Ich möchte ... bitte', 'Asking Where (Wo ist...?) & Price (Wie viel kostet...?)', 'Saying Excuse Me (Entschuldigung)', 'Full Bakery Conversation', 'Blunt Order vs Polite Request', 'Roleplay Dialogue'],
          ['تحيات الصباح والنهار والمساء', 'الطلب المهذب: Ich möchte ... bitte', 'السؤال عن المكان (Wo ist) والسعر (Wie viel kostet)', 'الاستئذان بلطف: Entschuldigung', 'حوار متكامل في المقهى أو المخبز', 'الطلب الخشن مقابل الأسلوب المهذب', 'كتابة حوار تطبيقي'],
          ['Salutations selon l’heure', 'Commander avec Ich möchte', 'Demander Wo ist / Wie viel kostet', 'Dire Entschuldigung', 'Dialogue en boulangerie', 'Sec vs poli', 'Jeu de rôle'],
          ['Saludos según la hora', 'Pedir con Ich möchte', 'Preguntar lugar y precio', 'Decir Entschuldigung', 'Diálogo en panadería', 'Tono directo vs cortés', 'Práctica de diálogo'],
          ['Tageszeit-Grüße', 'Bestellen mit Ich möchte', 'Fragen: Wo ist / Wie viel kostet', 'Höfliches Entschuldigung', 'Bäckerei-Dialog', 'Direkt vs höflich', 'Dialog-Training'],
          ['Günün saatine göre selamlar', 'Ich möchte ... bitte ile sipariş', 'Yer ve fiyat sorma', 'Entschuldigung ile özür/izin', 'Fırın diyaloğu', 'Kaba vs Kibar üslup', 'Diyalog pratiği']
        ),
        visualExample: 'Guten Tag! Ich möchte einen Tee, bitte. Wie viel kostet das? Danke schön!',
        exerciseTitle: m('Write a German Bakery / Café Exchange', 'كتابة حوار مخبز أو مقهى بالألمانية', 'Écrire un dialogue de café allemand', 'Escribe un diálogo en café alemán', 'Einen Café-Dialog schreiben', 'Almanca Kafe Diyaloğu Yaz'),
        exercisePrompt: m('Write a 3-line German dialogue: greeting, ordering with "Ich möchte... bitte", and asking "Wo ist..." or "Wie viel kostet...".', 'اكتب حواراً ألمانياً من 3 أسطر: تحية، طلب بعبارة Ich möchte... bitte، وسؤال عن السعر أو المكان.', 'Écrivez 3 répliques en allemand : salutation, commande « Ich möchte... bitte » et une question.', 'Escribe 3 líneas en alemán: saludo, pedido con "Ich möchte... bitte" y una pregunta.', 'Schreibe 3 Zeilen: Gruß, Bestellung mit „Ich möchte... bitte“ und eine W-Frage.', 'Selam, "Ich möchte... bitte" ile sipariş ve bir soru içeren 3 satırlık Almanca diyalog yaz.'),
        exerciseSteps: arr(
          ['Greet with Guten Tag or Hallo', 'Order with Ich möchte ... bitte', 'Ask a question starting with Wo or Wie viel'],
          ['ابدأ بـ Guten Tag أو Hallo', 'اطلب بعبارة Ich möchte ... bitte', 'اسأل بـ Wo أو Wie viel'],
          ['Saluer avec Guten Tag', 'Utiliser Ich möchte ... bitte', 'Poser une question Wo / Wie viel'],
          ['Saluda con Guten Tag', 'Usa Ich möchte ... bitte', 'Pregunta con Wo o Wie viel'],
          ['Mit Guten Tag grüßen', 'Ich möchte ... bitte nutzen', 'Mit Wo oder Wie viel fragen'],
          ['Guten Tag ile başla', 'Ich möchte ... bitte kullan', 'Wo veya Wie viel sorusu sor']
        ),
        exerciseHint: m('Most German question words begin with W (Wo, Was, Wann, Wie, Wer).', 'معظم أدوات الاستفهام الألمانية تبدأ بحرف W مثل Wo وWie وWas.', 'Les mots interrogatifs allemands commencent par W (Wo, Was, Wie...).', 'Casi todas las preguntas empiezan con W (Wo, Was, Wie...).', 'W-Fragewörter starten mit W (Wo, Was, Wann, Wie, Wer).', 'Almanca soru kelimelerinin çoğu W ile başlar (Wo, Was, Wie).'),
        quizQuestion: m('What does "Entschuldigung, wo ist der Bahnhof?" mean?', 'ما معنى العبارة «Entschuldigung, wo ist der Bahnhof?»؟', 'Que signifie « Entschuldigung, wo ist der Bahnhof? » ?', '¿Qué significa "Entschuldigung, wo ist der Bahnhof?"?', 'Wofür nutzt man „Entschuldigung, wo ist der Bahnhof?“?', '"Entschuldigung, wo ist der Bahnhof?" ne demektir?'),
        quizOptions: arr(
          ['Excuse me, where is the train station?', 'Thank you, how much is the ticket?', 'Good morning, I would like coffee.', 'See you tomorrow at work.'],
          ['عذراً، أين تقع محطة القطار؟', 'شكراً، كم سعر التذكرة؟', 'صباح الخير، أود قهوة.', 'أراك غداً في العمل.'],
          ['Excusez-moi, où est la gare ?', 'Combien coûte le billet ?', 'Je voudrais un café.', 'À demain au bureau.'],
          ['Disculpe, ¿dónde está la estación?', '¿Cuánto cuesta el boleto?', 'Quisiera un café.', 'Hasta mañana.'],
          ['Entschuldigen Sie, wo ist der Bahnhof?', 'Wie viel kostet das Ticket?', 'Ich möchte Kaffee.', 'Bis morgen.'],
          ['Affedersiniz, tren istasyonu nerede?', 'Bilet ne kadar?', 'Bir kahve istiyorum.', 'Yarın görüşürüz.']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('Entschuldigung = Excuse me, wo = where, der Bahnhof = the train station.', 'Entschuldigung تعني المعذرة، وwo أين، وder Bahnhof محطة القطار.', 'Entschuldigung = excusez-moi, wo = où, der Bahnhof = la gare.', 'Entschuldigung = disculpe, wo = dónde, Bahnhof = estación.', 'Entschuldigung + wo + der Bahnhof fragt nach dem Weg zum Bahnhof.', 'Entschuldigung = affedersiniz, wo = nerede, Bahnhof = tren istasyonu.'),
      },
      {
        topicKey: 'de-workplace-fluency',
        sessionCount: 8,
        title: m('Workplace German: Formal "Sie" & Linked Sentences', 'ألمانية العمل: صيغة الاحترام "Sie" وربط الجمل', 'Allemand pro : Vouvoiement « Sie » et connecteurs', 'Alemán laboral: Trato formal "Sie" y conectores', 'Berufsdeutsch: Formelles „Sie“ & Konnektoren', 'İş Almancası: Resmi "Sie" Hitabı ve Bağlaçlar'),
        objective: m('Address colleagues formally with Sie, link ideas with und / aber / weil, and write clean emails.', 'مخاطبة الزملاء رسمياً بصيغة Sie، وربط الجمل بـ und وaber وweil في بريد ألماني واضح.', 'Utiliser le « Sie » formel, relier avec und/aber/weil et rédiger un e-mail clair.', 'Usar "Sie" formal, conectar con und/aber/weil y escribir correos claros.', 'Kolleginnen/Kollegen mit „Sie“ ansprechen, mit und/aber/weil verbinden und E-Mails schreiben.', 'Resmi "Sie" hitabını, und/aber/weil bağlaçlarını kullanarak net iş e-postası yaz.'),
        conceptSummary: m('Always capitalize formal "Sie" (you)! Use "Sehr geehrte(r)..." or "Guten Tag...", share clear status, and close with "Mit freundlichen Grüßen".', 'نكتب ضمير الاحترام Sie بحرف كبير دائماً في الرسائل الرسمية، ونختم بـ «Mit freundlichen Grüßen» (مع أطيب التحيات).', '« Sie » formel prend toujours une majuscule. Signez « Mit freundlichen Grüßen ».', 'El formal "Sie" siempre lleva mayúscula. Cierra con "Mit freundlichen Grüßen".', 'Formelles „Sie“ immer großschreiben; Schlussformel: „Mit freundlichen Grüßen“.', 'Resmi "Sie" daima büyük yazılır; kapanışta "Mit freundlichen Grüßen" kullanılır.'),
        sessionOutline: arr(
          ['Formal "Sie" vs Informal "du"', 'Email Greetings & Capitalized Sie', 'Connecting Ideas: und, aber, denn, deshalb', 'V2 vs Verb-End with "weil" Preview', 'Clear Task Status Phrasing', 'Casual Mistake vs Formal Email', 'Compose a Professional German Note', 'German Track Mastery Check'],
          ['الفرق بين صيغة الاحترام Sie و du', 'افتتاحية البريد وكتابة Sie بحرف كبير', 'أدوات الربط: und و aber و deshalb', 'تأخير الفعل في نهاية جملة weil', 'توضيح حالة المشروع بالألمانية', 'رسالة غير رسمية مقابل رسالة رسمية متقنة', 'كتابة رسالة عمل ألمانية مترابطة', 'مراجعة إتقان مسار الألمانية'],
          ['« Sie » vs « du »', 'Ouverture d’e-mail', 'Connecteurs und, aber, deshalb', 'Le verbe à la fin avec « weil »', 'Annoncer un statut', 'Familier vs Formel', 'Rédiger un message', 'Validation du parcours'],
          ['Uso de "Sie" frente a "du"', 'Saludos en correos', 'Conectores und, aber, deshalb', 'Verbo final tras "weil"', 'Estado del proyecto', 'Informal vs Formal', 'Escribir correo', 'Chequeo final'],
          ['Formelles „Sie“ vs „du“', 'E-Mail-Anrede', 'Konnektoren und, aber, deshalb', 'Endstellung nach „weil“', 'Projektstatus melden', 'Umgangssprachlich vs Profi', 'E-Mail verfassen', 'Abschluss-Check'],
          ['Resmi "Sie" vs Samimi "du"', 'E-posta hitapları', 'Bağlaçlar: und, aber, deshalb', '"weil" ile fiilin sona gitmesi', 'Proje durumu bildirme', 'Günlük vs Resmi üslup', 'İş mesajı yazma', 'Almanca parkuru kontrolü']
        ),
        visualExample: 'Guten Tag Frau Weber, der Bericht ist fertig. Mit freundlichen Grüßen,',
        exerciseTitle: m('Draft a Polite Formal German Email', 'كتابة بريد عمل رسمي بالألمانية', 'Rédiger un e-mail professionnel allemand', 'Redacta un correo formal en alemán', 'Formelle Berufs-E-Mail schreiben', 'Resmi Almanca İş E-postası Yaz'),
        exercisePrompt: m('Write a 3-line formal German note using "Guten Tag", "deshalb" or "und", and "Mit freundlichen Grüßen".', 'اكتب رسالة عمل ألمانية قصيرة تستخدم فيها Guten Tag وأداة ربط (deshalb أو und) وخاتمة Mit freundlichen Grüßen.', 'Écrivez un message formel de 3 lignes avec Guten Tag, deshalb/und et Mit freundlichen Grüßen.', 'Escribe una nota formal de 3 líneas con Guten Tag, deshalb/und y Mit freundlichen Grüßen.', 'Schreibe eine 3-zeilige E-Mail mit Guten Tag, deshalb/und und Mit freundlichen Grüßen.', 'Guten Tag, deshalb/und ve Mit freundlichen Grüßen içeren 3 satırlık resmi e-posta yaz.'),
        exerciseSteps: arr(
          ['Open with Guten Tag / Hallo', 'State a clear update with und or deshalb', 'Close with Mit freundlichen Grüßen'],
          ['ابدأ بـ Guten Tag', 'اذكر التحديث مستخدماً und أو deshalb', 'اختم بـ Mit freundlichen Grüßen'],
          ['Ouvrir avec Guten Tag', 'Ajouter le statut avec und/deshalb', 'Signer Mit freundlichen Grüßen'],
          ['Abre con Guten Tag', 'Indica estado con und/deshalb', 'Cierra con Mit freundlichen Grüßen'],
          ['Mit Guten Tag starten', 'Status mit und/deshalb nennen', 'Mit freundlichen Grüßen schließen'],
          ['Guten Tag ile başla', 'und veya deshalb ile durum yaz', 'Mit freundlichen Grüßen ile bitir']
        ),
        exerciseHint: m('Keep "Sie" capitalized when addressing the recipient.', 'تذكّر كتابة ضمير المخاطب Sie بحرف S كبير دائماً.', 'Pensez à la majuscule sur « Sie ».', 'Escribe "Sie" siempre con S mayúscula.', '„Sie“ in der Anrede immer großschreiben.', 'Hitap zamiri "Sie" her zaman büyük S ile başlar.'),
        quizQuestion: m('What is the standard formal closing for a German workplace email?', 'ما الخاتمة الرسمية المعتمدة لرسائل العمل بالألمانية؟', 'Quelle formule clôt formellement un e-mail allemand ?', '¿Cuál es la despedida formal estándar en alemán?', 'Wie lautet die formelle Standard-Grußformel auf Deutsch?', 'Almanca resmi iş e-postalarının standart kapanışı hangisidir?'),
        quizOptions: arr(
          ['Mit freundlichen Grüßen', 'Tschüssi!', 'Bis gleich du', 'Hey Chef'],
          ['Mit freundlichen Grüßen', 'Tschüssi!', 'Bis gleich du', 'Hey Chef'],
          ['Mit freundlichen Grüßen', 'Tschüssi!', 'Bis gleich du', 'Hey Chef'],
          ['Mit freundlichen Grüßen', 'Tschüssi!', 'Bis gleich du', 'Hey Chef'],
          ['Mit freundlichen Grüßen', 'Tschüssi!', 'Bis gleich du', 'Hey Chef'],
          ['Mit freundlichen Grüßen', 'Tschüssi!', 'Bis gleich du', 'Hey Chef']
        ),
        quizCorrectIndex: 0,
        quizExplanation: m('"Mit freundlichen Grüßen" is the universal polite closing in business German.', 'عبارة «Mit freundlichen Grüßen» تعادل «مع أطيب التحيات» وتُستخدم في كل الرسائل المهنية.', '« Mit freundlichen Grüßen » équivaut à « Cordialement ».', '"Mit freundlichen Grüßen" equivale a "Atentamente".', '„Mit freundlichen Grüßen“ ist die Standard-Schlussformel.', '"Mit freundlichen Grüßen" Almanca iş yazışmalarının standart saygılı kapanışıdır.'),
      },
    ],
  },
};

export function buildLanguageModules(
  subSkillId: string,
  language: LearningLanguage
): LearningModule[] | null {
  const blueprint = LANGUAGE_TRACKS[subSkillId];
  if (!blueprint) return null;

  const langMetaLabels: Record<string, Multi> = {
    'sub-lang-english': m('English', 'الإنجليزية', 'Anglais', 'Inglés', 'Englisch', 'İngilizce'),
    'sub-lang-arabic': m('Arabic', 'العربية', 'Arabe', 'Árabe', 'Arabisch', 'Arapça'),
    'sub-lang-french': m('French', 'الفرنسية', 'Français', 'Francés', 'Französisch', 'Fransızca'),
    'sub-lang-spanish': m('Spanish', 'الإسبانية', 'Espagnol', 'Español', 'Spanisch', 'İspanyolca'),
    'sub-lang-german': m('German', 'الألمانية', 'Allemand', 'Alemán', 'Deutsch', 'Almanca'),
  };

  const targetName = langMetaLabels[subSkillId]?.[language] ?? 'Language';

  return [0, 1, 2].map((modIdx) => {
    const startIdx = modIdx * 2;
    const modLessons: Lesson[] = blueprint.lessons
      .slice(startIdx, startIdx + 2)
      .map((seed, localIdx) => {
        const order = startIdx + localIdx + 1;
        const modId = `${subSkillId}-m${modIdx + 1}`;
        const outline = seed.sessionOutline[language] ?? [];
        return {
          id: `${modId}-l${localIdx + 1}`,
          moduleId: modId,
          subSkillId,
          order,
          title: seed.title[language],
          sessionCount: seed.sessionCount,
          sessionOutline: outline,
          xpReward: 40 + order * 5,
          objectives: [
            seed.objective[language],
            outline[1] ?? seed.title[language],
            outline[outline.length - 1] ?? seed.exerciseTitle[language],
          ],
          conceptSummary: seed.conceptSummary[language],
          practicalExample: seed.visualExample,
          exercise: {
            title: seed.exerciseTitle[language],
            prompt: seed.exercisePrompt[language],
            deliverableSteps: seed.exerciseSteps[language],
            hint: seed.exerciseHint[language],
          },
          quiz: {
            question: seed.quizQuestion[language],
            options: seed.quizOptions[language],
            correctIndex: seed.quizCorrectIndex,
            explanation: seed.quizExplanation[language],
          },
        };
      });

    return {
      id: `${subSkillId}-m${modIdx + 1}`,
      subSkillId,
      order: modIdx + 1,
      title: `${targetName} · ${blueprint.moduleTitles[modIdx][language]}`,
      summary: blueprint.moduleSummaries[modIdx][language],
      lessons: modLessons,
    };
  });
}
