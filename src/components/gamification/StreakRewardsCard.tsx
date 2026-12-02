import React, { useState } from 'react';
import { Check, Gift, Sparkles } from 'lucide-react';
import { WeeklyDayProgress } from '../../types/skillquest';
import { AssetIcon } from '../ui/AssetKitPrimitives';
import { GamificationIconContainer } from './GamificationIcons';

interface StreakRewardsCardProps {
  streakDays: number;
  weeklyDays: WeeklyDayProgress[];
  hasClaimedToday: boolean;
  onClaimDaily: () => void;
  onToggleDay: (dayIndex: number) => void;
}

export function StreakRewardsCard({
  streakDays,
  weeklyDays,
  hasClaimedToday,
  onClaimDaily,
  onToggleDay,
}: StreakRewardsCardProps) {
  const [justClaimed, setJustClaimed] = useState(false);

  const todayIndex = (() => {
    const firstIncomplete = weeklyDays.findIndex((d) => !d.completed);
    return firstIncomplete >= 0 ? firstIncomplete : weeklyDays.length - 1;
  })();

  const dailyRewardXp = streakDays >= 6 ? 75 : 35;

  const handleClaim = () => {
    if (hasClaimedToday) return;
    setJustClaimed(true);
    onClaimDaily();
    window.setTimeout(() => setJustClaimed(false), 1200);
  };

  return (
    <div className="sq-card-gold rounded-2xl p-5 sm:p-6 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-14 -right-10 w-40 h-40 rounded-full blur-3xl opacity-22"
        style={{ background: streakDays > 0 ? '#F59E0B' : '#8B5CF6' }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GamificationIconContainer size="lg" tone={streakDays > 0 ? 'gold' : 'purple'}>
            <AssetIcon
              name="streak-flame"
              size="lg"
              glow={streakDays > 0 ? 'gold' : 'none'}
              dimmed={streakDays === 0}
            />
          </GamificationIconContainer>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-2xl text-[#F3F4F6] tabular-nums">
                {streakDays}
              </span>
              <span className="text-sm font-semibold text-[#FDE68A]">
                Day Streak
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              {streakDays >= 6
                ? '7-day chest bonus active on today’s check-in'
                : 'Complete a quest or claim daily momentum'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClaim}
          disabled={hasClaimedToday}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all shrink-0 ${
            hasClaimedToday
              ? 'bg-[#B6F36A]/15 text-[#B6F36A] border border-[#B6F36A]/45 cursor-default'
              : 'sq-btn-primary text-white'
          } ${justClaimed ? 'scale-105' : ''}`}
        >
          {hasClaimedToday ? (
            <>
              <Check className="w-4 h-4" />
              Daily Reward Claimed
            </>
          ) : (
            <>
              <Gift className="w-4 h-4 text-[#B6F36A]" />
              Claim Daily Reward (+{dailyRewardXp} XP)
            </>
          )}
        </button>
      </div>

      {/* 7-Day Progression Strip */}
      <div className="relative z-10 grid grid-cols-7 gap-1.5 sm:gap-2 mt-5">
        {weeklyDays.map((d, idx) => {
          const isCurrentTarget = idx === todayIndex && !d.completed;
          const isBonusDay = idx === weeklyDays.length - 1;
          return (
            <button
              key={d.day}
              type="button"
              onClick={() => onToggleDay(idx)}
              title={`Toggle ${d.day} activity`}
              className={`group rounded-xl py-2.5 px-1 border text-center transition-all relative ${
                d.completed
                  ? 'bg-gradient-to-b from-[#B6F36A]/20 to-[#B6F36A]/8 border-[#B6F36A]/55 text-[#F3F4F6] shadow-[0_0_16px_-6px_rgba(182,243,106,0.5)]'
                  : isCurrentTarget
                  ? 'bg-[#8B5CF6]/20 border-[#A78BFA]/70 text-[#F3F4F6] shadow-[0_0_16px_-4px_rgba(139,92,246,0.55)]'
                  : 'bg-[#0D1323]/80 border-white/10 text-[#6B7280] hover:border-[#8B5CF6]/40'
              }`}
            >
              {isBonusDay && !d.completed && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-mono-num font-bold px-1.5 py-px rounded bg-amber-400/20 text-amber-200 border border-amber-300/40 whitespace-nowrap">
                  +75
                </span>
              )}

              <p className="text-[11px] font-semibold">{d.day}</p>
              <div className="mt-1.5 flex items-center justify-center">
                {d.completed ? (
                  <span className="w-6 h-6 rounded-full bg-[#B6F36A]/20 border border-[#B6F36A]/60 flex items-center justify-center text-[#B6F36A]">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                ) : isCurrentTarget ? (
                  <span className="w-6 h-6 rounded-full bg-[#8B5CF6]/30 border border-[#C4B5FD]/60 flex items-center justify-center text-[#B6F36A]">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-mono-num">
                    {idx + 1}
                  </span>
                )}
              </div>
              <p className="text-[10px] font-mono-num mt-1 opacity-80">
                {d.completed ? `${d.minutes}m` : isCurrentTarget ? 'Today' : '—'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
