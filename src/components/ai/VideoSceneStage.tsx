import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { aiTutorService } from '../../services/aiTutorService';
import type {
  ImageProviderChoice,
  ImageQualityMode,
  LearningBoardData,
  LearningLanguage,
  VideoLessonScene,
} from '../../types/skillquest';
import { AiTeacherCharacter, TeacherCharacterState } from './AiTeacherCharacter';
import { InteractiveLearningBoard } from './InteractiveLearningBoard';
import { pickContextualDiagramSchematic, UiKitIcon } from './UiKitIcon';

interface VideoSceneStageProps {
  scenes: VideoLessonScene[];
  activeSceneIndex: number;
  onSelectScene: (index: number) => void;
  onUnderstoodNext: () => void;
  isFinalScene: boolean;
  board: LearningBoardData;
  isLiveAiBoard: boolean;
  language: LearningLanguage;
  categoryId?: string;
  imageQuality: ImageQualityMode;
  onChangeImageQuality: (mode: ImageQualityMode) => void;
  imageProviderChoice?: ImageProviderChoice;
  onChangeImageProviderChoice?: (provider: ImageProviderChoice) => void;
  generateImageSignal?: number;
  hideSceneNavigationFooter?: boolean;
  activeSentenceText?: string;
  teacherState: TeacherCharacterState;
  teacherCallout?: string;
  pointingTarget?: string | null;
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

const ACCENT_RING: Record<NonNullable<VideoLessonScene['accentColor']>, string> = {
  purple: 'border-[#8B5CF6]/50 from-[#161538]/95 via-[#0C122A]/96 to-[#080C1C]/98',
  cyan: 'border-[#38BDF8]/50 from-[#0C203B]/95 via-[#0B1228]/96 to-[#080C1C]/98',
  lime: 'border-[#B6F36A]/45 from-[#0E2426]/95 via-[#0B1325]/96 to-[#080C1C]/98',
  amber: 'border-[#F59E0B]/45 from-[#261B18]/95 via-[#0F1226]/96 to-[#080C1C]/98',
};

function renderTitleWithKeywordHighlight(title: string, keyword?: string) {
  if (!keyword) return title;
  const idx = title.toLowerCase().indexOf(keyword.toLowerCase());
  if (idx < 0) {
    return (
      <>
        <span>{title}</span>{' '}
        <span className="inline-block rounded-2xl border border-[#A855F7]/70 bg-gradient-to-r from-[#6D28D9]/55 to-[#4F46E5]/45 px-3 py-0.5 text-[#F3F4F6] shadow-[0_0_20px_-4px_rgba(139,92,246,0.75)]">
          {keyword}
        </span>
      </>
    );
  }

  const before = title.slice(0, idx);
  const match = title.slice(idx, idx + keyword.length);
  const after = title.slice(idx + keyword.length);

  return (
    <>
      {before}
      <span className="inline-block rounded-2xl border border-[#A855F7]/70 bg-gradient-to-r from-[#6D28D9]/55 to-[#4F46E5]/45 px-3 py-0.5 text-[#F3F4F6] shadow-[0_0_20px_-4px_rgba(139,92,246,0.75)] mx-1">
        {match}
      </span>
      {after}
    </>
  );
}

export function VideoSceneStage({
  scenes,
  activeSceneIndex,
  onSelectScene,
  onUnderstoodNext,
  isFinalScene,
  board,
  isLiveAiBoard,
  language,
  categoryId,
  imageQuality,
  onChangeImageQuality,
  imageProviderChoice = 'auto',
  onChangeImageProviderChoice,
  generateImageSignal = 0,
  hideSceneNavigationFooter = false,
  activeSentenceText,
  teacherState,
  teacherCallout,
  pointingTarget,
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

  const safeIdx = Math.max(0, Math.min(scenes.length - 1, activeSceneIndex));
  const activeScene = scenes[safeIdx];

  // Client cache for AI scene images (Gemini Nano Banana + ChatGPT auto-switch)
  const [sceneImages, setSceneImages] = useState<
    Record<
      string,
      { dataUrl: string; model: string; provider?: 'gemini' | 'openai' } | 'loading' | 'unavailable'
    >
  >({});
  const [imageNotice, setImageNotice] = useState<string | null>(null);
  const imageApiDisabledRef = useRef(false);
  const prevSignalRef = useRef(generateImageSignal);

  const sceneCacheKey = activeScene
    ? `${activeScene.id}::${imageQuality}::${imageProviderChoice}::${activeScene.imagePrompt ?? activeScene.title}`
    : '';

  const requestImageForScene = async (
    scene: VideoLessonScene,
    quality: ImageQualityMode,
    providerPref: ImageProviderChoice,
    forceRetry = false
  ) => {
    const key = `${scene.id}::${quality}::${providerPref}::${scene.imagePrompt ?? scene.title}`;
    if (!forceRetry && (imageApiDisabledRef.current || sceneImages[key])) return;
    if (!forceRetry && !scene.imagePrompt && scene.visualKind !== 'nano_image') return;

    if (forceRetry) {
      setImageNotice(null);
    }
    setSceneImages((prev) => ({ ...prev, [key]: 'loading' }));
    try {
      const res = await aiTutorService.requestSceneImage({
        prompt:
          scene.imagePrompt ||
          `Clear educational infographic illustration for "${scene.title}": ${scene.takeaway}`,
        quality,
        providerPreference: providerPref,
        aspectRatio: '16:9',
        useSearchGrounding: quality === 'hd',
      });
      setImageNotice(null);
      setSceneImages((prev) => ({
        ...prev,
        [key]: { dataUrl: res.dataUrl, model: res.model, provider: res.provider },
      }));
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'PAID_KEY_REQUIRED' || code === 'AI_UNAVAILABLE') {
        imageApiDisabledRef.current = true;
        if (forceRetry) {
          setImageNotice(
            tr(
              'AI image generation requires a paid Gemini key or OPENAI_API_KEY in Secrets — showing interactive diagrams automatically.',
              'توليد صور الذكاء الاصطناعي يتطلب مفتاح Gemini مدفوع أو OPENAI_API_KEY في الإعدادات — تم عرض المخططات التفاعلية بدلاً منها.',
              'La génération d’images IA nécessite une clé Gemini payante ou OPENAI_API_KEY — schémas interactifs affichés.'
            )
          );
        }
      } else if (forceRetry) {
        setImageNotice(
          tr(
            'Could not generate an AI image right now — showing interactive visuals.',
            'تعذّر توليد صورة بالذكاء الاصطناعي حالياً — يتم عرض المخططات التفاعلية.',
            'Impossible de générer l’image IA pour le moment — schémas interactifs affichés.'
          )
        );
      }
      setSceneImages((prev) => ({ ...prev, [key]: 'unavailable' }));
    }
  };

  useEffect(() => {
    if (!activeScene) return;
    if (
      activeScene.visualKind === 'nano_image' &&
      activeScene.imagePrompt &&
      !imageApiDisabledRef.current &&
      !sceneImages[sceneCacheKey]
    ) {
      void requestImageForScene(activeScene, imageQuality, imageProviderChoice);
    }
    const nextScene = scenes[safeIdx + 1];
    if (
      nextScene &&
      nextScene.visualKind === 'nano_image' &&
      nextScene.imagePrompt &&
      !imageApiDisabledRef.current
    ) {
      const nextKey = `${nextScene.id}::${imageQuality}::${imageProviderChoice}::${nextScene.imagePrompt}`;
      if (!sceneImages[nextKey]) {
        void requestImageForScene(nextScene, imageQuality, imageProviderChoice);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScene?.id, imageQuality, imageProviderChoice, safeIdx]);

  // Allow external toolbar button ("Illustrate") to force-generate an illustration for the active scene
  useEffect(() => {
    if (generateImageSignal > 0 && generateImageSignal !== prevSignalRef.current && activeScene) {
      prevSignalRef.current = generateImageSignal;
      imageApiDisabledRef.current = false;
      void requestImageForScene(activeScene, imageQuality, imageProviderChoice, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generateImageSignal]);

  const currentImageState = sceneCacheKey ? sceneImages[sceneCacheKey] : undefined;
  const hasGeneratedImage =
    typeof currentImageState === 'object' && Boolean(currentImageState?.dataUrl);
  const isImageLoading = currentImageState === 'loading';

  // Progressive highlight reveal for current scene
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

  const accentClass = ACCENT_RING[activeScene.accentColor ?? 'purple'];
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

  const shouldRenderEmbeddedBoard =
    activeScene.visualKind === 'diagram' ||
    activeScene.visualKind === 'chart' ||
    activeScene.visualKind === 'pie' ||
    activeScene.visualKind === 'comparison' ||
    (activeScene.visualKind === 'example' &&
      Boolean(effectiveBoard.analogyBlocks?.length || effectiveBoard.codeExample?.code)) ||
    (activeScene.visualKind === 'nano_image' && !hasGeneratedImage && !isImageLoading && hasRichBoardData);

  const isVisualDense = shouldRenderEmbeddedBoard || hasGeneratedImage;

  const effectiveTeacherState: TeacherCharacterState =
    teacherState === 'idle' &&
    (effectiveBoard.codeExample?.code || activeScene.visualKind === 'example')
      ? 'coding'
      : teacherState;

  const bubbleSpeech =
    (activeSentenceText && activeSentenceText.trim()) ||
    teacherCallout ||
    activeScene.narration;

  return (
    <div
      dir={dir}
      className={`relative overflow-hidden rounded-[28px] border bg-gradient-to-br ${accentClass} p-4 sm:p-6 lg:p-7 space-y-5 shadow-[0_28px_70px_-24px_rgba(56,189,248,0.34),0_0_40px_-14px_rgba(139,92,246,0.48)] transition-all duration-300`}
    >
      {/* Subtle Ambient Cosmic Wave Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#38BDF8]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#8B5CF6]/15 blur-3xl"
      />

      {/* Top Stage Header: Subtle AI Engine Pill + Prominent Centered Scene Title */}
      <div className="relative z-10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono-num text-[#C4B5FD]">
            <span className="w-2 h-2 rounded-full bg-[#B6F36A]" aria-hidden="true" />
            <span className="font-bold text-[#DDD6FE]">
              {tr(
                `Scene ${safeIdx + 1} / ${scenes.length}`,
                `المشهد ${safeIdx + 1} من ${scenes.length}`,
                `Scène ${safeIdx + 1} / ${scenes.length}`
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {onChangeImageProviderChoice && (
              <select
                aria-label={tr('Image AI engine', 'محرك توليد الصور', 'Moteur d’image IA')}
                value={imageProviderChoice}
                onChange={(e) => onChangeImageProviderChoice(e.target.value as ImageProviderChoice)}
                className="min-h-[28px] px-2 py-0.5 rounded-lg border border-white/10 bg-[#080C1B]/90 text-[10px] font-semibold text-[#C4B5FD] focus:outline-none focus:border-[#38BDF8]"
              >
                <option value="auto">
                  {tr('Auto: Gemini / ChatGPT', 'تلقائي: Gemini / ChatGPT', 'Auto : Gemini / ChatGPT')}
                </option>
                <option value="gemini">Nano Banana (Gemini)</option>
                <option value="openai">ChatGPT Image</option>
              </select>
            )}

            <div
              role="group"
              aria-label={tr('Visual quality', 'دقة الرسوم', 'Qualité visuelle')}
              className="inline-flex items-center rounded-lg border border-white/10 bg-[#080C1B]/90 p-0.5"
            >
              <button
                type="button"
                onClick={() => onChangeImageQuality('lite')}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                  imageQuality === 'lite'
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {tr('Fast', 'سريع', 'Rapide')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeImageQuality('hd');
                  imageApiDisabledRef.current = false;
                  void requestImageForScene(activeScene, 'hd', imageProviderChoice, true);
                }}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                  imageQuality === 'hd'
                    ? 'bg-[#B6F36A] text-[#0B0F1E]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                HD
              </button>
            </div>

            {!hasGeneratedImage && !isImageLoading && (
              <button
                type="button"
                onClick={() => {
                  imageApiDisabledRef.current = false;
                  void requestImageForScene(activeScene, imageQuality, imageProviderChoice, true);
                }}
                title={tr(
                  'Generate AI scene illustration',
                  'توليد صورة تعليمية للمشهد',
                  'Générer une illustration IA'
                )}
                className="min-h-[28px] px-2.5 py-0.5 rounded-lg border border-[#8B5CF6]/45 bg-[#121933]/90 hover:border-[#B6F36A]/65 text-[10px] font-semibold text-[#DDD6FE] hover:text-[#B6F36A] inline-flex items-center gap-1 transition-colors"
              >
                <ImageIcon className="w-3 h-3" aria-hidden="true" />
                <span>{tr('Illustrate', 'رسم توضيحي', 'Illustrer')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Centered Prominent Lesson Scene Title + Glowing Accent Divider */}
        <div className="text-center space-y-2.5 px-2">
          <h2 className="font-display text-lg sm:text-2xl lg:text-[28px] font-extrabold tracking-tight text-[#F3F4F6] text-balance leading-snug">
            {renderTitleWithKeywordHighlight(activeScene.title, activeScene.keyword)}
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto h-[2px] w-44 sm:w-72 rounded-full bg-gradient-to-r from-transparent via-[#A855F7] to-transparent shadow-[0_0_12px_rgba(168,85,247,0.85)]"
          />
        </div>

        {imageNotice && (
          <div
            role="status"
            className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-amber-100"
          >
            <span>{imageNotice}</span>
            <button
              type="button"
              onClick={() => setImageNotice(null)}
              className="text-amber-300 hover:text-white font-bold px-1.5 shrink-0"
              aria-label={tr('Dismiss', 'إغلاق', 'Fermer')}
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Main Dynamic Educational Visual Area */}
      <div className="relative z-10 min-h-[270px] sm:min-h-[320px] flex flex-col justify-between gap-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeScene.id}-${activeScene.visualKind}-${hasGeneratedImage ? 'img' : 'board'}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="w-full"
          >
            {/* Case A: Live Generated AI Illustration (Gemini Nano Banana OR ChatGPT Image) */}
            {hasGeneratedImage && typeof currentImageState === 'object' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#8B5CF6]/50 bg-[#060916] shadow-[0_20px_48px_-14px_rgba(139,92,246,0.55)]">
                  <img
                    src={currentImageState.dataUrl}
                    alt={activeScene.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-video object-cover"
                  />
                  <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2 px-3 py-1 rounded-lg bg-[#080C1B]/85 backdrop-blur-md text-[10px] text-[#C4B5FD]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Sparkles className="w-3 h-3 text-[#B6F36A]" aria-hidden="true" />
                      <span>
                        {currentImageState.provider === 'openai'
                          ? 'ChatGPT Image'
                          : 'Nano Banana'}
                      </span>
                    </span>
                    <span className="font-mono-num text-[#B6F36A]">{currentImageState.model}</span>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-2.5">
                  {sceneHighlights.map((hl, idx) => {
                    const visible = idx < visibleHighlightsCount;
                    return (
                      <motion.div
                        key={idx}
                        initial={prefersReducedMotion ? false : { opacity: 0, x: isAr ? -10 : 10 }}
                        animate={{
                          opacity: visible ? 1 : 0.28,
                          x: 0,
                        }}
                        transition={{ duration: 0.25, delay: idx * 0.08 }}
                        className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm leading-snug flex items-start gap-2.5 ${
                          visible
                            ? 'border-[#38BDF8]/45 bg-[#0D1633]/90 text-[#F3F4F6]'
                            : 'border-white/5 bg-[#090D1E]/60 text-[#9CA3AF]'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            visible ? 'text-[#B6F36A]' : 'text-[#4B5563]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{hl}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ) : isImageLoading ? (
              <div className="rounded-2xl border border-[#8B5CF6]/40 bg-[#070B1A]/90 min-h-[250px] flex flex-col items-center justify-center gap-3 p-6 text-center">
                <Loader2 className="w-8 h-8 text-[#B6F36A] animate-spin" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#F3F4F6]">
                    {tr(
                      'Generating visual lesson scene...',
                      'جاري رسم مشهد الدرس بالذكاء الاصطناعي...',
                      'Génération de la scène visuelle...'
                    )}
                  </p>
                  <p className="text-xs text-[#9CA3AF]">{activeScene.takeaway}</p>
                </div>
              </div>
            ) : shouldRenderEmbeddedBoard ? (
              /* Case B: Embedded Interactive Diagram / Analogy+Code / Pie / Chart / Comparison */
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
              /* Case C: Animated Explainer Scene (3D Schematic + Live Narration + Progressive Beats) */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center rounded-2xl border border-[#38BDF8]/30 bg-[#080D21]/85 p-4 sm:p-5">
                <div className="lg:col-span-5 flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-[#060916]/90 p-5">
                  <UiKitIcon
                    name={schematicName}
                    size="auto"
                    glow="cyan"
                    className="max-h-[175px] w-auto"
                  />
                  <span className="text-xs font-mono-num text-[#C4B5FD] text-center">
                    {activeScene.keyword}
                  </span>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <p className="text-sm sm:text-[15px] text-[#E5E7EB] leading-relaxed">
                    {activeScene.narration}
                  </p>

                  {sceneHighlights.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {sceneHighlights.map((item, idx) => {
                        const visible = idx < visibleHighlightsCount;
                        return (
                          <motion.div
                            key={idx}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: visible ? 1 : 0.3, y: 0 }}
                            transition={{ duration: 0.22 }}
                            className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm flex items-start gap-2.5 ${
                              visible
                                ? 'border-[#B6F36A]/45 bg-[#10212C]/85 text-[#F3F4F6]'
                                : 'border-white/5 bg-[#080C1B]/70 text-[#9CA3AF]'
                            }`}
                          >
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                visible ? 'text-[#B6F36A]' : 'text-[#4B5563]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Companion Strip Inside Stage: Compact Robot Teacher + Live Speech Bubble + Glowing "In short" Banner */}
        <div className="flex flex-col md:flex-row items-stretch md:items-end gap-3 pt-1">
          {/* Compact Inline Robot Teacher embedded cleanly inside the canvas */}
          <div
            dir={dir}
            className="flex items-end gap-2 shrink-0 self-center sm:self-start md:self-end"
          >
            <AiTeacherCharacter
              state={effectiveTeacherState}
              language={language}
              calloutText={bubbleSpeech}
              pointingTarget={pointingTarget}
              scaleMode={isVisualDense ? 'inline-small' : 'inline-medium'}
            />
          </div>

          {/* Wide Glowing Cyan/Lime "In short / الخلاصة" Key Takeaway Banner */}
          <div className="flex-1 min-w-0 flex flex-col justify-end gap-2.5">
            {(activeScene.takeaway || effectiveBoard.inShort) && (
              <div className="rounded-2xl border border-[#38BDF8]/45 bg-gradient-to-r from-[#0A1F3E]/92 via-[#0F183B]/92 to-[#102638]/92 px-4 py-3.5 flex items-start sm:items-center gap-3 shadow-[0_14px_32px_-14px_rgba(56,189,248,0.48)]">
                <span className="w-8 h-8 rounded-xl bg-[#B6F36A]/15 border border-[#B6F36A]/45 flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                </span>
                <p className="text-xs sm:text-sm text-[#F3F4F6] leading-relaxed">
                  <span className="font-extrabold text-[#B6F36A] me-1.5">
                    {tr('In short:', 'الخلاصة:', 'En bref :')}
                  </span>
                  <span>{activeScene.takeaway || effectiveBoard.inShort}</span>
                </p>
              </div>
            )}

            {!hideSceneNavigationFooter && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeIdx <= 0}
                    onClick={() => onSelectScene(Math.max(0, safeIdx - 1))}
                    aria-label={tr('Previous scene', 'المشهد السابق', 'Scène précédente')}
                    className="w-9 h-9 rounded-xl border border-white/10 bg-[#080C1B] text-[#D1D5DB] hover:text-white flex items-center justify-center disabled:opacity-35"
                  >
                    <ChevronLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                  </button>

                  <div className="flex items-center gap-1.5 px-1">
                    {scenes.map((sc, idx) => {
                      const active = idx === safeIdx;
                      const done = idx < safeIdx;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => onSelectScene(idx)}
                          aria-label={sc.title}
                          title={sc.title}
                          className={`h-2.5 rounded-full transition-all ${
                            active
                              ? 'w-7 bg-[#B6F36A] shadow-[0_0_10px_rgba(182,243,106,0.75)]'
                              : done
                                ? 'w-3.5 bg-[#8B5CF6]'
                                : 'w-2.5 bg-white/20 hover:bg-white/40'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={safeIdx >= scenes.length - 1}
                    onClick={() => onSelectScene(Math.min(scenes.length - 1, safeIdx + 1))}
                    aria-label={tr('Next scene', 'المشهد التالي', 'Scène suivante')}
                    className="w-9 h-9 rounded-xl border border-white/10 bg-[#080C1B] text-[#D1D5DB] hover:text-white flex items-center justify-center disabled:opacity-35"
                  >
                    <ChevronRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onUnderstoodNext}
                  className="min-h-[42px] px-4 py-2 rounded-full bg-[#B6F36A] hover:bg-[#a6e755] text-[#0B0F1E] text-xs font-extrabold inline-flex items-center gap-2 shadow-[0_0_20px_-4px_rgba(182,243,106,0.75)] transition-all whitespace-nowrap"
                >
                  <span>
                    {isFinalScene
                      ? tr(
                          'Understood — Start Practice',
                          'فهمت — ابدأ التمرين العملي',
                          'Compris — Passer à la pratique'
                        )
                      : tr(
                          'Understood — Next Scene',
                          'فهمت — المشهد التالي',
                          'Compris — Scène suivante'
                        )}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
