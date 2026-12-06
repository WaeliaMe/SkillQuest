import React from 'react';
import { BookOpen, Lock, Pickaxe } from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getUiCopy } from '../../lib/i18n';
import { AISTUDIO_ASSET_PATHS } from '../ui/AssetKitPrimitives';

export function DailyMiningCard() {
  const {
    profile,
    preferredLanguage,
    miningYieldBreakdown,
    claimDailyMining,
  } = useSkillQuest();

  const ui = getUiCopy(preferredLanguage);
  const balance = profile.skillTokens ?? 0;
  const recentLedger = (profile.tokenHistory ?? []).slice(0, 2);

  const bonusItems = [
    {
      label: ui.mining.baseRateLabel,
      value: `+${miningYieldBreakdown.base}`,
      icon: AISTUDIO_ASSET_PATHS.sqtCoin,
      valColor: 'text-[#FDE68A]',
    },
    {
      label: ui.mining.levelBonusLabel,
      value: `+${miningYieldBreakdown.levelBonus}`,
      icon: AISTUDIO_ASSET_PATHS.crown,
      valColor: 'text-[#F3F4F6]',
    },
    {
      label: ui.mining.streakBonusLabel,
      value: `+${miningYieldBreakdown.streakBonus}`,
      icon: AISTUDIO_ASSET_PATHS.flame,
      valColor: 'text-[#FDE68A]',
    },
    {
      label: ui.mining.lessonsBonusLabel,
      value: `+${miningYieldBreakdown.lessonsBonus}`,
      icon: AISTUDIO_ASSET_PATHS.openBook,
      valColor: 'text-[#BAE6FD]',
    },
  ];

  return (
    <section
      aria-label={ui.mining.title}
      className="rounded-2xl border border-[#8B5CF6]/40 bg-gradient-to-br from-[#12163A] via-[#0B1024] to-[#080C1B] p-5 sm:p-6 flex flex-col justify-between gap-4 relative overflow-hidden shadow-[0_16px_40px_-16px_rgba(0,0,0,0.85)]"
    >
      <div
        className="pointer-events-none absolute -top-20 -end-16 w-52 h-52 rounded-full bg-[#38BDF8]/12 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-4">
        {/* Clean Header: Pickaxe + Title ("تعدين" / "Mining") + Coming Soon Lock */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl border border-[#8B5CF6]/40 bg-[#0D132B] flex items-center justify-center shrink-0">
              <Pickaxe className="w-4 h-4 text-[#A78BFA]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-extrabold text-[#F3F4F6] truncate">
                  {ui.mining.title}
                </h2>
                <span className="font-mono-num text-[11px] font-bold text-[#7DD3FC] tabular-nums" dir="ltr">
                  {balance.toLocaleString()} {ui.common.sqt}
                </span>
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border border-amber-400/50 bg-amber-500/12 text-amber-200 whitespace-nowrap shrink-0">
            <span>{ui.mining.comingSoon}</span>
            <Lock className="w-3 h-3 text-amber-300" aria-hidden="true" />
          </span>
        </div>

        {/* 4-Column Bonus Yield Grid matching reference layout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {bonusItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-[#080C1B]/88 px-2.5 py-3 flex flex-col items-center justify-between text-center gap-1.5"
            >
              <span className="text-[11px] text-[#CBD5E1] font-medium line-clamp-1">
                {item.label}
              </span>
              <span className={`font-display text-base font-extrabold tabular-nums ${item.valColor}`} dir="ltr">
                {item.value}
              </span>
              <img
                src={item.icon}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="w-6 h-6 object-contain drop-shadow-[0_4px_10px_rgba(139,92,246,0.4)]"
              />
            </div>
          ))}
        </div>

        {recentLedger.length > 0 && (
          <ul className="space-y-1.5 pt-1">
            {recentLedger.map((item) => (
              <li
                key={item.id}
                className="rounded-lg bg-[#080C1B]/70 border border-white/5 px-3 py-1.5 flex items-center justify-between gap-2 text-xs"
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
        className="relative z-10 w-full min-h-[42px] px-4 py-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 border border-amber-400/45 bg-amber-500/12 text-amber-200 hover:border-amber-300/65 cursor-not-allowed transition-colors"
      >
        <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
        <span>
          {ui.mining.title} <span dir="ltr">+{miningYieldBreakdown.total} SQT</span> ({ui.mining.comingSoon})
        </span>
      </button>
    </section>
  );
}
