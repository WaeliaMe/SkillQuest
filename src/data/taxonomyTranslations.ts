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
      en: 'Languages (Leveled Curriculum)',
      ar: 'تعلم اللغات (منهج متدرج المستويات)',
      fr: 'Langues (Programme par Niveaux)',
      es: 'Idiomas (Currículo por Niveles)',
      de: 'Sprachen (Stufen-Lehrplan)',
      tr: 'Diller (Seviyeli Müfredat)',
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
      en: 'Structured language mastery starting from Level 1 Beginner Foundations (A1) through Elementary (A2), Intermediate Fluency (B1), and Executive Communication (C1).',
      ar: 'منهج متكامل لتعلم اللغات يبدأ من مستوى المبتدئين والأساسيات (A1) ويتدرج إلى المحادثات اليومية (A2)، الطلاقة المتوسطة (B1)، والتواصل الاحترافي (C1).',
      fr: 'Maîtrise linguistique structurée du Niveau Débutant (A1) au Niveau Élémentaire (A2), Intermédiaire (B1) et Communication Exécutive (C1).',
      es: 'Dominio progresivo de idiomas desde Nivel Principiante (A1) hasta Elemental (A2), Intermedio (B1) y Comunicación Ejecutiva (C1).',
      de: 'Strukturiertes Sprachtraining von Anfänger-Grundlagen (A1) über Grundstufe (A2) und Mittelstufe (B1) bis Business-Kommunikation (C1).',
      tr: 'Başlangıç Temellerinden (A1) Temel Konuşmaya (A2), Orta Düzey Akıcılığa (B1) ve Profesyonel İletişime (C1) uzanan aşamalı dil müfredatı.',
    },
    outcomeSummary: {
      en: 'Progress step-by-step from Beginner A1 to confident real-world fluency',
      ar: 'تدرّج من مستوى المبتدئين حتى التحدث والكتابة بطلاقة وثقة',
      fr: 'Progressez pas à pas du niveau débutant à la fluidité professionnelle',
      es: 'Avanza paso a paso desde nivel principiante hasta fluidez real',
      de: 'Schritt für Schritt vom Anfänger bis zur sicheren Sprachbeherrschung',
      tr: 'Başlangıç seviyesinden günlük ve iş yaşamında akıcılığa ulaşın',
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
  // 1. Languages (Leveled Curriculum: Beginner -> Elementary -> Intermediate -> Executive)
  'sub-lang-beginner-a1': {
    name: {
      en: 'Level 1 · Beginner Language Foundations (A1)',
      ar: 'المستوى 1 · أساسيات تعلم اللغة للمبتدئين (A1)',
      fr: 'Niveau 1 · Bases Linguistiques Débutant (A1)',
      es: 'Nivel 1 · Fundamentos para Principiantes (A1)',
      de: 'Stufe 1 · Anfänger-Grundlagen (A1)',
      tr: 'Seviye 1 · Başlangıç Dil Temelleri (A1)',
    },
    shortDescription: {
      en: 'Master essential greetings, core everyday vocabulary, sentence order, and confident pronunciation from day one.',
      ar: 'أتقن التحيات الأساسية، المفردات اليومية الشائعة، تركيب الجملة البسيطة، والنطق السليم من اليوم الأول.',
      fr: 'Maîtrisez les salutations essentielles, le vocabulaire quotidien, la structure de phrase et la prononciation claire.',
      es: 'Domina saludos esenciales, vocabulario cotidiano, orden de oración y pronunciación segura desde cero.',
      de: 'Beherrsche wichtige Begrüßungen, Grundwortschatz, einfachen Satzbau und klare Aussprache von Tag eins an.',
      tr: 'Temel selamlaşmalar, günlük kelimeler, basit cümle yapısı ve doğru telaffuzu ilk günden öğrenin.',
    },
    learningPathTitle: {
      en: 'Level 1 · Beginner Foundations (A1)',
      ar: 'مسار المستوى الأول للمبتدئين (A1)',
      fr: 'Parcours Débutant (A1)',
      es: 'Ruta Principiante (A1)',
      de: 'Anfänger-Pfad (A1)',
      tr: 'Başlangıç Seviyesi Yolu (A1)',
    },
    learningPathSummary: {
      en: 'Build a rock-solid beginner foundation in core vocabulary, numbers, questions, and short dialogues.',
      ar: 'ابنِ قاعدة لغوية متينة في المفردات الأساسية، الأرقام، طرح الأسئلة، والحوارات القصيرة.',
      fr: 'Construisez une base solide en vocabulaire de base, chiffres, questions et courts dialogues.',
      es: 'Construye una base sólida en vocabulario clave, números, preguntas y diálogos breves.',
      de: 'Schaffe ein starkes Fundament aus Basisvokabeln, Zahlen, Fragen und kurzen Dialogen.',
      tr: 'Temel kelimeler, sayılar, soru kalıpları ve kısa diyaloglarda sağlam bir temel oluşturun.',
    },
    tags: {
      en: ['Level A1', 'Core Vocabulary', 'Pronunciation'],
      ar: ['المستوى A1', 'مفردات أساسية', 'النطق'],
      fr: ['Niveau A1', 'Vocabulaire', 'Prononciation'],
      es: ['Nivel A1', 'Vocabulario', 'Pronunciación'],
      de: ['Stufe A1', 'Grundwortschatz', 'Aussprache'],
      tr: ['Seviye A1', 'Temel Kelimeler', 'Telaffuz'],
    },
  },
  'sub-lang-elementary-a2': {
    name: {
      en: 'Level 2 · Everyday Conversations & Grammar (A2)',
      ar: 'المستوى 2 · المحادثات اليومية والقواعد العملية (A2)',
      fr: 'Niveau 2 · Conversations Courantes & Grammaire (A2)',
      es: 'Nivel 2 · Conversación Cotidiana y Gramática (A2)',
      de: 'Stufe 2 · Alltagsgespräche & Grammatik (A2)',
      tr: 'Seviye 2 · Günlük Konuşma ve Dilbilgisi (A2)',
    },
    shortDescription: {
      en: 'Handle travel, shopping, scheduling, past/future tenses, and natural everyday back-and-forth exchanges.',
      ar: 'تحدث بثقة في السفر والتسوق والمواعيد، واستخدم أزمنة الماضي والمستقبل في حوارات الحياة اليومية.',
      fr: 'Gérez voyages, achats, rendez-vous, temps passés/futurs et échanges naturels au quotidien.',
      es: 'Comunícate en viajes, compras y horarios usando tiempos pasados y futuros con naturalidad.',
      de: 'Meistere Reisen, Einkäufe, Termine, Zeitformen und flüssige Alltagsdialoge.',
      tr: 'Seyahat, alışveriş, randevular ve geçmiş/gelecek zamanlarla günlük sohbetleri rahatça yönetin.',
    },
    learningPathTitle: {
      en: 'Level 2 · Elementary Fluency (A2)',
      ar: 'مسار المحادثة التأسيسية (A2)',
      fr: 'Parcours Élémentaire (A2)',
      es: 'Ruta Elemental (A2)',
      de: 'Grundstufen-Pfad (A2)',
      tr: 'Temel Konuşma Yolu (A2)',
    },
    learningPathSummary: {
      en: 'Move beyond single phrases into connected daily conversations across practical situations.',
      ar: 'انتقل من حفظ الكلمات المفردة إلى تكوين حوارات مترابطة في مواقف الحياة العملية.',
      fr: 'Passez des phrases isolées aux vraies conversations quotidiennes.',
      es: 'Pasa de frases sueltas a conversaciones conectadas en situaciones reales.',
      de: 'Wachse von einzelnen Phrasen zu zusammenhängenden Alltagsgesprächen.',
      tr: 'Tekil kalıplardan gerçek günlük yaşam diyaloglarına geçiş yapın.',
    },
    tags: {
      en: ['Level A2', 'Daily Dialogue', 'Verb Tenses'],
      ar: ['المستوى A2', 'حوار يومي', 'الأزمنة'],
      fr: ['Niveau A2', 'Dialogues', 'Temps verbaux'],
      es: ['Nivel A2', 'Diálogo diario', 'Tiempos verbales'],
      de: ['Stufe A2', 'Alltagsdialog', 'Zeitformen'],
      tr: ['Seviye A2', 'Günlük Diyalog', 'Zamanlar'],
    },
  },
  'sub-lang-intermediate-b1': {
    name: {
      en: 'Level 3 · Intermediate Fluency & Storytelling (B1)',
      ar: 'المستوى 3 · الطلاقة المتوسطة وسرد الأفكار (B1)',
      fr: 'Niveau 3 · Fluidité Intermédiaire & Expression (B1)',
      es: 'Nivel 3 · Fluidez Intermedia y Narración (B1)',
      de: 'Stufe 3 · Mittelstufe & Fließendes Sprechen (B1)',
      tr: 'Seviye 3 · Orta Düzey Akıcılık ve Anlatım (B1)',
    },
    shortDescription: {
      en: 'Express opinions, explain reasoning clearly, summarize articles, and speak smoothly in longer discussions.',
      ar: 'عبّر عن آرائك بوضوح، اشرح الأسباب والنتائج، لخّص المقالات، وشارك في نقاشات متواصلة بثقة.',
      fr: 'Exprimez vos opinions, justifiez vos choix, résumez des textes et débattez avec aisance.',
      es: 'Expresa opiniones, argumenta decisiones, resume textos y conversa con soltura en debates largos.',
      de: 'Begründe Meinungen klar, fasse Texte zusammen und diskutiere flüssig in längeren Gesprächen.',
      tr: 'Fikirlerinizi açıkça ifade edin, neden-sonuç kurun, metinleri özetleyin ve uzun sohbetlere katılın.',
    },
    learningPathTitle: {
      en: 'Level 3 · Intermediate Fluency (B1)',
      ar: 'مسار الطلاقة المتوسطة (B1)',
      fr: 'Parcours Intermédiaire (B1)',
      es: 'Ruta Intermedia (B1)',
      de: 'Mittelstufen-Pfad (B1)',
      tr: 'Orta Seviye Akıcılık Yolu (B1)',
    },
    learningPathSummary: {
      en: 'Develop spontaneous speaking confidence, nuanced connectors, and clear structured explanations.',
      ar: 'طوّر سرعة البديهة في التحدث واستخدام الروابط اللغوية لتقديم شروحات متماسكة.',
      fr: 'Développez votre spontanéité à l’oral et des explications structurées.',
      es: 'Desarrolla espontaneidad al hablar, conectores claros y explicaciones bien estructuradas.',
      de: 'Stärke spontanes Sprechen, treffende Verknüpfungen und strukturierte Erklärungen.',
      tr: 'Doğaçlama konuşma özgüveni, bağlaç kullanımı ve düzenli anlatım becerisi kazanın.',
    },
    tags: {
      en: ['Level B1', 'Fluency', 'Structured Speech'],
      ar: ['المستوى B1', 'الطلاقة', 'التعبير المنهجي'],
      fr: ['Niveau B1', 'Fluidité', 'Argumentation'],
      es: ['Nivel B1', 'Fluidez', 'Argumentación'],
      de: ['Stufe B1', 'Sprachfluss', 'Argumentation'],
      tr: ['Seviye B1', 'Akıcılık', 'Yapılandırılmış Anlatım'],
    },
  },
  'sub-lang-executive-c1': {
    name: {
      en: 'Level 4 · Business, Academic & Executive Fluency (C1)',
      ar: 'المستوى 4 · لغة الأعمال والقيادة والتواصل المتقدم (C1)',
      fr: 'Niveau 4 · Communication Professionnelle & Exécutive (C1)',
      es: 'Nivel 4 · Inglés/Idioma Ejecutivo y Avanzado (C1)',
      de: 'Stufe 4 · Business- & Führungskommunikation (C1)',
      tr: 'Seviye 4 · Profesyonel İş ve Yönetici İletişimi (C1)',
    },
    shortDescription: {
      en: 'Lead high-stakes meetings, write executive decision memos, present proposals persuasively, and handle negotiations.',
      ar: 'قد الاجتماعات الدولية، واكتب مذكرات القرار التنفيذية، وقدّم العروض الإقناعية والتفاوض بلغة رفيعة.',
      fr: 'Animez des réunions stratégiques, rédigez des mémos exécutifs et négociez avec précision.',
      es: 'Dirige reuniones clave, redacta memorandos ejecutivos y negocia con claridad persuasiva.',
      de: 'Leite wichtige Meetings, schreibe Entscheidungs-Memos und verhandle souverän.',
      tr: 'Kritik toplantıları yönetin, yönetici özetleri yazın ve müzakereleri ikna edici biçimde yürütün.',
    },
    learningPathTitle: {
      en: 'Level 4 · Executive Mastery (C1)',
      ar: 'مسار التواصل القيادي المتقدم (C1)',
      fr: 'Parcours Maîtrise Exécutive (C1)',
      es: 'Ruta Dominio Ejecutivo (C1)',
      de: 'Executive-Sprachpfad (C1)',
      tr: 'İleri Düzey İş İletişimi Yolu (C1)',
    },
    learningPathSummary: {
      en: 'Communicate ideas concisely across global teams, stakeholder updates, and technical documents.',
      ar: 'انقل أفكارك بإيجاز وقوة أمام الفرق العالمية وصنّاع القرار وفي الوثائق الاحترافية.',
      fr: 'Communiquez avec impact auprès d’équipes internationales et de décideurs.',
      es: 'Comunica ideas con precisión ante equipos globales y directivos.',
      de: 'Kommuniziere präzise und überzeugend vor internationalen Teams.',
      tr: 'Küresel ekiplerle ve karar vericilerle net, ikna edici iletişim kurun.',
    },
    tags: {
      en: ['Level C1', 'Business Fluency', 'Executive Memos'],
      ar: ['المستوى C1', 'لغة الأعمال', 'المذكرات القيادية'],
      fr: ['Niveau C1', 'Langue Affaires', 'Mémos'],
      es: ['Nivel C1', 'Negocios', 'Memorandos'],
      de: ['Stufe C1', 'Business-Sprache', 'Memos'],
      tr: ['Seviye C1', 'İş Dili', 'Yönetici Yazışmaları'],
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
          return `${subDesc} In this opening session, we break ${subName} down into clear inputs, structured rules, and verifiable outputs so every step produces reliable progress.`;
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
    buildConcept: (idx, subName, subDesc, t1, t2, t3) =>
      `${subDesc} Dans cette leçon (${idx + 1}/6), nous structurons ${subName} autour de ${t1}, ${t2} et ${t3} avec des règles claires et vérifiables.`,
    buildExample: (idx, subName, t1, t2, t3) =>
      `Exemple concret (${idx + 1}) : En appliquant ${t1} et ${t2} avant de finaliser avec ${t3}, vous réduisez les erreurs dans ${subName}.`,
    buildObjectives: (idx, subName, t1, t2, t3) => [
      `Maîtriser les bases pratiques de ${t1} dans ${subName}`,
      `Appliquer ${t2} sans tomber dans les erreurs fréquentes`,
      `Valider vos livrables avec un contrôle ${t3}`,
    ],
    buildExercise: (_idx, subName, t1, t2, t3) => ({
      title: `Atelier pratique : ${t1}`,
      prompt: `Appliquez ${t1} et ${t2} à un cas concret de ${subName}, puis vérifiez avec ${t3}.`,
      hint: `Restez concret et appuyez chaque étape sur ${t1}.`,
      steps: [
        `Définir l’objectif et les contraintes pour ${t1}`,
        `Exécuter la méthode ${t2} étape par étape`,
        `Vérifier la qualité finale selon ${t3}`,
      ],
    }),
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
    buildConcept: (idx, subName, subDesc, t1, t2, t3) =>
      `${subDesc} En esta lección (${idx + 1}/6) profundizamos en ${subName} integrando ${t1}, ${t2} y ${t3} con criterios claros y medibles.`,
    buildExample: (idx, subName, t1, t2, t3) =>
      `Ejemplo práctico (${idx + 1}): Aplicar ${t1} junto con ${t2} y revisar con ${t3} duplica la calidad en ${subName}.`,
    buildObjectives: (_idx, subName, t1, t2, t3) => [
      `Comprender la base práctica de ${t1} en ${subName}`,
      `Aplicar ${t2} evitando errores comunes`,
      `Validar resultados usando criterios de ${t3}`,
    ],
    buildExercise: (_idx, subName, t1, t2, t3) => ({
      title: `Práctica guiada: ${t1}`,
      prompt: `Aplica ${t1} y ${t2} a un caso realista de ${subName} con control de ${t3}.`,
      hint: `Sé concreto y enfócate en una entrega verificable de ${t1}.`,
      steps: [
        `Definir objetivo y restricciones para ${t1}`,
        `Aplicar ${t2} paso a paso`,
        `Ejecutar revisión final de ${t3}`,
      ],
    }),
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
    buildConcept: (idx, subName, subDesc, t1, t2, t3) =>
      `${subDesc} In Lektion ${idx + 1}/6 zerlegen wir ${subName} in klare Regeln für ${t1}, ${t2} und ${t3}.`,
    buildExample: (idx, subName, t1, t2, t3) =>
      `Praxisbeispiel (${idx + 1}): Wer ${t1} mit ${t2} kombiniert und mit ${t3} prüft, vermeidet typische Fehler in ${subName}.`,
    buildObjectives: (_idx, subName, t1, t2, t3) => [
      `Grundprinzipien von ${t1} in ${subName} sicher anwenden`,
      `${t2} gezielt in praktischen Aufgaben einsetzen`,
      `Ergebnisse mit einer ${t3}-Prüfung absichern`,
    ],
    buildExercise: (_idx, subName, t1, t2, t3) => ({
      title: `Praxisübung: ${t1}`,
      prompt: `Löse eine konkrete Aufgabe zu ${subName} mithilfe von ${t1}, ${t2} und ${t3}.`,
      hint: `Formuliere präzise Schritte rund um ${t1}.`,
      steps: [
        `Ziel und Rahmenbedingungen für ${t1} festlegen`,
        `${t2} strukturiert umsetzen`,
        `Abschließende Kontrolle mit ${t3}`,
      ],
    }),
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
    buildConcept: (idx, subName, subDesc, t1, t2, t3) =>
      `${subDesc} Bu derste (${idx + 1}/6) ${subName} konusunu ${t1}, ${t2} ve ${t3} adımlarıyla netleştirip ölçülebilir hale getiriyoruz.`,
    buildExample: (idx, subName, t1, t2, t3) =>
      `Uygulama örneği (${idx + 1}): ${t1} ile planlayıp ${t2} adımlarını uygulamak ve ${t3} ile kontrol etmek ${subName} kalitesini artırır.`,
    buildObjectives: (_idx, subName, t1, t2, t3) => [
      `${subName} içinde ${t1} temellerini kavramak`,
      `Yaygın hatalardan kaçınarak ${t2} pratiği yapmak`,
      `${t3} doğrulama kontrolüyle çıktıyı güvenceye almak`,
    ],
    buildExercise: (_idx, subName, t1, t2, t3) => ({
      title: `Uygulama Çalışması: ${t1}`,
      prompt: `${subName} alanında gerçek bir senaryoda ${t1}, ${t2} ve ${t3} adımlarını uygulayın.`,
      hint: `Somut ve ölçülebilir ${t1} adımlarına odaklanın.`,
      steps: [
        `${t1} için hedef ve sınırları belirleyin`,
        `${t2} yöntemini adım adım uygulayın`,
        `${t3} son doğrulama kontrolünü yapın`,
      ],
    }),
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
