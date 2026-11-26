export type ViewRoute =
  | 'landing'
  | 'dashboard'
  | 'skill-map'
  | 'explore'
  | 'my-learning'
  | 'assessment'
  | 'quests'
  | 'quest-detail'
  | 'portfolio'
  | 'achievements'
  | 'levels'
  | 'profile';

export type DemoPersonaId = 'experienced' | 'fresh';

export type SkillCategoryId =
  | 'ai-productivity'
  | 'digital-marketing'
  | 'professional-communication'
  | 'business-entrepreneurship'
  | 'technology-digital';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ProjectStatus = 'Verified' | 'Under Review';

export interface SkillCategory {
  id: SkillCategoryId;
  name: string;
  shortName: string;
  description: string;
  outcomeSummary: string;
  skillCount: number;
  questCount: number;
  imageUrl?: string;
}

export interface LearningPath {
  id: string;
  title: string;
  categoryId: SkillCategoryId;
  difficulty: DifficultyLevel;
  estimatedHours: number;
  description: string;
  skillsFocused: string[];
  questIds: string[];
  careerOutcome: string;
}

export interface QuestRequirement {
  id: string;
  label: string;
  detail: string;
}

export interface Quest {
  id: string;
  title: string;
  categoryId: SkillCategoryId;
  pathId: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  xpReward: number;
  isDailyQuest?: boolean;
  summary: string;
  description: string;
  learningObjectives: string[];
  requirements: QuestRequirement[];
  deliverablePrompt: string;
}

export interface PortfolioProject {
  id: string;
  questId: string;
  title: string;
  categoryId: SkillCategoryId;
  summary: string;
  deliverableUrl: string;
  reflection: string;
  status: ProjectStatus;
  submittedAt: string;
  evaluationFeedback: string;
  evaluatorRole: string;
  skillsDemonstrated: string[];
  xpEarned: number;
}

export type BadgeRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export type AchievementCategory =
  | 'Learning'
  | 'Quests'
  | 'Projects'
  | 'Skills'
  | 'Streak'
  | 'Career';

export type RankTierId = 'starter' | 'explorer' | 'specialist' | 'expert' | 'master';

export interface RankTierInfo {
  id: RankTierId;
  label: string;
  rangeLabel: string;
  subtitle: string;
}

export interface RankTierDefinition extends RankTierInfo {
  minLevel: number;
  maxLevel: number | null;
  description: string;
  profileFrame: string;
  accentColor: string;
  perks: string[];
}

export interface NextLevelRewardItem {
  id: string;
  kind: 'xp' | 'badge' | 'frame' | 'quest';
  title: string;
  subtitle: string;
  route?: ViewRoute;
  questId?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  xpBonus: number;
  rarity: BadgeRarity;
  category: AchievementCategory;
  targetValue: number;
  actionRoute: ViewRoute;
  artwork:
    | 'compass'
    | 'spark'
    | 'tome'
    | 'flame'
    | 'nexus'
    | 'rocket'
    | 'phoenix'
    | 'folio'
    | 'pulse'
    | 'pathfinder'
    | 'practitioner'
    | 'vanguard';
}

export interface LevelUpEvent {
  previousLevel: number;
  newLevel: number;
  xpGained: number;
  sourceLabel: string;
}

export interface AssessmentAnswers {
  careerGoal: 'pivot' | 'freelance' | 'advancement' | 'startup';
  experienceLevel: DifficultyLevel;
  weeklyHours: '2-4' | '5-8' | '9+';
  focusCategory: SkillCategoryId;
}

export interface AssessmentResult {
  completedAt: string;
  answers: AssessmentAnswers;
  recommendedPathId: string;
  secondaryPathId: string;
  starterQuestIds: string[];
  readinessSummary: string;
  weeklyTargetXp: number;
}

export interface SkillProgress {
  skillName: string;
  categoryId: SkillCategoryId;
  proficiency: number; // 0 to 100
  questsCompleted: number;
}

export interface WeeklyDayProgress {
  day: string;
  minutes: number;
  completed: boolean;
}

export interface LearnerProfile {
  personaId: DemoPersonaId;
  displayName: string;
  handle: string;
  headline: string;
  bio: string;
  avatarUrl?: string;
  xp: number;
  streakDays: number;
  lastDailyClaimDate?: string;
  weeklyGoalXp: number;
  weeklyEarnedXp: number;
  weeklyDays: WeeklyDayProgress[];
  enrolledPathIds: string[];
  completedQuestIds: string[];
  questChecklist: Record<string, string[]>;
  unlockedAchievementIds: string[];
  claimedRewardMilestones?: number[];
  portfolioProjects: PortfolioProject[];
  skillsProgress: SkillProgress[];
  assessmentResult: AssessmentResult | null;
}

export interface QuestSubmissionInput {
  projectTitle: string;
  deliverableUrl: string;
  summary: string;
  reflection: string;
}

// Clean architectural boundary prepared for future Supabase + Pi Network Auth adapters
export interface AuthProviderAdapter {
  providerName: 'local-demo' | 'pi-network';
  isAuthenticated: boolean;
  userHandle: string | null;
}

export interface DataRepository {
  getActivePersonaId: () => DemoPersonaId;
  setActivePersonaId: (personaId: DemoPersonaId) => void;
  loadProfile: (personaId: DemoPersonaId) => LearnerProfile;
  saveProfile: (profile: LearnerProfile) => void;
  resetProfile: (personaId: DemoPersonaId) => LearnerProfile;
}
