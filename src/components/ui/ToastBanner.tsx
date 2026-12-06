import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';

export function ToastBanner() {
  const { toast, dismissToast } = useSkillQuest();
  if (!toast) return null;

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
      ? AlertTriangle
      : Info;

  const iconColor =
    toast.tone === 'success'
      ? 'text-[#B6F36A]'
      : toast.tone === 'warning'
      ? 'text-amber-400'
      : 'text-[#8B5CF6]';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 end-4 start-4 md:start-auto md:w-96 z-50 rounded-2xl border border-white/15 bg-[#182235]/95 backdrop-blur-md p-4 shadow-xl shadow-black/40 transition-all duration-200"
    >
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#F3F4F6]">{toast.title}</p>
          {toast.description && (
            <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">{toast.description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="min-w-[36px] min-h-[36px] -me-1 -mt-1 flex items-center justify-center rounded-lg text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/5 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
