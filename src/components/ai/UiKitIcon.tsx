import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Calendar,
  Code2,
  Crown,
  Database,
  Dumbbell,
  FileText,
  Flame,
  Folder,
  Gem,
  GitBranch,
  Image as ImageIcon,
  Layers,
  PieChart,
  Play,
  Star,
  Table2,
  Target,
  TrendingUp,
  Trophy,
  Video,
  Zap,
} from '@/src/components/ui/lucideIcons';

export type UiKitAssetName =
  | 'icon-book'
  | 'icon-brain'
  | 'icon-calendar'
  | 'icon-chart'
  | 'icon-chart-bar'
  | 'icon-pie-chart'
  | 'icon-line-chart'
  | 'icon-code'
  | 'icon-database'
  | 'icon-dumbbell'
  | 'icon-folder'
  | 'icon-layers'
  | 'icon-layers-3d'
  | 'icon-play'
  | 'icon-target'
  | 'icon-target-3d'
  | 'medal-gold'
  | 'medal-silver'
  | 'medal-bronze'
  | 'badge-trophy'
  | 'badge-flame'
  | 'badge-diamond'
  | 'badge-xp'
  | 'badge-crown'
  | 'stars-five'
  | 'star-gold'
  | 'star-gray'
  | 'diagram-api-cloud'
  | 'diagram-code-window'
  | 'diagram-code-stack'
  | 'diagram-flowchart-3d'
  | 'diagram-isometric-layers'
  | 'diagram-node-tree'
  | 'tile-database'
  | 'tile-doc'
  | 'tile-media'
  | 'tile-table'
  | 'tile-video';

interface UiKitIconProps {
  name: UiKitAssetName;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'auto';
  glow?: 'purple' | 'lime' | 'cyan' | 'gold' | 'none';
  alt?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UiKitIconProps['size']>, string> = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-7 h-7',
  lg: 'w-10 h-10',
  xl: 'w-14 h-14',
  '2xl': 'w-20 h-20',
  auto: 'w-full h-auto',
};

const GLOW_CLASSES: Record<NonNullable<UiKitIconProps['glow']>, string> = {
  purple: 'drop-shadow-[0_4px_12px_rgba(139,92,246,0.55)]',
  lime: 'drop-shadow-[0_4px_12px_rgba(182,243,106,0.48)]',
  cyan: 'drop-shadow-[0_4px_12px_rgba(56,189,248,0.5)]',
  gold: 'drop-shadow-[0_6px_16px_rgba(251,191,36,0.52)]',
  none: '',
};

const FALLBACK_ICON_MAP: Record<
  UiKitAssetName,
  React.ComponentType<{ className?: string }>
> = {
  'icon-book': BookOpen,
  'icon-brain': Brain,
  'icon-calendar': Calendar,
  'icon-chart': BarChart3,
  'icon-chart-bar': BarChart3,
  'icon-pie-chart': PieChart,
  'icon-line-chart': TrendingUp,
  'icon-code': Code2,
  'icon-database': Database,
  'icon-dumbbell': Dumbbell,
  'icon-folder': Folder,
  'icon-layers': Layers,
  'icon-layers-3d': Layers,
  'icon-play': Play,
  'icon-target': Target,
  'icon-target-3d': Target,
  'medal-gold': Award,
  'medal-silver': Award,
  'medal-bronze': Award,
  'badge-trophy': Trophy,
  'badge-flame': Flame,
  'badge-diamond': Gem,
  'badge-xp': Zap,
  'badge-crown': Crown,
  'stars-five': Star,
  'star-gold': Star,
  'star-gray': Star,
  'diagram-api-cloud': Layers,
  'diagram-code-window': Code2,
  'diagram-code-stack': Code2,
  'diagram-flowchart-3d': GitBranch,
  'diagram-isometric-layers': Layers,
  'diagram-node-tree': Layers,
  'tile-database': Database,
  'tile-doc': FileText,
  'tile-media': ImageIcon,
  'tile-table': Table2,
  'tile-video': Video,
};

export function UiKitIcon({
  name,
  size = 'md',
  glow = 'purple',
  alt = '',
  className = '',
}: UiKitIconProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const Fallback = FALLBACK_ICON_MAP[name] ?? Layers;
    return (
      <Fallback
        aria-hidden={alt ? undefined : true}
        className={`${SIZE_CLASSES[size]} text-[#C4B5FD] shrink-0 ${className}`}
      />
    );
  }

  return (
    <img
      src={`/assets/uikit/${name}.png`}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading="lazy"
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain select-none shrink-0 ${SIZE_CLASSES[size]} ${GLOW_CLASSES[glow]} ${className}`}
    />
  );
}

const ORDERED_NODE_ICONS: UiKitAssetName[] = [
  'icon-brain',
  'icon-layers-3d',
  'icon-code',
  'icon-target-3d',
  'icon-database',
  'icon-chart-bar',
  'icon-pie-chart',
  'icon-line-chart',
];

export function pickDiagramNodeIconName(
  label: string,
  categoryId?: string,
  index = 0
): UiKitAssetName {
  const lower = `${label} ${categoryId ?? ''}`.toLowerCase();

  if (/(pie|share|ratio|percent|distribution|توزيع|نسبة)/.test(lower)) {
    return 'icon-pie-chart';
  }
  if (/(trend|growth|forecast|timeline|line|منحنى|اتجاه|نمو)/.test(lower)) {
    return 'icon-line-chart';
  }
  if (/(code|api|request|response|script|prompt|html|css|js|program|endpoint|typescript|كود)/.test(lower)) {
    return 'icon-code';
  }
  if (/(data|database|sql|schema|server|storage|cloud|backend)/.test(lower)) {
    return 'icon-database';
  }
  if (/(chart|metric|progress|kpi|score|analytics|rate|نتيجة|تقدم|تحليل|بيانات)/.test(lower)) {
    return 'icon-chart-bar';
  }
  if (/(layer|stack|architecture|module|system|flow|workflow|بنية|مكونات)/.test(lower)) {
    return 'icon-layers-3d';
  }
  if (/(plan|schedule|frequency|week|day|calendar|توقيت|تكرار|أسبوع)/.test(lower)) {
    return 'icon-calendar';
  }
  if (/(goal|target|test|evaluate|check|verify|اختبر|تقييم|هدف|شدة)/.test(lower)) {
    return 'icon-target-3d';
  }
  if (/(strength|workout|fitness|exercise|practice|drill|تمرين|تطبيق|قوة)/.test(lower)) {
    return 'icon-dumbbell';
  }
  if (/(ai|brain|model|neural|concept|think|understand|فهم|ذكاء|مفهوم)/.test(lower)) {
    return 'icon-brain';
  }
  if (/(video|play|media|demo|watch)/.test(lower)) {
    return 'icon-play';
  }
  if (/(file|folder|doc|portfolio|asset)/.test(lower)) {
    return 'icon-folder';
  }

  return ORDERED_NODE_ICONS[index % ORDERED_NODE_ICONS.length];
}

export function pickContextualDiagramSchematic(
  boardType: string,
  categoryId?: string
): UiKitAssetName {
  const lowerType = boardType.toLowerCase();
  const lowerCat = (categoryId ?? '').toLowerCase();

  if (lowerType === 'pie') {
    return 'icon-pie-chart';
  }
  if (lowerType === 'chart') {
    return 'icon-line-chart';
  }
  if (lowerType === 'code' || lowerType === 'analogy' || lowerCat.includes('programming')) {
    return 'diagram-code-stack';
  }
  if (lowerType === 'flowchart' || lowerType === 'workflow' || lowerType === 'decision') {
    return 'diagram-flowchart-3d';
  }
  if (lowerType === 'concept_map') {
    return 'diagram-node-tree';
  }
  if (lowerType === 'architecture' || lowerType === 'process' || lowerType === 'timeline') {
    return 'icon-layers-3d';
  }
  if (lowerCat.includes('ai') || lowerCat.includes('cloud') || lowerCat.includes('blockchain')) {
    return 'diagram-api-cloud';
  }

  return 'diagram-flowchart-3d';
}

export function UiKitStarRating({
  score,
  size = 'sm',
  className = '',
}: {
  score: number;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const filledStars = Math.max(1, Math.min(5, Math.round(clamped / 20)));

  return (
    <div
      role="img"
      aria-label={`${filledStars} out of 5 stars`}
      className={`inline-flex items-center gap-1 ${className}`}
    >
      {[0, 1, 2, 3, 4].map((idx) => (
        <UiKitIcon
          key={idx}
          name={idx < filledStars ? 'star-gold' : 'star-gray'}
          size={size}
          glow={idx < filledStars ? 'gold' : 'none'}
        />
      ))}
    </div>
  );
}
