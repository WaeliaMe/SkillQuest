import React from 'react';
import { BookOpen, Flame, Lock, Pickaxe } from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getUiCopy } from '../../lib/i18n';

export function DailyMiningCard() {
  const {
    profile,
    preferredLanguage,
    miningYieldBreakdown,
    claimDailyMining,
  } = useSkillQuest();

  const ui = getUiCopy(preferredLanguage);
  const balance = profile.skillTokens ?? 0;
  const miningStreak = profile.miningStreakDays ?? 0;
  const recentLedger = (profile.tokenHistory ?? []).slice(0, 3);

  return (
    <section
      aria-label={ui.mining.title}
      className="sq-card-cyan rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 relative overflow-hidden"
    >
      <div
        className="pointer-events-none absolute -top-20 -end-16 w-52 h-52 rounded-full bg-[#38BDF8]/12 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-4">
        {/* Clean Header: Pickaxe + Title ("تعدين" / "Mining") + Coming Soon Lock */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl border border-[#38BDF8]/35 bg-[#080D1F]/90 flex items-center justify-center shrink-0">
              <Pickaxe className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#F3F4F6] truncate">
                {ui.mining.title}
              </h2>
              <p className="font-mono-num text-xs text-[#BAE6FD] tabular-nums flex items-center gap-2">
                <span>
                  {balance.toLocaleString()} {ui.common.sqt}
                </span>
                <span className="text-[#6B7280]" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#FDE68A]">
                  <Flame className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                  {miningStreak} {ui.common.days}
                </span>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-xl border border-amber-400/45 bg-amber-500/12 text-amber-200 whitespace-nowrap shrink-0">
            <Lock className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>{ui.mining.comingSoon}</span>
          </span>
        </div>

        {/* Balanced 2x2 Breakdown Grid matching reference layout */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-white/10 bg-[#080C1B]/90 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs text-[#9CA3AF] truncate">{ui.mining.baseRateLabel}</span>
            <span className="font-mono-num text-sm font-bold text-[#F3F4F6] tabular-nums" dir="ltr">
              +{miningYieldBreakdown.base}
            </span>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#080C1B]/90 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs text-[#9CA3AF] truncate">{ui.mining.levelBonusLabel}</span>
            <span className="font-mono-num text-sm font-bold text-[#C4B5FD] tabular-nums" dir="ltr">
              +{miningYieldBreakdown.levelBonus}
            </span>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#080C1B]/90 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs text-[#9CA3AF] truncate">{ui.mining.streakBonusLabel}</span>
            <span className="font-mono-num text-sm font-bold text-[#FDE68A] tabular-nums" dir="ltr">
              +{miningYieldBreakdown.streakBonus}
            </span>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#080C1B]/90 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs text-[#9CA3AF] truncate">{ui.mining.lessonsBonusLabel}</span>
            <span className="font-mono-num text-sm font-bold text-[#7DD3FC] tabular-nums" dir="ltr">
              +{miningYieldBreakdown.lessonsBonus}
            </span>
          </div>
        </div>

        <p className="text-xs text-[#9CA3AF] leading-relaxed">
          {ui.mining.comingSoonNote}
        </p>

        {recentLedger.length > 0 && (
          <ul className="space-y-1.5 pt-2 border-t border-white/10">
            {recentLedger.map((item) => (
              <li
                key={item.id}
                className="rounded-lg bg-[#080C1B]/70 px-3 py-1.5 flex items-center justify-between gap-2 text-xs"
              >
                <span className="flex items-center gap-2 min-w-0">
                  {item.source === 'lesson' ? (
                    <BookOpen className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                  ) : (
                    <Pickaxe className="w-3.5 h-3.5 text-[#B6F36A] shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate text-[#E5E7EB]">{item.label}</span>
                </span>
                <span className="font-mono-num font-bold text-[#B6F36A] whitespace-nowrap shrink-0 tabular-nums" dir="ltr">
                  +{item.amount} SQT
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Locked Future Action Strip */}
      <button
        type="button"
        onClick={() => claimDailyMining()}
        aria-disabled="true"
        className="relative z-10 w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 border border-amber-400/40 bg-amber-500/10 text-amber-200 hover:border-amber-300/60 cursor-not-allowed transition-colors"
      >
        <Lock className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
        <span>
          {ui.mining.comingSoon} · {ui.mining.title}
        </span>
        <span className="font-mono-num tabular-nums" dir="ltr">
          +{miningYieldBreakdown.total} SQT
        </span>
      </button>
    </section>
  );
}
