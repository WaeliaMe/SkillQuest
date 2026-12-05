import React from 'react';
import { BookOpen, Coins, Flame, Lock, Pickaxe, Sparkles } from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getUiCopy } from '../../lib/i18n';
import { AssetIcon } from '../ui/AssetKitPrimitives';
import { GamificationIconContainer } from './GamificationIcons';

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
  const recentLedger = (profile.tokenHistory ?? []).slice(0, 5);

  return (
    <section
      aria-label={ui.mining.title}
      className="sq-card-cyan rounded-2xl p-5 sm:p-6 relative overflow-hidden"
    >
      <div
        className="pointer-events-none absolute -top-20 -end-16 w-60 h-60 rounded-full bg-[#38BDF8]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -start-12 w-56 h-56 rounded-full bg-[#B6F36A]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-5">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 max-w-2xl">
            <GamificationIconContainer size="lg" tone="cyan">
              <AssetIcon name="sq-emblem-3d" size="lg" glow="cyan" />
            </GamificationIconContainer>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#38BDF8]">
                  <Coins className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                  <span>{ui.mining.badge}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-400/50 bg-amber-500/15 text-amber-200">
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>{ui.mining.comingSoon}</span>
                </span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#F3F4F6]">
                {ui.mining.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#9CA3AF] mt-0.5 leading-relaxed">
                {ui.mining.comingSoonNote}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="rounded-xl border border-[#38BDF8]/30 bg-[#080D1F]/90 px-4 py-2.5 flex items-center gap-3">
              <Pickaxe className="w-5 h-5 text-[#38BDF8] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[11px] text-[#9CA3AF]">{ui.mining.balanceLabel}</p>
                <p className="font-mono-num text-lg font-extrabold text-[#BAE6FD] tabular-nums">
                  {balance.toLocaleString()} {ui.common.sqt}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => claimDailyMining()}
              aria-disabled="true"
              className="min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap border border-amber-400/40 bg-[#121933]/90 text-amber-200 hover:border-amber-300/60 cursor-not-allowed transition-colors"
            >
              <Lock className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>{ui.mining.comingSoon}</span>
            </button>
          </div>
        </div>

        {/* Metrics + Yield Breakdown + Ledger */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          {/* Yield Breakdown */}
          <div className="xl:col-span-7 rounded-xl border border-white/10 bg-[#080C1B]/85 p-4 space-y-3 opacity-85">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#DDD6FE] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#B6F36A]" aria-hidden="true" />
                <span>{ui.mining.yieldFormulaLabel}</span>
              </p>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 font-mono-num text-[#FDE68A] tabular-nums">
                  <Flame className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                  {miningStreak} {ui.common.days}
                </span>
                <span className="font-mono-num font-bold text-[#B6F36A] tabular-nums">
                  {miningYieldBreakdown.total} {ui.mining.ratePerTap}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <div className="rounded-lg border border-white/10 bg-[#0E1428] px-3 py-2">
                <p className="text-[10px] text-[#9CA3AF] truncate">{ui.mining.baseRateLabel}</p>
                <p className="font-mono-num text-sm font-bold text-[#F3F4F6] tabular-nums">
                  +{miningYieldBreakdown.base}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0E1428] px-3 py-2">
                <p className="text-[10px] text-[#9CA3AF] truncate">{ui.mining.levelBonusLabel}</p>
                <p className="font-mono-num text-sm font-bold text-[#C4B5FD] tabular-nums">
                  +{miningYieldBreakdown.levelBonus}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0E1428] px-3 py-2">
                <p className="text-[10px] text-[#9CA3AF] truncate">{ui.mining.streakBonusLabel}</p>
                <p className="font-mono-num text-sm font-bold text-[#FDE68A] tabular-nums">
                  +{miningYieldBreakdown.streakBonus}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0E1428] px-3 py-2">
                <p className="text-[10px] text-[#9CA3AF] truncate">{ui.mining.lessonsBonusLabel}</p>
                <p className="font-mono-num text-sm font-bold text-[#7DD3FC] tabular-nums">
                  +{miningYieldBreakdown.lessonsBonus}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2">
                <p className="text-[10px] text-amber-200 truncate">{ui.mining.comingSoon}</p>
                <p className="font-mono-num text-sm font-extrabold text-amber-300 tabular-nums">
                  +{miningYieldBreakdown.total} {ui.common.sqt}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-amber-200/85 leading-relaxed">
              {ui.mining.comingSoonNote}
            </p>
          </div>

          {/* Recent SQT Ledger */}
          <div className="xl:col-span-5 rounded-xl border border-white/10 bg-[#080C1B]/85 p-4 flex flex-col justify-between space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#DDD6FE]">{ui.mining.historyTitle}</p>
              <span className="font-mono-num text-[10px] text-[#38BDF8] px-2 py-0.5 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10">
                {ui.mining.piReadyTag}
              </span>
            </div>

            {recentLedger.length === 0 ? (
              <p className="text-xs text-[#9CA3AF] leading-relaxed py-2">
                {ui.mining.emptyHistory}
              </p>
            ) : (
              <ul className="space-y-1.5">
                {recentLedger.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-white/5 bg-[#0E1428]/90 px-3 py-1.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {item.source === 'lesson' ? (
                        <BookOpen className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                      ) : (
                        <Pickaxe className="w-3.5 h-3.5 text-[#B6F36A] shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate text-[#E5E7EB]">{item.label}</span>
                    </div>
                    <span className="font-mono-num font-bold text-[#B6F36A] whitespace-nowrap shrink-0 tabular-nums">
                      +{item.amount} {ui.common.sqt}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
