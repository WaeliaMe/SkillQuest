import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bot, Mic, Sparkles } from '@/src/components/ui/lucideIcons';
import { translateTriOrMulti } from '../../lib/languages';
import type { LearningLanguage } from '../../types/skillquest';

export type TeacherCharacterState =
  | 'idle'
  | 'speaking'
  | 'listening'
  | 'thinking'
  | 'explaining'
  | 'pointing'
  | 'coding'
  | 'correcting'
  | 'celebrating';

export type TeacherScaleMode = 'hero' | 'inline-medium' | 'inline-small' | 'compact' | 'hud';

interface AiTeacherCharacterProps {
  state: TeacherCharacterState;
  language?: LearningLanguage;
  calloutText?: string;
  pointingTarget?: string | null;
  compact?: boolean;
  scaleMode?: TeacherScaleMode;
  hideCalloutBubble?: boolean;
  onClick?: () => void;
}

const STATE_META: Record<
  TeacherCharacterState,
  {
    en: string;
    ar: string;
    fr: string;
    es: string;
    de: string;
    tr: string;
    accent: string;
    sprite: string;
    haloClass: string;
  }
> = {
  idle: {
    en: 'AI Teacher Ready',
    ar: 'المعلّم الذكي جاهز',
    fr: 'Professeur IA prêt',
    es: 'Profesor IA listo',
    de: 'KI-Lehrer bereit',
    tr: 'YZ Öğretmen Hazır',
    accent: '#C4B5FD',
    sprite: '/assets/robot/hero-pointing.png',
    haloClass: 'bg-[#8B5CF6]/25',
  },
  speaking: {
    en: 'Teaching Live',
    ar: 'يشرح بالصوت',
    fr: 'Explication en direct',
    es: 'Explicando en vivo',
    de: 'Live-Erklärung',
    tr: 'Canlı Anlatım',
    accent: '#B6F36A',
    sprite: '/assets/robot/hero-explaining.png',
    haloClass: 'bg-[#8B5CF6]/35',
  },
  explaining: {
    en: 'Explaining Concept',
    ar: 'يوضّح الفكرة',
    fr: 'Explique le concept',
    es: 'Explicando concepto',
    de: 'Erklärt Konzept',
    tr: 'Kavramı Açıklıyor',
    accent: '#B6F36A',
    sprite: '/assets/robot/pose-idea.png',
    haloClass: 'bg-[#38BDF8]/30',
  },
  pointing: {
    en: 'Pointing to Diagram',
    ar: 'يشير إلى المخطط',
    fr: 'Montre le schéma',
    es: 'Señalando el diagrama',
    de: 'Zeigt auf das Diagramm',
    tr: 'Şemayı Gösteriyor',
    accent: '#38BDF8',
    sprite: '/assets/robot/hero-pointing.png',
    haloClass: 'bg-[#38BDF8]/35',
  },
  coding: {
    en: 'Live Code Walkthrough',
    ar: 'يشرح الكود عملياً',
    fr: 'Démonstration de code',
    es: 'Código paso a paso',
    de: 'Live-Code-Erklärung',
    tr: 'Canlı Kod Anlatımı',
    accent: '#38BDF8',
    sprite: '/assets/robot/pose-coding.png',
    haloClass: 'bg-[#38BDF8]/35',
  },
  listening: {
    en: 'Listening to You',
    ar: 'يستمع إليك',
    fr: 'À votre écoute',
    es: 'Escuchándote',
    de: 'Hört dir zu',
    tr: 'Seni Dinliyor',
    accent: '#38BDF8',
    sprite: '/assets/robot/pose-listening.png',
    haloClass: 'bg-[#38BDF8]/30',
  },
  thinking: {
    en: 'Thinking...',
    ar: 'يفكّر ويحضّر الشرح...',
    fr: 'Réflexion...',
    es: 'Pensando...',
    de: 'Denkt nach...',
    tr: 'Düşünüyor...',
    accent: '#C4B5FD',
    sprite: '/assets/robot/pose-thinking.png',
    haloClass: 'bg-[#8B5CF6]/30',
  },
  correcting: {
    en: 'Encouraging & Guiding',
    ar: 'يشجّعك ويصحّح المسار',
    fr: 'Encourage et guide',
    es: 'Guiando y motivando',
    de: 'Führt & motiviert',
    tr: 'Yönlendiriyor',
    accent: '#FBBF24',
    sprite: '/assets/robot/pose-correcting.png',
    haloClass: 'bg-[#F59E0B]/25',
  },
  celebrating: {
    en: 'Great Mastery!',
    ar: 'أحسنت الإنجاز!',
    fr: 'Excellente maîtrise !',
    es: '¡Gran dominio!',
    de: 'Großartig gemeistert!',
    tr: 'Harika Ustalık!',
    accent: '#B6F36A',
    sprite: '/assets/robot/pose-celebrating.png',
    haloClass: 'bg-[#B6F36A]/30',
  },
};

const BUBBLE_WAVE_HEIGHTS = [5, 10, 14, 8, 16, 11, 14, 7, 12, 6];

export function AiTeacherCharacter({
  state,
  language = 'en',
  calloutText,
  pointingTarget,
  compact = false,
  scaleMode,
  hideCalloutBubble = false,
  onClick,
}: AiTeacherCharacterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const isAr = language === 'ar';
  const resolvedScale: TeacherScaleMode = compact ? 'compact' : scaleMode ?? 'hero';
  const isCompactMode = resolvedScale === 'compact';
  const isHudMode = resolvedScale === 'hud';
  const isInlineMode =
    resolvedScale === 'inline-small' || resolvedScale === 'inline-medium';
  const meta = STATE_META[state] ?? STATE_META.idle;
  const stateLabel = meta[language] ?? meta.en;

  // When actively pointing at a specific visual node during explaining/speaking, show hero pointing pose
  const spriteSrc =
    (state === 'explaining' && pointingTarget) || state === 'pointing'
      ? '/assets/robot/hero-pointing.png'
      : meta.sprite;

  const isSpeaking = state === 'speaking' || state === 'explaining' || state === 'coding';
  const isPointing = state === 'pointing' || (isSpeaking && Boolean(pointingTarget));
  const isListening = state === 'listening';
  const isThinking = state === 'thinking';
  const isCelebrating = state === 'celebrating';
  const isCorrecting = state === 'correcting';

  const bodyMotion = prefersReducedMotion
    ? undefined
    : isCelebrating
      ? { y: [0, -6, 0], scale: [1, 1.03, 1] }
      : isSpeaking || isPointing
        ? { y: [0, -3, 0], rotate: [0, 1.0, -0.5, 0] }
        : isThinking
          ? { y: [0, -2, 0], rotate: [0, -1.5, 0] }
          : isCorrecting
            ? { y: [0, -3, 0], scale: [1, 1.02, 1] }
            : { y: [0, -2, 0] };

  const bodyTransition = prefersReducedMotion
    ? undefined
    : {
        duration: isCelebrating ? 1.4 : isSpeaking ? 2.4 : 3.8,
        repeat: Infinity,
        ease: 'easeInOut' as const,
      };

  const imgBroken = Boolean(failedSrcs[spriteSrc]);

  if (isHudMode) {
    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full rounded-2xl border border-[#8B5CF6]/35 bg-[#0A0F24]/95 px-2.5 sm:px-3.5 py-1.5 flex items-center gap-2.5 sm:gap-3 shadow-[0_10px_28px_-12px_rgba(139,92,246,0.55)] select-none"
      >
        <button
          type="button"
          onClick={onClick}
          aria-label={stateLabel}
          title={translateTriOrMulti(language, {
            en: 'Ask AI Teacher',
            ar: 'اسأل المدرس الذكي',
            fr: 'Demander au Professeur IA',
            es: 'Preguntar al Profesor IA',
            de: 'KI-Lehrer fragen',
            tr: 'YZ Öğretmene Sor',
          })}
          className={`relative shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl border border-[#A78BFA]/45 bg-[#101735] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] transition-colors ${
            onClick ? 'cursor-pointer hover:border-[#B6F36A]/75' : 'cursor-default'
          }`}
        >
          <div
            aria-hidden="true"
            className={`absolute inset-1 rounded-full blur-md transition-opacity ${meta.haloClass} ${
              isSpeaking || isPointing ? 'opacity-90' : 'opacity-45'
            }`}
          />
          <motion.div
            animate={bodyMotion}
            transition={bodyTransition}
            className="relative z-10 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center"
          >
            {!imgBroken ? (
              <img
                src={spriteSrc}
                alt={stateLabel}
                referrerPolicy="no-referrer"
                onError={() => setFailedSrcs((prev) => ({ ...prev, [spriteSrc]: true }))}
                className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
              />
            ) : (
              <Bot className="w-5 h-5 text-[#B6F36A]" aria-hidden="true" />
            )}
          </motion.div>
        </button>

        {!hideCalloutBubble && (
          <div
            className={`flex-1 min-w-0 flex items-center justify-between gap-2.5 ${
              isAr ? 'text-right' : 'text-left'
            }`}
          >
            <p className="text-xs sm:text-[13px] text-[#F3F4F6] leading-snug line-clamp-2">
              {calloutText || stateLabel}
            </p>
            {(isSpeaking || isPointing || isListening) && !prefersReducedMotion && (
              <div className="shrink-0 flex items-center gap-[2.5px] h-4" aria-hidden="true">
                {[6, 12, 9, 14, 7].map((h, i) => (
                  <motion.span
                    key={i}
                    style={{ height: `${h}px` }}
                    animate={{ scaleY: [0.45, 1.15, 0.55] }}
                    transition={{ duration: 0.65, repeat: Infinity, delay: i * 0.08 }}
                    className="w-[2.5px] rounded-full bg-[#B6F36A]"
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  const wrapperSizeClass =
    resolvedScale === 'compact'
      ? 'w-20 h-20'
      : resolvedScale === 'inline-small'
        ? 'w-[68px] sm:w-[96px] h-[72px] sm:h-[100px]'
        : resolvedScale === 'inline-medium'
          ? 'w-[86px] sm:w-[122px] h-[90px] sm:h-[128px]'
          : 'w-full max-w-[260px] min-h-[230px] sm:min-h-[260px]';

  const spriteSizeClass =
    resolvedScale === 'compact'
      ? 'w-[72px] h-[72px]'
      : resolvedScale === 'inline-small'
        ? 'w-[64px] sm:w-[92px] h-[68px] sm:h-[96px]'
        : resolvedScale === 'inline-medium'
          ? 'w-[82px] sm:w-[118px] h-[86px] sm:h-[122px]'
          : 'w-[215px] sm:w-[245px] h-[220px] sm:h-[250px]';

  return (
    <div
      className={`relative flex flex-col items-center select-none transition-all duration-300 ${
        isCompactMode || isInlineMode ? 'w-auto' : 'w-full justify-between gap-2'
      }`}
    >
      {/* Floating Glowing Speech Bubble above Robot Shoulder */}
      {!isCompactMode && !hideCalloutBubble && calloutText && (
        <motion.div
          dir={isAr ? 'rtl' : 'ltr'}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22 }}
          className={`relative z-20 rounded-2xl border border-[#A78BFA]/60 bg-gradient-to-br from-[#2B1B5E]/92 via-[#1A1642]/95 to-[#121636]/95 px-3 py-2 text-xs text-[#F3F4F6] shadow-[0_14px_34px_-10px_rgba(139,92,246,0.75)] backdrop-blur-md ${
            isInlineMode ? 'max-w-[210px] sm:max-w-[255px] mb-1.5' : 'w-full max-w-[270px]'
          } ${isAr ? 'text-right' : 'text-left'}`}
        >
          <div className="flex items-center justify-between gap-2 mb-0.5 text-[10px] font-semibold text-[#C4B5FD]">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#B6F36A] shrink-0" aria-hidden="true" />
              <span>{stateLabel}</span>
            </span>
          </div>
          <p
            className={`leading-snug text-[#F3F4F6] ${
              isInlineMode ? 'text-[11px] sm:text-xs line-clamp-2 sm:line-clamp-3' : 'text-[12px] line-clamp-3'
            }`}
          >
            {calloutText}
          </p>

          {/* Animated Mini SVG Audio Waveform inside speech bubble when active */}
          {(isSpeaking || isPointing || isListening) && (
            <div className="mt-1.5 flex items-center justify-center" aria-hidden="true">
              <svg width="74" height="16" viewBox="0 0 74 16" className="overflow-visible">
                {BUBBLE_WAVE_HEIGHTS.map((h, i) => {
                  const x = 6 + i * 7;
                  const y = (16 - h) / 2;
                  return (
                    <motion.rect
                      key={i}
                      x={x}
                      y={y}
                      width="2.5"
                      height={h}
                      rx="1.25"
                      fill={i % 2 === 0 ? '#38BDF8' : '#C4B5FD'}
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : {
                              scaleY: [0.55, 1.15, 0.65, 1],
                            }
                      }
                      style={{ transformOrigin: `${x + 1.25}px 8px` }}
                      transition={{
                        duration: 0.75,
                        repeat: Infinity,
                        delay: i * 0.06,
                        ease: 'easeInOut',
                      }}
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* Subtle Bubble Tail aligned to language reading direction */}
          <span
            aria-hidden="true"
            className={`absolute -bottom-1.5 w-3 h-3 rotate-45 border-b border-[#A78BFA]/60 bg-[#141539] ${
              isAr ? 'right-8 border-l' : 'left-8 border-r'
            }`}
          />
        </motion.div>
      )}

      {/* Robot Teacher Stage */}
      <button
        type="button"
        onClick={onClick}
        aria-label={stateLabel}
        className={`group relative flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] rounded-3xl transition-all duration-300 ${wrapperSizeClass} ${
          onClick ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {/* Ambient Violet / State Halo */}
        <div
          aria-hidden="true"
          className={`absolute inset-3 rounded-full blur-2xl transition-all duration-300 ${meta.haloClass} ${
            isSpeaking || isCelebrating || isPointing ? 'opacity-95 scale-105' : 'opacity-75'
          }`}
        />

        {/* Orbital Energy Ring behind Robot */}
        {!isCompactMode && !isInlineMode && (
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
            className="pointer-events-none absolute inset-4 rounded-full border-2 border-[#38BDF8]/65"
            animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.7, 0.15, 0.7] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}

        {/* Extracted Transparent 3D Robot Sprite with Motion */}
        <motion.div
          animate={bodyMotion}
          transition={bodyTransition}
          className={`relative z-10 flex items-center justify-center transition-all duration-300 ${spriteSizeClass}`}
        >
          <AnimatePresence mode="wait">
            {!imgBroken ? (
              <motion.img
                key={spriteSrc}
                src={spriteSrc}
                alt={translateTriOrMulti(language, {
                  en: `SkillQuest AI Robot Teacher - ${meta.en}`,
                  ar: `المدرّس الذكي - ${meta.ar}`,
                  fr: `Professeur IA SkillQuest - ${meta.fr}`,
                  es: `Profesor IA SkillQuest - ${meta.es}`,
                  de: `SkillQuest KI-Lehrer - ${meta.de}`,
                  tr: `SkillQuest YZ Öğretmen - ${meta.tr}`,
                })}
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
                <Bot className="w-10 h-10 text-[#B6F36A]" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-[#DDD6FE]">SkillQuest AI</span>
              </div>
            )}
          </AnimatePresence>

          {/* Animated Directional Pointer Beacon toward the Central Whiteboard */}
          {!isCompactMode && (isPointing || isSpeaking) && !prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -end-2 top-[44%] flex items-center gap-1 rtl:rotate-180"
              animate={{ x: [0, 7, 0], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#B6F36A] shadow-[0_0_12px_#B6F36A]" />
              <span className="w-5 h-0.5 rounded-full bg-gradient-to-r from-[#B6F36A] to-[#38BDF8]" />
            </motion.div>
          )}
        </motion.div>

        {/* Active State + Pointed Concept Indicator */}
        {!isCompactMode && !isInlineMode && (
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
              <span>{stateLabel}</span>
            </div>

            {pointingTarget && (
              <p
                dir={isAr ? 'rtl' : 'ltr'}
                className="max-w-[230px] truncate text-[11px] font-medium text-[#B6F36A]"
              >
                {translateTriOrMulti(language, {
                  en: `Pointing to: ${pointingTarget}`,
                  ar: `يشير الآن: ${pointingTarget}`,
                  fr: `Désigne : ${pointingTarget}`,
                  es: `Señalando: ${pointingTarget}`,
                  de: `Zeigt auf: ${pointingTarget}`,
                  tr: `Gösteriyor: ${pointingTarget}`,
                })}
              </p>
            )}
          </div>
        )}
      </button>
    </div>
  );
}
