import React from 'react';
import { Captions, ChevronDown, ChevronUp } from 'lucide-react';
import {
  extractSpokenSentencePlan,
  resolveSentenceIndexByWordIndex,
} from '../../services/voiceTeacherService';
import type { LearningLanguage } from '../../types/skillquest';
import { MentorRichContent } from './MentorRichContent';

interface SyncedSubtitleBarProps {
  markdown: string;
  activeWordIndex: number;
  language?: LearningLanguage;
  fullScriptOpen: boolean;
  hideInlineCcButton?: boolean;
  onToggleFullScript: () => void;
  onWordClick?: (wordIndex: number) => void;
  hint?: string;
}

export function SyncedSubtitleBar({
  markdown,
  activeWordIndex,
  language = 'en',
  fullScriptOpen,
  hideInlineCcButton = false,
  onToggleFullScript,
  onWordClick,
  hint,
}: SyncedSubtitleBarProps) {
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const dir = isAr ? 'rtl' : 'ltr';
  const sentenceSpans = React.useMemo(() => extractSpokenSentencePlan(markdown), [markdown]);

  if (sentenceSpans.length === 0) return null;

  const activeSentenceIdx = resolveSentenceIndexByWordIndex(sentenceSpans, activeWordIndex);
  const currentSentence = sentenceSpans[Math.max(0, activeSentenceIdx)] ?? sentenceSpans[0];

  return (
    <div dir={dir} className="space-y-2.5">
      {/* Primary Active-Sentence Subtitle Pill */}
      <div className="rounded-2xl border border-[#8B5CF6]/35 bg-[#0A0F24]/95 px-4 py-3 shadow-[0_12px_28px_-14px_rgba(139,92,246,0.5)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num text-[#9CA3AF]">
              <span className="text-[#C4B5FD] font-semibold">
                {isAr ? 'الترجمة المتزامنة' : isFr ? 'Sous-titres en direct' : 'Live Captions'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {currentSentence.index + 1} / {sentenceSpans.length}
              </span>
            </div>

            <p
              aria-live="polite"
              className={`text-sm sm:text-[15px] leading-relaxed text-[#E5E7EB] ${
                isAr ? 'text-right leading-7' : 'text-left'
              }`}
            >
              {currentSentence.words.map((w, idx) => {
                const isActive = activeWordIndex === w.index;
                const isSpoken = activeWordIndex > w.index;
                return (
                  <React.Fragment key={`${w.index}-${w.word}`}>
                    {idx > 0 && ' '}
                    <button
                      type="button"
                      onClick={() => onWordClick?.(w.index)}
                      className={`inline rounded px-1 py-0.5 transition-all duration-100 ${
                        isActive
                          ? 'bg-[#B6F36A] text-[#0B0F1E] font-bold shadow-[0_0_12px_rgba(182,243,106,0.65)]'
                          : isSpoken
                            ? 'text-[#F3F4F6] hover:text-[#B6F36A]'
                            : 'text-[#D1D5DB] hover:bg-[#8B5CF6]/30 hover:text-white'
                      }`}
                    >
                      {w.word}
                    </button>
                  </React.Fragment>
                );
              })}
            </p>
          </div>

          {!hideInlineCcButton && (
            <button
              type="button"
              onClick={onToggleFullScript}
              aria-expanded={fullScriptOpen}
              title={
                isAr
                  ? 'عرض النص الكامل للشرح'
                  : isFr
                    ? 'Afficher le script complet'
                    : 'Toggle full lesson notes'
              }
              className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors whitespace-nowrap ${
                fullScriptOpen
                  ? 'border-[#B6F36A]/60 bg-[#B6F36A]/15 text-[#B6F36A]'
                  : 'border-white/15 bg-[#121933] text-[#DDD6FE] hover:border-[#8B5CF6]/60'
              }`}
            >
              <Captions className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CC</span>
              {fullScriptOpen ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Expandable Full Script & Code Snippets Drawer */}
      {fullScriptOpen && (
        <div className="rounded-2xl border border-white/10 bg-[#080C1B]/95 p-4 max-h-[260px] overflow-y-auto space-y-3">
          <MentorRichContent
            content={markdown}
            enableWordSync={true}
            activeWordIndex={activeWordIndex}
            dir={dir}
            onWordClick={onWordClick}
          />
          {hint && (
            <div className="rounded-xl border border-[#B6F36A]/35 bg-[#101C26] px-3 py-2 text-xs text-[#D9F99D]">
              <span className="font-semibold text-[#B6F36A]">
                {isAr ? 'تلميح ذكي: ' : isFr ? 'Conseil du tuteur : ' : 'Mentor Tip: '}
              </span>
              {hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
