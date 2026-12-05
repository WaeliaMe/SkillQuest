import type { LearningLanguage, SkillCategoryId } from '../types/skillquest';

export type MultiLangMap = Record<LearningLanguage, string>;

export interface LocalizedCategoryCopy {
  name: MultiLangMap;
  shortName: MultiLangMap;
  description: MultiLangMap;
  outcomeSummary: MultiLangMap;
}

export interface LocalizedSubSkillCopy {
  name: MultiLangMap;
  shortDescription: MultiLangMap;
  learningPathTitle: MultiLangMap;
  learningPathSummary: MultiLangMap;
  tags: Record<LearningLanguage, string[]>;
}

export const CATEGORY_TRANSLATIONS: Partial<Record<SkillCategoryId, LocalizedCategoryCopy>> = {
  'languages-communication': {
    name: {
      en: 'Languages (Alphabet to Fluency)',
      ar: 'تعلم اللغات (من الحروف حتى الطلاقة)',
      fr: 'Langues (De l’Alphabet à la Fluidité)',
      es: 'Idiomas (Del Alfabeto a la Fluidez)',
      de: 'Sprachen (Vom Alphabet zur Sprachsicherheit)',
      tr: 'Diller (Alfabe ile Başlayan Akıcılık)',
    },
    shortName: {
      en: 'Languages',
      ar: 'اللغات',
      fr: 'Langues',
      es: 'Idiomas',
      de: 'Sprachen',
      tr: 'Diller',
    },
    description: {
      en: 'Learn English, Arabic, French, Spanish, or German step by step from alphabet & sounds to vocabulary, grammar, and real conversations—explained in your interface language.',
      ar: 'تعلّم الإنجليزية أو العربية أو الفرنسية أو الإسبانية أو الألمانية من الصفر: الحروف والنطق، ثم المفردات والقواعد، وصولاً للمحادثات الواقعية مع شرح بلغة واجهتك.',
      fr: 'Apprenez l’anglais, l’arabe, le français, l’espagnol ou l’allemand étape par étape : alphabet, sons, vocabulaire, grammaire et dialogues expliqués dans votre langue.',
      es: 'Aprende inglés, árabe, francés, español o alemán paso a paso: alfabeto, pronunciación, vocabulario, gramática y conversación explicados en tu idioma.',
      de: 'Lerne Englisch, Arabisch, Französisch, Spanisch oder Deutsch Schritt für Schritt vom Alphabet bis zu Alltagsdialogen – mit Erklärungen in deiner Sprache.',
      tr: 'İngilizce, Arapça, Fransızca, İspanyolca veya Almancayı sıfırdan öğrenin: alfabe ve seslerden kelimelere, dilbilgisine ve gerçek diyaloglara arayüz dilinizde anlatımla ulaşın.',
    },
    outcomeSummary: {
      en: 'Master your chosen language from alphabet & core words to real-world conversation',
      ar: 'أتقن لغتك المختارة من الحروف والكلمات الأولى حتى الحوار الواثق',
      fr: 'Maîtrisez la langue choisie de l’alphabet jusqu’aux conversations réelles',
      es: 'Domina el idioma elegido desde el alfabeto hasta conversaciones reales',
      de: 'Beherrsche deine Zielsprache vom Alphabet bis zu sicheren Dialogen',
      tr: 'Seçtiğiniz dili alfabeden başlayarak gerçek sohbetlere kadar öğrenin',
    },
  },
  'entrepreneurship-pm': {
    name: {
      en: 'Business Management & Entrepreneurship',
      ar: 'إدارة الأعمال وريادة المشاريع',
      fr: 'Gestion d’Entreprise & Entrepreneuriat',
      es: 'Gestión Empresarial y Emprendimiento',
      de: 'Unternehmensführung & Unternehmertum',
      tr: 'İşletme Yönetimi ve Girişimcilik',
    },
    shortName: {
      en: 'Business Mgmt',
      ar: 'إدارة الأعمال',
      fr: 'Gestion',
      es: 'Gestión',
      de: 'Management',
      tr: 'İşletme',
    },
    description: {
      en: 'Lead operations, validate product demand, structure Agile execution sprints, build pricing models, and manage strategic roadmaps.',
      ar: 'تعلّم قيادة المشاريع، دراسة السوق، التخطيط الإداري والرشاقة المؤسسية، نماذج التسعير، وبناء خطط التنفيذ الاستراتيجية.',
      fr: 'Pilotez les opérations, validez la demande, structurez les sprints Agiles et bâtissez des modèles économiques durables.',
      es: 'Lidera operaciones, valida demanda de mercado, organiza sprints ágiles y diseña modelos de negocio sostenibles.',
      de: 'Steuere Abläufe, validiere Nachfrage, plane agile Sprints und entwickle tragfähige Geschäftsmodelle.',
      tr: 'Operasyonları yönetin, pazar talebini doğrulayın, çevik sprintler kurun ve sürdürülebilir iş modelleri tasarlayın.',
    },
    outcomeSummary: {
      en: 'Plan, launch, and manage teams and profitable ventures cleanly',
      ar: 'خطط وأطلق وأدر فرق العمل والمشاريع الربحية باحترافية',
      fr: 'Planifier, lancer et gérer des équipes et projets rentables',
      es: 'Planifica, lanza y dirige equipos y proyectos rentables',
      de: 'Teams und profitable Projekte strukturiert planen und führen',
      tr: 'Ekipleri ve kârlı girişimleri planlayın, başlatın ve yönetin',
    },
  },
  'programming-software': {
    name: {
      en: 'Programming & Software Development',
      ar: 'البرمجة وتطوير البرمجيات',
      fr: 'Programmation & Développement Logiciel',
      es: 'Programación y Desarrollo de Software',
      de: 'Programmierung & Softwareentwicklung',
      tr: 'Programlama ve Yazılım Geliştirme',
    },
    shortName: {
      en: 'Programming',
      ar: 'البرمجة',
      fr: 'Programmation',
      es: 'Programación',
      de: 'Programmierung',
      tr: 'Programlama',
    },
    description: {
      en: 'Master TypeScript web apps, Python automation, backend APIs, relational databases, and automated software testing.',
      ar: 'أتقن تطوير تطبيقات الويب بـ TypeScript، وأتمتة Python، وبناء واجهات البرمجة APIs، وقواعد البيانات واختبارات الجودة.',
      fr: 'Maîtrisez les applications web TypeScript, l’automatisation Python, les APIs backend, bases de données et tests logiciels.',
      es: 'Domina aplicaciones web con TypeScript, automatización en Python, APIs backend, bases de datos y pruebas de software.',
      de: 'Beherrsche TypeScript-Web-Apps, Python-Automatisierung, Backend-APIs, relationale Datenbanken und Softwaretests.',
      tr: 'TypeScript web uygulamaları, Python otomasyonu, backend API’ler, veritabanları ve yazılım testlerinde uzmanlaşın.',
    },
    outcomeSummary: {
      en: 'Build production apps, backend APIs, and clean tested codebases',
      ar: 'طوّر تطبيقات حقيقية وواجهات برمجية متكاملة بكود نظيف ومختبر',
      fr: 'Concevez des applications web, APIs fiables et code testé',
      es: 'Construye aplicaciones reales, APIs seguras y código probado',
      de: 'Produktiv-Apps, Backend-APIs und sauber getesteten Code entwickeln',
      tr: 'Üretime hazır uygulamalar, API’ler ve test edilmiş kodlar geliştirin',
    },
  },
  'artificial-intelligence': {
    name: {
      en: 'Artificial Intelligence & Prompt Systems',
      ar: 'الذكاء الاصطناعي وهندسة الأوامر',
      fr: 'Intelligence Artificielle & Systèmes Prompt',
      es: 'Inteligencia Artificial y Sistemas Prompt',
      de: 'Künstliche Intelligenz & Prompt-Systeme',
      tr: 'Yapay Zeka ve İstem Sistemleri',
    },
    shortName: {
      en: 'AI Systems',
      ar: 'الذكاء الاصطناعي',
      fr: 'IA',
      es: 'IA',
      de: 'KI',
      tr: 'Yapay Zeka',
    },
    description: {
      en: 'Architect deterministic prompt systems, automate knowledge workflows, build grounded RAG apps, and audit model accuracy.',
      ar: 'صمّم أنظمة أوامر احترافية، وأتمت سير العمل المعرفي، وابنِ تطبيقات البحث الموثقة RAG وقيّم دقة النماذج.',
      fr: 'Concevez des systèmes de prompts fiables, automatisez les flux, créez des apps RAG et auditez la qualité IA.',
      es: 'Diseña sistemas de prompts fiables, automatiza flujos de trabajo, crea apps RAG y evalúa la precisión de modelos.',
      de: 'Entwickle verlässliche Prompt-Systeme, automatisiere Workflows, baue RAG-Apps und prüfe Modellqualität.',
      tr: 'Güvenilir istem sistemleri kurun, iş akışlarını otomatikleştirin, RAG uygulamaları geliştirin ve model kalitesini ölçün.',
    },
    outcomeSummary: {
      en: 'Deploy reliable AI workflows and verification guardrails',
      ar: 'ابنِ أنظمة ذكاء اصطناعي عملية موثوقة ومضبوطة الجودة',
      fr: 'Déployez des flux IA fiables avec garde-fous de qualité',
      es: 'Implementa flujos de IA fiables con controles de verificación',
      de: 'Zuverlässige KI-Workflows mit Qualitätsprüfungen umsetzen',
      tr: 'Doğrulama kurallarına sahip güvenilir yapay zeka akışları kurun',
    },
  },
  'digital-marketing': {
    name: {
      en: 'Digital Marketing & Growth',
      ar: 'التسويق الرقمي والنمو',
      fr: 'Marketing Digital & Croissance',
      es: 'Marketing Digital y Crecimiento',
      de: 'Digitales Marketing & Wachstum',
      tr: 'Dijital Pazarlama ve Büyüme',
    },
    shortName: {
      en: 'Marketing',
      ar: 'التسويق الرقمي',
      fr: 'Marketing',
      es: 'Marketing',
      de: 'Marketing',
      tr: 'Pazarlama',
    },
    description: {
      en: 'Write high-converting landing copy, capture organic search intent with SEO, run launch funnels, and improve user retention.',
      ar: 'اكتب صفحات هبوط عالية التحويل، واستقطب الزيارات عبر SEO، وأدر حملات الإطلاق وتحسين الاحتفاظ بالعملاء.',
      fr: 'Optimisez la conversion des pages, le référencement SEO, les lancements multicanaux et la rétention client.',
      es: 'Redacta páginas de alta conversión, posiciona con SEO, ejecuta lanzamientos y mejora la retención de clientes.',
      de: 'Optimiere Landingpage-Conversion, SEO-Wachstum, Launch-Kampagnen und Kundenbindung.',
      tr: 'Yüksek dönüşümlü açılış sayfaları, SEO arama büyümesi, lansman hunileri ve kullanıcı tutundurma stratejileri kurun.',
    },
    outcomeSummary: {
      en: 'Turn visitors into loyal customers with measurable growth systems',
      ar: 'حوّل الزوار إلى عملاء دائمين عبر حملات نمو قابلة للقياس',
      fr: 'Transformez vos visiteurs en clients fidèles grâce à des systèmes mesurables',
      es: 'Convierte visitantes en clientes mediante sistemas de crecimiento medibles',
      de: 'Besucher mit messbaren Wachstumssystemen in treue Kunden verwandeln',
      tr: 'Ölçülebilir büyüme sistemleriyle ziyaretçileri sadık müşterilere dönüştürün',
    },
  },
  'finance-business': {
    name: {
      en: 'Finance & Business Economics',
      ar: 'المالية واقتصاديات الأعمال',
      fr: 'Finance & Économie d’Entreprise',
      es: 'Finanzas y Economía Empresarial',
      de: 'Finanzen & Betriebswirtschaft',
      tr: 'Finans ve İşletme Ekonomisi',
    },
    shortName: {
      en: 'Finance',
      ar: 'المالية',
      fr: 'Finance',
      es: 'Finanzas',
      de: 'Finanzen',
      tr: 'Finans',
    },
    description: {
      en: 'Model unit economics (CAC/LTV), forecast cash flow, read P&L statements fluently, and make disciplined capital decisions.',
      ar: 'احسب اقتصاديات الوحدة، وتوقّع التدفقات النقدية، واقرأ القوائم المالية بدقة لاتخاذ قرارات استثمار وتسعير سليمة.',
      fr: 'Modélisez l’économie unitaire, prévoyez la trésorerie, lisez les bilans et optimisez l’allocation du capital.',
      es: 'Modela economía unitaria, proyecta flujo de caja, interpreta estados financieros y decide inversiones con rigor.',
      de: 'Modelliere Unit Economics, plane Cashflows, verstehe Bilanzen und triff fundierte Kapitalentscheidungen.',
      tr: 'Birim ekonomisi modelleyin, nakit akışı öngörün, mali tabloları okuyun ve doğru sermaye kararları alın.',
    },
    outcomeSummary: {
      en: 'Make profitable pricing, budget, and capital allocation decisions',
      ar: 'اتخذ قرارات مالية وتسعيرية دقيقة تحمي الأرباح والنمو',
      fr: 'Prenez des décisions rentables sur les prix, budgets et capitaux',
      es: 'Toma decisiones rentables de precios, presupuesto y capital',
      de: 'Profitable Entscheidungen bei Preisen, Budgets und Kapital treffen',
      tr: 'Kârlı fiyatlandırma, bütçe ve sermaye tahsisi kararları verin',
    },
  },
  'data-analytics': {
    name: {
      en: 'Data Analytics & Business Intelligence',
      ar: 'تحليل البيانات وذكاء الأعمال',
      fr: 'Analyse de Données & Business Intelligence',
      es: 'Analítica de Datos e Inteligencia de Negocio',
      de: 'Datenanalyse & Business Intelligence',
      tr: 'Veri Analitiği ve İş Zekası',
    },
    shortName: {
      en: 'Data Analytics',
      ar: 'تحليل البيانات',
      fr: 'Données',
      es: 'Datos',
      de: 'Datenanalyse',
      tr: 'Veri Analizi',
    },
    description: {
      en: 'Query databases with SQL, build cohort retention matrices, automate executive KPI dashboards, and explore data with Python.',
      ar: 'استعلم عن البيانات بلغة SQL، وابنِ مصفوفات الاحتفاظ، ولوحات مؤشرات الأداء KPIs، وحلّل البيانات بـ Python.',
      fr: 'Interrogez vos données en SQL, analysez la rétention par cohortes, automatisez les tableaux de bord et utilisez Python.',
      es: 'Consulta bases de datos con SQL, crea matrices de retención, diseña tableros KPI y analiza datos con Python.',
      de: 'Abfragen mit SQL schreiben, Kohortenanalysen erstellen, KPI-Dashboards bauen und Daten mit Python auswerten.',
      tr: 'SQL ile veritabanı sorgulayın, kohort tutundurma tabloları, yönetici KPI panoları ve Python veri analizi yapın.',
    },
    outcomeSummary: {
      en: 'Turn raw datasets into clear KPIs and visual decisions',
      ar: 'حوّل البيانات الخام إلى مؤشرات أداء وقرارات بصرية دقيقة',
      fr: 'Transformez les données brutes en KPIs clairs et décisions visuelles',
      es: 'Convierte datos brutos en KPIs claros y decisiones visuales',
      de: 'Rohdaten in klare KPIs und fundierte Entscheidungen übersetzen',
      tr: 'Ham verileri net KPI’lara ve görsel kararlara dönüştürün',
    },
  },
  'design-creativity': {
    name: {
      en: 'Design & UI/UX Product Craft',
      ar: 'التصميم وتجربة المستخدم UI/UX',
      fr: 'Design & Conception UI/UX',
      es: 'Diseño y Experiencia UI/UX',
      de: 'Design & UI/UX Produktgestaltung',
      tr: 'Tasarım ve UI/UX Ürün Deneyimi',
    },
    shortName: {
      en: 'Design',
      ar: 'التصميم',
      fr: 'Design',
      es: 'Diseño',
      de: 'Design',
      tr: 'Tasarım',
    },
    description: {
      en: 'Design intuitive user journeys, scalable component design systems, cohesive brand identity, and responsive prototypes.',
      ar: 'صمّم رحلات مستخدم واضحة، وأنظمة مكونات قابلة للتوسع، وهويات بصرية متماسكة، ونماذج أولية تفاعلية.',
      fr: 'Concevez des parcours UI/UX fluides, des design systems évolutifs, une identité de marque et des prototypes interactifs.',
      es: 'Diseña flujos UI/UX intuitivos, sistemas de diseño escalables, identidad visual y prototipos interactivos.',
      de: 'Gestalte intuitive UI/UX-Flows, skalierbare Design-Systeme, Markenidentität und interaktive Prototypen.',
      tr: 'Sezgisel UI/UX akışları, ölçeklenebilir tasarım sistemleri, marka kimliği ve etkileşimli prototipler oluşturun.',
    },
    outcomeSummary: {
      en: 'Craft accessible interfaces and cohesive visual design systems',
      ar: 'ابتكر واجهات احترافية سهلة الاستخدام وأنظمة تصميم متكاملة',
      fr: 'Créez des interfaces accessibles et des systèmes de design cohérents',
      es: 'Crea interfaces accesibles y sistemas visuales coherentes',
      de: 'Barrierefreie Oberflächen und stimmige Design-Systeme gestalten',
      tr: 'Erişilebilir arayüzler ve uyumlu görsel tasarım sistemleri geliştirin',
    },
  },
  cybersecurity: {
    name: {
      en: 'Cybersecurity & App Hardening',
      ar: 'الأمن السيبراني وحماية التطبيقات',
      fr: 'Cybersécurité & Sécurité Applicative',
      es: 'Ciberseguridad y Protección de Apps',
      de: 'Cybersicherheit & App-Schutz',
      tr: 'Siber Güvenlik ve Uygulama Güvenliği',
    },
    shortName: {
      en: 'Cybersecurity',
      ar: 'الأمن السيبراني',
      fr: 'Cybersécurité',
      es: 'Ciberseguridad',
      de: 'Sicherheit',
      tr: 'Siber Güvenlik',
    },
    description: {
      en: 'Defend web apps against OWASP threats, secure sessions & database access rules, model threats, and lock down APIs.',
      ar: 'احمِ تطبيقات الويب من ثغرات OWASP، وأمّن الجلسات وصلاحيات قواعد البيانات، ونمذج التهديدات وحدّ من مخاطر الـ API.',
      fr: 'Protégez les apps contre les failles OWASP, sécurisez sessions et accès données, et réalisez des audits de menaces.',
      es: 'Protege aplicaciones frente a riesgos OWASP, asegura sesiones y reglas de acceso, y audita amenazas.',
      de: 'Schütze Web-Apps vor OWASP-Risiken, härte Authentifizierung & Zugriffsregeln und erstelle Bedrohungsmodelle.',
      tr: 'Web uygulamalarını OWASP tehditlerine karşı koruyun, kimlik doğrulama ve veritabanı kurallarını güçlendirin.',
    },
    outcomeSummary: {
      en: 'Audit vulnerabilities and enforce defense-in-depth protections',
      ar: 'افحص الثغرات وطبق حماية متعددة الطبقات للتطبيقات والبيانات',
      fr: 'Auditez les vulnérabilités et appliquez une défense en profondeur',
      es: 'Audita vulnerabilidades y aplica protección en profundidad',
      de: 'Schwachstellen prüfen und mehrstufigen Schutz durchsetzen',
      tr: 'Güvenlik açıklarını denetleyin ve çok katmanlı koruma uygulayın',
    },
  },
  ecommerce: {
    name: {
      en: 'E-commerce & Storefront Growth',
      ar: 'التجارة الإلكترونية ونمو المتاجر',
      fr: 'E-commerce & Croissance Boutique',
      es: 'Comercio Electrónico y Tiendas',
      de: 'E-Commerce & Shop-Wachstum',
      tr: 'E-Ticaret ve Mağaza Büyütme',
    },
    shortName: {
      en: 'E-commerce',
      ar: 'التجارة الإلكترونية',
      fr: 'E-commerce',
      es: 'E-commerce',
      de: 'E-Commerce',
      tr: 'E-Ticaret',
    },
    description: {
      en: 'Optimize product pages and checkout conversion, manage sourcing economics, automate cart recovery, and grow order value.',
      ar: 'حسّن صفحات المنتجات وإتمام الدفع، وأدر سلاسل التوريد والتكاليف، واستعد السلات المتروكة وارفع قيمة الطلب.',
      fr: 'Optimisez les fiches produits et le tunnel d’achat, gérez les marges fournisseurs et relancez les paniers abandonnés.',
      es: 'Optimiza páginas de producto y pago, gestiona costos de proveedores, recupera carritos y aumenta el ticket medio.',
      de: 'Optimiere Produktseiten und Checkout, kalkuliere Beschaffungsmargen und steigere Wiederkaufraten.',
      tr: 'Ürün sayfalarını ve ödeme dönüşümünü optimize edin, tedarik maliyetlerini yönetin ve sepet kurtarma akışları kurun.',
    },
    outcomeSummary: {
      en: 'Scale online stores with healthy unit margins and repeat buyers',
      ar: 'ضاعف مبيعات متجرك الإلكتروني مع الحفاظ على هامش ربح قوي',
      fr: 'Développez votre boutique en ligne avec des marges saines',
      es: 'Escala tiendas online con márgenes saludables y recompra',
      de: 'Online-Shops mit gesunden Margen und Stammkunden skalieren',
      tr: 'Sağlıklı kâr marjları ve sadık alıcılarla çevrimiçi mağazaları büyütün',
    },
  },
};

export const SUBSKILL_TRANSLATIONS: Record<string, LocalizedSubSkillCopy> = {
  // 1. 5 Independent Target-Language Tracks (Alphabet -> Vocabulary -> Grammar -> Dialogues)
  'sub-lang-english': {
    name: {
      en: 'Learn English (Alphabet to Fluency)',
      ar: 'تعلّم اللغة الإنجليزية (من الحروف حتى الطلاقة)',
      fr: 'Apprendre l’Anglais (Alphabet à Fluidité)',
      es: 'Aprender Inglés (Del Alfabeto a la Fluidez)',
      de: 'Englisch lernen (Alphabet bis Sprachsicherheit)',
      tr: 'İngilizce Öğren (Alfabeden Akıcılığa)',
    },
    shortDescription: {
      en: 'Start from English A–Z letters, phonics, articles (a/an/the), core verbs, and real travel & workplace dialogues.',
      ar: 'ابدأ من الحروف الإنجليزية A–Z والأصوات، ثم الكلمات وأدوات التعريف والأفعال، وصولاً لمحادثات السفر والعمل.',
      fr: 'Commencez par l’alphabet anglais A–Z, les sons, les articles et les verbes jusqu’aux dialogues pro.',
      es: 'Comienza con el alfabeto inglés A–Z, fonética, artículos y verbos hasta conversaciones reales.',
      de: 'Starte mit dem englischen Alphabet A–Z, Lauten, Artikeln und Verben bis zu echten Dialogen.',
      tr: 'İngilizce A–Z harfleri ve seslerden başlayıp artikellere, temel fiillere ve iş diyaloglarına ilerleyin.',
    },
    learningPathTitle: {
      en: 'English Mastery Track',
      ar: 'مسار إتقان الإنجليزية',
      fr: 'Parcours Anglais Complet',
      es: 'Ruta Completa de Inglés',
      de: 'Englisch-Komplettpfad',
      tr: 'Kapsamlı İngilizce Yolu',
    },
    learningPathSummary: {
      en: 'Alphabet, core vocabulary, daily tenses, and practical conversations in English.',
      ar: 'منهج متكامل للحروف الإنجليزية والمفردات والأزمنة والمحادثات العملية.',
      fr: 'Alphabet, vocabulaire clé, temps du quotidien et conversations en anglais.',
      es: 'Alfabeto, vocabulario base, tiempos verbales y conversación en inglés.',
      de: 'Alphabet, Grundwortschatz, Zeitformen und Alltagsgespräche auf Englisch.',
      tr: 'İngilizce alfabe, temel kelimeler, zamanlar ve günlük diyaloglar.',
    },
    tags: {
      en: ['English A-Z', 'Phonics', 'Daily English'],
      ar: ['حروف الإنجليزية', 'النطق', 'المحادثة'],
      fr: ['Alphabet A-Z', 'Phonétique', 'Anglais courant'],
      es: ['Alfabeto A-Z', 'Fonética', 'Inglés diario'],
      de: ['Alphabet A-Z', 'Aussprache', 'Alltagsenglisch'],
      tr: ['İngilizce A-Z', 'Telaffuz', 'Günlük İngilizce'],
    },
  },
  'sub-lang-arabic': {
    name: {
      en: 'Learn Arabic (Alphabet to Fluency)',
      ar: 'تعلّم اللغة العربية (من الأبجدية حتى الفصاحة)',
      fr: 'Apprendre l’Arabe (Alphabet à Fluidité)',
      es: 'Aprender Árabe (Del Alfabeto a la Fluidez)',
      de: 'Arabisch lernen (Alphabet bis Sprachsicherheit)',
      tr: 'Arapça Öğren (Elifba’dan Akıcı İfadeye)',
    },
    shortDescription: {
      en: 'Master the 28 Arabic letters & vowels (Fatha/Kasra/Damma), connected script, greetings, verbs, and fluent paragraphs.',
      ar: 'أتقن الحروف الـ 28 والحركات (الفتحة والكسرة والضمة) وأشكال الوصل، ثم المفردات والأفعال والتعبير الفصيح.',
      fr: 'Maîtrisez les 28 lettres arabes, les voyelles brèves, l’écriture liée, les salutations et les dialogues.',
      es: 'Domina las 28 letras árabes, vocales cortas, escritura conectada, saludos y conversación.',
      de: 'Beherrsche die 28 arabischen Buchstaben, Kurzvokale, verbundene Schrift und Alltagsdialoge.',
      tr: '28 Arapça harfi, harekeleri, bitişik yazımı, selamlaşmaları ve akıcı cümle kurmayı öğrenin.',
    },
    learningPathTitle: {
      en: 'Arabic Mastery Track',
      ar: 'مسار إتقان العربية',
      fr: 'Parcours Arabe Complet',
      es: 'Ruta Completa de Árabe',
      de: 'Arabisch-Komplettpfad',
      tr: 'Kapsamlı Arapça Yolu',
    },
    learningPathSummary: {
      en: 'Arabic alphabet, Harakat pronunciation, core nouns & verbs, and connected formal expression.',
      ar: 'تعلم الأبجدية العربية والتشكيل والمفردات والأفعال والكتابة المترابطة خطوة بخطوة.',
      fr: 'Alphabet arabe, voyelles, noms et verbes essentiels et expression structurée.',
      es: 'Alfabeto árabe, vocalización, vocabulario clave y expresión conectada.',
      de: 'Arabisches Alphabet, Vokalzeichen, Grundwortschatz und verbundene Sätze.',
      tr: 'Arapça alfabe, hareke okunuşu, temel kelimeler ve akıcı ifade.',
    },
    tags: {
      en: ['Arabic 28 Letters', 'Harakat', 'Daily Arabic'],
      ar: ['الأبجدية العربية', 'التشكيل', 'الفصاحة'],
      fr: ['28 Lettres', 'Voyelles', 'Arabe courant'],
      es: ['28 Letras', 'Vocales', 'Árabe diario'],
      de: ['28 Buchstaben', 'Harakat', 'Alltagsarabisch'],
      tr: ['28 Harf', 'Harekeler', 'Günlük Arapça'],
    },
  },
  'sub-lang-french': {
    name: {
      en: 'Learn French (Alphabet to Fluency)',
      ar: 'تعلّم اللغة الفرنسية (من الحروف حتى الطلاقة)',
      fr: 'Apprendre le Français (Alphabet à Fluidité)',
      es: 'Aprender Francés (Del Alfabeto a la Fluidez)',
      de: 'Französisch lernen (Alphabet bis Sprachsicherheit)',
      tr: 'Fransızca Öğren (Alfabeden Akıcılığa)',
    },
    shortDescription: {
      en: 'Learn French alphabet, accent marks (é, è, ç), nasal vowels, le/la articles, être/avoir, and café & travel dialogue.',
      ar: 'تعلّم الحروف الفرنسية والعلامات الصوتية (é, è, ç) والأدوات (le/la) وأفعال (être/avoir) وحوارات المقهى والسفر.',
      fr: 'Maîtrisez alphabet français, accents (é, è, ç), sons nasals, articles le/la, être/avoir et dialogues.',
      es: 'Domina alfabeto francés, acentos (é, è, ç), vocales nasales, artículos le/la y conversación real.',
      de: 'Lerne französisches Alphabet, Akzente (é, è, ç), Nasallaute, Artikel und Café-Dialoge.',
      tr: 'Fransız alfabesini, aksanları, geniz seslerini, le/la tanımlıklarını ve günlük diyalogları öğrenin.',
    },
    learningPathTitle: {
      en: 'French Mastery Track',
      ar: 'مسار إتقان الفرنسية',
      fr: 'Parcours Français Complet',
      es: 'Ruta Completa de Francés',
      de: 'Französisch-Komplettpfad',
      tr: 'Kapsamlı Fransızca Yolu',
    },
    learningPathSummary: {
      en: 'French phonics & accents, gendered nouns, essential verbs, and polite everyday French.',
      ar: 'قواعد النطق الفرنسي، المذكر والمؤنث، الأفعال الأساسية، والمحادثة المهذبة.',
      fr: 'Phonétique, accords de genre, verbes clés et français du quotidien.',
      es: 'Fonética francesa, género de sustantivos, verbos clave y conversación.',
      de: 'Aussprache & Akzente, Genus, Grundverben und höfliches Französisch.',
      tr: 'Fransızca ses bilgisi, cinsiyet tanımlıkları, temel fiiller ve günlük konuşma.',
    },
    tags: {
      en: ['French Accents', 'Le / La', 'Café Dialogue'],
      ar: ['النطق الفرنسي', 'الأدوات le/la', 'محادثات يومية'],
      fr: ['Accents', 'Le / La', 'Dialogues'],
      es: ['Acentos', 'Le / La', 'Conversación'],
      de: ['Akzente', 'Le / La', 'Dialoge'],
      tr: ['Aksanlar', 'Le / La', 'Günlük Diyalog'],
    },
  },
  'sub-lang-spanish': {
    name: {
      en: 'Learn Spanish (Alphabet to Fluency)',
      ar: 'تعلّم اللغة الإسبانية (من الحروف حتى الطلاقة)',
      fr: 'Apprendre l’Espagnol (Alphabet à Fluidité)',
      es: 'Aprender Español (Del Alfabeto a la Fluidez)',
      de: 'Spanisch lernen (Alphabet bis Sprachsicherheit)',
      tr: 'İspanyolca Öğren (Alfabeden Akıcılığa)',
    },
    shortDescription: {
      en: 'Start with Spanish letters (ñ, ll, rr), clear vowel sounds, ser vs. estar, regular verbs, and natural street dialogues.',
      ar: 'ابدأ بالحروف الإسبانية (مثل ñ وll وrr) والأصوات الواضحة والفرق بين ser وestar حتى المحادثة الطبيعية.',
      fr: 'Apprenez l’alphabet espagnol (ñ, ll, rr), voyelles pures, ser vs estar et dialogues vivants.',
      es: 'Domina el abecedario español (ñ, ll, rr), vocales claras, ser vs estar y conversaciones reales.',
      de: 'Lerne das spanische Alphabet (ñ, ll, rr), klare Vokale, ser vs. estar und Alltagsdialoge.',
      tr: 'İspanyol alfabesini (ñ, ll, rr), sesli harfleri, ser/estar farkını ve günlük konuşmaları öğrenin.',
    },
    learningPathTitle: {
      en: 'Spanish Mastery Track',
      ar: 'مسار إتقان الإسبانية',
      fr: 'Parcours Espagnol Complet',
      es: 'Ruta Completa de Español',
      de: 'Spanisch-Komplettpfad',
      tr: 'Kapsamlı İspanyolca Yolu',
    },
    learningPathSummary: {
      en: 'Spanish pronunciation rules, el/la nouns, ser/estar conjugation, and fluent travel conversations.',
      ar: 'أساسيات النطق الإسباني، الأسماء، تصريف الأفعال اليومية، ومحادثات السفر والعمل.',
      fr: 'Prononciation espagnole, articles el/la, ser/estar et dialogues de voyage.',
      es: 'Pronunciación, artículos el/la, ser/estar y fluidez en situaciones reales.',
      de: 'Spanische Aussprache, el/la-Artikel, ser/estar und sichere Gespräche.',
      tr: 'İspanyolca telaffuz, el/la tanımlıkları, ser/estar çekimi ve akıcı diyaloglar.',
    },
    tags: {
      en: ['Spanish Ñ & Sounds', 'Ser vs Estar', 'Travel Spanish'],
      ar: ['أبجدية إسبانية', 'Ser و Estar', 'محادثة يومية'],
      fr: ['Alphabet Ñ', 'Ser / Estar', 'Espagnol courant'],
      es: ['Letra Ñ', 'Ser vs Estar', 'Español diario'],
      de: ['Alphabet Ñ', 'Ser vs Estar', 'Alltagsspanisch'],
      tr: ['İspanyol Alfabesi', 'Ser / Estar', 'Günlük İspanyolca'],
    },
  },
  'sub-lang-german': {
    name: {
      en: 'Learn German (Alphabet to Fluency)',
      ar: 'تعلّم اللغة الألمانية (من الحروف حتى الطلاقة)',
      fr: 'Apprendre l’Allemand (Alphabet à Fluidité)',
      es: 'Aprender Alemán (Del Alfabeto a la Fluidez)',
      de: 'Deutsch lernen (Alphabet bis Sprachsicherheit)',
      tr: 'Almanca Öğren (Alfabeden Akıcılığa)',
    },
    shortDescription: {
      en: 'Master German alphabet & Umlaute (ä, ö, ü, ß), der/die/das nouns, V2 word order, and polite real conversations.',
      ar: 'أتقن الأبجدية الألمانية وحروف (ä, ö, ü, ß) وأدوات التعريف (der/die/das) وترتيب الفعل الثاني في الجملة والمحادثة.',
      fr: 'Maîtrisez l’alphabet allemand (ä, ö, ü, ß), articles der/die/das, place du verbe et dialogues.',
      es: 'Domina alfabeto alemán (ä, ö, ü, ß), artículos der/die/das, orden verbal V2 y conversación.',
      de: 'Beherrsche deutsches Alphabet & Umlaute (ä, ö, ü, ß), der/die/das, V2-Satzbau und Dialoge.',
      tr: 'Alman alfabesi ve özel harfleri (ä, ö, ü, ß), der/die/das artikellerini ve günlük konuşmayı öğrenin.',
    },
    learningPathTitle: {
      en: 'German Mastery Track',
      ar: 'مسار إتقان الألمانية',
      fr: 'Parcours Allemand Complet',
      es: 'Ruta Completa de Alemán',
      de: 'Deutsch-Komplettpfad',
      tr: 'Kapsamlı Almanca Yolu',
    },
    learningPathSummary: {
      en: 'German sound patterns, der/die/das gender memory, V2 sentence order, and real dialogues.',
      ar: 'أنماط النطق الألماني، حفظ الأدوات، بناء الجملة السليم، والتواصل اليومي والمهني.',
      fr: 'Phonétique allemande, articles der/die/das, structure V2 et dialogue réel.',
      es: 'Pronunciación alemana, artículos der/die/das, orden V2 y diálogo práctico.',
      de: 'Laute & Umlaute, der/die/das-System, Satzklammer und sichere Alltagsgespräche.',
      tr: 'Almanca ses kalıpları, der/die/das sistemi, cümle düzeni ve günlük diyaloglar.',
    },
    tags: {
      en: ['German Umlaute', 'Der / Die / Das', 'V2 Word Order'],
      ar: ['حروف الألمانية', 'Der / Die / Das', 'ترتيب الجملة'],
      fr: ['Umlaute', 'Der / Die / Das', 'Ordre V2'],
      es: ['Umlaute', 'Der / Die / Das', 'Orden V2'],
      de: ['Umlaute', 'Der / Die / Das', 'V2-Regel'],
      tr: ['Özel Harfler', 'Der / Die / Das', 'Cümle Düzeni'],
    },
  },

  // 2. Business Management & Entrepreneurship
  'sub-ent-discovery': {
    name: {
      en: 'Customer Discovery & Market Validation',
      ar: 'دراسة السوق واكتشاف احتياج العملاء',
      fr: 'Découverte Client & Validation Marché',
      es: 'Descubrimiento de Clientes y Validación',
      de: 'Kundenforschung & Marktvalidierung',
      tr: 'Müşteri Keşfi ve Pazar Doğrulama',
    },
    shortDescription: {
      en: 'Run unbiased discovery interviews and scope a lean, testable MVP before investing months of effort.',
      ar: 'أجرِ مقابلات عملاء موضوعية وحدد نطاق المنتج الأولي MVP القابل للاختبار قبل إنفاق الموارد.',
      fr: 'Menez des entretiens objectifs et cadrez un MVP testable avant d’investir à grande échelle.',
      es: 'Realiza entrevistas objetivas y define un MVP validable antes de invertir meses.',
      de: 'Führe unvoreingenommene Interviews und definiere ein schlankes MVP.',
      tr: 'Tarafsız müşteri görüşmeleri yapın ve aylarca emek harcamadan yalın bir MVP kapsamı belirleyin.',
    },
    learningPathTitle: {
      en: 'Lean Venture Validation',
      ar: 'التحقق الرشيق من المشاريع',
      fr: 'Validation Lean',
      es: 'Validación Lean',
      de: 'Lean-Validierung',
      tr: 'Yalın Girişim Doğrulaması',
    },
    learningPathSummary: {
      en: 'De-risk business ideas using structured evidence instead of guesswork.',
      ar: 'قلّل مخاطر المشاريع عبر اختبارات سوقية عملية مبنية على بيانات العملاء.',
      fr: 'Réduisez les risques grâce aux retours clients structurés.',
      es: 'Reduce riesgos con evidencia real de clientes.',
      de: 'Geschäftsideen mit klaren Kundendaten absichern.',
      tr: 'İş fikirlerindeki riski tahmin yerine müşteri kanıtlarıyla azaltın.',
    },
    tags: {
      en: ['Discovery', 'Validation', 'MVP Scope'],
      ar: ['اكتشاف العملاء', 'التحقق من السوق', 'نطاق MVP'],
      fr: ['Découverte', 'Validation', 'MVP'],
      es: ['Descubrimiento', 'Validación', 'MVP'],
      de: ['Kundenforschung', 'Validierung', 'MVP'],
      tr: ['Keşif', 'Doğrulama', 'MVP'],
    },
  },
  'sub-ent-agile': {
    name: {
      en: 'Agile Operations & Project Execution',
      ar: 'الإدارة الرشيقة وتنفيذ المشاريع',
      fr: 'Gestion Agile & Exécution de Projets',
      es: 'Gestión Ágil y Ejecución de Proyectos',
      de: 'Agiles Projektmanagement & Umsetzung',
      tr: 'Çevik Yönetim ve Proje Yürütme',
    },
    shortDescription: {
      en: 'Break complex initiatives into weekly sprints, clear owners, dependency maps, and predictable delivery milestones.',
      ar: 'قسّم المشاريع الكبيرة إلى سباقات عمل أسبوعية واضحة المسؤوليات والمواعيد ومعالجة المخاطر.',
      fr: 'Découpez les projets en sprints clairs avec responsables et jalons prévisibles.',
      es: 'Divide iniciativas complejas en sprints claros, responsables definidos y entregas predecibles.',
      de: 'Teile komplexe Vorhaben in planbare Sprints mit klaren Verantwortlichen.',
      tr: 'Karmaşık projeleri haftalık sprintlere, net sorumlulara ve ölçülebilir hedeflere bölün.',
    },
    learningPathTitle: {
      en: 'Modern Operations & Execution',
      ar: 'الإدارة الحديثة وتنفيذ العمليات',
      fr: 'Exécution de Projets Moderne',
      es: 'Ejecución Moderna de Proyectos',
      de: 'Moderne Projektausführung',
      tr: 'Modern Proje Yürütme',
    },
    learningPathSummary: {
      en: 'Keep teams aligned and shipping on schedule without micromanagement.',
      ar: 'حافظ على انسجام الفريق وإنجاز المهام في وقتها دون تعقيد إداري.',
      fr: 'Gardez les équipes alignées sur des livrables concrets.',
      es: 'Mantén equipos alineados entregando a tiempo.',
      de: 'Teams klar ausrichten und termingerecht liefern.',
      tr: 'Ekipleri uyumlu tutun ve projeleri zamanında teslim edin.',
    },
    tags: {
      en: ['Sprints', 'Milestones', 'Risk Control'],
      ar: ['سباقات العمل', 'المعالم الزمنية', 'إدارة المخاطر'],
      fr: ['Sprints', 'Jalons', 'Risques'],
      es: ['Sprints', 'Hitos', 'Riesgos'],
      de: ['Sprints', 'Meilensteine', 'Risiken'],
      tr: ['Sprintler', 'Hedefler', 'Risk Kontrolü'],
    },
  },
  'sub-ent-pricing': {
    name: {
      en: 'Business Models & Pricing Strategy',
      ar: 'نماذج الأعمال واستراتيجيات التسعير',
      fr: 'Modèles Économiques & Stratégie Tarifaire',
      es: 'Modelos de Negocio y Precios',
      de: 'Geschäftsmodelle & Preisstrategie',
      tr: 'İş Modelleri ve Fiyatlandırma Stratejisi',
    },
    shortDescription: {
      en: 'Choose profitable value metrics, package customer tiers, and verify contribution margins cleanly.',
      ar: 'اختر معايير التسعير المناسبة، صمّم باقات العملاء، وتحقق من هوامش الربح واستدامة الإيرادات.',
      fr: 'Définissez les bons paliers tarifaires et vérifiez vos marges unitaires.',
      es: 'Elige métricas de valor, diseña planes por niveles y valida márgenes brutos.',
      de: 'Wähle passende Preismodelle, Paketstufen und prüfe Deckungsbeiträge.',
      tr: 'Kârlı değer ölçütleri seçin, müşteri paketleri oluşturun ve kâr marjlarını doğrulayın.',
    },
    learningPathTitle: {
      en: 'Monetization & Business Strategy',
      ar: 'تحقيق الإيرادات واستراتيجية الأعمال',
      fr: 'Monétisation & Stratégie',
      es: 'Monetización y Estrategia',
      de: 'Monetarisierung & Strategie',
      tr: 'Gelir Modeli ve Strateji',
    },
    learningPathSummary: {
      en: 'Build sustainable revenue engines tied directly to delivered customer value.',
      ar: 'صمّم نماذج ربحية مستدامة ترتبط مباشرة بالقيمة التي يحصل عليها العميل.',
      fr: 'Bâtissez des revenus durables alignés sur la valeur client.',
      es: 'Construye ingresos sostenibles anclados al valor entregado.',
      de: 'Nachhaltige Erlösmodelle mit klarem Kundennutzen entwickeln.',
      tr: 'Müşteri değerine doğrudan bağlı sürdürülebilir gelir modelleri kurun.',
    },
    tags: {
      en: ['Pricing', 'Packaging', 'Margins'],
      ar: ['التسعير', 'الباقات', 'الهوامش الربحية'],
      fr: ['Tarification', 'Offres', 'Marges'],
      es: ['Precios', 'Planes', 'Márgenes'],
      de: ['Preise', 'Pakete', 'Margen'],
      tr: ['Fiyatlandırma', 'Paketler', 'Marjlar'],
    },
  },
  'sub-ent-roadmapping': {
    name: {
      en: 'Strategic Roadmapping & Leadership',
      ar: 'التخطيط الاستراتيجي وقيادة الفرق',
      fr: 'Feuille de Route & Leadership Produit',
      es: 'Hoja de Ruta y Liderazgo Estratégico',
      de: 'Strategische Roadmap & Führung',
      tr: 'Stratejik Yol Haritası ve Liderlik',
    },
    shortDescription: {
      en: 'Prioritize high-impact initiatives, allocate team capacity wisely, and align leadership around outcomes.',
      ar: 'رتّب أولويات المشاريع ذات الأثر الأكبر، وزّع الموارد بذكاء، ووجّه الفريق نحو أهداف قابلة للقياس.',
      fr: 'Priorisez les initiatives à fort impact et alignez la direction sur des résultats mesurables.',
      es: 'Prioriza iniciativas de alto impacto, asigna recursos y alinea a los equipos en resultados.',
      de: 'Priorisiere wirkungsvolle Initiativen und richte Teams auf messbare Ergebnisse aus.',
      tr: 'Yüksek etkili girişimleri önceliklendirin, kapasiteyi akıllıca yönetin ve hedeflerde uzlaşın.',
    },
    learningPathTitle: {
      en: 'Outcome-Driven Management',
      ar: 'الإدارة الموجهة بالنتائج',
      fr: 'Management par les Résultats',
      es: 'Gestión Orientada a Resultados',
      de: 'Ergebnisorientiertes Management',
      tr: 'Sonuç Odaklı Yönetim',
    },
    learningPathSummary: {
      en: 'Turn strategic vision into disciplined quarterly roadmaps and clear KPIs.',
      ar: 'حوّل الرؤية الاستراتيجية إلى خطط ربع سنوية منضبطة ومؤشرات أداء واضحة.',
      fr: 'Transformez la vision en feuilles de route trimestrielles claires.',
      es: 'Convierte la visión estratégica en planes trimestrales accionables.',
      de: 'Strategie in fokussierte Quartalspläne und klare KPIs übersetzen.',
      tr: 'Stratejik vizyonu düzenli çeyreklik planlara ve net KPI’lara dönüştürün.',
    },
    tags: {
      en: ['Roadmaps', 'Prioritization', 'Leadership'],
      ar: ['خرائط الطريق', 'ترتيب الأولويات', 'القيادة'],
      fr: ['Feuilles de route', 'Priorisation', 'Leadership'],
      es: ['Hojas de ruta', 'Priorización', 'Liderazgo'],
      de: ['Roadmaps', 'Priorisierung', 'Führung'],
      tr: ['Yol Haritası', 'Önceliklendirme', 'Liderlik'],
    },
  },

  // 3. Programming & Software Development
  'sub-prog-typescript': {
    name: {
      en: 'TypeScript & Modern Web Apps',
      ar: 'برمجة تطبيقات الويب الحديثة بـ TypeScript',
      fr: 'TypeScript & Applications Web Modernes',
      es: 'TypeScript y Aplicaciones Web Modernas',
      de: 'TypeScript & Moderne Web-Apps',
      tr: 'TypeScript ve Modern Web Uygulamaları',
    },
    shortDescription: {
      en: 'Build type-safe React components, clean state flows, and responsive user interfaces.',
      ar: 'طوّر واجهات React آمنة بالأنواع، وإدارة حالة منظمة، وتطبيقات ويب سريعة الاستجابة.',
      fr: 'Développez des composants React typés, une gestion d’état claire et des interfaces réactives.',
      es: 'Construye componentes React con tipado seguro, flujos de estado claros e interfaces responsivas.',
      de: 'Entwickle typsichere React-Komponenten, sauberen State-Flow und responsive Oberflächen.',
      tr: 'Tip güvenli React bileşenleri, temiz durum yönetimi ve duyarlı arayüzler geliştirin.',
    },
    learningPathTitle: {
      en: 'TypeScript Frontend Craft',
      ar: 'احتراف الواجهات الأمامية بـ TypeScript',
      fr: 'Maîtrise Frontend TypeScript',
      es: 'Maestría Frontend con TypeScript',
      de: 'TypeScript-Frontend-Praxis',
      tr: 'TypeScript Arayüz Geliştirme',
    },
    learningPathSummary: {
      en: 'Master strict typing, reusable components, and bug-resistant frontend architecture.',
      ar: 'أتقن الأنواع الصارمة والمكونات القابلة لإعادة الاستخدام وبناء واجهات خالية من الأخطاء الشائعة.',
      fr: 'Maîtrisez le typage strict et une architecture frontend fiable.',
      es: 'Domina tipado estricto y arquitectura frontend mantenible.',
      de: 'Strenge Typisierung und verlässliche Frontend-Architektur beherrschen.',
      tr: 'Katı tip kontrolü ve yeniden kullanılabilir bileşen mimarisinde ustalaşın.',
    },
    tags: {
      en: ['TypeScript', 'React', 'State Design'],
      ar: ['TypeScript', 'React', 'إدارة الحالة'],
      fr: ['TypeScript', 'React', 'Architecture'],
      es: ['TypeScript', 'React', 'Estado'],
      de: ['TypeScript', 'React', 'State'],
      tr: ['TypeScript', 'React', 'Durum Yönetimi'],
    },
  },
  'sub-prog-backend-apis': {
    name: {
      en: 'Backend APIs & Relational Databases',
      ar: 'واجهات البرمجة الخلفية وقواعد البيانات',
      fr: 'APIs Backend & Bases Relationnelles',
      es: 'APIs Backend y Bases de Datos',
      de: 'Backend-APIs & Relationale Datenbanken',
      tr: 'Backend API ve İlişkisel Veritabanları',
    },
    shortDescription: {
      en: 'Design REST endpoints, strict input validation, authentication, and normalized database schemas.',
      ar: 'صمّم نقاط اتصال REST، والتحقق من المدخلات، والحماية، ونمذجة جداول قواعد البيانات بدقة.',
      fr: 'Concevez des endpoints REST, validations strictes et schémas de base de données propres.',
      es: 'Diseña endpoints REST, validación segura y esquemas de datos normalizados.',
      de: 'Entwerfe REST-Endpunkte, Eingabevalidierung und normalisierte Datenbank-Schemas.',
      tr: 'REST uç noktaları, girdi doğrulama ve normalize edilmiş veritabanı şemaları tasarlayın.',
    },
    learningPathTitle: {
      en: 'Production API Engineering',
      ar: 'هندسة الخوادم وقواعد البيانات',
      fr: 'Ingénierie API Production',
      es: 'Ingeniería de APIs en Producción',
      de: 'Produktiv-API-Entwicklung',
      tr: 'Üretim API Mühendisliği',
    },
    learningPathSummary: {
      en: 'Architect reliable endpoints, relational models, and predictable error handling.',
      ar: 'ابنِ خوادم موثوقة وجداول بيانات مترابطة ومعالجة أخطاء احترافية.',
      fr: 'Architecture d’APIs fiables et schémas relationnels propres.',
      es: 'Arquitectura de APIs confiables y contratos de error claros.',
      de: 'Verlässliche APIs und klare Datenmodelle aufbauen.',
      tr: 'Güvenilir API uç noktaları ve tutarlı veri modelleri kurun.',
    },
    tags: {
      en: ['REST APIs', 'Databases', 'Validation'],
      ar: ['واجهات API', 'قواعد البيانات', 'التحقق'],
      fr: ['APIs REST', 'Bases SQL', 'Validation'],
      es: ['APIs REST', 'Bases SQL', 'Validación'],
      de: ['REST APIs', 'Datenbanken', 'Validierung'],
      tr: ['REST API', 'Veritabanı', 'Doğrulama'],
    },
  },
  'sub-prog-python': {
    name: {
      en: 'Python Programming & Automation',
      ar: 'برمجة بايثون والأتمتة العملية',
      fr: 'Programmation Python & Automatisation',
      es: 'Programación Python y Automatización',
      de: 'Python-Programmierung & Automatisierung',
      tr: 'Python Programlama ve Otomasyon',
    },
    shortDescription: {
      en: 'Write clean Python scripts for data processing, command-line tools, and everyday workflow automation.',
      ar: 'اكتب شيفرات Python منظمة لمعالجة البيانات وبناء الأدوات البرمجية وأتمتة المهام المتكررة.',
      fr: 'Écrivez des scripts Python propres pour traiter des données et automatiser les tâches.',
      es: 'Escribe scripts en Python limpios para procesar datos y automatizar procesos.',
      de: 'Schreibe saubere Python-Skripte für Datenverarbeitung und Automatisierung.',
      tr: 'Veri işleme, komut satırı araçları ve günlük iş otomasyonu için temiz Python betikleri yazın.',
    },
    learningPathTitle: {
      en: 'Applied Python Builder',
      ar: 'بناء الحلول العملية بلغة بايثون',
      fr: 'Développeur Python Appliqué',
      es: 'Constructor Python Aplicado',
      de: 'Angewandter Python-Entwickler',
      tr: 'Uygulamalı Python Geliştirme',
    },
    learningPathSummary: {
      en: 'Automate repetitive tasks and process structured files cleanly using Python.',
      ar: 'أتمت المهام الروتينية وعالج الملفات والبيانات بكفاءة عالية باستخدام بايثون.',
      fr: 'Automatisez les tâches répétitives et traitez des fichiers proprement.',
      es: 'Automatiza tareas repetitivas y procesa archivos con claridad.',
      de: 'Wiederkehrende Aufgaben sauber mit Python automatisieren.',
      tr: 'Tekrarlayan işleri ve yapılandırılmış verileri Python ile otomatikleştirin.',
    },
    tags: {
      en: ['Python', 'Automation', 'CLI'],
      ar: ['بايثون Python', 'الأتمتة', 'معالجة الملفات'],
      fr: ['Python', 'Automatisation', 'Scripts'],
      es: ['Python', 'Automatización', 'CLI'],
      de: ['Python', 'Automatisierung', 'CLI'],
      tr: ['Python', 'Otomasyon', 'CLI'],
    },
  },
  'sub-prog-testing': {
    name: {
      en: 'Software Testing, Git & Code Quality',
      ar: 'اختبار البرمجيات وإدارة الكود بـ Git',
      fr: 'Tests Logiciels, Git & Qualité du Code',
      es: 'Pruebas de Software, Git y Calidad',
      de: 'Softwaretests, Git & Code-Qualität',
      tr: 'Yazılım Testi, Git ve Kod Kalitesi',
    },
    shortDescription: {
      en: 'Ship confident software updates with unit tests, structured Git branches, and clean code reviews.',
      ar: 'أطلق تحديثات خالية من الأعطال عبر اختبارات الوحدات، وإدارة الفروع في Git، ومراجعة الكود.',
      fr: 'Livrez sereinement grâce aux tests unitaires, branches Git propres et revues de code.',
      es: 'Publica cambios seguros con pruebas unitarias, flujos Git ordenados y revisiones limpias.',
      de: 'Veröffentliche sicher mit Unit-Tests, sauberen Git-Flows und Code-Reviews.',
      tr: 'Birim testleri, temiz Git akışları ve kod incelemeleriyle güvenle sürüm yayınlayın.',
    },
    learningPathTitle: {
      en: 'Software Reliability Foundations',
      ar: 'أساسيات جودة وموثوقية البرمجيات',
      fr: 'Fiabilité Logicielle',
      es: 'Fiabilidad de Software',
      de: 'Software-Zuverlässigkeit',
      tr: 'Yazılım Güvenilirliği Temelleri',
    },
    learningPathSummary: {
      en: 'Catch regressions early and collaborate cleanly inside engineering teams.',
      ar: 'اكتشف الأعطال مبكراً وتعاون مع الفرق البرمجية باحترافية عالية.',
      fr: 'Détectez les régressions tôt et collaborez efficacement.',
      es: 'Detecta errores antes de producción y colabora en equipo.',
      de: 'Fehler früh erkennen und sauber im Team zusammenarbeiten.',
      tr: 'Hataları erken yakalayın ve mühendislik ekipleriyle uyumlu çalışın.',
    },
    tags: {
      en: ['Testing', 'Git Workflows', 'Refactoring'],
      ar: ['الاختبارات', 'Git', 'جودة الكود'],
      fr: ['Tests', 'Git', 'Qualité'],
      es: ['Pruebas', 'Git', 'Refactorización'],
      de: ['Tests', 'Git', 'Qualität'],
      tr: ['Test', 'Git', 'Kod Kalitesi'],
    },
  },
};

export interface LessonLocalizedStrings {
  moduleTitles: [string, string, string];
  moduleSummaries: [string, string, string];
  lessonTitles: string[];
  conceptTemplates: string[];
  exampleTemplates: string[];
  objectivePrefix: string[];
  deliverableSteps: [string, string, string][];
  quizQuestions: string[];
  quizCorrectOptions: string[];
  quizDistractors: [string, string, string];
  quizExplanations: string[];
}

export const LESSON_UI_BY_LANG: Record<LearningLanguage, {
  moduleLabel: string;
  lessonTitlePatterns: (subName: string, t1: string, t2: string, t3: string, pathTitle: string) => [string, string, string, string, string, string];
  moduleTitlePatterns: (t1: string, t2: string, t3: string) => [string, string, string];
  moduleSummaryPatterns: (subName: string, t1: string, t2: string, t3: string) => [string, string, string];
  buildConcept: (idx: number, subName: string, subDesc: string, t1: string, t2: string, t3: string) => string;
  buildExample: (idx: number, subName: string, t1: string, t2: string, t3: string) => string;
  buildObjectives: (idx: number, subName: string, t1: string, t2: string, t3: string) => [string, string, string];
  buildExercise: (idx: number, subName: string, t1: string, t2: string, t3: string) => {
    title: string;
    prompt: string;
    hint: string;
    steps: [string, string, string];
  };
  buildSessionOutline?: (idx: number, subName: string, t1: string, t2: string, t3: string) => string[];
  buildQuiz: (idx: number, subName: string, t1: string, t2: string, t3: string) => {
    question: string;
    options: [string, string, string, string];
    explanation: string;
  };
}> = {
  en: {
    moduleLabel: 'Module',
    lessonTitlePatterns: (subName, t1, t2, t3, pathTitle) => [
      `Foundations of ${subName}`,
      `Core Mechanics: ${t1}`,
      `Applied Execution: ${t2}`,
      `Case Study & Iteration in ${subName}`,
      `Verification & ${t3}`,
      `Capstone Readiness: ${pathTitle}`,
    ],
    moduleTitlePatterns: (t1, t2, t3) => [
      `Module 1: Foundations & ${t1}`,
      `Module 2: Applied ${t2} & Iteration`,
      `Module 3: ${t3} & Portfolio Proof`,
    ],
    moduleSummaryPatterns: (subName, t1, t2, t3) => [
      `Build a clear mental model of ${subName} and practice ${t1} mechanics.`,
      `Apply ${t2} to real scenarios and refine drafts through iteration.`,
      `Lock in ${t3} checks and transition smoothly into your portfolio quest.`,
    ],
    buildConcept: (idx, subName, subDesc, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `${subDesc} In this opening module, we break ${subName} down into clear inputs, structured rules, and verifiable outputs so every step produces reliable progress.`;
        case 1:
          return `Now that the baseline is clear, this lesson explores how ${t1} works step by step—separating preparation, active execution, and quality checks into a repeatable routine.`;
        case 2:
          return `Real scenarios rarely test one concept alone. Here you combine ${t1} and ${t2} inside an integrated workflow, weighing speed, clarity, and real constraints.`;
        case 3:
          return `Deliberate iteration turns rough drafts into strong deliverables. You examine weak patterns, isolate root bottlenecks, and apply targeted refinements.`;
        case 4:
          return `Skilled practitioners verify their work before sharing it. Build a 5-point ${t3} gate to catch blind spots early and ensure durable quality.`;
        default:
          return `Bring together ${t1}, ${t2}, and ${t3} inside a complete deliverable plan ready for real-world application and portfolio proof.`;
      }
    },
    buildExample: (idx, subName, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `Practical example: Before starting, a practitioner maps target goal, key constraints, and success criteria around ${t1}—cutting wasted effort in half.`;
        case 1:
          return `Guided walkthrough: Splitting ${t1} into Prepare -> Execute -> Verify makes every deliverable consistent even under tight deadlines.`;
        case 2:
          return `Decision pattern: When ${t2} faces tight time or scope limits, compare Option A (lean baseline) against Option B (scalable structure) clearly.`;
        case 3:
          return `Before vs. After upgrade: Replacing vague assertions with measurable evidence and concrete ownership immediately transforms ${subName} quality.`;
        case 4:
          return `Quality gate: Running a rapid 5-point ${t3} review eliminates common oversight errors before publication or handoff.`;
        default:
          return `Capstone packaging: Pair your completed deliverable with a concise 3-sentence reflection covering problem, choice, and measurable impact.`;
      }
    },
    buildObjectives: (idx, subName, t1, t2, t3) => [
      idx % 2 === 0
        ? `Master core principles and structure of ${t1} inside ${subName}`
        : `Apply ${t2} step by step to realistic practical constraints`,
      `Spot and fix common beginner pitfalls before moving forward`,
      `Produce a verifiable checkpoint aligned with ${t3}`,
    ],
    buildExercise: (idx, subName, t1, t2, t3) => {
      const titles = [
        `Map Your ${t1} Baseline`,
        `Draft a 3-Step ${t1} Playbook`,
        `Solve a ${t2} Trade-off`,
        `Audit & Upgrade a Draft`,
        `Build Your 5-Point ${t3} Gate`,
        `Prepare Your Capstone Brief`,
      ];
      const prompts = [
        `Pick one realistic scenario in ${subName} and define input, constraint, and success criteria using ${t1}.`,
        `Outline a clean 3-step sequence applying ${t1} so anyone could repeat your result accurately.`,
        `Compare two practical ways to implement ${t2} under a real time or quality constraint.`,
        `Inspect a sample draft in ${subName} and apply 3 concrete improvements that boost clarity.`,
        `Write a fast 5-point ${t3} checklist to verify accuracy and prevent regressions.`,
        `Summarize how ${t1}, ${t2}, and ${t3} connect inside one portfolio-ready plan.`,
      ];
      return {
        title: titles[idx],
        prompt: prompts[idx],
        hint: `Keep your answer concrete, brief, and directly grounded in ${t1} and ${t2}.`,
        steps: [
          `Clarify target goal and context for ${t1}`,
          `Apply ${t2} step by step with concrete detail`,
          `Run your final ${t3} verification check`,
        ],
      };
    },
    buildSessionOutline: (idx, subName, t1, t2, t3) => [
      `Core Overview: Why ${t1} anchors ${subName}`,
      `Mental Model & Key Components of ${t1}`,
      `Step-by-Step Mechanics: Prepare, Build & Measure`,
      `Connecting ${t1} with ${t2} in Practice`,
      `Real Case Breakdown & Concrete Metrics`,
      `Common Pitfalls vs. Proven Fixes`,
      `Quality Gate with ${t3} Checklist`,
      ...(idx % 2 === 1 ? [`Hands-On Synthesis & Readiness Check`] : []),
    ],
    buildQuiz: (idx, subName, t1, t2, t3) => ({
      question:
        idx === 0
          ? `What makes a ${subName} workflow reliable from the start?`
          : idx === 1
            ? `Why separate preparation, execution, and verification when applying ${t1}?`
            : `What guarantees consistent quality across ${t2} and ${t3}?`,
      options: [
        `Clear goals, explicit constraints, and structured verification around ${t1}`,
        `Improvising without checking criteria or outputs`,
        `Skipping foundational practice to rush ahead`,
        `Copying generic templates without adapting to context`,
      ],
      explanation: `Consistent mastery in ${subName} relies on clear structure, deliberate practice in ${t1}, and explicit verification.`,
    }),
  },

  ar: {
    moduleLabel: 'الوحدة',
    lessonTitlePatterns: (subName, t1, t2, t3, pathTitle) => [
      `أساسيات ${subName}`,
      `الآليات الأساسية: ${t1}`,
      `التطبيق العملي: ${t2}`,
      `دراسة حالة وتطوير الأداء في ${subName}`,
      `المراجعة والتحقق: ${t3}`,
      `الاستعداد للتطبيق الشامل: ${pathTitle}`,
    ],
    moduleTitlePatterns: (t1, t2, t3) => [
      `الوحدة 1: الأساسيات وإتقان ${t1}`,
      `الوحدة 2: التطبيق العملي في ${t2}`,
      `الوحدة 3: ${t3} وبناء الدليل التطبيقي`,
    ],
    moduleSummaryPatterns: (subName, t1, t2, t3) => [
      `بناء تصور ذهني واضح حول ${subName} وتطبيق قواعد ${t1} خطوة بخطوة.`,
      `دمج مهارة ${t2} في مواقف واقعية وتحسين المخرجات عبر المراجعة المستمرة.`,
      `تثبيت معايير ${t3} والاستعداد الكامل لتنفيذ المهمة التطبيقية.`,
    ],
    buildConcept: (idx, subName, subDesc, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `${subDesc} في هذا الدرس التأسيسي، نفكك ${subName} إلى مدخلات واضحة، وقواعد عملية متدرجة، ومخرجات قابلة للتحقق حتى تتعلم بفهم عميق وخطوات واثقة بعيداً عن التخمين.`;
        case 1:
          return `بعد ترسيخ الأساس، نتعمق في آلية عمل ${t1} خطوة بخطوة عبر تقسيم العمل إلى ثلاث مراحل واضحة: التجهيز المسبق، التنفيذ الدقيق، ثم الفحص والتحقق للحصول على نتائج ثابتة الجودة.`;
        case 2:
          return `العمل الواقعي يجمع أكثر من مهارة في وقت واحد. في هذا الدرس تدمج ${t1} مع ${t2} داخل مسار متكامل يوازن بين السرعة والجودة وحدود الموارد المتاحة.`;
        case 3:
          return `التطوير المستمر هو ما يصنع الفارق الحقيقي في ${subName}. ستتدرب هنا على اكتشاف الأخطاء الشائعة في المسودات الأولية، وتحديد نقطة الضعف الجذرية، وإعادة صياغتها باحترافية.`;
        case 4:
          return `المحترف يراجع عمله بدقة قبل تسليمه. ستبني في هذا الدرس قائمة فحص خماسية مخصصة لمهارة ${t3} لاكتشاف أي ثغرات مبكراً وضمان جودة المخرجات كل مرة.`;
        default:
          return `في هذه المرحلة الختامية، تربط كل ما تعلمته حول ${t1} و${t2} و${t3} في خطة تطبيقية متكاملة تؤهلك لإنجاز المشروع العملي وإثبات إتقانك للمهارة.`;
      }
    },
    buildExample: (idx, subName, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `مثال تطبيقي: قبل البدء بالعمل، يحدد المتدرب الهدف المطلوب والشروط ومعايير القبول حول ${t1}—مما يختصر نصف الوقت ويمنع الأخطاء المتكررة.`;
        case 1:
          return `تطبيق عملي موجه: تقسيم خطوات ${t1} إلى (تحضير -> تنفيذ -> تحقق) يضمن ثبات النتيجة حتى تحت ضغط الوقت.`;
        case 2:
          return `نموذج قرار واقعي: عند مواجهة قيود في ${t2}، يتم مقارنة الخيار السريع بالخيار القابل للتوسع لاختيار الأنسب وفق الهدف الفعلي.`;
        case 3:
          return `مقارنة قبل وبعد التحسين: استبدال العبارات العامة بأمثلة رقمية وخطوات محددة المسؤولية يرفع جودة مخرجات ${subName} فوراً.`;
        case 4:
          return `بوابة الجودة السريعة: مراجعة النقاط الخمس في ${t3} تكشف 80% من الهفوات البسيطة قبل الاعتماد النهائي.`;
        default:
          return `تجهيز العمل النهائي: أرفق منتجك التطبيقي بملخص من 3 جمل يوضح المشكلة، سبب اختيارك للحل، والنتيجة القابلة للقياس.`;
      }
    },
    buildObjectives: (idx, subName, t1, t2, t3) => [
      idx % 2 === 0
        ? `فهم الأساس النظري والعملي لمهارة ${t1} ضمن ${subName}`
        : `تطبيق ${t2} في سيناريوهات عملية واقعية خطوة بخطوة`,
      `تجنب أكثر الأخطاء الشائعة للمبتدئين وتصحيح المسار مبكراً`,
      `بناء مخرج عملي متقن يحقق معايير ${t3}`,
    ],
    buildExercise: (idx, subName, t1, t2, t3) => {
      const titles = [
        `تحديد خط الأساس في ${t1}`,
        `تصميم خطة من 3 خطوات لمهارة ${t1}`,
        `تحليل خيارات التطبيق في ${t2}`,
        `مراجعة وتطوير مسودة في ${subName}`,
        `إعداد قائمة فحص خماسية لـ ${t3}`,
        `صياغة ملخص المشروع التطبيقي`,
      ];
      const prompts = [
        `اختر مثالاً واقعياً ضمن ${subName} وحدد المدخلات والشروط ومعيار النجاح باستخدام ${t1}.`,
        `اكتب تسلسلاً واضحاً من 3 خطوات لتطبيق ${t1} بحيث يسهل إعادة استخدامه بدقة.`,
        `قارن بين أسلوبين عمليين لتنفيذ ${t2} مع توضيح متى تختار كل أسلوب ولماذا.`,
        `راجع مسودة أولية في ${subName} واقترح 3 تحسينات ملموسة ترفع من الوضوح والدقة.`,
        `أنشئ قائمة فحص من 5 نقاط خاصة بـ ${t3} للتحقق من سلامة النتائج قبل التسليم.`,
        `اكتب فقرة متكاملة تجمع فيها بين ${t1} و${t2} و${t3} استعداداً لتنفيذ المهمة التطبيقية.`,
      ];
      return {
        title: titles[idx],
        prompt: prompts[idx],
        hint: `اجعل إجابتك عملية ومحددة ومرتبطة مباشرة بـ ${t1} و${t2}.`,
        steps: [
          `حدد الهدف والسياق المطلوب لمهارة ${t1}`,
          `طبّق ${t2} بخطوات مرتبة وأمثلة واضحة`,
          `نفّذ مراجعة نهائية باستخدام معايير ${t3}`,
        ],
      };
    },
    buildSessionOutline: (idx, subName, t1, t2, t3) => [
      `تمهيد المفهوم: لماذا تُعد ${t1} حجر الأساس في ${subName}`,
      `تفكيك العناصر والمدخلات الرئيسية لمهارة ${t1}`,
      `آلية العمل خطوة بخطوة: التجهيز والتنفيذ والقياس`,
      `الربط العملي بين ${t1} و${t2} في مواقف العمل`,
      `تحليل حالة واقعية بالأرقام والنتائج الملموسة`,
      `أخطاء شائعة وكيفية تجنبها وتصحيحها فوراً`,
      `قائمة التحقق والجودة النهائية وفق معيار ${t3}`,
      ...(idx % 2 === 1 ? [`تطبيق متكامل ومراجعة الجاهزية النهائية`] : []),
    ],
    buildQuiz: (idx, subName, t1, t2, t3) => ({
      question:
        idx === 0
          ? `ما الذي يجعل العمل في ${subName} موثوقاً ومستقراً منذ البداية؟`
          : idx === 1
            ? `لماذا نفصل بين التحضير والتنفيذ والتحقق عند تطبيق ${t1}؟`
            : `ما العامل الأهم لضمان جودة النتائج في ${t2} و${t3}؟`,
      options: [
        `تحديد المدخلات والشروط بوضوح مع تطبيق خطوات التحقق في ${t1}`,
        `الارتجال العشوائي دون مراجعة النتائج أو المعايير`,
        `تجاوز مرحلة الأساسيات والتسرع مباشرة نحو النهاية`,
        `نسخ قوالب جاهزة دون تكييفها مع السياق الفعلي`,
      ],
      explanation: `الإتقان الحقيقي في ${subName} يعتمد على وضوح الهدف والانضباط في تطبيق ${t1} والتحقق المستمر من الجودة.`,
    }),
  },

  fr: {
    moduleLabel: 'Module',
    lessonTitlePatterns: (subName, t1, t2, t3, pathTitle) => [
      `Fondations : ${subName}`,
      `Mécanismes clés : ${t1}`,
      `Mise en pratique : ${t2}`,
      `Étude de cas & itération (${subName})`,
      `Vérification & ${t3}`,
      `Préparation finale : ${pathTitle}`,
    ],
    moduleTitlePatterns: (t1, t2, t3) => [
      `Module 1 : Fondations & ${t1}`,
      `Module 2 : Pratique de ${t2}`,
      `Module 3 : ${t3} & Preuve Portfolio`,
    ],
    moduleSummaryPatterns: (subName, t1, t2, t3) => [
      `Comprendre la logique de ${subName} et pratiquer ${t1}.`,
      `Appliquer ${t2} sur des cas concrets et améliorer vos brouillons.`,
      `Maîtriser les contrôles ${t3} avant de lancer la quête pratique.`,
    ],
    buildConcept: (idx, subName, subDesc, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `${subDesc} Nous décomposons ici ${subName} en entrées claires, règles d’exécution et résultats vérifiables autour de ${t1}.`;
        case 1:
          return `Approfondissons la mécanique de ${t1} étape par étape en séparant préparation, exécution rigoureuse et contrôle qualité.`;
        case 2:
          return `Les projets réels combinent plusieurs compétences : assemblez ${t1} et ${t2} dans un flux efficace adapté aux contraintes de terrain.`;
        case 3:
          return `L’itération transforme un premier jet en livrable fiable. Repérez les points faibles en ${subName} et corrigez la cause racine.`;
        case 4:
          return `Avant toute livraison, validez votre travail avec une grille de contrôle en 5 points dédiée à ${t3}.`;
        default:
          return `Assemblez ${t1}, ${t2} et ${t3} dans un plan d’action complet prêt pour votre portfolio professionnel.`;
      }
    },
    buildExample: (idx, subName, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `Cas de départ : définir objectif, contraintes et critères de succès sur ${t1} réduit de moitié les erreurs initiales.`;
        case 1:
          return `Méthode guidée : découper ${t1} en Préparer -> Exécuter -> Vérifier stabilise vos résultats même sous contrainte.`;
        case 2:
          return `Arbitrage concret : face à des limites de temps sur ${t2}, comparez l’option rapide et l’architecture évolutive.`;
        case 3:
          return `Avant / Après : remplacer des idées vagues par des preuves chiffrées améliore immédiatement la clarté en ${subName}.`;
        case 4:
          return `Contrôle final : passer vos livrables au crible des 5 critères ${t3} élimine les oublis fréquents.`;
        default:
          return `Synthèse portfolio : accompagnez votre travail de trois phrases claires sur le problème, le choix retenu et l’impact.`;
      }
    },
    buildObjectives: (idx, subName, t1, t2, t3) => [
      idx % 2 === 0
        ? `Maîtriser les bases pratiques de ${t1} dans ${subName}`
        : `Appliquer ${t2} sur des contraintes concrètes étape par étape`,
      `Repérer et corriger les erreurs courantes de débutant`,
      `Valider vos livrables avec un contrôle ${t3}`,
    ],
    buildExercise: (idx, subName, t1, t2, t3) => {
      const titles = [
        `Cartographier la base ${t1}`,
        `Séquence guidée en 3 étapes (${t1})`,
        `Arbitrage pratique sur ${t2}`,
        `Audit et amélioration en ${subName}`,
        `Grille qualité en 5 points (${t3})`,
        `Préparer la synthèse finale`,
      ];
      const prompts = [
        `Choisissez un cas concret en ${subName} et définissez entrées, contraintes et critère de réussite avec ${t1}.`,
        `Rédigez une séquence reproductible en 3 étapes appliquant ${t1}.`,
        `Comparez deux approches pour exécuter ${t2} selon le temps disponible.`,
        `Auditez un brouillon en ${subName} et proposez 3 améliorations chiffrées.`,
        `Élaborez une check-list en 5 points centrée sur ${t3}.`,
        `Reliez ${t1}, ${t2} et ${t3} dans un plan clair prêt à publier.`,
      ];
      return {
        title: titles[idx],
        prompt: prompts[idx],
        hint: `Restez concret et appuyez chaque étape sur ${t1} et ${t2}.`,
        steps: [
          `Définir l’objectif et les contraintes pour ${t1}`,
          `Exécuter la méthode ${t2} étape par étape`,
          `Vérifier la qualité finale selon ${t3}`,
        ],
      };
    },
    buildSessionOutline: (idx, subName, t1, t2, t3) => [
      `Vue d’ensemble : pourquoi ${t1} structure ${subName}`,
      `Composants clés et logique de ${t1}`,
      `Méthode en 3 temps : Préparer, Exécuter, Mesurer`,
      `Combiner ${t1} et ${t2} sur le terrain`,
      `Analyse chiffrée d’un cas réel`,
      `Erreurs fréquentes et correctifs rapides`,
      `Contrôle qualité final avec ${t3}`,
      ...(idx % 2 === 1 ? [`Mise en synthèse & validation finale`] : []),
    ],
    buildQuiz: (_idx, subName, t1) => ({
      question: `Qu’est-ce qui garantit la fiabilité d’un travail en ${subName} ?`,
      options: [
        `Des objectifs clairs, des contraintes explicites et une vérification autour de ${t1}`,
        `Improviser sans critères ni relecture`,
        `Sauter les bases pour aller plus vite`,
        `Copier sans adapter au contexte`,
      ],
      explanation: `La réussite en ${subName} repose sur la méthode ${t1} et la vérification systématique.`,
    }),
  },

  es: {
    moduleLabel: 'Módulo',
    lessonTitlePatterns: (subName, t1, t2, t3, pathTitle) => [
      `Fundamentos de ${subName}`,
      `Mecánica clave: ${t1}`,
      `Aplicación práctica: ${t2}`,
      `Caso práctico e iteración en ${subName}`,
      `Verificación y ${t3}`,
      `Proyecto final: ${pathTitle}`,
    ],
    moduleTitlePatterns: (t1, t2, t3) => [
      `Módulo 1: Fundamentos y ${t1}`,
      `Módulo 2: Práctica de ${t2}`,
      `Módulo 3: ${t3} y Evidencia Real`,
    ],
    moduleSummaryPatterns: (subName, t1, t2, t3) => [
      `Construye el modelo mental de ${subName} practicando ${t1}.`,
      `Aplica ${t2} en casos reales y mejora borradores con criterio.`,
      `Consolida la verificación ${t3} antes de completar el reto.`,
    ],
    buildConcept: (idx, subName, subDesc, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `${subDesc} Aquí dividimos ${subName} en datos de entrada claros, reglas prácticas y resultados medibles en torno a ${t1}.`;
        case 1:
          return `Exploramos la mecánica paso a paso de ${t1}, separando preparación, ejecución ordenada y control de calidad.`;
        case 2:
          return `En proyectos reales integras ${t1} con ${t2} equilibrando velocidad, precisión y límites reales.`;
        case 3:
          return `Iterar con criterio convierte borradores débiles en entregas sólidas dentro de ${subName}.`;
        case 4:
          return `Todo profesional verifica antes de entregar: construye una revisión de 5 puntos centrada en ${t3}.`;
        default:
          return `Conecta ${t1}, ${t2} y ${t3} en un plan completo listo para demostrar tu nivel.`;
      }
    },
    buildExample: (idx, subName, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `Ejemplo inicial: definir meta, restricciones y criterio de éxito en ${t1} evita retrabajos innecesarios.`;
        case 1:
          return `Guía práctica: dividir ${t1} en Preparar -> Ejecutar -> Verificar mantiene la calidad incluso con plazos cortos.`;
        case 2:
          return `Decisión real: ante límites de tiempo en ${t2}, compara la solución mínima con la solución escalable.`;
        case 3:
          return `Antes vs. Después: sustituir frases ambiguas por métricas concretas eleva al instante tus entregas en ${subName}.`;
        case 4:
          return `Filtro de calidad: aplicar la lista de 5 puntos de ${t3} detecta fallos antes de publicar.`;
        default:
          return `Cierre de portafolio: resume problema, decisión tomada e impacto medible en tres frases claras.`;
      }
    },
    buildObjectives: (idx, subName, t1, t2, t3) => [
      idx % 2 === 0
        ? `Comprender la base práctica de ${t1} en ${subName}`
        : `Aplicar ${t2} paso a paso en escenarios reales`,
      `Detectar y corregir errores frecuentes desde el inicio`,
      `Validar resultados usando criterios de ${t3}`,
    ],
    buildExercise: (idx, subName, t1, t2, t3) => {
      const titles = [
        `Mapa base de ${t1}`,
        `Secuencia práctica de 3 pasos (${t1})`,
        `Comparativa de decisión en ${t2}`,
        `Auditoría de borrador en ${subName}`,
        `Lista de 5 puntos para ${t3}`,
        `Resumen integral del proyecto`,
      ];
      const prompts = [
        `Elige un caso real de ${subName} y define entradas, límites y criterio de éxito con ${t1}.`,
        `Redacta una secuencia de 3 pasos para aplicar ${t1} de forma repetible.`,
        `Compara dos formas prácticas de implementar ${t2} bajo una restricción de tiempo.`,
        `Revisa un borrador de ${subName} y aplica 3 mejoras concretas de claridad.`,
        `Crea una lista rápida de 5 puntos centrada en ${t3}.`,
        `Resume cómo se conectan ${t1}, ${t2} y ${t3} en tu plan final.`,
      ];
      return {
        title: titles[idx],
        prompt: prompts[idx],
        hint: `Sé concreto y enfócate en una entrega verificable de ${t1} y ${t2}.`,
        steps: [
          `Definir objetivo y restricciones para ${t1}`,
          `Aplicar ${t2} paso a paso`,
          `Ejecutar revisión final de ${t3}`,
        ],
      };
    },
    buildSessionOutline: (idx, subName, t1, t2, t3) => [
      `Panorama inicial: por qué ${t1} sostiene ${subName}`,
      `Piezas clave y reglas prácticas de ${t1}`,
      `Flujo paso a paso: Preparar, Ejecutar y Medir`,
      `Integración de ${t1} con ${t2} en la práctica`,
      `Caso real con métricas y resultados visibles`,
      `Errores comunes y cómo corregirlos a tiempo`,
      `Control de calidad final con ${t3}`,
      ...(idx % 2 === 1 ? [`Síntesis aplicada y comprobación final`] : []),
    ],
    buildQuiz: (_idx, subName, t1) => ({
      question: `¿Qué garantiza resultados fiables al practicar ${subName}?`,
      options: [
        `Objetivos claros, reglas explícitas y verificación en ${t1}`,
        `Improvisar sin comprobar resultados`,
        `Saltarse las bases fundamentales`,
        `Copiar plantillas sin contexto`,
      ],
      explanation: `Dominar ${subName} requiere estructura clara en ${t1} y revisión constante.`,
    }),
  },

  de: {
    moduleLabel: 'Modul',
    lessonTitlePatterns: (subName, t1, t2, t3, pathTitle) => [
      `Grundlagen: ${subName}`,
      `Kernmechanik: ${t1}`,
      `Praxiseinsatz: ${t2}`,
      `Fallstudie & Iteration in ${subName}`,
      `Qualitätsprüfung & ${t3}`,
      `Abschlussvorbereitung: ${pathTitle}`,
    ],
    moduleTitlePatterns: (t1, t2, t3) => [
      `Modul 1: Grundlagen & ${t1}`,
      `Modul 2: Praxis von ${t2}`,
      `Modul 3: ${t3} & Projekt-Nachweis`,
    ],
    moduleSummaryPatterns: (subName, t1, t2, t3) => [
      `Verstehe die Struktur von ${subName} und übe ${t1}.`,
      `Wende ${t2} auf reale Aufgaben an und verbessere Entwürfe.`,
      `Sichere Qualität durch ${t3} und starte deine Praxis-Quest.`,
    ],
    buildConcept: (idx, subName, subDesc, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `${subDesc} Wir zerlegen ${subName} in klare Eingaben, verständliche Regeln und messbare Ergebnisse rund um ${t1}.`;
        case 1:
          return `Jetzt vertiefen wir ${t1} Schritt für Schritt und trennen Vorbereitung, Ausführung und Qualitätsprüfung sauber voneinander.`;
        case 2:
          return `In der Praxis wirken mehrere Bausteine zusammen: Verbinde ${t1} und ${t2} in einem realistischen Ablauf unter Zeitdruck.`;
        case 3:
          return `Gezielte Überarbeitung macht Entwürfe stark. Analysiere Schwachstellen in ${subName} und behebe Engpässe direkt.`;
        case 4:
          return `Vor jeder Abgabe steht der Check: Nutze eine 5-Punkte-Prüfung für ${t3}, um Fehler früh abzufangen.`;
        default:
          return `Bringe ${t1}, ${t2} und ${t3} in einem stimmigen Praxisplan für dein Portfolio zusammen.`;
      }
    },
    buildExample: (idx, subName, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `Startbeispiel: Wer Ziel, Grenzen und Erfolgskriterien für ${t1} vorab klärt, spart die Hälfte der Korrekturzeit.`;
        case 1:
          return `Praxisablauf: Vorbereiten -> Umsetzen -> Prüfen hält die Qualität bei ${t1} auch unter Termindruck stabil.`;
        case 2:
          return `Abwägung: Vergleiche bei ${t2} eine schlanke Sofortlösung sauber mit einer langfristig skalierbaren Variante.`;
        case 3:
          return `Vorher-Nachher-Effekt: Konkrete Zahlen statt allgemeiner Aussagen heben Entwürfe in ${subName} sofort an.`;
        case 4:
          return `Qualitätstor: Der schnelle 5-Punkte-Check zu ${t3} fängt typische Flüchtigkeitsfehler vor der Freigabe ab.`;
        default:
          return `Projekt-Finish: Ergänze dein Ergebnis um drei knappe Sätze zu Problem, Entscheidung und messbarer Wirkung.`;
      }
    },
    buildObjectives: (idx, subName, t1, t2, t3) => [
      idx % 2 === 0
        ? `Grundprinzipien von ${t1} in ${subName} sicher anwenden`
        : `${t2} gezielt in praktischen Aufgaben einsetzen`,
      `Typische Anfängerfehler früh erkennen und vermeiden`,
      `Ergebnisse mit einer ${t3}-Prüfung absichern`,
    ],
    buildExercise: (idx, subName, t1, t2, t3) => {
      const titles = [
        `${t1}-Grundlage abstecken`,
        `3-Schritte-Leitfaden für ${t1}`,
        `Abwägung in ${t2} lösen`,
        `Entwurf in ${subName} optimieren`,
        `5-Punkte-Check für ${t3}`,
        `Abschlussplan verfassen`,
      ];
      const prompts = [
        `Wähle ein reales Szenario aus ${subName} und definiere Ziel, Rahmen und Prüfkriterium mit ${t1}.`,
        `Skizziere eine klare 3-Schritte-Folge für ${t1}, die jederzeit wiederholbar bleibt.`,
        `Vergleiche zwei Umsetzungswege für ${t2} unter knapper Zeitvorgabe.`,
        `Prüfe einen Entwurf in ${subName} und nenne drei konkrete Verbesserungen.`,
        `Erstelle eine kompakte 5-Punkte-Checkliste rund um ${t3}.`,
        `Verbinde ${t1}, ${t2} und ${t3} in einer kurzen Gesamtübersicht.`,
      ];
      return {
        title: titles[idx],
        prompt: prompts[idx],
        hint: `Formuliere präzise Schritte rund um ${t1} und ${t2}.`,
        steps: [
          `Ziel und Rahmenbedingungen für ${t1} festlegen`,
          `${t2} strukturiert umsetzen`,
          `Abschließende Kontrolle mit ${t3}`,
        ],
      };
    },
    buildSessionOutline: (idx, subName, t1, t2, t3) => [
      `Einstieg: Warum ${t1} die Basis für ${subName} bildet`,
      `Kernbausteine und Regeln von ${t1}`,
      `Ablauf in drei Schritten: Planen, Ausführen, Prüfen`,
      `Zusammenspiel von ${t1} und ${t2} in der Praxis`,
      `Konkretes Fallbeispiel mit Kennzahlen`,
      `Häufige Stolperfallen und direkte Lösungen`,
      `Qualitätssicherung mit dem ${t3}-Check`,
      ...(idx % 2 === 1 ? [`Praxis-Synthese & Abschlussbereitschaft`] : []),
    ],
    buildQuiz: (_idx, subName, t1) => ({
      question: `Was macht Ergebnisse in ${subName} dauerhaft zuverlässig?`,
      options: [
        `Klare Ziele, feste Regeln und Prüfung von ${t1}`,
        `Unstrukturiertes Improvisieren ohne Prüfung`,
        `Überspringen der Grundlagen`,
        `Blindes Kopieren ohne Kontext`,
      ],
      explanation: `Sichere Praxis in ${subName} basiert auf Struktur in ${t1} und systematischer Prüfung.`,
    }),
  },

  tr: {
    moduleLabel: 'Modül',
    lessonTitlePatterns: (subName, t1, t2, t3, pathTitle) => [
      `${subName} Temelleri`,
      `Ana Mekanik: ${t1}`,
      `Uygulamalı Pratik: ${t2}`,
      `${subName} Vaka Analizi ve Geliştirme`,
      `Doğrulama ve ${t3}`,
      `Proje Hazırlığı: ${pathTitle}`,
    ],
    moduleTitlePatterns: (t1, t2, t3) => [
      `Modül 1: Temeller ve ${t1}`,
      `Modül 2: Uygulamalı ${t2}`,
      `Modül 3: ${t3} ve Portfolyo Kanıtı`,
    ],
    moduleSummaryPatterns: (subName, t1, t2, t3) => [
      `${subName} için net bir zihinsel model kurun ve ${t1} pratiği yapın.`,
      `Gerçek senaryolarda ${t2} uygulayıp çıktıları iyileştirin.`,
      `${t3} kontrolleriyle kaliteyi sabitleyin ve göreve hazırlanın.`,
    ],
    buildConcept: (idx, subName, subDesc, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `${subDesc} Bu açılış dersinde ${subName} konusunu net girdilere, anlaşılır kurallara ve ${t1} odaklı ölçülebilir adımlara bölüyoruz.`;
        case 1:
          return `Temel oturduktan sonra ${t1} mekanizmasını hazırlık, uygulama ve doğrulama aşamalarına ayırarak tekrar edilebilir hale getiriyoruz.`;
        case 2:
          return `Gerçek projelerde ${t1} ile ${t2} birlikte çalışır; zaman ve kalite dengesini kurarak pratik akış oluşturursunuz.`;
        case 3:
          return `Planlı iyileştirme ham taslakları güçlü çıktılara dönüştürür. ${subName} alanındaki zayıf noktaları bulup kökünden düzeltin.`;
        case 4:
          return `Uzmanlar teslim öncesinde mutlaka kontrol uygular. ${t3} için 5 maddelik bir kalite kapısı kurun.`;
        default:
          return `${t1}, ${t2} ve ${t3} adımlarını gerçek portfolyo kanıtına hazır bütüncül bir planda birleştirin.`;
      }
    },
    buildExample: (idx, subName, t1, t2, t3) => {
      switch (idx) {
        case 0:
          return `Başlangıç örneği: ${t1} için hedefi ve sınırları baştan yazmak gereksiz tekrarları yarıya indirir.`;
        case 1:
          return `Uygulama akışı: ${t1} adımlarını Hazırla -> Uygula -> Doğrula şeklinde bölmek baskı altında bile tutarlılık sağlar.`;
        case 2:
          return `Karar karşılaştırması: ${t2} sürecinde hızlı yalın çözüm ile ölçeklenebilir yapıyı net ölçütlerle kıyaslayın.`;
        case 3:
          return `Önce ve Sonra: Belirsiz ifadeleri somut sayılarla değiştirmek ${subName} kalitesini hemen yükseltir.`;
        case 4:
          return `Kalite kontrolü: ${t3} için 5 maddelik hızlı inceleme yayın öncesi hataları yakalar.`;
        default:
          return `Portfolyo özeti: Çalışmanıza sorunu, seçiminizi ve ölçülebilir sonucu anlatan üç net cümle ekleyin.`;
      }
    },
    buildObjectives: (idx, subName, t1, t2, t3) => [
      idx % 2 === 0
        ? `${subName} içinde ${t1} temellerini kavramak`
        : `${t2} yöntemini gerçekçi kısıtlar altında uygulamak`,
      `Yaygın başlangıç hatalarını erken fark edip düzeltmek`,
      `${t3} doğrulama kontrolüyle çıktıyı güvenceye almak`,
    ],
    buildExercise: (idx, subName, t1, t2, t3) => {
      const titles = [
        `${t1} Temel Çerçevesini Kur`,
        `3 Adımlı ${t1} Planı Yaz`,
        `${t2} Seçeneklerini Kıyasla`,
        `${subName} Taslağını İyileştir`,
        `5 Maddelik ${t3} Kontrol Listesi`,
        `Proje Özetini Hazırla`,
      ];
      const prompts = [
        `${subName} alanında gerçek bir senaryo seçip ${t1} ile girdi, kısıt ve başarı ölçütü tanımlayın.`,
        `${t1} yöntemini herkesin tekrar edebileceği 3 net adıma bölün.`,
        `Kısıtlı sürede ${t2} uygulamanın iki farklı yolunu avantajlarıyla karşılaştırın.`,
        `${subName} taslağını inceleyip netliği artıran 3 somut geliştirme yazın.`,
        `${t3} için hızlı bir 5 maddelik kalite doğrulama listesi oluşturun.`,
        `${t1}, ${t2} ve ${t3} adımlarını tek bir uygulama planında birleştirin.`,
      ];
      return {
        title: titles[idx],
        prompt: prompts[idx],
        hint: `Somut ve ölçülebilir ${t1} ve ${t2} adımlarına odaklanın.`,
        steps: [
          `${t1} için hedef ve sınırları belirleyin`,
          `${t2} yöntemini adım adım uygulayın`,
          `${t3} son doğrulama kontrolünü yapın`,
        ],
      };
    },
    buildSessionOutline: (idx, subName, t1, t2, t3) => [
      `Giriş: ${t1} neden ${subName} alanının temelidir?`,
      `${t1} bileşenleri ve temel kurallar`,
      `Adım adım yöntem: Hazırla, Uygula ve Ölç`,
      `Pratikte ${t1} ve ${t2} birleşimi`,
      `Sayılarla gerçek vaka analizi`,
      `Sık yapılan hatalar ve hızlı çözümler`,
      `${t3} ile son kalite doğrulaması`,
      ...(idx % 2 === 1 ? [`Uygulamalı sentez ve hazırlık kontrolü`] : []),
    ],
    buildQuiz: (_idx, subName, t1) => ({
      question: `${subName} alanında güvenilir sonuçları ne sağlar?`,
      options: [
        `Net hedefler, açık kurallar ve ${t1} doğrulaması`,
        `Kontrol etmeden rastgele ilerlemek`,
        `Temelleri atlayıp doğrudan sonuca geçmek`,
        `Bağlama uymadan şablon kopyalamak`,
      ],
      explanation: `${subName} ustalığı açık yapı, ${t1} pratiği ve düzenli kontrole dayanır.`,
    }),
  },
};
