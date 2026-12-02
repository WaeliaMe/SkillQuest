import React, { useId } from 'react';
import { normalizeCategoryId } from '../../data/taxonomy';
import { AnySkillCategoryId } from '../../types/skillquest';

export interface GamificationIconProps {
  className?: string;
}

export function AiNeuralIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ai-p-${uid}`} x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id={`ai-l-${uid}`} x1="14" y1="12" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D9F99D" />
          <stop offset="100%" stopColor="#B6F36A" />
        </linearGradient>
      </defs>
      {/* Pins */}
      <path
        d="M15 5v4M20 4v5M25 5v4M15 31v4M20 31v5M25 31v4M5 15h4M4 20h5M5 25h4M31 15h4M31 20h5M31 25h4"
        stroke="#A78BFA"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Outer 3D chip body */}
      <rect x="9" y="9" width="22" height="22" rx="6" fill="#181F38" stroke={`url(#ai-p-${uid})`} strokeWidth="1.8" />
      {/* Inner recessed facet */}
      <rect x="13" y="13" width="14" height="14" rx="3.5" fill={`url(#ai-p-${uid})`} fillOpacity="0.22" stroke="#C4B5FD" strokeOpacity="0.45" strokeWidth="1" />
      {/* Core crystal */}
      <path d="M20 14.5l4.2 5.5-4.2 5.5L15.8 20 20 14.5z" fill={`url(#ai-l-${uid})`} />
      <circle cx="20" cy="20" r="1.5" fill="#111827" />
    </svg>
  );
}

export function QuestCompassIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`qc-p-${uid}`} x1="5" y1="5" x2="35" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E9D5FF" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
        <linearGradient id={`qc-l-${uid}`} x1="16" y1="10" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4FC9C" />
          <stop offset="100%" stopColor="#B6F36A" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="15" fill="#171E36" stroke={`url(#qc-p-${uid})`} strokeWidth="2" />
      <circle cx="20" cy="20" r="10.2" stroke="#A78BFA" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="3 2.5" />
      {/* Compass star / needle */}
      <path d="M25.5 14.5l-3.4 7.6-7.6 3.4 3.4-7.6 7.6-3.4z" fill={`url(#qc-p-${uid})`} fillOpacity="0.35" stroke="#DDD6FE" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M25.5 14.5l-3.4 7.6-4.2-4.2 7.6-3.4z" fill={`url(#qc-l-${uid})`} />
      <circle cx="20" cy="20" r="2" fill="#F3F4F6" />
    </svg>
  );
}

export function ProjectPrismIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`pp-p-${uid}`} x1="7" y1="8" x2="33" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="60%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
      </defs>
      {/* Bottom layer */}
      <path d="M20 33L7 26.2 20 19.4l13 6.8L20 33z" fill="#2E1065" fillOpacity="0.65" stroke="#8B5CF6" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Middle layer */}
      <path d="M20 26.8L7 20l13-6.8L33 20l-13 6.8z" fill="#4C1D95" fillOpacity="0.55" stroke="#A78BFA" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Top illuminated layer */}
      <path d="M20 20.4L7 13.6 20 6.8l13 6.8-13 6.8z" fill={`url(#pp-p-${uid})`} fillOpacity="0.88" stroke="#EDE9FE" strokeWidth="1.3" strokeLinejoin="round" />
      {/* Lime verification gem */}
      <path d="M20 10.6l3.6 3-3.6 3-3.6-3 3.6-3z" fill="#B6F36A" />
    </svg>
  );
}

export function LearningTomeIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`lt-p-${uid}`} x1="6" y1="8" x2="34" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EDE9FE" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
      {/* Cap base */}
      <path d="M11 20.5v7.2c0 2.5 4 4.8 9 4.8s9-2.3 9-4.8v-7.2" fill="#1E1B4B" fillOpacity="0.85" stroke="#A78BFA" strokeWidth="1.5" />
      {/* Mortarboard top */}
      <path d="M20 8.5L5.5 15.8 20 23.1l14.5-7.3L20 8.5z" fill={`url(#lt-p-${uid})`} stroke="#EDE9FE" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Tassel */}
      <path d="M32 17.2v7.8" stroke="#B6F36A" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="32" cy="26.2" r="2" fill="#B6F36A" />
      <circle cx="20" cy="15.8" r="2" fill="#B6F36A" />
    </svg>
  );
}

export function CareerCrestIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`cc-p-${uid}`} x1="8" y1="8" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
      </defs>
      <rect x="6" y="7" width="28" height="26" rx="7" fill="#171E36" stroke={`url(#cc-p-${uid})`} strokeWidth="1.7" />
      {/* Mountain / ascent peaks */}
      <path d="M10 27l7.5-9.5 4.2 5.2L26.5 16 31 27H10z" fill={`url(#cc-p-${uid})`} fillOpacity="0.45" stroke="#C4B5FD" strokeWidth="1.3" strokeLinejoin="round" />
      {/* Ascending arrow ray */}
      <path d="M14 21l6-6 4 3 6-6.5" stroke="#B6F36A" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 11.5h4v4" stroke="#B6F36A" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ProgressPulseIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`pg-p-${uid}`} x1="8" y1="32" x2="32" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6D28D9" />
          <stop offset="65%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#B6F36A" />
        </linearGradient>
      </defs>
      <rect x="7" y="22" width="6" height="10" rx="2" fill="#4C1D95" stroke="#A78BFA" strokeWidth="1.3" />
      <rect x="17" y="16" width="6" height="16" rx="2" fill="#6D28D9" stroke="#C4B5FD" strokeWidth="1.3" />
      <rect x="27" y="8" width="6" height="24" rx="2" fill={`url(#pg-p-${uid})`} stroke="#D9F99D" strokeWidth="1.3" />
    </svg>
  );
}

export function MarketingSignalIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ms-p-${uid}`} x1="8" y1="10" x2="32" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E9D5FF" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
      <path d="M9 17.5a2 2 0 012-2h5.2l10.2-5.3A1.4 1.4 0 0128.4 11.4v15.2a1.4 1.4 0 01-2 1.2L16.2 22.5H11a2 2 0 01-2-2v-3z" fill={`url(#ms-p-${uid})`} fillOpacity="0.85" stroke="#DDD6FE" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M13 22.5l2 6.8a1.5 1.5 0 001.4 1.1h1.5a1.2 1.2 0 001.1-1.6l-1.8-6.3" stroke="#A78BFA" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Signal arcs */}
      <path d="M31.5 15.2a6.5 6.5 0 010 7.6" stroke="#B6F36A" strokeWidth="2" strokeLinecap="round" />
      <path d="M34.5 12.6a10 10 0 010 12.8" stroke="#B6F36A" strokeOpacity="0.6" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function CommsOrbitIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`co-p-${uid}`} x1="7" y1="8" x2="33" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
      </defs>
      <path d="M8 13.5C8 10.5 10.5 8 13.5 8h13C29.5 8 32 10.5 32 13.5v9c0 3-2.5 5.5-5.5 5.5H17l-6.2 4.5V28A5.5 5.5 0 018 22.5v-9z" fill={`url(#co-p-${uid})`} fillOpacity="0.32" stroke={`url(#co-p-${uid})`} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="15.5" cy="18" r="2" fill="#B6F36A" />
      <circle cx="20.5" cy="18" r="2" fill="#DDD6FE" />
      <circle cx="25.5" cy="18" r="2" fill="#A78BFA" />
    </svg>
  );
}

export function TechMatrixIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`tm-p-${uid}`} x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
      <rect x="6.5" y="7.5" width="27" height="25" rx="6" fill="#171E36" stroke={`url(#tm-p-${uid})`} strokeWidth="1.8" />
      <path d="M15.5 15.5L11 20l4.5 4.5M24.5 15.5L29 20l-4.5 4.5" stroke="#C4B5FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21.8 14l-3.6 12" stroke="#B6F36A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function StreakFlameIcon({
  className = 'w-8 h-8',
  active = true,
}: GamificationIconProps & { active?: boolean }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sf-outer-${uid}`} x1="20" y1="4" x2="20" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? '#DDD6FE' : '#9CA3AF'} />
          <stop offset="48%" stopColor={active ? '#8B5CF6' : '#4B5563'} />
          <stop offset="100%" stopColor={active ? '#4C1D95' : '#1F2937'} />
        </linearGradient>
        <linearGradient id={`sf-core-${uid}`} x1="20" y1="15" x2="20" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? '#ECFCCB' : '#9CA3AF'} />
          <stop offset="55%" stopColor={active ? '#B6F36A' : '#6B7280'} />
          <stop offset="100%" stopColor={active ? '#65A30D' : '#374151'} />
        </linearGradient>
      </defs>
      {/* Outer sculpted crystalline flame */}
      <path
        d="M21.2 4.8c.5 4.6-2.4 7.7-4.8 10.2-2.7 2.8-5.4 5.8-5.4 10.4 0 5.3 4 9.8 9.2 9.8 5.6 0 9.8-4.4 9.8-10.3 0-4.4-2.1-8.4-5.1-11.2.1 2.2-.9 3.6-2.2 4.3.7-4.4.4-8.8-1.5-13.2z"
        fill={`url(#sf-outer-${uid})`}
        stroke={active ? '#E9D5FF' : '#6B7280'}
        strokeOpacity="0.7"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Inner plasma core */}
      <path
        d="M20.2 17.5c.3 2.5-1.5 4.1-2.8 5.5-1.4 1.5-2.6 3-2.6 5.2 0 3 2.3 5.2 5.3 5.2 3.1 0 5.4-2.3 5.4-5.4 0-3-2.1-5.8-5.3-10.5z"
        fill={`url(#sf-core-${uid})`}
      />
    </svg>
  );
}

export function AchievementChaliceIcon({ className = 'w-7 h-7' }: GamificationIconProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ac-p-${uid}`} x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EDE9FE" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
      </defs>
      <path d="M12 9h16v8.5c0 4.8-3.6 8.5-8 8.5s-8-3.7-8-8.5V9z" fill={`url(#ac-p-${uid})`} stroke="#DDD6FE" strokeWidth="1.4" />
      <path d="M12 12H8.5a2.5 2.5 0 00-2.5 2.5v1c0 2.5 2 4.5 4.5 4.5H12M28 12h3.5a2.5 2.5 0 012.5 2.5v1c0 2.5-2 4.5-4.5 4.5H28" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M20 26v5.5M14.5 32.5h11" stroke="#C4B5FD" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 12.8l1.6 3.2 3.4.5-2.5 2.4.6 3.4L20 20.7l-3.1 1.6.6-3.4-2.5-2.4 3.4-.5L20 12.8z" fill="#B6F36A" />
    </svg>
  );
}

export function getCategoryGamificationIcon(
  categoryId: AnySkillCategoryId | string
): React.ComponentType<GamificationIconProps> {
  const normalized = normalizeCategoryId(categoryId);
  switch (normalized) {
    case 'artificial-intelligence':
      return AiNeuralIcon;
    case 'digital-marketing':
    case 'ecommerce':
    case 'content-media':
      return MarketingSignalIcon;
    case 'languages-communication':
    case 'sales-negotiation':
      return CommsOrbitIcon;
    case 'entrepreneurship-pm':
    case 'finance-business':
    case 'productivity-personal':
      return CareerCrestIcon;
    case 'programming-software':
    case 'data-analytics':
    case 'cybersecurity':
    case 'blockchain-web3':
    case 'cloud-infrastructure':
    case '3d-animation':
      return TechMatrixIcon;
    default:
      return QuestCompassIcon;
  }
}

export function GamificationIconContainer({
  children,
  size = 'md',
  tone = 'purple',
  className = '',
}: {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'purple' | 'lime' | 'gold' | 'cyan';
  className?: string;
}) {
  const sizeClass =
    size === 'sm' ? 'w-10 h-10 rounded-xl' : size === 'lg' ? 'w-14 h-14 rounded-2xl' : 'w-12 h-12 rounded-xl';

  const toneClass =
    tone === 'lime'
      ? 'border-[#B6F36A]/40 bg-gradient-to-br from-[#233223]/90 via-[#151E32] to-[#0E1526] shadow-[0_0_20px_-6px_rgba(182,243,106,0.45)]'
      : tone === 'gold'
      ? 'border-amber-300/40 bg-gradient-to-br from-[#2F2418]/90 via-[#181D32] to-[#0E1424] shadow-[0_0_20px_-6px_rgba(251,191,36,0.45)]'
      : tone === 'cyan'
      ? 'border-[#38BDF8]/40 bg-gradient-to-br from-[#0F2744]/90 via-[#0E1832] to-[#080F22] shadow-[0_0_20px_-6px_rgba(56,189,248,0.45)]'
      : 'border-[#8B5CF6]/40 bg-gradient-to-br from-[#251E4A]/90 via-[#151C32] to-[#0E1424] shadow-[0_0_22px_-6px_rgba(139,92,246,0.5)]';

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 border relative overflow-hidden ${sizeClass} ${toneClass} ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        aria-hidden="true"
      />
      {children}
    </div>
  );
}
