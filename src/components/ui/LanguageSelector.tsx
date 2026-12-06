import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Globe } from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../../lib/languages';

interface LanguageSelectorProps {
  compact?: boolean;
  align?: 'start' | 'end';
}

interface MenuCoords {
  top: number;
  left: number;
  maxHeight: number;
}

export function LanguageSelector({ compact = false, align = 'end' }: LanguageSelectorProps) {
  const { preferredLanguage, setPreferredLanguage } = useSkillQuest();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const current = getLanguageMeta(preferredLanguage);

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn || typeof window === 'undefined') return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 200;
    const margin = 8;
    const gap = 6;
    const isRtl = document.documentElement.dir === 'rtl';

    // Align menu flush with the start or end edge of the button respecting RTL/LTR
    const alignRightEdge = (align === 'end' && !isRtl) || (align === 'start' && isRtl);
    let left = alignRightEdge ? rect.right - menuWidth : rect.left;
    left = Math.max(margin, Math.min(window.innerWidth - menuWidth - margin, left));

    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const estimatedMenuHeight = SUPPORTED_LANGUAGES.length * 40 + 16;

    let top = rect.bottom + gap;
    let maxHeight = Math.max(160, spaceBelow - gap);

    if (spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow) {
      maxHeight = Math.max(160, spaceAbove - gap);
      const renderedHeight = Math.min(estimatedMenuHeight, maxHeight);
      top = Math.max(margin, rect.top - renderedHeight - gap);
    }

    setCoords({ top, left, maxHeight });
  }, [align]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, preferredLanguage, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const onOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const onViewportChange = () => updatePosition();

    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);

    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [open, updatePosition]);

  const menuPortal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            role="menu"
            dir={current.rtl ? 'rtl' : 'ltr'}
            aria-label="Choose learning language"
            style={
              coords
                ? {
                    position: 'fixed',
                    top: `${coords.top}px`,
                    left: `${coords.left}px`,
                    maxHeight: `${coords.maxHeight}px`,
                    zIndex: 140,
                  }
                : { position: 'fixed', top: '-9999px', left: '-9999px', zIndex: 140 }
            }
            className="w-[200px] overflow-y-auto rounded-2xl border border-[#8B5CF6]/55 bg-[#090E22]/98 p-1.5 shadow-[0_24px_56px_-12px_rgba(0,0,0,0.95)] backdrop-blur-xl space-y-0.5"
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
                  className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${
                    active
                      ? 'bg-[#8B5CF6]/25 text-[#F3F4F6] border border-[#B6F36A]/45 font-bold'
                      : 'text-[#D1D5DB] hover:bg-white/10 hover:text-[#F3F4F6]'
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
          </div>,
          document.body
        )
      : null;

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Learning language: ${current.englishName}`}
        title={`Language: ${current.nativeLabel}`}
        className={`rounded-full border border-[#8B5CF6]/40 bg-[#0D1328]/90 hover:border-[#38BDF8]/65 text-[#F3F4F6] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[34px] px-2.5 py-1 text-[11px]' : 'min-h-[38px] px-3 py-1.5 text-xs'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
        <span className="font-semibold text-[#B6F36A]">{current.shortCode}</span>
        {!compact && (
          <span className="hidden sm:inline text-[#E5E7EB]">{current.nativeLabel}</span>
        )}
        <ChevronDown
          className={`w-3 h-3 text-[#9CA3AF] shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>
      {menuPortal}
    </div>
  );
}
