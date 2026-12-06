import React, { useId } from 'react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLocalizedCategory, normalizeCategoryId, SKILL_CATEGORIES_10 } from '../../data/taxonomy';
import { translateDifficulty } from '../../lib/i18n';
import { AnySkillCategoryId, DifficultyLevel, SkillCategoryId } from '../../types/skillquest';

export type AssetIconName =
  | 'ai-brain-chip'
  | 'sq-emblem-3d'
  | 'target-growth'
  | 'chat-bubbles'
  | 'growth-pedestal'
  | 'code-laptop'
  | 'learn-books'
  | 'quest-checklist'
  | 'trophy-laurel'
  | 'badge-ribbon'
  | 'community'
  | 'rocket'
  | 'target'
  | 'project-layers'
  | 'code-tile'
  | 'growth-chart'
  | 'play-video'
  | 'clock'
  | 'calendar'
  | 'verified-shield'
  | 'certificate'
  | 'briefcase'
  | 'handshake'
  | 'lightbulb'
  | 'globe-orbit'
  | 'mountain-flag'
  | 'crown'
  | 'streak-flame'
  | 'wave-connector'
  | 'pedestal-3d'
  | 'mountain-range-3d';

interface AssetIconProps {
  name: AssetIconName;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  glow?: 'purple' | 'cyan' | 'lime' | 'gold' | 'none';
  dimmed?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<AssetIconProps['size']>, string> = {
  xs: 'w-4 h-4',
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-11 h-11',
  xl: 'w-14 h-14',
};

const GLOW_MAP: Record<NonNullable<AssetIconProps['glow']>, string> = {
  purple: 'drop-shadow-[0_4px_12px_rgba(139,92,246,0.45)]',
  cyan: 'drop-shadow-[0_4px_12px_rgba(56,189,248,0.45)]',
  lime: 'drop-shadow-[0_4px_12px_rgba(182,243,106,0.42)]',
  gold: 'drop-shadow-[0_4px_12px_rgba(251,191,36,0.45)]',
  none: '',
};

export const AISTUDIO_ASSET_PATHS = {
  emblemS: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_001_6557823a.png',
  crown: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_002_20e41a3b.png',
  flame: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_003_de45c3c1.png',
  bolt: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_004_c8ce40e3.png',
  layers: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_005_f0b65dd6.png',
  target: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_006_11cb2692.png',
  trophy: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_007_5012d458.png',
  medal: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_008_ec380a19.png',
  star: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_009_e7a03e7d.png',
  xpHex: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_010_b7bf7d0a.png',
  piCoin: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_011_eb745455.png',
  sqtCoin: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_012_f5700d3b.png',
  gradCap: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_013_8ce3ab57.png',
  openBook: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_014_12e10cd1.png',
  codeLaptop: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_015_29833425.png',
  aiChip: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_016_473f70db.png',
  robot: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_017_76400f36.png',
  checklistIcon: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_018_47dc68ba.png',
  calendar: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_019_cd91ccf9.png',
  hourglass: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_020_553a8632.png',
  growthChart: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_021_c6e6ab92.png',
  pieChart: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_022_4366c384.png',
  walletPi: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_023_2aaa39d9.png',
  piCoinsStack: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_024_aa31723f.png',
  chainLink: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_025_c1be6aea.png',
  shieldCheck: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_026_193dfff2.png',
  lock: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_027_12736f0a.png',
  unlock: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_028_53a72582.png',
  docCheck: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_032_69cfc263.png',
  docAnalytics: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_033_ea85cad7.png',
  magnifier: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_034_5b3d306f.png',
  questClipboardLg: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_079_e1e9e77b.png',
  miningCrystalsLg: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_080_8c50ec1f.png',
  mountainsLg: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_081_10e43643.png',
  pedestalLg: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_082_d30bdf45.png',
  chestLg: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_083_4df062bd.png',
  hexRadarLg: '/assets/aistudio/file_0000000046cc82109c68b24b9a2a76e9_084_75dfe6e5.png',
} as const;

export type AiStudioAssetKey = keyof typeof AISTUDIO_ASSET_PATHS;

const AISTUDIO_ICON_OVERRIDE: Partial<Record<AssetIconName, string>> = {
  'sq-emblem-3d': AISTUDIO_ASSET_PATHS.emblemS,
  crown: AISTUDIO_ASSET_PATHS.crown,
  'streak-flame': AISTUDIO_ASSET_PATHS.flame,
  target: AISTUDIO_ASSET_PATHS.target,
  'target-growth': AISTUDIO_ASSET_PATHS.target,
  'project-layers': AISTUDIO_ASSET_PATHS.layers,
  'learn-books': AISTUDIO_ASSET_PATHS.openBook,
  'code-laptop': AISTUDIO_ASSET_PATHS.codeLaptop,
  'ai-brain-chip': AISTUDIO_ASSET_PATHS.aiChip,
  'quest-checklist': AISTUDIO_ASSET_PATHS.checklistIcon,
  'trophy-laurel': AISTUDIO_ASSET_PATHS.trophy,
  'badge-ribbon': AISTUDIO_ASSET_PATHS.medal,
  calendar: AISTUDIO_ASSET_PATHS.calendar,
  'growth-chart': AISTUDIO_ASSET_PATHS.growthChart,
  'verified-shield': AISTUDIO_ASSET_PATHS.shieldCheck,
  clock: AISTUDIO_ASSET_PATHS.hourglass,
  'pedestal-3d': AISTUDIO_ASSET_PATHS.pedestalLg,
  'mountain-range-3d': AISTUDIO_ASSET_PATHS.mountainsLg,
};

export function getAssetIconSrc(name: AssetIconName): string {
  return AISTUDIO_ICON_OVERRIDE[name] ?? `/assets/extracted/${name}.png`;
}

export function AiStudioAsset({
  asset,
  className = 'w-8 h-8',
  alt = '',
}: {
  asset: AiStudioAssetKey;
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src={AISTUDIO_ASSET_PATHS[asset]}
      alt={alt}
      aria-hidden={alt === ''}
      loading="lazy"
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
}

export function AssetIcon({
  name,
  size = 'md',
  glow = 'purple',
  dimmed = false,
  className = '',
}: AssetIconProps) {
  return (
    <img
      src={getAssetIconSrc(name)}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      className={`object-contain select-none shrink-0 transition-transform duration-200 ${SIZE_MAP[size]} ${
        dimmed ? 'grayscale opacity-50' : GLOW_MAP[glow]
      } ${className}`}
    />
  );
}

interface PlatformStageProps {
  asset?: AssetIconName;
  children?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  glow?: 'purple' | 'lime' | 'gold';
  float?: boolean;
  className?: string;
  assetClassName?: string;
}

const PLATFORM_DIMENSIONS = {
  sm: {
    wrap: 'w-28 h-24',
    asset: 'w-14 h-14 -mb-3',
    pedestal: 'w-24',
    shadow: 'w-14 h-3',
  },
  md: {
    wrap: 'w-32 h-28 sm:w-36 sm:h-32',
    asset: 'w-20 h-20 sm:w-22 sm:h-22 -mb-3.5',
    pedestal: 'w-28 sm:w-32',
    shadow: 'w-16 h-3.5',
  },
  lg: {
    wrap: 'w-44 h-40 sm:w-48 sm:h-44',
    asset: 'w-24 h-24 sm:w-28 sm:h-28 -mb-5',
    pedestal: 'w-40 sm:w-44',
    shadow: 'w-24 h-4',
  },
};

const PLATFORM_AURA = {
  purple: 'rgba(139, 92, 246, 0.55)',
  lime: 'rgba(182, 243, 106, 0.48)',
  gold: 'rgba(251, 191, 36, 0.52)',
};

export function PlatformStage({
  asset,
  children,
  size = 'md',
  glow = 'purple',
  float = true,
  className = '',
  assetClassName = '',
}: PlatformStageProps) {
  const dims = PLATFORM_DIMENSIONS[size];
  const auraColor = PLATFORM_AURA[glow];

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-end select-none shrink-0 ${dims.wrap} ${className}`}
    >
      {/* Ambient radial lighting above platform */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 w-[86%] h-[62%] rounded-full blur-2xl opacity-55"
        style={{ background: auraColor }}
      />

      {/* Floating 3D Icon or Custom Emblem */}
      <div
        className={`relative z-20 flex items-center justify-center ${
          float ? 'sq-float-slow' : ''
        } ${children ? '-mb-4' : dims.asset} ${assetClassName}`}
      >
        {children ? (
          children
        ) : asset ? (
          <img
            src={getAssetIconSrc(asset)}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable={false}
            className={`w-full h-full object-contain ${GLOW_MAP[glow]}`}
          />
        ) : null}
      </div>

      {/* Contact shadow on top surface of 3D pedestal */}
      <div
        aria-hidden="true"
        className={`relative z-10 -mb-2.5 rounded-full bg-[#060916]/85 blur-[4px] ${dims.shadow}`}
      />

      {/* Extracted 3D Purple Glowing Circular Pedestal */}
      <img
        src={AISTUDIO_ASSET_PATHS.pedestalLg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`relative z-10 h-auto object-contain drop-shadow-[0_10px_22px_rgba(139,92,246,0.45)] ${dims.pedestal}`}
      />
    </div>
  );
}

export function MountainBackdrop({
  className = '',
  opacity = 0.55,
}: {
  className?: string;
  opacity?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden select-none ${className}`}
      style={{ opacity }}
    >
      <img
        src={AISTUDIO_ASSET_PATHS.mountainsLg}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="w-full h-full object-cover object-bottom"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,13,30,0.4) 0%, transparent 35%, rgba(10,13,30,0.75) 100%)',
        }}
      />
    </div>
  );
}

export function getCategoryAssetName(categoryId: AnySkillCategoryId | string): AssetIconName {
  const normalized = normalizeCategoryId(categoryId);
  switch (normalized) {
    case 'programming-software':
      return 'code-laptop';
    case 'artificial-intelligence':
      return 'ai-brain-chip';
    case 'design-creativity':
      return 'lightbulb';
    case 'digital-marketing':
      return 'rocket';
    case 'entrepreneurship-pm':
      return 'growth-pedestal';
    case 'finance-business':
      return 'growth-chart';
    case 'data-analytics':
      return 'project-layers';
    case 'cybersecurity':
      return 'verified-shield';
    case 'blockchain-web3':
      return 'globe-orbit';
    case 'languages-communication':
      return 'chat-bubbles';
    case 'content-media':
      return 'play-video';
    case '3d-animation':
      return 'code-tile';
    case 'ecommerce':
      return 'briefcase';
    case 'cloud-infrastructure':
      return 'sq-emblem-3d';
    case 'engineering-robotics':
      return 'target-growth';
    case 'productivity-personal':
      return 'calendar';
    case 'sales-negotiation':
      return 'handshake';
    case 'science-research':
      return 'learn-books';
    case 'architecture-spatial':
      return 'mountain-flag';
    case 'sports-fitness':
      return 'streak-flame';
    default:
      return 'target-growth';
  }
}

export function getCategoryTileAssetPath(categoryId: AnySkillCategoryId | string): string {
  const normalized = normalizeCategoryId(categoryId);
  switch (normalized) {
    case 'artificial-intelligence':
      return '/assets/skill-categories/cat-ai.png';
    case 'programming-software':
      return '/assets/skill-categories/cat-programming.png';
    case 'design-creativity':
      return '/assets/skill-categories/cat-design.png';
    case 'digital-marketing':
      return '/assets/skill-categories/cat-marketing.png';
    case 'entrepreneurship-pm':
      return '/assets/skill-categories/cat-entrepreneurship.png';
    case 'finance-business':
      return '/assets/skill-categories/cat-business.png';
    case 'data-analytics':
      return '/assets/skill-categories/cat-analytics.png';
    case 'cybersecurity':
      return '/assets/icons/icon-requirements.png';
    case 'blockchain-web3':
      return '/assets/decorative/constellation-hex-core.png';
    case 'languages-communication':
      return '/assets/skill-categories/cat-languages.png';
    case 'content-media':
      return '/assets/icons/icon-lesson.png';
    case '3d-animation':
      return '/assets/icons/icon-project.png';
    case 'ecommerce':
      return '/assets/icons/icon-portfolio.png';
    case 'cloud-infrastructure':
      return '/assets/skill-categories/cat-data.png';
    case 'engineering-robotics':
      return '/assets/icons/icon-automation.png';
    case 'productivity-personal':
      return '/assets/skill-categories/cat-productivity.png';
    case 'sales-negotiation':
      return '/assets/icons/icon-team.png';
    case 'science-research':
      return '/assets/icons/icon-prototype.png';
    case 'architecture-spatial':
      return '/assets/icons/icon-course.png';
    case 'sports-fitness':
      return '/assets/icons/icon-progress.png';
    default:
      return '/assets/icons/icon-explore.png';
  }
}

export function CategoryTileVisual({
  categoryId,
  size = 'md',
  active = false,
  className = '',
}: {
  categoryId: AnySkillCategoryId | string;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  className?: string;
}) {
  const src = getCategoryTileAssetPath(categoryId);
  const dim =
    size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-14 h-14' : 'w-12 h-12';

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`object-contain select-none shrink-0 rounded-xl transition-transform duration-200 ${dim} ${
        active
          ? 'drop-shadow-[0_0_16px_rgba(182,243,106,0.48)] ring-1 ring-[#B6F36A]/55'
          : 'drop-shadow-[0_6px_14px_rgba(139,92,246,0.42)]'
      } ${className}`}
    />
  );
}

export function getQuestArtworkPath(
  questId: string,
  categoryId: AnySkillCategoryId | string
): string {
  if (questId === 'quest-ai-research') return '/assets/quest-images/quest-ai-research.webp';
  if (questId === 'quest-mkt-campaign' || questId.includes('mkt') || questId.includes('growth')) {
    return '/assets/quest-images/quest-digital-marketing.webp';
  }
  if (questId.includes('automation') || questId.includes('workflow')) {
    return '/assets/quest-images/quest-automation.webp';
  }

  const normalized = normalizeCategoryId(categoryId);
  switch (normalized) {
    case 'artificial-intelligence':
      return '/assets/quest-images/quest-ai-research.webp';
    case 'digital-marketing':
    case 'sales-negotiation':
    case 'ecommerce':
      return '/assets/quest-images/quest-digital-marketing.webp';
    case 'engineering-robotics':
    case 'productivity-personal':
    case 'cloud-infrastructure':
      return '/assets/quest-images/quest-automation.webp';
    case 'programming-software':
    case 'cybersecurity':
    case '3d-animation':
      return '/assets/illustrations/ill-code-laptop.webp';
    case 'finance-business':
    case 'data-analytics':
      return '/assets/illustrations/ill-growth-chart.webp';
    case 'entrepreneurship-pm':
      return '/assets/illustrations/ill-rocket-launch.webp';
    case 'science-research':
    case 'languages-communication':
      return '/assets/illustrations/ill-graduation-books.webp';
    default:
      return '/assets/illustrations/ill-target-bullseye.webp';
  }
}

export function getQuestPedestalSpritePath(
  questId: string,
  categoryId: AnySkillCategoryId | string
): string {
  if (questId === 'quest-prompt-sop') {
    return '/assets/illustrations/pedestal-checklist.png';
  }
  if (questId === 'quest-research-matrix' || questId === 'quest-kpi-workbook' || questId === 'quest-launch-sprint') {
    return '/assets/illustrations/pedestal-growth-chart.png';
  }
  if (questId === 'quest-schema-blueprint') {
    return '/assets/illustrations/pedestal-database.png';
  }
  if (questId.includes('automation') || questId.includes('workflow')) {
    return '/assets/illustrations/pedestal-robot-arm.png';
  }
  if (questId.includes('mkt') || questId.includes('growth') || questId === 'quest-landing-teardown') {
    return '/assets/skill-categories/orbit-marketing-megaphone.png';
  }

  const normalized = normalizeCategoryId(categoryId);
  switch (normalized) {
    case 'artificial-intelligence':
    case 'engineering-robotics':
    case 'productivity-personal':
      return '/assets/illustrations/pedestal-robot-arm.png';
    case 'programming-software':
      return '/assets/illustrations/pedestal-code-laptop.png';
    case 'data-analytics':
    case 'cloud-infrastructure':
    case 'cybersecurity':
      return '/assets/illustrations/pedestal-database.png';
    case 'digital-marketing':
    case 'sales-negotiation':
    case 'ecommerce':
      return '/assets/skill-categories/orbit-marketing-megaphone.png';
    case 'entrepreneurship-pm':
    case 'finance-business':
      return '/assets/skill-categories/orbit-business-briefcase.png';
    case 'languages-communication':
    case 'content-media':
      return '/assets/skill-categories/orbit-languages-bubbles.png';
    default:
      return '/assets/illustrations/pedestal-planet-orbit.png';
  }
}

export function getQuestMobileIllustrationPath(
  questId: string,
  categoryId: AnySkillCategoryId | string
): string {
  return getQuestPedestalSpritePath(questId, categoryId);
}

export function getCategorySectorPedestalPath(categoryId: AnySkillCategoryId | string): string {
  const normalized = normalizeCategoryId(categoryId);
  switch (normalized) {
    case 'programming-software':
      return '/assets/illustrations/pedestal-code-laptop.png';
    case 'artificial-intelligence':
      return '/assets/skill-categories/orbit-ai-chip.png';
    case 'digital-marketing':
    case 'sales-negotiation':
    case 'ecommerce':
      return '/assets/skill-categories/orbit-marketing-megaphone.png';
    case 'languages-communication':
    case 'content-media':
      return '/assets/skill-categories/orbit-languages-bubbles.png';
    case 'entrepreneurship-pm':
    case 'finance-business':
      return '/assets/skill-categories/orbit-business-briefcase.png';
    case 'data-analytics':
    case 'cloud-infrastructure':
      return '/assets/illustrations/pedestal-database.png';
    case 'engineering-robotics':
      return '/assets/illustrations/pedestal-robot-arm.png';
    default:
      return '/assets/illustrations/pedestal-planet-orbit.png';
  }
}

export function getRankBadgeImagePath(
  tierId: 'starter' | 'explorer' | 'specialist' | 'expert' | 'master'
): string {
  switch (tierId) {
    case 'starter':
      return '/assets/level-badges/badge-beginner.png';
    case 'explorer':
      return '/assets/level-badges/badge-intermediate.png';
    case 'specialist':
      return '/assets/level-badges/badge-advanced.png';
    case 'expert':
      return '/assets/level-badges/badge-expert.png';
    case 'master':
      return '/assets/level-badges/badge-master.png';
  }
}

const CATEGORY_SHORT_LABELS: Record<SkillCategoryId, string> = {
  'programming-software': 'Programming',
  'artificial-intelligence': 'AI',
  'design-creativity': 'Design',
  'digital-marketing': 'Marketing',
  'entrepreneurship-pm': 'Entrepreneurship',
  'finance-business': 'Finance',
  'data-analytics': 'Data Analytics',
  'cybersecurity': 'Cybersecurity',
  'blockchain-web3': 'Web3 & Pi',
  'languages-communication': 'Comms',
  'content-media': 'Content',
  '3d-animation': '3D & Motion',
  'ecommerce': 'E-commerce',
  'cloud-infrastructure': 'Cloud',
  'engineering-robotics': 'Robotics',
  'productivity-personal': 'Productivity',
  'sales-negotiation': 'Sales',
  'science-research': 'Research',
  'architecture-spatial': 'Architecture',
  'sports-fitness': 'Fitness',
};

const TECH_CYAN_CATEGORIES = new Set<SkillCategoryId>([
  'programming-software',
  'artificial-intelligence',
  'data-analytics',
  'cybersecurity',
  'cloud-infrastructure',
  'engineering-robotics',
  'blockchain-web3',
]);

export function KitCategoryBadge({
  categoryId,
  label,
  className = '',
}: {
  categoryId: AnySkillCategoryId | string;
  label?: string;
  className?: string;
}) {
  const { preferredLanguage } = useSkillQuest();
  const normalized = normalizeCategoryId(categoryId);
  const isTech = TECH_CYAN_CATEGORIES.has(normalized);
  const rawCat = SKILL_CATEGORIES_10.find((c) => c.id === normalized);
  const localizedName = rawCat
    ? getLocalizedCategory(rawCat, preferredLanguage).shortName
    : CATEGORY_SHORT_LABELS[normalized];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border whitespace-nowrap ${
        isTech
          ? 'bg-gradient-to-b from-[#0E2B48]/90 to-[#09182D]/95 text-[#BAE6FD] border-[#38BDF8]/45'
          : 'bg-gradient-to-b from-[#2E1B62]/85 to-[#1B113C]/95 text-[#EDE9FE] border-[#8B5CF6]/45'
      } ${className}`}
    >
      {label ?? localizedName}
    </span>
  );
}

export function KitDifficultyBadge({
  difficulty,
  className = '',
}: {
  difficulty: DifficultyLevel;
  className?: string;
}) {
  const { preferredLanguage } = useSkillQuest();
  const styles =
    difficulty === 'Beginner'
      ? 'from-[#1E351A]/90 to-[#122012]/95 text-[#D9F99D] border-[#B6F36A]/45'
      : difficulty === 'Intermediate'
      ? 'from-[#102A46]/90 to-[#0B192E]/95 text-[#BAE6FD] border-[#38BDF8]/45'
      : 'from-[#4E1642]/90 to-[#290D26]/95 text-[#FBCFE8] border-[#E879F9]/45';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gradient-to-b border whitespace-nowrap ${styles} ${className}`}
    >
      {translateDifficulty(difficulty, preferredLanguage)}
    </span>
  );
}

export function KitStatChip({
  icon,
  label,
  tone = 'default',
  className = '',
}: {
  icon: AssetIconName;
  label: string;
  tone?: 'default' | 'lime' | 'purple' | 'cyan' | 'gold';
  className?: string;
}) {
  const toneClasses =
    tone === 'lime'
      ? 'border-[#B6F36A]/40 bg-[#0D1A18]/90 text-[#D9F99D]'
      : tone === 'cyan'
      ? 'border-[#38BDF8]/45 bg-[#091A2E]/90 text-[#BAE6FD]'
      : tone === 'gold'
      ? 'border-[#FBBF24]/45 bg-[#1F180D]/90 text-[#FDE68A]'
      : tone === 'purple'
      ? 'border-[#8B5CF6]/45 bg-[#161534]/90 text-[#EDE9FE]'
      : 'border-white/14 bg-[#0D1324]/90 text-[#D1D5DB]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono-num font-semibold tabular-nums whitespace-nowrap ${toneClasses} ${className}`}
    >
      <AssetIcon name={icon} size="xs" glow="none" />
      <span>{label}</span>
    </span>
  );
}

export function KitCircularProgress({
  percent,
  size = 44,
  strokeWidth = 4.5,
  showLabel = true,
  className = '',
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={`kit-ring-${uid}`} x1="0" y1="0" x2={size} y2={size} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="65%" stopColor="#A3E635" />
            <stop offset="100%" stopColor="#B6F36A" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(139, 92, 246, 0.2)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#kit-ring-${uid})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 500ms cubic-bezier(0.16, 1, 0.3, 1)',
            filter: clamped > 0 ? 'drop-shadow(0 0 6px rgba(182, 243, 106, 0.45))' : undefined,
          }}
        />
      </svg>
      {showLabel && (
        <span className="absolute font-mono-num text-[10px] font-bold text-[#F3F4F6] tabular-nums">
          {clamped}%
        </span>
      )}
    </div>
  );
}
