import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Loader2, RotateCcw } from 'lucide-react';
import { getLanguageMeta, translateTriOrMulti } from '../../lib/languages';
import { aiTutorService } from '../../services/aiTutorService';
import type {
  LearningBoardData,
  LearningLanguage,
  VideoLessonScene,
} from '../../types/skillquest';

interface VideoSceneStageProps {
  scenes: VideoLessonScene[];
  activeSceneIndex: number;
  lessonTitle?: string;
  onSelectScene: (index: number) => void;
  board: LearningBoardData;
  isLiveAiBoard: boolean;
  language: LearningLanguage;
  categoryId?: string;
  playbackRatio: number;
  isPlaying: boolean;
  revealedCount: number;
  activeElementIndex: number;
  totalVisualSteps: number;
  revealAll: boolean;
  onToggleRevealAll: () => void;
  activeInspectLabel: string | null;
  onInspectElement: (label: string, detail?: string) => void;
  onPracticePrompt: (prompt: string) => void;
}

export function VideoSceneStage({
  scenes,
  activeSceneIndex,
  lessonTitle,
  onSelectScene,
  language,
}: VideoSceneStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const langMeta = getLanguageMeta(language);
  const isAr = langMeta.rtl;
  const dir = isAr ? 'rtl' : 'ltr';

  // Detect portrait mobile vs landscape desktop so slides match device orientation
  const [isPortraitMobile, setIsPortraitMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 900 && window.innerHeight > window.innerWidth;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const check = () => {
      setIsPortraitMobile(window.innerWidth < 900 && window.innerHeight > window.innerWidth);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const targetAspectRatio: '9:16' | '16:9' = isPortraitMobile ? '9:16' : '16:9';

  const safeIdx = Math.max(0, Math.min(scenes.length - 1, activeSceneIndex));
  const activeScene = scenes[safeIdx];

  const prevIdxRef = useRef<number>(safeIdx);
  const slideDir = safeIdx >= prevIdxRef.current ? 1 : -1;
  useEffect(() => {
    prevIdxRef.current = safeIdx;
  }, [safeIdx]);

  const [sceneImages, setSceneImages] = useState<
    Record<
      string,
      { dataUrl: string; model: string; provider?: 'gemini' | 'openai' } | 'loading' | 'unavailable'
    >
  >({});
  const inFlightKeysRef = useRef<Set<string>>(new Set());

  const makeCacheKey = (scene: VideoLessonScene, idx: number) =>
    `${scene.id}::${idx + 1}/${scenes.length}::${language}::${targetAspectRatio}::${scene.title}::${scene.imagePrompt ?? ''}`;

  const buildPresentationPrompt = (scene: VideoLessonScene, idx: number) => {
    const langLabel = langMeta.englishName;
    const highlightsSummary = (scene.highlights ?? []).slice(0, 3).join(' | ');
    const baseConcept =
      scene.imagePrompt || `${scene.title}: ${scene.takeaway || scene.narration}`;
    return [
      `Educational presentation slide (${scene.visualKind}) in ${langLabel}.`,
      `Slide ${idx + 1} of ${scenes.length}: ${scene.title}.`,
      `Core concept to teach visually: ${baseConcept}.`,
      scene.takeaway ? `Key takeaway: ${scene.takeaway}.` : '',
      highlightsSummary ? `Supporting bullet points: ${highlightsSummary}.` : '',
      `Include clear diagrams, flow arrows, icons, and a supporting mini-illustration if it helps learners grasp the concept faster.`,
    ]
      .filter(Boolean)
      .join(' ')
      .slice(0, 1800);
  };

  const requestSlideForScene = async (
    scene: VideoLessonScene,
    idx: number,
    forceRetry = false
  ) => {
    const key = makeCacheKey(scene, idx);
    if (inFlightKeysRef.current.has(key)) return;
    if (!forceRetry && sceneImages[key]) return;
    inFlightKeysRef.current.add(key);

    setSceneImages((prev) => ({ ...prev, [key]: 'loading' }));
    try {
      const res = await aiTutorService.requestSceneImage({
        prompt: buildPresentationPrompt(scene, idx),
        quality: 'hd',
        providerPreference: 'gemini',
        aspectRatio: targetAspectRatio,
        useSearchGrounding: false,
        sceneNumber: idx + 1,
        totalScenes: scenes.length,
        lessonTitle,
        language,
      });
      setSceneImages((prev) => ({
        ...prev,
        [key]: { dataUrl: res.dataUrl, model: res.model, provider: res.provider },
      }));
    } catch {
      setSceneImages((prev) => ({ ...prev, [key]: 'unavailable' }));
    } finally {
      inFlightKeysRef.current.delete(key);
    }
  };

  // Silently generate current slide and prefetch upcoming scenes cleanly
  useEffect(() => {
    if (!activeScene) return;
    const orderedIndices = [
      safeIdx,
      ...scenes.map((_, i) => i).filter((i) => i !== safeIdx),
    ];
    for (const idx of orderedIndices) {
      const scene = scenes[idx];
      if (!scene) continue;
      const key = makeCacheKey(scene, idx);
      if (!sceneImages[key]) {
        void requestSlideForScene(scene, idx);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScene?.id, language, safeIdx, scenes.length, targetAspectRatio]);

  // Keyboard arrow navigation between presentation slides
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') {
        const target = isAr ? safeIdx - 1 : safeIdx + 1;
        if (target >= 0 && target < scenes.length) onSelectScene(target);
      } else if (e.key === 'ArrowLeft') {
        const target = isAr ? safeIdx + 1 : safeIdx - 1;
        if (target >= 0 && target < scenes.length) onSelectScene(target);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAr, onSelectScene, safeIdx, scenes.length]);

  if (!activeScene) return null;

  const sceneCacheKey = makeCacheKey(activeScene, safeIdx);
  const currentImageState = sceneImages[sceneCacheKey];
  const hasGeneratedSlide =
    typeof currentImageState === 'object' && Boolean(currentImageState?.dataUrl);
  const isUnavailable = currentImageState === 'unavailable';

  const slideOffset = isAr ? -slideDir * 36 : slideDir * 36;

  return (
    <div
      dir={dir}
      className="relative flex-1 min-h-0 w-full h-full flex items-center justify-center overflow-hidden rounded-2xl border border-[#38BDF8]/25 bg-[#070B19] shadow-[0_24px_64px_-20px_rgba(56,189,248,0.28)]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${activeScene.id}-${targetAspectRatio}-${hasGeneratedSlide ? 'slide' : 'shimmer'}`}
          initial={prefersReducedMotion ? false : { opacity: 0, x: slideOffset, scale: 0.99 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: -slideOffset, scale: 0.99 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full flex items-center justify-center"
        >
          {hasGeneratedSlide && typeof currentImageState === 'object' ? (
            <img
              src={currentImageState.dataUrl}
              alt={activeScene.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-[#070B19] select-none"
            />
          ) : (
            /* Silent Shimmer Skeleton — zero fallback board flash, zero AI provider branding */
            <div className="w-full h-full flex flex-col justify-between p-6 sm:p-10 bg-gradient-to-br from-[#0B1126] via-[#080C1B] to-[#0E1330]">
              <div className="flex items-center justify-between gap-3">
                <div className="h-7 w-28 rounded-full bg-white/10 animate-pulse" />
                <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/35 bg-[#0F1733]/90 px-3 py-1.5 text-xs font-medium text-[#DDD6FE]">
                  <Loader2
                    className={`w-3.5 h-3.5 text-[#B6F36A] ${isUnavailable ? '' : 'animate-spin'}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isUnavailable
                      ? translateTriOrMulti(language, {
                          en: 'Slide unavailable',
                          ar: 'تعذّر تحميل الشريحة',
                          fr: 'Diapositive indisponible',
                          es: 'Diapositiva no disponible',
                          de: 'Folie nicht verfügbar',
                          tr: 'Slayt yüklenemedi',
                        })
                      : translateTriOrMulti(language, {
                          en: 'Preparing presentation slide...',
                          ar: 'جاري تجهيز شريحة العرض...',
                          fr: 'Préparation de la diapositive...',
                          es: 'Preparando la diapositiva...',
                          de: 'Folie wird vorbereitet...',
                          tr: 'Sunum slaydı hazırlanıyor...',
                        })}
                  </span>
                </div>
              </div>

              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 my-6 items-stretch">
                <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D1430]/75 animate-pulse flex items-center justify-center p-6">
                  {isUnavailable ? (
                    <button
                      type="button"
                      onClick={() => void requestSlideForScene(activeScene, safeIdx, true)}
                      className="min-h-[42px] px-4 py-2 rounded-full border border-[#B6F36A]/55 bg-[#B6F36A]/15 text-xs font-bold text-[#B6F36A] inline-flex items-center gap-2 hover:bg-[#B6F36A]/25"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {translateTriOrMulti(language, {
                          en: 'Retry Slide',
                          ar: 'إعادة تحميل الشريحة',
                          fr: 'Réessayer',
                          es: 'Reintentar',
                          de: 'Erneut laden',
                          tr: 'Tekrar Dene',
                        })}
                      </span>
                    </button>
                  ) : (
                    <div className="w-full max-w-md space-y-4">
                      <div className="h-6 w-3/4 mx-auto rounded-lg bg-white/10" />
                      <div className="h-32 w-full rounded-2xl bg-[#38BDF8]/10 border border-[#38BDF8]/20" />
                      <div className="h-4 w-2/3 mx-auto rounded bg-white/10" />
                    </div>
                  )}
                </div>
                <div className="hidden lg:flex lg:col-span-5 flex-col gap-4">
                  <div className="flex-1 rounded-2xl border border-white/10 bg-[#10183A]/75 animate-pulse" />
                  <div className="flex-1 rounded-2xl border border-white/10 bg-[#14173D]/75 animate-pulse" />
                  <div className="flex-1 rounded-2xl border border-white/10 bg-[#0F2127]/75 animate-pulse" />
                </div>
              </div>

              <div className="h-10 w-full rounded-xl bg-white/5 animate-pulse" />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Subtle Presentation Edge Navigation Chevrons */}
      {safeIdx > 0 && (
        <button
          type="button"
          onClick={() => onSelectScene(safeIdx - 1)}
          aria-label={translateTriOrMulti(language, {
            en: 'Previous slide',
            ar: 'الشريحة السابقة',
            fr: 'Diapositive précédente',
            es: 'Diapositiva anterior',
            de: 'Vorherige Folie',
            tr: 'Önceki slayt',
          })}
          className="absolute start-2 sm:start-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/15 bg-[#0A0F24]/75 hover:bg-[#161E42] hover:border-[#38BDF8]/60 text-[#E5E7EB] flex items-center justify-center backdrop-blur-md transition-all opacity-75 hover:opacity-100"
        >
          <ChevronLeft className={`w-5 h-5 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}

      {safeIdx < scenes.length - 1 && (
        <button
          type="button"
          onClick={() => onSelectScene(safeIdx + 1)}
          aria-label={translateTriOrMulti(language, {
            en: 'Next slide',
            ar: 'الشريحة التالية',
            fr: 'Diapositive suivante',
            es: 'Siguiente diapositiva',
            de: 'Nächste Folie',
            tr: 'Sonraki slayt',
          })}
          className="absolute end-2 sm:end-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/15 bg-[#0A0F24]/75 hover:bg-[#161E42] hover:border-[#B6F36A]/65 text-[#E5E7EB] flex items-center justify-center backdrop-blur-md transition-all opacity-75 hover:opacity-100"
        >
          <ChevronRight className={`w-5 h-5 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
