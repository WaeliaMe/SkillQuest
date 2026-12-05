import {
  AnySkillCategoryId,
  LearningLanguage,
  LearningModule,
  Lesson,
  SkillCategory,
  SkillCategoryId,
  SubSkill,
} from '../types/skillquest';
import { EXTRA_SUBSKILL_TRANSLATIONS } from './subSkillTranslationsExtra';
import {
  CATEGORY_TRANSLATIONS,
  LESSON_UI_BY_LANG,
  SUBSKILL_TRANSLATIONS,
} from './taxonomyTranslations';
import { buildLanguageModules } from './languageCurricula';
import { buildDomainModules } from './domainCurricula';

const ALL_SUBSKILL_TRANSLATIONS = {
  ...SUBSKILL_TRANSLATIONS,
  ...EXTRA_SUBSKILL_TRANSLATIONS,
};

export const LEGACY_CATEGORY_MAP: Record<string, SkillCategoryId> = {
  'ai-productivity': 'artificial-intelligence',
  'professional-communication': 'languages-communication',
  'business-entrepreneurship': 'entrepreneurship-pm',
  'technology-digital': 'programming-software',
  'blockchain-web3': 'programming-software',
  'cloud-infrastructure': 'programming-software',
  'engineering-robotics': 'programming-software',
  'science-research': 'data-analytics',
  'content-media': 'digital-marketing',
  '3d-animation': 'design-creativity',
  'architecture-spatial': 'design-creativity',
  'sales-negotiation': 'entrepreneurship-pm',
  'productivity-personal': 'entrepreneurship-pm',
  'sports-fitness': 'entrepreneurship-pm',
};

export const LEGACY_SUBSKILL_ALIAS: Record<string, string> = {
  'sub-lang-memos': 'sub-lang-english',
  'sub-lang-async': 'sub-lang-english',
  'sub-lang-techdocs': 'sub-lang-english',
  'sub-lang-beginner-a1': 'sub-lang-english',
  'sub-lang-elementary-a2': 'sub-lang-arabic',
  'sub-lang-intermediate-b1': 'sub-lang-french',
  'sub-lang-executive-c1': 'sub-lang-spanish',
};

export const SKILL_CATEGORIES_10: SkillCategory[] = [
  {
    id: 'languages-communication',
    order: 1,
    name: 'Languages (Alphabet to Fluency)',
    shortName: 'Languages',
    description:
      'Learn English, Arabic, French, Spanish, or German step by step from alphabet & sounds to vocabulary, grammar, and real conversations—explained in your interface language.',
    outcomeSummary: 'Master your chosen language from alphabet & core words to real-world conversation',
    skillCount: 5,
    questCount: 2,
  },
  {
    id: 'entrepreneurship-pm',
    order: 2,
    name: 'Business Management & Entrepreneurship',
    shortName: 'Business Mgmt',
    description:
      'Lead operations, validate market demand, structure Agile execution sprints, build pricing models, and manage strategic roadmaps.',
    outcomeSummary: 'Plan, launch, and manage teams and profitable ventures cleanly',
    skillCount: 4,
    questCount: 2,
  },
  {
    id: 'programming-software',
    order: 3,
    name: 'Programming & Software Development',
    shortName: 'Programming',
    description:
      'Master TypeScript web apps, Python automation, backend APIs, relational databases, and automated software testing.',
    outcomeSummary: 'Build production apps, backend APIs, and clean tested codebases',
    skillCount: 4,
    questCount: 2,
  },
  {
    id: 'artificial-intelligence',
    order: 4,
    name: 'Artificial Intelligence & Prompt Systems',
    shortName: 'AI Systems',
    description:
      'Architect deterministic prompt systems, automate knowledge workflows, build grounded RAG apps, and audit model accuracy.',
    outcomeSummary: 'Deploy reliable AI workflows and verification guardrails',
    skillCount: 4,
    questCount: 3,
    imageUrl: '/src/assets/images/category_ai_productivity_1795638972373.jpg',
  },
  {
    id: 'digital-marketing',
    order: 5,
    name: 'Digital Marketing & Growth',
    shortName: 'Marketing',
    description:
      'Write high-converting landing copy, capture organic search intent with SEO, run launch funnels, and improve user retention.',
    outcomeSummary: 'Turn visitors into loyal customers with measurable growth systems',
    skillCount: 4,
    questCount: 2,
    imageUrl: '/src/assets/images/category_digital_marketing_1795638972798.jpg',
  },
  {
    id: 'finance-business',
    order: 6,
    name: 'Finance & Business Economics',
    shortName: 'Finance',
    description:
      'Model unit economics (CAC/LTV), forecast cash flow, read P&L statements fluently, and make disciplined capital decisions.',
    outcomeSummary: 'Make profitable pricing, budget, and capital allocation decisions',
    skillCount: 4,
    questCount: 1,
  },
  {
    id: 'data-analytics',
    order: 7,
    name: 'Data Analytics & Business Intelligence',
    shortName: 'Data Analytics',
    description:
      'Query databases with SQL, build cohort retention matrices, automate executive KPI dashboards, and explore data with Python.',
    outcomeSummary: 'Turn raw datasets into clear KPIs and visual decisions',
    skillCount: 4,
    questCount: 1,
  },
  {
    id: 'design-creativity',
    order: 8,
    name: 'Design & UI/UX Product Craft',
    shortName: 'Design',
    description:
      'Design intuitive user journeys, scalable component design systems, cohesive brand identity, and responsive prototypes.',
    outcomeSummary: 'Craft accessible interfaces and cohesive visual design systems',
    skillCount: 4,
    questCount: 1,
  },
  {
    id: 'cybersecurity',
    order: 9,
    name: 'Cybersecurity & App Hardening',
    shortName: 'Cybersecurity',
    description:
      'Defend web apps against OWASP threats, secure sessions & database access rules, model threats, and lock down APIs.',
    outcomeSummary: 'Audit vulnerabilities and enforce defense-in-depth protections',
    skillCount: 4,
    questCount: 1,
  },
  {
    id: 'ecommerce',
    order: 10,
    name: 'E-commerce & Storefront Growth',
    shortName: 'E-commerce',
    description:
      'Optimize product pages and checkout conversion, manage sourcing economics, automate cart recovery, and grow order value.',
    outcomeSummary: 'Scale online stores with healthy unit margins and repeat buyers',
    skillCount: 4,
    questCount: 1,
  },
];

// Export alias so existing imports referencing SKILL_CATEGORIES_20 keep working seamlessly with the 10-track catalog
export const SKILL_CATEGORIES_20 = SKILL_CATEGORIES_10;

export function normalizeCategoryId(id: AnySkillCategoryId | string): SkillCategoryId {
  if (id in LEGACY_CATEGORY_MAP) {
    return LEGACY_CATEGORY_MAP[id];
  }
  const found = SKILL_CATEGORIES_10.find((c) => c.id === id);
  return found ? found.id : 'languages-communication';
}

export const SUB_SKILLS: SubSkill[] = [
  // 1. Languages (5 Independent Language Tracks from Alphabet to Fluency)
  {
    id: 'sub-lang-english',
    categoryId: 'languages-communication',
    name: 'Learn English (Alphabet to Fluency)',
    shortDescription:
      'Start from English A–Z letters, phonics, articles (a/an/the), core verbs, and real travel & workplace dialogues.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['English A-Z', 'Phonics', 'Daily English'],
    learningPathTitle: 'English Mastery Track',
    learningPathSummary:
      'Alphabet, core vocabulary, daily tenses, and practical conversations in English.',
    questIds: ['quest-decision-memo'],
  },
  {
    id: 'sub-lang-arabic',
    categoryId: 'languages-communication',
    name: 'Learn Arabic (Alphabet to Fluency)',
    shortDescription:
      'Master the 28 Arabic letters & vowels (Fatha/Kasra/Damma), connected script, greetings, verbs, and fluent paragraphs.',
    difficulty: 'Beginner',
    estimatedHours: 7,
    tags: ['Arabic 28 Letters', 'Harakat', 'Daily Arabic'],
    learningPathTitle: 'Arabic Mastery Track',
    learningPathSummary:
      'Arabic alphabet, Harakat pronunciation, core nouns & verbs, and connected formal expression.',
    questIds: ['quest-stakeholder-brief'],
  },
  {
    id: 'sub-lang-french',
    categoryId: 'languages-communication',
    name: 'Learn French (Alphabet to Fluency)',
    shortDescription:
      'Learn French alphabet, accent marks (é, è, ç), nasal vowels, le/la articles, être/avoir, and café & travel dialogue.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['French Accents', 'Le / La', 'Café Dialogue'],
    learningPathTitle: 'French Mastery Track',
    learningPathSummary:
      'French phonics & accents, gendered nouns, essential verbs, and polite everyday French.',
    questIds: ['quest-stakeholder-brief'],
  },
  {
    id: 'sub-lang-spanish',
    categoryId: 'languages-communication',
    name: 'Learn Spanish (Alphabet to Fluency)',
    shortDescription:
      'Start with Spanish letters (ñ, ll, rr), clear vowel sounds, ser vs. estar, regular verbs, and natural street dialogues.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['Spanish Ñ & Sounds', 'Ser vs Estar', 'Travel Spanish'],
    learningPathTitle: 'Spanish Mastery Track',
    learningPathSummary:
      'Spanish pronunciation rules, el/la nouns, ser/estar conjugation, and fluent travel conversations.',
    questIds: ['quest-decision-memo'],
  },
  {
    id: 'sub-lang-german',
    categoryId: 'languages-communication',
    name: 'Learn German (Alphabet to Fluency)',
    shortDescription:
      'Master German alphabet & Umlaute (ä, ö, ü, ß), der/die/das nouns, V2 word order, and polite real conversations.',
    difficulty: 'Beginner',
    estimatedHours: 7,
    tags: ['German Umlaute', 'Der / Die / Das', 'V2 Word Order'],
    learningPathTitle: 'German Mastery Track',
    learningPathSummary:
      'German sound patterns, der/die/das gender memory, V2 sentence order, and real dialogues.',
    questIds: ['quest-decision-memo'],
  },

  // 2. Business Management & Entrepreneurship
  {
    id: 'sub-ent-discovery',
    categoryId: 'entrepreneurship-pm',
    name: 'Customer Discovery & Market Validation',
    shortDescription:
      'Run unbiased discovery interviews and scope a lean, testable MVP before investing months of effort.',
    difficulty: 'Beginner',
    estimatedHours: 7,
    tags: ['Discovery', 'Validation', 'MVP Scope'],
    learningPathTitle: 'Lean Venture Validation',
    learningPathSummary: 'De-risk business ideas using structured evidence instead of guesswork.',
    questIds: ['quest-validation-canvas'],
  },
  {
    id: 'sub-ent-agile',
    categoryId: 'entrepreneurship-pm',
    name: 'Agile Operations & Project Execution',
    shortDescription:
      'Break complex initiatives into weekly sprints, clear owners, dependency maps, and predictable delivery milestones.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['Sprints', 'Milestones', 'Risk Control'],
    learningPathTitle: 'Modern Operations & Execution',
    learningPathSummary: 'Keep teams aligned and shipping on schedule without micromanagement.',
    questIds: ['quest-stakeholder-brief'],
  },
  {
    id: 'sub-ent-pricing',
    categoryId: 'entrepreneurship-pm',
    name: 'Business Models & Pricing Strategy',
    shortDescription:
      'Choose profitable value metrics, package customer tiers, and verify contribution margins cleanly.',
    difficulty: 'Intermediate',
    estimatedHours: 8,
    tags: ['Pricing', 'Packaging', 'Margins'],
    learningPathTitle: 'Monetization & Business Strategy',
    learningPathSummary: 'Build sustainable revenue engines tied directly to delivered customer value.',
    questIds: ['quest-pricing-model'],
  },
  {
    id: 'sub-ent-roadmapping',
    categoryId: 'entrepreneurship-pm',
    name: 'Strategic Roadmapping & Leadership',
    shortDescription:
      'Prioritize high-impact initiatives, allocate team capacity wisely, and align leadership around outcomes.',
    difficulty: 'Intermediate',
    estimatedHours: 7,
    tags: ['Roadmaps', 'Prioritization', 'Leadership'],
    learningPathTitle: 'Outcome-Driven Management',
    learningPathSummary: 'Turn strategic vision into disciplined quarterly roadmaps and clear KPIs.',
    questIds: ['quest-decision-memo'],
  },

  // 3. Programming & Software Development
  {
    id: 'sub-prog-typescript',
    categoryId: 'programming-software',
    name: 'TypeScript & Modern Web Apps',
    shortDescription:
      'Build type-safe React components, clean state flows, and responsive user interfaces.',
    difficulty: 'Beginner',
    estimatedHours: 8,
    tags: ['TypeScript', 'React', 'State Design'],
    learningPathTitle: 'TypeScript Frontend Craft',
    learningPathSummary:
      'Master strict typing, reusable components, and bug-resistant frontend architecture.',
    questIds: ['quest-schema-blueprint'],
  },
  {
    id: 'sub-prog-backend-apis',
    categoryId: 'programming-software',
    name: 'Backend APIs & Relational Databases',
    shortDescription:
      'Design REST endpoints, strict input validation, authentication, and normalized database schemas.',
    difficulty: 'Intermediate',
    estimatedHours: 10,
    tags: ['REST APIs', 'Databases', 'Validation'],
    learningPathTitle: 'Production API Engineering',
    learningPathSummary:
      'Architect reliable endpoints, relational models, and predictable error handling.',
    questIds: ['quest-schema-blueprint', 'quest-kpi-workbook'],
  },
  {
    id: 'sub-prog-python',
    categoryId: 'programming-software',
    name: 'Python Programming & Automation',
    shortDescription:
      'Write clean Python scripts for data processing, command-line tools, and everyday workflow automation.',
    difficulty: 'Beginner',
    estimatedHours: 7,
    tags: ['Python', 'Automation', 'CLI'],
    learningPathTitle: 'Applied Python Builder',
    learningPathSummary:
      'Automate repetitive tasks and process structured files cleanly using Python.',
    questIds: ['quest-automation-audit'],
  },
  {
    id: 'sub-prog-testing',
    categoryId: 'programming-software',
    name: 'Software Testing, Git & Code Quality',
    shortDescription:
      'Ship confident software updates with unit tests, structured Git branches, and clean code reviews.',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    tags: ['Testing', 'Git Workflows', 'Refactoring'],
    learningPathTitle: 'Software Reliability Foundations',
    learningPathSummary: 'Catch regressions early and collaborate cleanly inside engineering teams.',
    questIds: ['quest-schema-blueprint'],
  },

  // 4. Artificial Intelligence
  {
    id: 'sub-ai-prompts',
    categoryId: 'artificial-intelligence',
    name: 'Prompt Systems & Context Design',
    shortDescription:
      'Design deterministic multi-step prompt playbooks with verification guardrails.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['Prompt Systems', 'Guardrails', 'QA'],
    learningPathTitle: 'Structured Prompt Architecture',
    learningPathSummary: 'Move from ad-hoc chat prompts to repeatable team playbooks.',
    questIds: ['quest-prompt-sop', 'quest-research-matrix'],
  },
  {
    id: 'sub-ai-automation',
    categoryId: 'artificial-intelligence',
    name: 'AI Workflow Automation',
    shortDescription: 'Connect triggers, structured extraction, and human review loops reliably.',
    difficulty: 'Intermediate',
    estimatedHours: 9,
    tags: ['Workflows', 'Extraction', 'Reliability'],
    learningPathTitle: 'AI Operations Architect',
    learningPathSummary: 'Automate recurring synthesis and reporting pipelines safely.',
    questIds: ['quest-automation-audit', 'quest-prompt-sop'],
  },
  {
    id: 'sub-ai-rag',
    categoryId: 'artificial-intelligence',
    name: 'LLM Apps & Knowledge Retrieval (RAG)',
    shortDescription:
      'Ground language models in verified documents, embeddings, and citation checks.',
    difficulty: 'Advanced',
    estimatedHours: 11,
    tags: ['RAG', 'Embeddings', 'Citations'],
    learningPathTitle: 'Grounded AI Application Track',
    learningPathSummary: 'Build assistants that cite real sources and refuse unsupported claims.',
    questIds: ['quest-research-matrix'],
  },
  {
    id: 'sub-ai-evals',
    categoryId: 'artificial-intelligence',
    name: 'AI Evaluation & Safety Audits',
    shortDescription:
      'Measure hallucination rates, rubric accuracy, and edge-case failure modes.',
    difficulty: 'Intermediate',
    estimatedHours: 7,
    tags: ['Evaluations', 'Rubrics', 'Safety'],
    learningPathTitle: 'Model Quality & Evals',
    learningPathSummary: 'Score and improve AI outputs using repeatable evaluation datasets.',
    questIds: ['quest-automation-audit'],
  },

  // 5. Digital Marketing
  {
    id: 'sub-mkt-conversion',
    categoryId: 'digital-marketing',
    name: 'Conversion Copy & Landing Teardowns',
    shortDescription: 'Diagnose above-the-fold friction and write clear outcome-focused messaging.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['Copywriting', 'CRO', 'A/B Hypotheses'],
    learningPathTitle: 'Conversion Messaging Sprint',
    learningPathSummary: 'Turn vague landing pages into focused, high-converting user journeys.',
    questIds: ['quest-landing-teardown'],
  },
  {
    id: 'sub-mkt-seo',
    categoryId: 'digital-marketing',
    name: 'SEO & Organic Search Growth',
    shortDescription: 'Map search intent, organize topic clusters, and audit technical SEO health.',
    difficulty: 'Beginner',
    estimatedHours: 7,
    tags: ['Search Intent', 'Technical SEO', 'Clusters'],
    learningPathTitle: 'Compounding Search Acquisition',
    learningPathSummary: 'Capture high-intent demand with authoritative content structure.',
    questIds: ['quest-launch-sprint'],
  },
  {
    id: 'sub-mkt-distribution',
    categoryId: 'digital-marketing',
    name: 'Launch Distribution & Funnels',
    shortDescription: 'Plan multi-channel launch calendars with clean UTM tracking and retention hooks.',
    difficulty: 'Intermediate',
    estimatedHours: 8,
    tags: ['Launches', 'UTM Tracking', 'Funnels'],
    learningPathTitle: 'Full-Funnel Growth Strategist',
    learningPathSummary: 'Coordinate organic and partner launches backed by accurate attribution.',
    questIds: ['quest-launch-sprint', 'quest-landing-teardown'],
  },
  {
    id: 'sub-mkt-lifecycle',
    categoryId: 'digital-marketing',
    name: 'Email & Lifecycle Retention',
    shortDescription: 'Build onboarding sequences, activation nudges, and churn-prevention flows.',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    tags: ['Lifecycle', 'Onboarding', 'Retention'],
    learningPathTitle: 'Customer Lifecycle Mastery',
    learningPathSummary: 'Keep active users engaged through timely, high-value communication.',
    questIds: ['quest-launch-sprint'],
  },

  // 6. Finance
  {
    id: 'sub-fin-unit-economics',
    categoryId: 'finance-business',
    name: 'Unit Economics & Margin Modeling',
    shortDescription: 'Calculate CAC, LTV, payback windows, and gross margins across customer tiers.',
    difficulty: 'Intermediate',
    estimatedHours: 8,
    tags: ['CAC/LTV', 'Gross Margin', 'Sensitivity'],
    learningPathTitle: 'Operator Unit Economics',
    learningPathSummary: 'Understand exactly how every customer segment contributes to cash flow.',
    questIds: ['quest-pricing-model'],
  },
  {
    id: 'sub-fin-cashflow',
    categoryId: 'finance-business',
    name: 'Cash Flow & Runway Forecasting',
    shortDescription: 'Build 12-month operating budgets, burn scenarios, and working-capital trackers.',
    difficulty: 'Beginner',
    estimatedHours: 7,
    tags: ['Cash Flow', 'Budgeting', 'Scenarios'],
    learningPathTitle: 'Financial Planning & Control',
    learningPathSummary: 'Manage cash runway and operational spending with zero blind spots.',
    questIds: ['quest-pricing-model'],
  },
  {
    id: 'sub-fin-statements',
    categoryId: 'finance-business',
    name: 'Financial Statements Fluency',
    shortDescription: 'Read and connect P&L, balance sheet, and cash flow statements confidently.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['P&L', 'Balance Sheet', 'Accounting'],
    learningPathTitle: 'Business Finance Essentials',
    learningPathSummary: 'Diagnose business health rapidly from core accounting reports.',
    questIds: ['quest-kpi-workbook'],
  },
  {
    id: 'sub-fin-valuation',
    categoryId: 'finance-business',
    name: 'Capital Allocation & ROI Analysis',
    shortDescription: 'Evaluate investment ROI, payback hurdles, and comparative business multiples.',
    difficulty: 'Advanced',
    estimatedHours: 9,
    tags: ['ROI', 'Multiples', 'Capital'],
    learningPathTitle: 'Strategic Capital Decisions',
    learningPathSummary: 'Compare growth bets and allocate limited capital rigorously.',
    questIds: ['quest-pricing-model'],
  },

  // 7. Data Analytics
  {
    id: 'sub-data-sql',
    categoryId: 'data-analytics',
    name: 'SQL & Relational Querying',
    shortDescription: 'Write clean joins, aggregations, CTEs, and window functions for real analytics.',
    difficulty: 'Beginner',
    estimatedHours: 8,
    tags: ['SQL', 'Joins', 'Analytics'],
    learningPathTitle: 'Applied SQL Analyst',
    learningPathSummary: 'Answer product and revenue questions straight from raw database tables.',
    questIds: ['quest-schema-blueprint'],
  },
  {
    id: 'sub-data-kpis',
    categoryId: 'data-analytics',
    name: 'KPI Architecture & Cohort Retention',
    shortDescription: 'Build retention cohorts and distinguish actionable metrics from vanity numbers.',
    difficulty: 'Intermediate',
    estimatedHours: 8,
    tags: ['Cohorts', 'Retention', 'KPIs'],
    learningPathTitle: 'Product & Retention Analytics',
    learningPathSummary: 'Spot exactly when and why users stay active or drop off.',
    questIds: ['quest-kpi-workbook'],
  },
  {
    id: 'sub-data-bi',
    categoryId: 'data-analytics',
    name: 'Executive Dashboards & Reporting',
    shortDescription: 'Structure clean calculation layers and decision-ready visual summaries.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['Dashboards', 'Charts', 'Data Hygiene'],
    learningPathTitle: 'Decision-Ready Reporting',
    learningPathSummary: 'Turn messy CSV exports into reliable, automated scorecards.',
    questIds: ['quest-kpi-workbook'],
  },
  {
    id: 'sub-data-python',
    categoryId: 'data-analytics',
    name: 'Python Data Exploration',
    shortDescription: 'Clean, transform, and summarize large datasets programmatically.',
    difficulty: 'Intermediate',
    estimatedHours: 9,
    tags: ['Python', 'DataFrames', 'Cleaning'],
    learningPathTitle: 'Analytical Python Foundations',
    learningPathSummary: 'Scale data analysis cleanly beyond manual spreadsheet limits.',
    questIds: ['quest-kpi-workbook'],
  },

  // 8. Design
  {
    id: 'sub-design-uiux',
    categoryId: 'design-creativity',
    name: 'UI/UX Product Design',
    shortDescription: 'Structure user flows, wireframes, and clear screens anchored to real tasks.',
    difficulty: 'Beginner',
    estimatedHours: 8,
    tags: ['User Flows', 'Wireframes', 'Usability'],
    learningPathTitle: 'Product Interface Foundations',
    learningPathSummary: 'Design intuitive journeys from first-time onboarding to daily workflows.',
    questIds: ['quest-landing-teardown'],
  },
  {
    id: 'sub-design-systems',
    categoryId: 'design-creativity',
    name: 'Design Systems & Tokens',
    shortDescription: 'Standardize color contrast, spacing scales, typography tokens, and components.',
    difficulty: 'Intermediate',
    estimatedHours: 8,
    tags: ['Tokens', 'Components', 'Accessibility'],
    learningPathTitle: 'Scalable Design Architecture',
    learningPathSummary: 'Create cohesive component libraries teams can build with rapidly.',
    questIds: ['quest-landing-teardown'],
  },
  {
    id: 'sub-design-brand',
    categoryId: 'design-creativity',
    name: 'Brand Identity & Visual Direction',
    shortDescription: 'Craft distinctive color palettes, typographic hierarchy, and brand guides.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['Typography', 'Color', 'Brand Systems'],
    learningPathTitle: 'Visual Identity Craft',
    learningPathSummary: 'Build recognizable visual positioning across web and product surfaces.',
    questIds: ['quest-landing-teardown'],
  },
  {
    id: 'sub-design-prototyping',
    categoryId: 'design-creativity',
    name: 'Interactive Prototyping & Responsive Craft',
    shortDescription: 'Design smooth transitions, feedback states, and responsive mobile-to-desktop grids.',
    difficulty: 'Intermediate',
    estimatedHours: 7,
    tags: ['Prototyping', 'Motion', 'Responsive'],
    learningPathTitle: 'Interactive Experience Prototyping',
    learningPathSummary: 'Validate flows interactively before investing engineering sprints.',
    questIds: ['quest-landing-teardown'],
  },

  // 9. Cybersecurity
  {
    id: 'sub-sec-owasp',
    categoryId: 'cybersecurity',
    name: 'Web Application Security (OWASP)',
    shortDescription: 'Prevent XSS, SQL injection, SSRF, and broken access control in web apps.',
    difficulty: 'Intermediate',
    estimatedHours: 9,
    tags: ['OWASP', 'XSS/SQLi', 'Defense'],
    learningPathTitle: 'AppSec Builder Fundamentals',
    learningPathSummary: 'Identify and fix critical web security risks before release.',
    questIds: ['quest-schema-blueprint'],
  },
  {
    id: 'sub-sec-iam',
    categoryId: 'cybersecurity',
    name: 'Authentication, Sessions & Access Rules',
    shortDescription: 'Implement verified sessions, token validation, and strict database security rules.',
    difficulty: 'Intermediate',
    estimatedHours: 8,
    tags: ['Auth', 'Rules', 'Least Privilege'],
    learningPathTitle: 'Identity & Access Hardening',
    learningPathSummary: 'Protect user accounts and isolate private tenant records reliably.',
    questIds: ['quest-schema-blueprint'],
  },
  {
    id: 'sub-sec-threat',
    categoryId: 'cybersecurity',
    name: 'Threat Modeling & Security Audits',
    shortDescription: 'Map trust boundaries, untrusted inputs, and practical mitigation checklists.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['Threat Modeling', 'Trust Boundaries', 'Audits'],
    learningPathTitle: 'Practical Security Review',
    learningPathSummary: 'Evaluate system architecture systematically through an attacker lens.',
    questIds: ['quest-automation-audit'],
  },
  {
    id: 'sub-sec-cloud',
    categoryId: 'cybersecurity',
    name: 'Secrets Management & API Hardening',
    shortDescription: 'Keep keys server-side, enforce rate limits, and configure strict security headers.',
    difficulty: 'Intermediate',
    estimatedHours: 7,
    tags: ['Secrets', 'CSP', 'API Security'],
    learningPathTitle: 'Production Hardening Essentials',
    learningPathSummary: 'Lock down API boundaries, credentials, and browser policies cleanly.',
    questIds: ['quest-schema-blueprint'],
  },

  // 10. E-commerce
  {
    id: 'sub-ecom-storefront',
    categoryId: 'ecommerce',
    name: 'Storefront UX & Product Pages',
    shortDescription: 'Optimize product layout, buyer trust proof, and frictionless mobile checkout.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['Product Pages', 'Checkout', 'Trust'],
    learningPathTitle: 'High-Converting Storefronts',
    learningPathSummary: 'Increase add-to-cart and completed orders cleanly.',
    questIds: ['quest-landing-teardown'],
  },
  {
    id: 'sub-ecom-sourcing',
    categoryId: 'ecommerce',
    name: 'Product Sourcing & Inventory Flow',
    shortDescription: 'Evaluate suppliers, MOQs, landed costs, and reliable fulfillment SLAs.',
    difficulty: 'Intermediate',
    estimatedHours: 7,
    tags: ['Suppliers', 'Landed Cost', 'Inventory'],
    learningPathTitle: 'E-commerce Supply Basics',
    learningPathSummary: 'Avoid stockouts and hidden shipping margin erosion.',
    questIds: ['quest-pricing-model'],
  },
  {
    id: 'sub-ecom-retention',
    categoryId: 'ecommerce',
    name: 'Cart Recovery & Repeat Buyers',
    shortDescription: 'Recover abandoned carts and grow 90-day customer repeat orders.',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    tags: ['Cart Recovery', 'LTV', 'Bundles'],
    learningPathTitle: 'Store Retention Engine',
    learningPathSummary: 'Turn one-time buyers into loyal repeat advocates.',
    questIds: ['quest-launch-sprint'],
  },
  {
    id: 'sub-ecom-economics',
    categoryId: 'ecommerce',
    name: 'Merchandising & Order Value Growth',
    shortDescription: 'Design smart product bundles, shipping thresholds, and net margin tracking.',
    difficulty: 'Beginner',
    estimatedHours: 6,
    tags: ['AOV', 'Bundles', 'Margins'],
    learningPathTitle: 'Profitable Merchandising',
    learningPathSummary: 'Grow average order value while protecting healthy profit margins.',
    questIds: ['quest-pricing-model'],
  },
];

export function getLocalizedCategory(
  cat: SkillCategory,
  language: LearningLanguage = 'en'
): SkillCategory {
  const tr = CATEGORY_TRANSLATIONS[cat.id];
  if (!tr || language === 'en') return cat;
  return {
    ...cat,
    name: tr.name[language] ?? cat.name,
    shortName: tr.shortName[language] ?? cat.shortName,
    description: tr.description[language] ?? cat.description,
    outcomeSummary: tr.outcomeSummary[language] ?? cat.outcomeSummary,
  };
}

export function getLocalizedCategories(language: LearningLanguage = 'en'): SkillCategory[] {
  return SKILL_CATEGORIES_10.map((c) => getLocalizedCategory(c, language));
}

export function getLocalizedSubSkill(
  sub: SubSkill,
  language: LearningLanguage = 'en'
): SubSkill {
  const tr = ALL_SUBSKILL_TRANSLATIONS[sub.id];
  if (!tr || language === 'en') return sub;
  return {
    ...sub,
    name: tr.name[language] ?? sub.name,
    shortDescription: tr.shortDescription[language] ?? sub.shortDescription,
    learningPathTitle: tr.learningPathTitle[language] ?? sub.learningPathTitle,
    learningPathSummary: tr.learningPathSummary[language] ?? sub.learningPathSummary,
    tags: tr.tags[language] ?? sub.tags,
  };
}

export function getSubSkillsByCategory(
  categoryId: SkillCategoryId,
  language: LearningLanguage = 'en'
): SubSkill[] {
  const normalized = normalizeCategoryId(categoryId);
  return SUB_SKILLS.filter((s) => s.categoryId === normalized).map((s) =>
    getLocalizedSubSkill(s, language)
  );
}

export function getSubSkillById(
  subSkillId: string,
  language: LearningLanguage = 'en'
): SubSkill | undefined {
  const resolvedId = LEGACY_SUBSKILL_ALIAS[subSkillId] ?? subSkillId;
  const found = SUB_SKILLS.find((s) => s.id === resolvedId);
  return found ? getLocalizedSubSkill(found, language) : undefined;
}

export function getModulesForSubSkill(
  subSkillId: string,
  language: LearningLanguage = 'en'
): LearningModule[] {
  const resolvedId = LEGACY_SUBSKILL_ALIAS[subSkillId] ?? subSkillId;
  const languageModules = buildLanguageModules(resolvedId, language);
  if (languageModules) {
    return languageModules;
  }

  const domainModules = buildDomainModules(resolvedId, language);
  if (domainModules) {
    return domainModules;
  }

  const rawSub = getSubSkillById(resolvedId, language) ?? getLocalizedSubSkill(SUB_SKILLS[0], language);
  const copy = LESSON_UI_BY_LANG[language] ?? LESSON_UI_BY_LANG.en;
  const [t1 = rawSub.name, t2 = rawSub.learningPathTitle, t3 = rawSub.name] = rawSub.tags;
  const baseId = rawSub.id;

  const titles = copy.lessonTitlePatterns(
    rawSub.name,
    t1,
    t2,
    t3,
    rawSub.learningPathTitle
  );
  const modTitles = copy.moduleTitlePatterns(t1, t2, t3);
  const modSummaries = copy.moduleSummaryPatterns(rawSub.name, t1, t2, t3);

  const rewards = [40, 45, 55, 55, 60, 75];

  const lessons: Lesson[] = [0, 1, 2, 3, 4, 5].map((idx) => {
    const modIndex = Math.floor(idx / 2) + 1;
    const lessonInMod = (idx % 2) + 1;
    const exerciseData = copy.buildExercise(idx, rawSub.name, t1, t2, t3);
    const quizData = copy.buildQuiz(idx, rawSub.name, t1, t2, t3);
    const outline = copy.buildSessionOutline
      ? copy.buildSessionOutline(idx, rawSub.name, t1, t2, t3)
      : [
          titles[idx],
          t1,
          t2,
          exerciseData.steps[0] ?? t1,
          exerciseData.steps[1] ?? t2,
          exerciseData.steps[2] ?? t3,
          t3,
        ];

    return {
      id: `${baseId}-m${modIndex}-l${lessonInMod}`,
      moduleId: `${baseId}-m${modIndex}`,
      subSkillId: rawSub.id,
      order: idx + 1,
      title: titles[idx],
      sessionCount: outline.length,
      sessionOutline: outline,
      xpReward: rewards[idx],
      objectives: copy.buildObjectives(idx, rawSub.name, t1, t2, t3),
      conceptSummary: copy.buildConcept(idx, rawSub.name, rawSub.shortDescription, t1, t2, t3),
      practicalExample: copy.buildExample(idx, rawSub.name, t1, t2, t3),
      exercise: {
        title: exerciseData.title,
        prompt: exerciseData.prompt,
        hint: exerciseData.hint,
        deliverableSteps: exerciseData.steps,
      },
      quiz: {
        question: quizData.question,
        options: quizData.options,
        correctIndex: 0,
        explanation: quizData.explanation,
      },
    };
  });

  return [
    {
      id: `${baseId}-m1`,
      subSkillId: rawSub.id,
      order: 1,
      title: modTitles[0],
      summary: modSummaries[0],
      lessons: [lessons[0], lessons[1]],
    },
    {
      id: `${baseId}-m2`,
      subSkillId: rawSub.id,
      order: 2,
      title: modTitles[1],
      summary: modSummaries[1],
      lessons: [lessons[2], lessons[3]],
    },
    {
      id: `${baseId}-m3`,
      subSkillId: rawSub.id,
      order: 3,
      title: modTitles[2],
      summary: modSummaries[2],
      lessons: [lessons[4], lessons[5]],
    },
  ];
}

export function getAllLessonsForSubSkill(
  subSkillId: string,
  language: LearningLanguage = 'en'
): Lesson[] {
  return getModulesForSubSkill(subSkillId, language).flatMap((m) => m.lessons);
}

export function getContinueLessonForSubSkill(
  subSkillId: string,
  completedLessonIds: string[] = [],
  lastLessonBySubSkill: Record<string, string> = {},
  language: LearningLanguage = 'en'
): {
  nextLesson: Lesson;
  lastCompletedLesson: Lesson | null;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
} {
  const lessons = getAllLessonsForSubSkill(subSkillId, language);
  const completedSet = new Set(completedLessonIds);
  const completedLessons = lessons.filter((l) => completedSet.has(l.id));
  const firstIncomplete = lessons.find((l) => !completedSet.has(l.id));

  const lastRecordedId = lastLessonBySubSkill[subSkillId];
  const lastCompletedLesson =
    (lastRecordedId ? lessons.find((l) => l.id === lastRecordedId) : undefined) ??
    completedLessons[completedLessons.length - 1] ??
    null;

  const nextLesson = firstIncomplete ?? lessons[lessons.length - 1];
  const completedCount = completedLessons.length;
  const totalCount = lessons.length;
  const progressPercent = Math.round((completedCount / Math.max(1, totalCount)) * 100);

  return {
    nextLesson,
    lastCompletedLesson,
    completedCount,
    totalCount,
    progressPercent,
  };
}
