import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../../lib/languages';

interface LanguageSelectorProps {
  compact?: boolean;
  align?: 'start' | 'end';
}

export function LanguageSelector({ compact = false, align = 'end' }: LanguageSelectorProps) {
  const { preferredLanguage, setPreferredLanguage } = useSkillQuest();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const current = getLanguageMeta(preferredLanguage);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`Learning language: ${current.englishName}`}
        title={`Language: ${current.nativeLabel}`}
        className={`rounded-full border border-[#8B5CF6]/40 bg-[#0D1328]/90 hover:border-[#38BDF8]/65 text-[#F3F4F6] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[34px] px-2.5 py-1 text-[11px]' : 'min-h-[38px] px-3 py-1.5 text-xs'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
        <span className="font-semibold text-[#B6F36A]">{current.shortCode}</span>
        {!compact && (
          <span className="hidden sm:inline text-[#E5E7EB]">{current.nativeLabel}</span>
        )}
        <ChevronDown className="w-3 h-3 text-[#9CA3AF] shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Choose learning language"
          className={`absolute top-full mt-1.5 ${
            align === 'start' ? 'start-0' : 'end-0'
          } z-50 w-48 rounded-2xl border border-[#8B5CF6]/45 bg-[#090E22]/98 p-1.5 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl space-y-0.5`}
        >
          {SUPPORTED_LANGUAGES.map((opt) => {
            const active = opt.code === preferredLanguage;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setPreferredLanguage(opt.code);
                  setOpen(false);
                }}
                className={`w-full min-h-[36px] px-3 py-1.5 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${
                  active
                    ? 'bg-[#8B5CF6]/25 text-[#F3F4F6] border border-[#B6F36A]/45 font-bold'
                    : 'text-[#D1D5DB] hover:bg-white/5 hover:text-[#F3F4F6]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span className="font-mono-num text-[10px] font-bold text-[#38BDF8] w-5">
                    {opt.shortCode}
                  </span>
                  <span>{opt.nativeLabel}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-[#B6F36A] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
