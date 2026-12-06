import React from 'react';
import { LucideIcon } from '@/src/components/ui/lucideIcons';

interface EmptyStateProps {
  icon: LucideIcon;
  illustration?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  illustration,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl sq-card p-8 text-center flex flex-col items-center">
      {illustration ? (
        <div className="w-40 h-24 rounded-xl overflow-hidden border border-[#38BDF8]/25 bg-[#070B18] mb-4 shadow-[0_10px_28px_-10px_rgba(56,189,248,0.28)]">
          <img
            src={illustration}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-12 h-12 rounded-xl bg-[#38BDF8]/12 border border-[#38BDF8]/30 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6 text-[#38BDF8]" aria-hidden="true" />
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-[#F3F4F6] mb-2">{title}</h3>
      <p className="text-sm text-[#9CA3AF] max-w-md mb-6 leading-relaxed">{description}</p>
      {(actionLabel || secondaryLabel) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="sq-btn-primary min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6F36A]"
            >
              {actionLabel}
            </button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="sq-glass-btn min-h-[44px] px-5 py-2.5 rounded-xl text-[#F3F4F6] text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6]"
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
