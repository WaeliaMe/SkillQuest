import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bot, Mic, Sparkles } from 'lucide-react';
import type { LearningLanguage } from '../../types/skillquest';

export type TeacherCharacterState =
  | 'idle'
  | 'speaking'
  | 'listening'
  | 'thinking'
  | 'explaining'
  | 'pointing'
  | 'correcting'
  | 'celebrating';

interface AiTeacherCharacterProps {
  state: TeacherCharacterState;
  language?: LearningLanguage;
  calloutText?: string;
  pointingTarget?: string | null;
  compact?: boolean;
  onClick?: () => void;
}

const STATE_META: Record<
  TeacherCharacterState,
  {
    en: string;
    ar: string;
    accent: string;
    sprite: string;
    haloClass: string;
  }
> = {
  idle: {
    en: 'AI Teacher Ready',
    ar: 'المعلّم الذكي جاهز',
    accent: '#C4B5FD',
    sprite: '/assets/robot/hero-pointing.png',
    haloClass: 'bg-[#8B5CF6]/25',
  },
  speaking: {
    en: 'Teaching Live',
    ar: 'يشرح بالصوت',
    accent: '#B6F36A',
    sprite: '/assets/robot/hero-explaining.png',
    haloClass: 'bg-[#8B5CF6]/35',
  },
  explaining: {
    en: 'Explaining Concept',
    ar: 'يوضّح الفكرة',
    accent: '#B6F36A',
    sprite: '/assets/robot/pose-idea.png',
    haloClass: 'bg-[#38BDF8]/30',
  },
  pointing: {
    en: 'Pointing to Diagram',
    ar: 'يشير إلى المخطط',
    accent: '#38BDF8',
    sprite: '/assets/robot/hero-pointing.png',
    haloClass: 'bg-[#38BDF8]/35',
  },
  listening: {
    en: 'Listening to You',
    ar: 'يستمع إليك',
    accent: '#38BDF8',
    sprite: '/assets/robot/pose-reading.png',
    haloClass: 'bg-[#38BDF8]/30',
  },
  thinking: {
    en: 'Thinking...',
    ar: 'يفكّر ويحضّر الشرح...',
    accent: '#C4B5FD',
    sprite: '/assets/robot/pose-thinking.png',
    haloClass: 'bg-[#8B5CF6]/30',
  },
  correcting: {
    en: 'Encouraging & Guiding',
    ar: 'يشجّعك ويصحّح المسار',
    accent: '#FBBF24',
    sprite: '/assets/robot/pose-correcting.png',
    haloClass: 'bg-[#F59E0B]/25',
  },
  celebrating: {
    en: 'Great Mastery!',
    ar: 'أحسنت الإنجاز!',
    accent: '#B6F36A',
    sprite: '/assets/robot/pose-celebrating.png',
    haloClass: 'bg-[#B6F36A]/30',
  },
};

export function AiTeacherCharacter({
  state,
  language = 'en',
  calloutText,
  pointingTarget,
  compact = false,
  onClick,
}: AiTeacherCharacterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const isAr = language === 'ar';
  const meta = STATE_META[state] ?? STATE_META.idle;

  // When actively pointing at a specific visual node during explaining/speaking, show hero pointing pose
  const spriteSrc =
    (state === 'explaining' && pointingTarget) || state === 'pointing'
      ? '/assets/robot/hero-pointing.png'
      : meta.sprite;

  const isSpeaking = state === 'speaking' || state === 'explaining';
  const isPointing = state === 'pointing' || (isSpeaking && Boolean(pointingTarget));
  const isListening = state === 'listening';
  const isThinking = state === 'thinking';
  const isCelebrating = state === 'celebrating';
  const isCorrecting = state === 'correcting';

  const bodyMotion = prefersReducedMotion
    ? undefined
    : isCelebrating
      ? { y: [0, -10, 0], scale: [1, 1.03, 1] }
      : isSpeaking || isPointing
        ? { y: [0, -6, 0], rotate: [0, 1.4, -0.8, 0] }
        : isThinking
          ? { y: [0, -4, 0], rotate: [0, -2, 0] }
          : isCorrecting
            ? { y: [0, -4, 0], scale: [1, 1.02, 1] }
            : { y: [0, -4, 0] };

  const bodyTransition = prefersReducedMotion
    ? undefined
    : {
        duration: isCelebrating ? 1.4 : isSpeaking ? 2.6 : 4,
        repeat: Infinity,
        ease: 'easeInOut' as const,
      };

  const imgBroken = Boolean(failedSrcs[spriteSrc]);

  return (
    <div
      className={`relative flex flex-col items-center select-none ${
        compact ? 'w-full' : 'w-full justify-between gap-2'
      }`}
    >
      {/* Floating Speech Callout Bubble above Robot Shoulder */}
      {!compact && calloutText && (
        <motion.div
          dir={isAr ? 'rtl' : 'ltr'}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22 }}
          className={`relative z-20 w-full max-w-[270px] rounded-2xl border border-[#8B5CF6]/55 bg-[#121736]/95 px-3.5 py-2.5 text-xs text-[#F3F4F6] shadow-[0_14px_32px_-10px_rgba(139,92,246,0.65)] backdrop-blur-md ${
            isAr ? 'text-right' : 'text-left'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1 text-[10px] font-semibold text-[#C4B5FD]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#B6F36A] shrink-0" aria-hidden="true" />
              <span>{isAr ? meta.ar : meta.en}</span>
            </span>
          </div>
          <p className="leading-snug text-[12px] text-[#E5E7EB] line-clamp-3">{calloutText}</p>
        </motion.div>
      )}

      {/* Robot Teacher Stage */}
      <button
        type="button"
        onClick={onClick}
        aria-label={isAr ? meta.ar : meta.en}
        className={`group relative flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] rounded-3xl ${
          compact ? 'w-24 h-24' : 'w-full max-w-[270px] min-h-[240px] sm:min-h-[270px]'
        } ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
      >
        {/* Ambient Violet / State Halo */}
        <div
          aria-hidden="true"
          className={`absolute inset-3 rounded-full blur-2xl transition-all duration-300 ${meta.haloClass} ${
            isSpeaking || isCelebrating || isPointing ? 'opacity-95 scale-105' : 'opacity-75'
          }`}
        />

        {/* Orbital Energy Ring behind Robot */}
        {!compact && (
          <svg
            aria-hidden="true"
            viewBox="0 0 260 260"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
          >
            <defs>
              <linearGradient id="robotOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#B6F36A" stopOpacity="0.85" />
              </linearGradient>
            </defs>
            <motion.ellipse
              cx="130"
              cy="176"
              rx="108"
              ry="32"
              fill="none"
              stroke="url(#robotOrbitGrad)"
              strokeWidth="2"
              strokeDasharray="10 8"
              transform="rotate(-8 130 176)"
              animate={prefersReducedMotion ? undefined : { strokeDashoffset: [0, -72] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
            />
          </svg>
        )}

        {/* Listening Soundwave Halo */}
        {isListening && !prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 rounded-full border-2 border-[#38BDF8]/65"
            animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.7, 0.15, 0.7] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}

        {/* Extracted Transparent 3D Robot Sprite with Motion */}
        <motion.div
          animate={bodyMotion}
          transition={bodyTransition}
          className={`relative z-10 flex items-center justify-center ${
            compact ? 'w-20 h-20' : 'w-[225px] sm:w-[250px] h-[230px] sm:h-[255px]'
          }`}
        >
          <AnimatePresence mode="wait">
            {!imgBroken ? (
              <motion.img
                key={spriteSrc}
                src={spriteSrc}
                alt={isAr ? `المدرّس الذكي - ${meta.ar}` : `SkillQuest AI Robot Teacher - ${meta.en}`}
                referrerPolicy="no-referrer"
                onError={() => setFailedSrcs((prev) => ({ ...prev, [spriteSrc]: true }))}
                initial={prefersReducedMotion ? false : { opacity: 0.35, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0.35, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full object-contain drop-shadow-[0_18px_32px_rgba(10,12,32,0.85)]"
              />
            ) : (
              <div className="w-full h-full rounded-full border border-[#8B5CF6]/45 bg-gradient-to-br from-[#231B54] to-[#0E132B] flex flex-col items-center justify-center gap-2 p-4">
                <Bot className="w-12 h-12 text-[#B6F36A]" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-[#DDD6FE]">SkillQuest AI</span>
              </div>
            )}
          </AnimatePresence>

          {/* Animated Directional Pointer Beacon toward the Central Whiteboard */}
          {!compact && (isPointing || isSpeaking) && !prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 top-[44%] flex items-center gap-1"
              animate={{ x: [0, 7, 0], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#B6F36A] shadow-[0_0_12px_#B6F36A]" />
              <span className="w-5 h-0.5 rounded-full bg-gradient-to-r from-[#B6F36A] to-[#38BDF8]" />
            </motion.div>
          )}
        </motion.div>

        {/* Active State + Pointed Concept Indicator */}
        {!compact && (
          <div className="relative z-10 mt-1 flex flex-col items-center gap-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E5E7EB]">
              {isListening && (
                <Mic className="w-3 h-3 text-[#38BDF8] animate-pulse" aria-hidden="true" />
              )}
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: meta.accent }}
                aria-hidden="true"
              />
              <span>{isAr ? meta.ar : meta.en}</span>
            </div>

            {pointingTarget && (
              <p
                dir={isAr ? 'rtl' : 'ltr'}
                className="max-w-[230px] truncate text-[11px] font-medium text-[#B6F36A]"
              >
                {isAr ? `يشير الآن: ${pointingTarget}` : `Pointing to: ${pointingTarget}`}
              </p>
            )}
          </div>
        )}
      </button>
    </div>
  );
}
