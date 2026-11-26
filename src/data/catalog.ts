import {
  Achievement,
  AssessmentAnswers,
  AssessmentResult,
  DemoPersonaId,
  LearnerProfile,
  LearningPath,
  NextLevelRewardItem,
  Quest,
  RankTierDefinition,
  SkillCategory,
} from '../types/skillquest';

export const HERO_IMAGE_URL = '/src/assets/images/hero_skillquest_workspace_1795638972022.jpg';
export const AI_CATEGORY_IMAGE_URL = '/src/assets/images/category_ai_productivity_1795638972373.jpg';
export const MARKETING_CATEGORY_IMAGE_URL = '/src/assets/images/category_digital_marketing_1795638972798.jpg';
export const EXPERIENCED_AVATAR_URL = '/src/assets/images/avatar_learner_experienced_1795638973298.jpg';

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'ai-productivity',
    name: 'AI & Digital Productivity',
    shortName: 'AI Productivity',
    description:
      'Design structured prompt systems, automate repetitive knowledge workflows, and audit AI outputs for accuracy.',
    outcomeSummary: 'Save 6+ hours weekly with repeatable operational playbooks',
    skillCount: 8,
    questCount: 3,
    imageUrl: AI_CATEGORY_IMAGE_URL,
  },
  {
    id: 'digital-marketing',
    name: 'Digital Marketing',
    shortName: 'Digital Marketing',
    description:
      'Build conversion-focused landing messaging, analyze acquisition funnels, and execute content distribution sprints.',
    outcomeSummary: 'Deliver measurable growth briefs and campaign audits',
    skillCount: 7,
    questCount: 2,
    imageUrl: MARKETING_CATEGORY_IMAGE_URL,
  },
  {
    id: 'professional-communication',
    name: 'Professional Communication',
    shortName: 'Communication',
    description:
      'Master executive memos, stakeholder alignment decks, asynchronous project updates, and negotiation framing.',
    outcomeSummary: 'Lead cross-functional decisions with crisp written clarity',
    skillCount: 6,
    questCount: 2,
  },
  {
    id: 'business-entrepreneurship',
    name: 'Business & Entrepreneurship',
    shortName: 'Business',
    description:
      'Validate market demand, build lean unit-economics models, and pitch scoped client or venture proposals.',
    outcomeSummary: 'Turn ideas into defensible pricing and validation memos',
    skillCount: 6,
    questCount: 2,
  },
  {
    id: 'technology-digital',
    name: 'Technology & Digital Skills',
    shortName: 'Tech & Data',
    description:
      'Structure clean spreadsheets, model relational schemas, and document API or no-code product specifications.',
    outcomeSummary: 'Bridge product thinking and technical execution fluently',
    skillCount: 8,
    questCount: 2,
  },
];

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'path-ai-operator',
    title: 'AI Workflow Architect',
    categoryId: 'ai-productivity',
    difficulty: 'Intermediate',
    estimatedHours: 10,
    description:
      'Move beyond ad-hoc prompting into reliable multi-step research, synthesis, and QA systems for modern teams.',
    skillsFocused: ['Prompt Systems', 'Workflow Automation', 'Output Verification'],
    questIds: ['quest-prompt-sop', 'quest-research-matrix', 'quest-automation-audit'],
    careerOutcome: 'Operations Specialist / AI Enablement Lead',
  },
  {
    id: 'path-growth-strategist',
    title: 'Full-Funnel Growth Strategist',
    categoryId: 'digital-marketing',
    difficulty: 'Beginner',
    estimatedHours: 8,
    description:
      'Learn how to diagnose landing page drop-offs, sharpen value propositions, and design repeatable acquisition experiments.',
    skillsFocused: ['Positioning Copy', 'Funnel Analytics', 'Campaign Experimentation'],
    questIds: ['quest-landing-teardown', 'quest-launch-sprint'],
    careerOutcome: 'Growth Marketer / Freelance Conversion Consultant',
  },
  {
    id: 'path-executive-comms',
    title: 'Executive Communication & Influence',
    categoryId: 'professional-communication',
    difficulty: 'Beginner',
    estimatedHours: 6,
    description:
      'Write high-impact decision memos, structure async team updates, and present complex trade-offs without fluff.',
    skillsFocused: ['Decision Memos', 'Stakeholder Alignment', 'Structured Storytelling'],
    questIds: ['quest-decision-memo', 'quest-stakeholder-brief'],
    careerOutcome: 'Product Manager / Team Lead',
  },
  {
    id: 'path-lean-venture',
    title: 'Lean Venture & Client Validation',
    categoryId: 'business-entrepreneurship',
    difficulty: 'Intermediate',
    estimatedHours: 9,
    description:
      'Test product hypotheses quickly using customer discovery interviews, pricing tiers, and unit-economics sanity checks.',
    skillsFocused: ['Customer Discovery', 'Pricing Strategy', 'Unit Economics'],
    questIds: ['quest-validation-canvas', 'quest-pricing-model'],
    careerOutcome: 'Founder / Independent Consultant',
  },
  {
    id: 'path-digital-systems',
    title: 'Applied Product & Data Systems',
    categoryId: 'technology-digital',
    difficulty: 'Advanced',
    estimatedHours: 12,
    description:
      'Translate business workflows into clean data schemas, KPI spreadsheets, and developer-ready product requirement specs.',
    skillsFocused: ['Data Modeling', 'Product Specs', 'KPI Architecture'],
    questIds: ['quest-schema-blueprint', 'quest-kpi-workbook'],
    careerOutcome: 'Technical Product Analyst / Solutions Builder',
  },
];

export const QUESTS: Quest[] = [
  {
    id: 'quest-prompt-sop',
    title: 'Design a Reusable Research & Brief SOP',
    categoryId: 'ai-productivity',
    pathId: 'path-ai-operator',
    difficulty: 'Beginner',
    estimatedMinutes: 45,
    xpReward: 250,
    isDailyQuest: true,
    summary:
      'Create a structured 3-stage prompt playbook that turns raw meeting notes into an accurate client-ready brief.',
    description:
      'Modern teams waste hours re-writing AI prompts from scratch. In this practical quest, you will architect a repeatable Standard Operating Procedure (SOP) with strict input constraints, verification checkpoints, and formatting templates.',
    learningObjectives: [
      'Separate context framing, task constraints, and output schema into modular blocks',
      'Add human-in-the-loop verification rules to catch hallucinated claims',
      'Document usage instructions so any teammate can run the SOP consistently',
    ],
    requirements: [
      {
        id: 'req-sop-1',
        label: 'Define target workflow and input format',
        detail: 'Specify exact input type (e.g., 30-min discovery call transcript) and desired deliverable.',
      },
      {
        id: 'req-sop-2',
        label: 'Author 3-step prompt chain with constraints',
        detail: 'Include extraction, synthesis, and tone-calibration stages with explicit guardrails.',
      },
      {
        id: 'req-sop-3',
        label: 'Include a 5-point QA checklist',
        detail: 'Document how a reviewer verifies facts, numbers, and missing context before sending.',
      },
    ],
    deliverablePrompt: 'Link to your SOP document (Notion, Google Doc, or GitHub Gist) and summarize the workflow saved.',
  },
  {
    id: 'quest-research-matrix',
    title: 'Build a Competitive Intelligence Matrix',
    categoryId: 'ai-productivity',
    pathId: 'path-ai-operator',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    xpReward: 340,
    summary:
      'Evaluate 4 real products in a chosen niche using a structured comparison rubric and cited evidence.',
    description:
      'Decision-makers value synthesis over raw data dumps. You will compare four competing tools across pricing, onboarding friction, core differentiator, and target persona.',
    learningObjectives: [
      'Construct an objective evaluation rubric with weighted criteria',
      'Synthesize strengths and gaps without marketing bias',
      'Deliver a 1-page executive recommendation memo',
    ],
    requirements: [
      {
        id: 'req-mat-1',
        label: 'Select 4 comparable products and 6 evaluation criteria',
        detail: 'Focus on verifiable attributes: pricing floor, setup time, integrations, and limitations.',
      },
      {
        id: 'req-mat-2',
        label: 'Complete evidence-backed scoring table',
        detail: 'Attach source links or observed product screenshots for every score.',
      },
      {
        id: 'req-mat-3',
        label: 'Write 150-word strategic positioning takeaway',
        detail: 'Highlight the clearest underserved gap a new entrant could win.',
      },
    ],
    deliverablePrompt: 'Share your comparison matrix link and outline the biggest market gap you uncovered.',
  },
  {
    id: 'quest-automation-audit',
    title: 'Audit & Spec a Weekly Reporting Automation',
    categoryId: 'ai-productivity',
    pathId: 'path-ai-operator',
    difficulty: 'Advanced',
    estimatedMinutes: 75,
    xpReward: 420,
    summary:
      'Map a manual recurring workflow end-to-end and write an automation blueprint specifying triggers, transformations, and failure alerts.',
    description:
      'Before writing code or connecting Zapier/Make, strong operators map edge cases. Document a complete automation design that cuts manual reporting overhead by at least 70%.',
    learningObjectives: [
      'Calculate baseline time cost vs. automated maintenance cost',
      'Design idempotent triggers and human fallback alerts',
      'Present a clear before/after process diagram',
    ],
    requirements: [
      {
        id: 'req-auto-1',
        label: 'Measure baseline manual steps and weekly minutes',
        detail: 'Break down each manual handoff and failure point.',
      },
      {
        id: 'req-auto-2',
        label: 'Define trigger, data schema, and error-handling flow',
        detail: 'Specify what happens when an API call or webhook fails.',
      },
      {
        id: 'req-auto-3',
        label: 'Draft rollout & rollback checklist',
        detail: 'Ensure the team can revert safely during the first week.',
      },
    ],
    deliverablePrompt: 'Paste your blueprint URL and share the estimated hours saved per month.',
  },
  {
    id: 'quest-landing-teardown',
    title: 'Conversion Teardown & Hero Rewrite',
    categoryId: 'digital-marketing',
    pathId: 'path-growth-strategist',
    difficulty: 'Beginner',
    estimatedMinutes: 40,
    xpReward: 240,
    isDailyQuest: true,
    summary:
      'Diagnose friction on a live B2B or SaaS landing page and rewrite its above-the-fold headline, subcopy, and CTA.',
    description:
      'Most landing pages lose visitors in five seconds due to vague jargon. Pick a real product page, critique three conversion blockers, and craft two sharper messaging variants.',
    learningObjectives: [
      'Spot clarity, trust, and cognitive-load issues above the fold',
      'Write benefit-driven headlines anchored to concrete user outcomes',
      'Design a simple A/B test hypothesis with a primary success metric',
    ],
    requirements: [
      {
        id: 'req-land-1',
        label: 'Capture 3 specific friction points on the original page',
        detail: 'Focus on value clarity, proof placement, and CTA specificity.',
      },
      {
        id: 'req-land-2',
        label: 'Write 2 distinct hero copy alternatives',
        detail: 'Include headline, subheadline, and action-oriented CTA label.',
      },
      {
        id: 'req-land-3',
        label: 'Define primary test hypothesis and success metric',
        detail: 'State expected lift in signup or click-through rate and measurement window.',
      },
    ],
    deliverablePrompt: 'Link to your teardown deck or doc and include your strongest rewritten headline.',
  },
  {
    id: 'quest-launch-sprint',
    title: '7-Day Product Launch Distribution Plan',
    categoryId: 'digital-marketing',
    pathId: 'path-growth-strategist',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    xpReward: 350,
    summary:
      'Orchestrate a realistic 7-day launch calendar across 3 organic channels with tailored hooks and tracking UTM taxonomy.',
    description:
      'Great launches rarely rely on one post. Plan a coordinated sequence that builds momentum across community channels, partner newsletters, and short-form case studies.',
    learningObjectives: [
      'Adapt core messaging for different platform expectations without copy-pasting',
      'Standardize UTM naming conventions for clean attribution',
      'Set realistic day-by-day KPI checkpoints',
    ],
    requirements: [
      {
        id: 'req-spr-1',
        label: 'Select 3 complementary organic channels',
        detail: 'Explain why your target persona actively pays attention there.',
      },
      {
        id: 'req-spr-2',
        label: 'Draft 5 ready-to-publish launch assets/hooks',
        detail: 'Include specific proof points rather than generic hype.',
      },
      {
        id: 'req-spr-3',
        label: 'Create UTM link matrix and day-7 retrospective criteria',
        detail: 'Define what counts as a signal to double down vs. pivot.',
      },
    ],
    deliverablePrompt: 'Share your launch plan sheet or doc link and highlight your top distribution channel.',
  },
  {
    id: 'quest-decision-memo',
    title: 'Write a 1-Page Executive Decision Memo',
    categoryId: 'professional-communication',
    pathId: 'path-executive-comms',
    difficulty: 'Beginner',
    estimatedMinutes: 35,
    xpReward: 220,
    summary:
      'Compress a messy multi-team tradeoff into a crisp 1-page recommendation memo with clear options, risks, and owner.',
    description:
      'Senior operators earn trust by making decisions easy for busy leaders. Turn an ambiguous product or operational dilemma into a structured Amazon/Stripe-style memo.',
    learningObjectives: [
      'Lead with the recommendation (BLUF: Bottom Line Up Front)',
      'Present 2–3 realistic alternatives with honest pros and cons',
      'Specify reversible vs. irreversible risks and next steps',
    ],
    requirements: [
      {
        id: 'req-memo-1',
        label: 'Write a 3-sentence executive recommendation upfront',
        detail: 'No mystery buildup—state the decision and expected impact immediately.',
      },
      {
        id: 'req-memo-2',
        label: 'Compare 3 options in a clean tradeoff table',
        detail: 'Evaluate cost, timeline, and risk for each path.',
      },
      {
        id: 'req-memo-3',
        label: 'Assign concrete owner, deadline, and review trigger',
        detail: 'Ensure accountability once the memo is approved.',
      },
    ],
    deliverablePrompt: 'Link to your 1-page memo and explain which tradeoff was hardest to frame.',
  },
  {
    id: 'quest-stakeholder-brief',
    title: 'Async Project Status & Escalation Brief',
    categoryId: 'professional-communication',
    pathId: 'path-executive-comms',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    xpReward: 280,
    summary:
      'Draft an asynchronous weekly stakeholder brief communicating a schedule slip, root cause, and concrete recovery plan.',
    description:
      'Delivering bad news early and constructively is a defining leadership skill. Practice communicating a realistic 2-week delay without defensiveness or ambiguity.',
    learningObjectives: [
      'State status, root cause, and impact in plain, non-defensive language',
      'Propose two concrete mitigation options with scope/date tradeoffs',
      'Eliminate unnecessary status meetings with scannable formatting',
    ],
    requirements: [
      {
        id: 'req-st-1',
        label: 'Summarize milestone status and variance in 4 lines',
        detail: 'Clarify exactly what slipped and what remains on track.',
      },
      {
        id: 'req-st-2',
        label: 'Outline 2 recovery options for leadership sign-off',
        detail: 'Contrast scope trim vs. deadline extension clearly.',
      },
      {
        id: 'req-st-3',
        label: 'List immediate next 72-hour actions',
        detail: 'Demonstrate ownership and momentum.',
      },
    ],
    deliverablePrompt: 'Share your brief document link and summarize the mitigation option you recommended.',
  },
  {
    id: 'quest-validation-canvas',
    title: 'Customer Discovery & Demand Validation Script',
    categoryId: 'business-entrepreneurship',
    pathId: 'path-lean-venture',
    difficulty: 'Beginner',
    estimatedMinutes: 50,
    xpReward: 260,
    summary:
      'Design an unbiased 8-question discovery interview guide and synthesize 3 simulated or real user insights into an MVP scope.',
    description:
      'Most products fail because builders ask leading questions. Craft a Mom-Test compliant interview guide that uncovers real past behaviors and willingness to pay.',
    learningObjectives: [
      'Avoid hypothetical future questions and compliment traps',
      'Quantify current workaround cost in time or money',
      'Translate interview patterns into a tight v1 scope',
    ],
    requirements: [
      {
        id: 'req-val-1',
        label: 'Draft 8 non-leading behavioral interview questions',
        detail: 'Focus on past actions, budget ownership, and existing workarounds.',
      },
      {
        id: 'req-val-2',
        label: 'Log structured notes from at least 2 discovery conversations',
        detail: 'Separate verbatim quotes from your interpretation.',
      },
      {
        id: 'req-val-3',
        label: 'Define MVP Must-Haves vs. Explicit Non-Goals',
        detail: 'Cut at least 3 features that interviewees never struggled with.',
      },
    ],
    deliverablePrompt: 'Link your validation notes and state the single strongest pain point surfaced.',
  },
  {
    id: 'quest-pricing-model',
    title: 'Unit Economics & Tiered Pricing Model',
    categoryId: 'business-entrepreneurship',
    pathId: 'path-lean-venture',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    xpReward: 330,
    summary:
      'Build a transparent 3-tier pricing architecture and gross-margin sensitivity sheet for a digital service or SaaS tool.',
    description:
      'Pricing determines positioning and survival. Model customer acquisition cost assumptions, variable delivery costs, and clear value metrics across three customer segments.',
    learningObjectives: [
      'Pick a value metric that scales naturally with customer success',
      'Calculate contribution margin and payback period per tier',
      'Eliminate ambiguous tier differentiation',
    ],
    requirements: [
      {
        id: 'req-pr-1',
        label: 'Define 3 distinct customer tiers and value metric',
        detail: 'State concrete limits and support SLAs per tier.',
      },
      {
        id: 'req-pr-2',
        label: 'Model unit economics for 100 active accounts',
        detail: 'Include variable infrastructure/support costs and net margin.',
      },
      {
        id: 'req-pr-3',
        label: 'Write 100-word pricing page positioning rationale',
        detail: 'Explain why the middle tier is anchored as the natural default.',
      },
    ],
    deliverablePrompt: 'Share your spreadsheet or pricing memo link and state your target gross margin.',
  },
  {
    id: 'quest-schema-blueprint',
    title: 'Design a Normalized Relational Data Schema',
    categoryId: 'technology-digital',
    pathId: 'path-digital-systems',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    xpReward: 360,
    summary:
      'Model a production-ready database schema with entities, foreign keys, indexes, and row-level access rules for a learning app.',
    description:
      'Clean data architecture prevents painful rewrites later. Design a 5-table relational blueprint ready for PostgreSQL/Supabase with clear ownership boundaries.',
    learningObjectives: [
      'Identify core entities and normalize many-to-many relationships',
      'Specify primary keys, foreign key cascades, and query indexes',
      'Define user-scoped access control rules per table',
    ],
    requirements: [
      {
        id: 'req-sch-1',
        label: 'Map 5 core tables and entity relationships',
        detail: 'Include users, paths, quests, submissions, and achievements.',
      },
      {
        id: 'req-sch-2',
        label: 'Specify column types, constraints, and indexes',
        detail: 'Document unique constraints and performance indexes for common queries.',
      },
      {
        id: 'req-sch-3',
        label: 'Write plain-English access policies per table',
        detail: 'Clarify who can read, insert, and update each record.',
      },
    ],
    deliverablePrompt: 'Link to your schema diagram or SQL spec and note one edge case you prevented.',
  },
  {
    id: 'quest-kpi-workbook',
    title: 'Executive KPI & Cohort Retention Workbook',
    categoryId: 'technology-digital',
    pathId: 'path-digital-systems',
    difficulty: 'Advanced',
    estimatedMinutes: 70,
    xpReward: 400,
    summary:
      'Construct a clean cohort retention table and North Star KPI tracker using structured formulas and zero hardcoded totals.',
    description:
      'Turn raw event exports into actionable retention visibility. Build a formula-driven workbook tracking weekly active learners, quest completion rate, and 4-week cohort retention.',
    learningObjectives: [
      'Structure raw data tab separately from summary dashboard tab',
      'Compute cohort retention percentages dynamically',
      'Flag leading vs. lagging indicators with clear thresholds',
    ],
    requirements: [
      {
        id: 'req-kpi-1',
        label: 'Separate raw sample events from calculation layer',
        detail: 'Ensure summary metrics update automatically when sample rows change.',
      },
      {
        id: 'req-kpi-2',
        label: 'Build 4-week cohort retention matrix',
        detail: 'Track Week 0 through Week 4 retention across 4 starter cohorts.',
      },
      {
        id: 'req-kpi-3',
        label: 'Write 3 data-backed insights from the retention curve',
        detail: 'Identify where drop-off is sharpest and recommend one product fix.',
      },
    ],
    deliverablePrompt: 'Share your workbook link and state the biggest retention insight you modeled.',
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-first-assessment',
    title: 'Calibrated Direction',
    description: 'Completed the SkillQuest career calibration assessment.',
    criteriaLabel: 'Complete Skill Assessment',
    xpBonus: 50,
    rarity: 'Common',
    category: 'Career',
    targetValue: 1,
    actionRoute: 'assessment',
    artwork: 'compass',
  },
  {
    id: 'ach-first-quest',
    title: 'First Quest',
    description: 'Submitted your first practical quest deliverable to your portfolio.',
    criteriaLabel: 'Complete 1 Quest',
    xpBonus: 100,
    rarity: 'Common',
    category: 'Quests',
    targetValue: 1,
    actionRoute: 'quests',
    artwork: 'spark',
  },
  {
    id: 'ach-learning-enrolled',
    title: 'Path Initiated',
    description: 'Enrolled in your first structured career learning path.',
    criteriaLabel: 'Enroll in 1 Learning Path',
    xpBonus: 75,
    rarity: 'Common',
    category: 'Learning',
    targetValue: 1,
    actionRoute: 'explore',
    artwork: 'tome',
  },
  {
    id: 'ach-streak-5',
    title: 'Steady Momentum',
    description: 'Maintained a 5-day consistent learning and quest cadence.',
    criteriaLabel: '5-Day Learning Streak',
    xpBonus: 120,
    rarity: 'Rare',
    category: 'Streak',
    targetValue: 5,
    actionRoute: 'dashboard',
    artwork: 'flame',
  },
  {
    id: 'ach-multi-domain',
    title: 'Cross-Disciplinary Builder',
    description: 'Completed quests across two or more distinct career skill domains.',
    criteriaLabel: '2+ Skill Categories',
    xpBonus: 150,
    rarity: 'Rare',
    category: 'Skills',
    targetValue: 2,
    actionRoute: 'explore',
    artwork: 'nexus',
  },
  {
    id: 'ach-quest-sprint',
    title: 'Fast Learner',
    description: 'Completed five practical quests across SkillQuest career tracks.',
    criteriaLabel: 'Complete 5 Quests',
    xpBonus: 220,
    rarity: 'Rare',
    category: 'Quests',
    targetValue: 5,
    actionRoute: 'quests',
    artwork: 'rocket',
  },
  {
    id: 'ach-portfolio-3',
    title: 'Project Deliverer',
    description: 'Published at least three documented project deliverables in your portfolio.',
    criteriaLabel: '3 Portfolio Projects',
    xpBonus: 200,
    rarity: 'Epic',
    category: 'Projects',
    targetValue: 3,
    actionRoute: 'portfolio',
    artwork: 'folio',
  },
  {
    id: 'ach-skill-75',
    title: 'Skill Specialist',
    description: 'Reached 75% or higher mastery in any core career skill domain.',
    criteriaLabel: 'Reach 75% Skill Mastery',
    xpBonus: 250,
    rarity: 'Epic',
    category: 'Skills',
    targetValue: 75,
    actionRoute: 'skill-map',
    artwork: 'pulse',
  },
  {
    id: 'ach-path-complete',
    title: 'Pathfinder Mastery',
    description: 'Completed every practical quest inside an enrolled learning path.',
    criteriaLabel: 'Finish 1 Full Learning Path',
    xpBonus: 250,
    rarity: 'Epic',
    category: 'Learning',
    targetValue: 1,
    actionRoute: 'my-learning',
    artwork: 'pathfinder',
  },
  {
    id: 'ach-streak-10',
    title: 'Consistent Legend',
    description: 'Sustained a 10-day streak of daily quests and learning check-ins.',
    criteriaLabel: '10-Day Learning Streak',
    xpBonus: 300,
    rarity: 'Epic',
    category: 'Streak',
    targetValue: 10,
    actionRoute: 'dashboard',
    artwork: 'phoenix',
  },
  {
    id: 'ach-level-5',
    title: 'Senior Practitioner',
    description: 'Crossed 2,000 XP and reached Level 5 through sustained project execution.',
    criteriaLabel: 'Reach Level 5',
    xpBonus: 350,
    rarity: 'Legendary',
    category: 'Career',
    targetValue: 5,
    actionRoute: 'quests',
    artwork: 'practitioner',
  },
  {
    id: 'ach-explorer-tier',
    title: 'Ascendant Vanguard',
    description: 'Reached Explorer Rank (Level 6) or shipped 6+ verified quests.',
    criteriaLabel: 'Level 6 or 6 Quests',
    xpBonus: 500,
    rarity: 'Legendary',
    category: 'Projects',
    targetValue: 6,
    actionRoute: 'profile',
    artwork: 'vanguard',
  },
];

export const SPECIAL_REWARD_MILESTONES = [
  { threshold: 3, title: 'Bronze Vault Chest', xpReward: 150 },
  { threshold: 6, title: 'Violet Crystal Cache', xpReward: 300 },
  { threshold: 9, title: 'Arcane Mastery Crown', xpReward: 500 },
  { threshold: 12, title: 'Sovereign Vanguard Relic', xpReward: 750 },
];

export function getAchievementProgress(
  achievement: Achievement,
  profile: LearnerProfile
): { current: number; target: number; percent: number; unlocked: boolean } {
  const unlocked = profile.unlockedAchievementIds.includes(achievement.id);
  const target = achievement.targetValue;
  let current = 0;

  switch (achievement.id) {
    case 'ach-first-assessment':
      current = profile.assessmentResult ? 1 : 0;
      break;
    case 'ach-first-quest':
      current = Math.min(1, profile.completedQuestIds.length);
      break;
    case 'ach-learning-enrolled':
      current = Math.min(1, profile.enrolledPathIds.length);
      break;
    case 'ach-streak-5':
    case 'ach-streak-10':
      current = Math.min(target, profile.streakDays);
      break;
    case 'ach-multi-domain': {
      const cats = new Set(
        profile.completedQuestIds
          .map((qid) => QUESTS.find((q) => q.id === qid)?.categoryId)
          .filter(Boolean)
      );
      current = Math.min(target, cats.size);
      break;
    }
    case 'ach-quest-sprint':
      current = Math.min(target, profile.completedQuestIds.length);
      break;
    case 'ach-portfolio-3':
      current = Math.min(target, profile.portfolioProjects.length);
      break;
    case 'ach-skill-75': {
      const maxSkill = profile.skillsProgress.reduce(
        (max, s) => Math.max(max, s.proficiency),
        0
      );
      current = Math.min(target, maxSkill);
      break;
    }
    case 'ach-path-complete': {
      const donePath = LEARNING_PATHS.some((p) =>
        p.questIds.every((qid) => profile.completedQuestIds.includes(qid))
      );
      current = donePath ? 1 : 0;
      break;
    }
    case 'ach-level-5':
      current = Math.min(target, calculateLevelInfo(profile.xp).level);
      break;
    case 'ach-explorer-tier':
      current = Math.min(
        target,
        Math.max(calculateLevelInfo(profile.xp).level, profile.completedQuestIds.length)
      );
      break;
    default:
      current = unlocked ? target : 0;
  }

  if (unlocked) {
    current = target;
  }

  const percent = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
  return { current, target, percent, unlocked };
}

export const XP_PER_LEVEL = 500;

export const RANK_TIER_DEFINITIONS: RankTierDefinition[] = [
  {
    id: 'starter',
    label: 'Starter',
    rangeLabel: 'Lv. 1 – 5',
    subtitle: 'Foundation Builder',
    minLevel: 1,
    maxLevel: 5,
    description: 'Build your foundation and learn the basics.',
    profileFrame: 'Bronze Sprout Frame',
    accentColor: '#B6F36A',
    perks: [
      'Access beginner quests across all 5 career tracks',
      'Calibrate your personalized AI skill roadmap',
      'Bronze Sprout portfolio profile frame',
    ],
  },
  {
    id: 'explorer',
    label: 'Explorer',
    rangeLabel: 'Lv. 6 – 10',
    subtitle: 'Pathfinder Tier',
    minLevel: 6,
    maxLevel: 10,
    description: 'Explore new skills and complete real challenges.',
    profileFrame: 'Cobalt Pathfinder Frame',
    accentColor: '#38BDF8',
    perks: [
      'Unlock cross-disciplinary intermediate quests',
      'Cobalt Pathfinder winged profile frame',
      '+50 XP streak milestone amplifier',
    ],
  },
  {
    id: 'specialist',
    label: 'Specialist',
    rangeLabel: 'Lv. 11 – 20',
    subtitle: 'Domain Authority',
    minLevel: 11,
    maxLevel: 20,
    description: 'Develop deeper expertise and build practical projects.',
    profileFrame: 'Amethyst Crystal Frame',
    accentColor: '#A855F7',
    perks: [
      'Unlock advanced systems & strategy deliverables',
      'Amethyst Crystal layered profile frame',
      'Priority Skill Map mastery benchmarks',
    ],
  },
  {
    id: 'expert',
    label: 'Expert',
    rangeLabel: 'Lv. 21 – 35',
    subtitle: 'Principal Architect',
    minLevel: 21,
    maxLevel: 35,
    description: 'Lead complex projects and master your domain.',
    profileFrame: 'Solar Gold Crest Frame',
    accentColor: '#FBBF24',
    perks: [
      'Solar Gold winged profile frame',
      'Principal Architect portfolio verification seal',
      'Capstone multi-domain strategy challenges',
    ],
  },
  {
    id: 'master',
    label: 'Master',
    rangeLabel: 'Lv. 36+',
    subtitle: 'Sovereign Vanguard',
    minLevel: 36,
    maxLevel: null,
    description: 'Achieve top-level mastery and earn exclusive opportunities.',
    profileFrame: 'Sovereign Laurel Crown Frame',
    accentColor: '#F59E0B',
    perks: [
      'Sovereign Laurel Crown profile frame & halo',
      'Vanguard career showcase spotlight',
      'Full mastery recognition across all SkillQuest tracks',
    ],
  },
];

export function getRankTierInfo(level: number): RankTierDefinition {
  return (
    RANK_TIER_DEFINITIONS.find(
      (tier) => level >= tier.minLevel && (tier.maxLevel === null || level <= tier.maxLevel)
    ) ?? RANK_TIER_DEFINITIONS[0]
  );
}

export function getNextLevelRewards(
  targetLevel: number,
  profile: LearnerProfile
): NextLevelRewardItem[] {
  const targetTier = getRankTierInfo(targetLevel);
  const currentTier = getRankTierInfo(Math.max(1, targetLevel - 1));
  const isRankUp = targetTier.id !== currentTier.id;

  const xpBonus = isRankUp ? 500 : 150 + targetLevel * 25;

  const nextLockedBadge =
    ACHIEVEMENTS.find((a) => !profile.unlockedAchievementIds.includes(a.id)) ??
    ACHIEVEMENTS[ACHIEVEMENTS.length - 1];

  const nextUnfinishedQuest =
    QUESTS.find((q) => !profile.completedQuestIds.includes(q.id)) ?? QUESTS[QUESTS.length - 1];

  return [
    {
      id: 'reward-xp',
      kind: 'xp',
      title: `+${xpBonus} XP`,
      subtitle: isRankUp ? `${targetTier.label} Tier Bonus` : `Level ${targetLevel} Milestone`,
    },
    {
      id: 'reward-badge',
      kind: 'badge',
      title: nextLockedBadge.title,
      subtitle: `${nextLockedBadge.rarity} Badge`,
      route: 'achievements',
    },
    {
      id: 'reward-frame',
      kind: 'frame',
      title: targetTier.profileFrame,
      subtitle: isRankUp ? 'New Tier Frame' : `${targetTier.label} Frame`,
      route: 'profile',
    },
    {
      id: 'reward-quest',
      kind: 'quest',
      title: nextUnfinishedQuest.title,
      subtitle: `${nextUnfinishedQuest.difficulty} Quest`,
      route: 'quest-detail',
      questId: nextUnfinishedQuest.id,
    },
  ];
}

export function getJourneyMilestones(currentLevel: number) {
  return RANK_TIER_DEFINITIONS.map((tier) => {
    const isCurrent =
      currentLevel >= tier.minLevel && (tier.maxLevel === null || currentLevel <= tier.maxLevel);
    const isUnlocked = currentLevel >= tier.minLevel;
    return {
      tier,
      displayLevel: isCurrent ? currentLevel : tier.minLevel,
      status: (isCurrent ? 'current' : isUnlocked ? 'completed' : 'locked') as
        | 'current'
        | 'completed'
        | 'locked',
    };
  });
}

export function calculateLevelInfo(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const currentLevelFloor = (level - 1) * XP_PER_LEVEL;
  const nextLevelThreshold = level * XP_PER_LEVEL;
  const xpIntoLevel = xp - currentLevelFloor;
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / XP_PER_LEVEL) * 100));
  const rank = getRankTierInfo(level);
  return {
    level,
    rank,
    xpIntoLevel,
    xpNeededForNext: XP_PER_LEVEL - xpIntoLevel,
    nextLevelThreshold,
    progressPercent,
  };
}

export function computeAssessmentRecommendation(answers: AssessmentAnswers): AssessmentResult {
  const primaryPath =
    LEARNING_PATHS.find((p) => p.categoryId === answers.focusCategory) ?? LEARNING_PATHS[0];

  const complementaryMap: Record<AssessmentAnswers['careerGoal'], string> = {
    pivot: 'path-executive-comms',
    freelance: 'path-growth-strategist',
    advancement: 'path-ai-operator',
    startup: 'path-lean-venture',
  };

  let secondaryPathId = complementaryMap[answers.careerGoal];
  if (secondaryPathId === primaryPath.id) {
    secondaryPathId =
      primaryPath.id === 'path-executive-comms' ? 'path-ai-operator' : 'path-executive-comms';
  }

  const starterQuests = QUESTS.filter(
    (q) => q.pathId === primaryPath.id || q.pathId === secondaryPathId
  )
    .sort((a, b) => {
      if (a.difficulty === answers.experienceLevel && b.difficulty !== answers.experienceLevel) {
        return -1;
      }
      if (b.difficulty === answers.experienceLevel && a.difficulty !== answers.experienceLevel) {
        return 1;
      }
      return a.estimatedMinutes - b.estimatedMinutes;
    })
    .slice(0, 3)
    .map((q) => q.id);

  const weeklyTargetMap: Record<AssessmentAnswers['weeklyHours'], number> = {
    '2-4': 350,
    '5-8': 600,
    '9+': 950,
  };

  const goalNarrative: Record<AssessmentAnswers['careerGoal'], string> = {
    pivot: 'transition into a high-leverage digital role with portfolio proof',
    freelance: 'package repeatable client deliverables and win higher-value retainers',
    advancement: 'demonstrate senior operational clarity and systems thinking at work',
    startup: 'validate demand quickly and ship disciplined product specifications',
  };

  return {
    completedAt: new Date().toISOString().slice(0, 10),
    answers,
    recommendedPathId: primaryPath.id,
    secondaryPathId,
    starterQuestIds: starterQuests,
    weeklyTargetXp: weeklyTargetMap[answers.weeklyHours],
    readinessSummary: `Calibrated for ${answers.experienceLevel.toLowerCase()}-level pacing (${answers.weeklyHours} hrs/week) to help you ${goalNarrative[answers.careerGoal]}. Start with ${primaryPath.title} and ship your first portfolio proof this week.`,
  };
}

export const INITIAL_EXPERIENCED_PROFILE: LearnerProfile = {
  personaId: 'experienced',
  displayName: 'Maya Lin',
  handle: 'mayalin.pi',
  headline: 'Digital Operations & Growth Strategist',
  bio: 'Transitioning 4 years of project coordination into AI-enabled operations and conversion strategy. Focused on shipping measurable deliverables every week.',
  avatarUrl: EXPERIENCED_AVATAR_URL,
  xp: 1760,
  streakDays: 6,
  lastDailyClaimDate: undefined,
  weeklyGoalXp: 600,
  weeklyEarnedXp: 460,
  weeklyDays: [
    { day: 'Mon', minutes: 45, completed: true },
    { day: 'Tue', minutes: 35, completed: true },
    { day: 'Wed', minutes: 50, completed: true },
    { day: 'Thu', minutes: 30, completed: true },
    { day: 'Fri', minutes: 40, completed: true },
    { day: 'Sat', minutes: 20, completed: true },
    { day: 'Sun', minutes: 0, completed: false },
  ],
  enrolledPathIds: ['path-ai-operator', 'path-growth-strategist'],
  completedQuestIds: [
    'quest-prompt-sop',
    'quest-landing-teardown',
    'quest-decision-memo',
    'quest-validation-canvas',
  ],
  questChecklist: {
    'quest-prompt-sop': ['req-sop-1', 'req-sop-2', 'req-sop-3'],
    'quest-landing-teardown': ['req-land-1', 'req-land-2', 'req-land-3'],
    'quest-decision-memo': ['req-memo-1', 'req-memo-2', 'req-memo-3'],
    'quest-validation-canvas': ['req-val-1', 'req-val-2', 'req-val-3'],
    'quest-research-matrix': ['req-mat-1', 'req-mat-2'],
  },
  unlockedAchievementIds: [
    'ach-first-assessment',
    'ach-first-quest',
    'ach-learning-enrolled',
    'ach-streak-5',
    'ach-multi-domain',
    'ach-portfolio-3',
    'ach-skill-75',
  ],
  claimedRewardMilestones: [3],
  portfolioProjects: [
    {
      id: 'proj-1',
      questId: 'quest-prompt-sop',
      title: 'Client Discovery-to-Brief 3-Stage Prompt SOP',
      categoryId: 'ai-productivity',
      summary:
        'Built a modular extraction, synthesis, and verification prompt chain that compresses 45-minute discovery calls into structured client scopes in under 8 minutes.',
      deliverableUrl: 'https://portfolio.skillquest.demo/maya/discovery-sop',
      reflection:
        'Separating fact extraction from tone calibration eliminated fabricated metrics during testing.',
      status: 'Verified',
      submittedAt: '2026-11-18',
      evaluationFeedback:
        'Strong guardrail design. Your 5-point human QA checklist clearly addresses hallucination risk on budget figures.',
      evaluatorRole: 'Operations Curriculum Reviewer',
      skillsDemonstrated: ['Prompt Systems', 'SOP Design', 'Output Verification'],
      xpEarned: 250,
    },
    {
      id: 'proj-2',
      questId: 'quest-landing-teardown',
      title: 'B2B Payroll SaaS Above-the-Fold Teardown',
      categoryId: 'digital-marketing',
      summary:
        'Audited 3 messaging friction points on a remote payroll platform and drafted two outcome-anchored hero rewrites with a 14-day split-test plan.',
      deliverableUrl: 'https://portfolio.skillquest.demo/maya/payroll-teardown',
      reflection:
        'Replacing generic feature slogans with payroll-close time savings immediately clarified the target buyer.',
      status: 'Verified',
      submittedAt: '2026-11-21',
      evaluationFeedback:
        'Sharp diagnosis of cognitive load. Hypothesis #1 ties directly to a measurable signup-start metric.',
      evaluatorRole: 'Growth Strategy Mentor',
      skillsDemonstrated: ['Positioning Copy', 'Conversion Audit', 'A/B Framing'],
      xpEarned: 240,
    },
    {
      id: 'proj-3',
      questId: 'quest-decision-memo',
      title: 'Async Onboarding Shift — 1-Page Decision Memo',
      categoryId: 'professional-communication',
      summary:
        'Framed a cross-team tradeoff between live onboarding calls and self-serve interactive checklists for 300+ monthly signups.',
      deliverableUrl: 'https://portfolio.skillquest.demo/maya/async-onboarding-memo',
      reflection:
        'Leading with the 3-sentence BLUF recommendation cut alignment debate time in half.',
      status: 'Under Review',
      submittedAt: '2026-11-24',
      evaluationFeedback:
        'Queued for mentor rubric evaluation. Initial structure and option tradeoff matrix meet all checklist criteria.',
      evaluatorRole: 'Peer & Mentor Review Queue',
      skillsDemonstrated: ['Decision Memos', 'Tradeoff Analysis', 'Executive Clarity'],
      xpEarned: 220,
    },
  ],
  skillsProgress: [
    { skillName: 'Prompt Systems & QA', categoryId: 'ai-productivity', proficiency: 78, questsCompleted: 2 },
    { skillName: 'Conversion Positioning', categoryId: 'digital-marketing', proficiency: 64, questsCompleted: 1 },
    { skillName: 'Executive Decision Writing', categoryId: 'professional-communication', proficiency: 72, questsCompleted: 1 },
    { skillName: 'Customer Discovery', categoryId: 'business-entrepreneurship', proficiency: 52, questsCompleted: 1 },
  ],
  assessmentResult: {
    completedAt: '2026-11-12',
    answers: {
      careerGoal: 'advancement',
      experienceLevel: 'Intermediate',
      weeklyHours: '5-8',
      focusCategory: 'ai-productivity',
    },
    recommendedPathId: 'path-ai-operator',
    secondaryPathId: 'path-growth-strategist',
    starterQuestIds: ['quest-prompt-sop', 'quest-research-matrix', 'quest-landing-teardown'],
    weeklyTargetXp: 600,
    readinessSummary:
      'Calibrated for intermediate-level pacing (5-8 hrs/week) to demonstrate senior operational clarity and systems thinking at work.',
  },
};

export const INITIAL_FRESH_PROFILE: LearnerProfile = {
  personaId: 'fresh',
  displayName: 'Alex Rivera',
  handle: 'alexrivera.pi',
  headline: 'Aspiring Digital Specialist',
  bio: 'Starting from scratch to build practical, employer-ready proof across AI productivity and modern digital skills.',
  xp: 0,
  streakDays: 0,
  weeklyGoalXp: 350,
  weeklyEarnedXp: 0,
  weeklyDays: [
    { day: 'Mon', minutes: 0, completed: false },
    { day: 'Tue', minutes: 0, completed: false },
    { day: 'Wed', minutes: 0, completed: false },
    { day: 'Thu', minutes: 0, completed: false },
    { day: 'Fri', minutes: 0, completed: false },
    { day: 'Sat', minutes: 0, completed: false },
    { day: 'Sun', minutes: 0, completed: false },
  ],
  enrolledPathIds: [],
  completedQuestIds: [],
  questChecklist: {},
  unlockedAchievementIds: [],
  portfolioProjects: [],
  skillsProgress: [],
  assessmentResult: null,
};

export function getInitialProfile(personaId: DemoPersonaId): LearnerProfile {
  return structuredClone(
    personaId === 'experienced' ? INITIAL_EXPERIENCED_PROFILE : INITIAL_FRESH_PROFILE
  );
}
