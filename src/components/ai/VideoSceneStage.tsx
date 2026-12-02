import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, Loader2 } from 'lucide-react';
import { aiTutorService } from '../../services/aiTutorService';
import type {
  LearningBoardData,
  LearningLanguage,
  VideoLessonScene,
} from '../../types/skillquest';
import { InteractiveLearningBoard } from './InteractiveLearningBoard';
import { pickContextualDiagramSchematic, UiKitIcon } from './UiKitIcon';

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

function renderTitleWithKeywordHighlight(title: string, keyword?: string) {
  if (!keyword) return title;
  const idx = title.toLowerCase().indexOf(keyword.toLowerCase());
  if (idx < 0) return title;

  const before = title.slice(0, idx);
  const match = title.slice(idx, idx + keyword.length);
  const after = title.slice(idx + keyword.length);

  return (
    <>
      {before}
      <span className="inline-block rounded-xl border border-[#A855F7]/65 bg-[#6D28D9]/45 px-2.5 py-0.5 text-[#F3F4F6] mx-1">
        {match}
      </span>
      {after}
    </>
  );
}

export function VideoSceneStage({
  scenes,
  activeSceneIndex,
  lessonTitle,
  onSelectScene,
  board,
  isLiveAiBoard,
  language,
  categoryId,
  playbackRatio,
  isPlaying,
  revealedCount,
  activeElementIndex,
  totalVisualSteps,
  revealAll,
  onToggleRevealAll,
  activeInspectLabel,
  onInspectElement,
  onPracticePrompt,
}: VideoSceneStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const dir = isAr ? 'rtl' : 'ltr';
  const tr = (en: string, ar: string, fr: string) => (isAr ? ar : isFr ? fr : en);

  // Detect portrait mobile vs landscape desktop so Gemini generates tall mobile slides or wide desktop slides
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

  // Track navigation direction for smooth presentation slide transitions
  const prevIdxRef = useRef<number>(safeIdx);
  const slideDir = safeIdx >= prevIdxRef.current ? 1 : -1;
  useEffect(() => {
    prevIdxRef.current = safeIdx;
  }, [safeIdx]);

  // Automatic Gemini educational presentation slide generation per scene + orientation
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
    const langLabel = isAr ? 'Arabic' : isFr ? 'French' : 'English';
    const highlightsSummary = (scene.highlights ?? []).slice(0, 3).join(' | ');
    const baseConcept = scene.imagePrompt || `${scene.title}: ${scene.takeaway || scene.narration}`;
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

  const requestSlideForScene = async (scene: VideoLessonScene, idx: number) => {
    const key = makeCacheKey(scene, idx);
    if (inFlightKeysRef.current.has(key) || sceneImages[key]) return;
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

  // Auto-generate current presentation slide & prefetch next slide silently
  useEffect(() => {
    if (!activeScene) return;
    const key = makeCacheKey(activeScene, safeIdx);
    if (!sceneImages[key]) {
      void requestSlideForScene(activeScene, safeIdx);
    }
    const nextIdx = safeIdx + 1;
    const nextScene = scenes[nextIdx];
    if (nextScene) {
      const nextKey = makeCacheKey(nextScene, nextIdx);
      if (!sceneImages[nextKey]) {
        void requestSlideForScene(nextScene, nextIdx);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScene?.id, language, safeIdx, targetAspectRatio]);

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

  const sceneHighlights = useMemo(
    () => activeScene?.highlights ?? [],
    [activeScene?.highlights]
  );
  const visibleHighlightsCount = useMemo(() => {
    if (sceneHighlights.length === 0) return 0;
    if (!isPlaying && playbackRatio <= 0) return sceneHighlights.length;
    if (playbackRatio >= 0.92) return sceneHighlights.length;
    return Math.max(1, Math.ceil(playbackRatio * sceneHighlights.length));
  }, [isPlaying, playbackRatio, sceneHighlights.length]);

  const effectiveBoard: LearningBoardData = useMemo(() => {
    if (!activeScene?.analogyBlocks || activeScene.analogyBlocks.length === 0) {
      return board;
    }
    return {
      ...board,
      analogyBlocks: activeScene.analogyBlocks,
    };
  }, [activeScene?.analogyBlocks, board]);

  if (!activeScene) return null;

  const sceneCacheKey = makeCacheKey(activeScene, safeIdx);
  const currentImageState = sceneImages[sceneCacheKey];
  const hasGeneratedSlide =
    typeof currentImageState === 'object' && Boolean(currentImageState?.dataUrl);
  const isImageLoading = currentImageState === 'loading';

  const schematicName = pickContextualDiagramSchematic(effectiveBoard.type, categoryId);
  const hasRichBoardData = Boolean(
    effectiveBoard.analogyBlocks?.length ||
      effectiveBoard.codeExample?.code ||
      effectiveBoard.pieData?.slices?.length ||
      effectiveBoard.chartData?.items?.length ||
      effectiveBoard.diagramNodes?.length ||
      effectiveBoard.conceptMap?.branches?.length ||
      effectiveBoard.decisionFlow ||
      effectiveBoard.comparison?.rows?.length ||
      effectiveBoard.architectureLayers?.length
  );

  const slideOffset = isAr ? -slideDir * 36 : slideDir * 36;

  return (
    <div
      dir={dir}
      className="relative flex-1 min-h-0 w-full h-full flex items-center justify-center overflow-hidden rounded-2xl border border-[#38BDF8]/25 bg-[#070B19] shadow-[0_24px_64px_-20px_rgba(56,189,248,0.28)]"
    >
      {/* Presentation Slide Deck Transition Surface — 100% Unobstructed Canvas */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${activeScene.id}-${targetAspectRatio}-${hasGeneratedSlide ? 'slide' : 'preview'}`}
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
            /* Immediate Presentation Preview inside the exact same full-stage frame while Gemini renders slide */
            <div className="w-full h-full overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-between gap-4 bg-gradient-to-br from-[#0B1126] via-[#080C1B] to-[#0E1330]">
              {/* Integrated Slide Header (inside slide canvas, never outside) */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div className="space-y-1.5 min-w-0">
                  <span className="inline-block font-mono-num text-[11px] font-bold text-[#38BDF8]">
                    {tr(
                      `Scene ${safeIdx + 1} / ${scenes.length}`,
                      `المشهد ${safeIdx + 1} من ${scenes.length}`,
                      `Scène ${safeIdx + 1} / ${scenes.length}`
                    )}
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#F8FAFC] leading-snug">
                    {renderTitleWithKeywordHighlight(activeScene.title, activeScene.keyword)}
                  </h2>
                </div>

                {isImageLoading && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/45 bg-[#0F1733]/90 px-3 py-1.5 text-xs font-medium text-[#DDD6FE] shrink-0">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B6F36A]" aria-hidden="true" />
                    <span>
                      {tr(
                        'Preparing Gemini slide...',
                        'جاري تصميم الشريحة عبر Gemini...',
                        'Préparation de la diapositive...'
                      )}
                    </span>
                  </div>
                )}
              </div>

              {/* Central Presentation Visual Body */}
              <div className="flex-1 flex flex-col justify-center">
                {hasRichBoardData ? (
                  <InteractiveLearningBoard
                    board={effectiveBoard}
                    isLiveAiBoard={isLiveAiBoard}
                    language={language}
                    categoryId={categoryId}
                    embedded={true}
                    activeInspectLabel={activeInspectLabel}
                    isAnimatingFlow={isPlaying}
                    revealedCount={revealedCount}
                    activeElementIndex={activeElementIndex}
                    totalVisualSteps={totalVisualSteps}
                    revealAll={revealAll}
                    onToggleRevealAll={onToggleRevealAll}
                    onInspectElement={onInspectElement}
                    onPracticePrompt={onPracticePrompt}
                  />
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#060916]/85 p-6">
                      <UiKitIcon
                        name={schematicName}
                        size="auto"
                        glow="cyan"
                        className="max-h-[190px] w-auto"
                      />
                      <span className="text-xs font-mono-num text-[#C4B5FD]">
                        {activeScene.keyword}
                      </span>
                    </div>

                    <div className="lg:col-span-7 space-y-3">
                      <p className="text-sm sm:text-base text-[#E5E7EB] leading-relaxed">
                        {activeScene.narration}
                      </p>
                      {sceneHighlights.length > 0 && (
                        <div className="space-y-2">
                          {sceneHighlights.map((item, idx) => {
                            const visible = idx < visibleHighlightsCount;
                            return (
                              <div
                                key={idx}
                                className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm flex items-start gap-2.5 ${
                                  visible
                                    ? 'border-[#38BDF8]/40 bg-[#0F1B36]/85 text-[#F3F4F6]'
                                    : 'border-white/5 bg-[#080C1B]/60 text-[#9CA3AF]'
                                }`}
                              >
                                <CheckCircle2
                                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                                    visible ? 'text-[#B6F36A]' : 'text-[#4B5563]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Integrated Slide Takeaway Strip */}
              {(activeScene.takeaway || effectiveBoard.inShort) && (
                <div className="rounded-xl border border-[#38BDF8]/30 bg-[#0A1834]/85 px-4 py-2.5 flex items-center gap-2.5">
                  <Lightbulb className="w-4 h-4 text-[#FACC15] shrink-0" aria-hidden="true" />
                  <p className="text-xs sm:text-sm text-[#F3F4F6] leading-snug">
                    <span className="font-bold text-[#B6F36A] me-1.5">
                      {tr('In short:', 'الخلاصة:', 'En bref :')}
                    </span>
                    <span>{activeScene.takeaway || effectiveBoard.inShort}</span>
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Subtle Presentation Edge Navigation Chevrons */}
      {safeIdx > 0 && (
        <button
          type="button"
          onClick={() => onSelectScene(safeIdx - 1)}
          aria-label={tr('Previous slide', 'الشريحة السابقة', 'Diapositive précédente')}
          className="absolute start-2 sm:start-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/15 bg-[#0A0F24]/75 hover:bg-[#161E42] hover:border-[#38BDF8]/60 text-[#E5E7EB] flex items-center justify-center backdrop-blur-md transition-all opacity-75 hover:opacity-100"
        >
          <ChevronLeft className={`w-5 h-5 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}

      {safeIdx < scenes.length - 1 && (
        <button
          type="button"
          onClick={() => onSelectScene(safeIdx + 1)}
          aria-label={tr('Next slide', 'الشريحة التالية', 'Diapositive suivante')}
          className="absolute end-2 sm:end-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/15 bg-[#0A0F24]/75 hover:bg-[#161E42] hover:border-[#B6F36A]/65 text-[#E5E7EB] flex items-center justify-center backdrop-blur-md transition-all opacity-75 hover:opacity-100"
        >
          <ChevronRight className={`w-5 h-5 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
