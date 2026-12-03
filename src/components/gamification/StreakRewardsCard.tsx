import React, { useState } from 'react';
import { Check, Gift, Maximize2, Sparkles, Wrench } from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { translateDay } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import { WeeklyDayProgress } from '../../types/skillquest';
import { AssetIcon } from '../ui/AssetKitPrimitives';
import { GamificationIconContainer } from './GamificationIcons';

interface StreakRewardsCardProps {
  streakDays: number;
  weeklyDays: WeeklyDayProgress[];
  hasClaimedToday: boolean;
  onClaimDaily: () => void;
  onToggleDay: (dayIndex: number) => void;
  onExpand?: () => void;
}

export function StreakRewardsCard({
  streakDays,
  weeklyDays,
  hasClaimedToday,
  onClaimDaily,
  onToggleDay,
  onExpand,
}: StreakRewardsCardProps) {
  const { preferredLanguage, setDailyCheckInModalOpen } = useSkillQuest();
  const [justClaimed, setJustClaimed] = useState(false);

  const openExpanded = () => {
    if (onExpand) {
      onExpand();
    } else {
      setDailyCheckInModalOpen(true);
    }
  };

  const todayIndex = (() => {
    const firstIncomplete = weeklyDays.findIndex((d) => !d.completed);
    return firstIncomplete >= 0 ? firstIncomplete : weeklyDays.length - 1;
  })();

  const highestCompletedIdx = weeklyDays.reduce(
    (acc, d, idx) => (d.completed ? idx : acc),
    -1
  );

  const dailyRewardXp = streakDays >= 6 ? 75 : 35;

  const handleClaim = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasClaimedToday) {
      openExpanded();
      return;
    }
    setJustClaimed(true);
    onClaimDaily();
    window.setTimeout(() => setJustClaimed(false), 1200);
  };

  return (
    <div
      onClick={openExpanded}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openExpanded();
        }
      }}
      className="sq-card-gold rounded-2xl p-5 sm:p-6 relative overflow-hidden cursor-pointer hover:border-[#F59E0B]/65 transition-all group"
    >
      <div
        className="pointer-events-none absolute -top-14 -right-10 w-40 h-40 rounded-full blur-3xl opacity-22"
        style={{ background: streakDays > 0 ? '#F59E0B' : '#8B5CF6' }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                {translateTriOrMulti(preferredLanguage, {
                  en: 'Day Streak',
                  ar: 'سلسلة الأيام',
                  fr: 'Jours de série',
                  es: 'Días de racha',
                  de: 'Tage-Serie',
                  tr: 'Günlük Seri',
                })}
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              {translateTriOrMulti(preferredLanguage, {
                en: 'Click to expand check-in & repair missed days',
                ar: 'اضغط للتكبير، التسجيل اليومي وترقيع الأيام الفائتة',
                fr: 'Cliquez pour agrandir et réparer les jours manqués',
                es: 'Haz clic para ampliar y reparar días perdidos',
                de: 'Klicken zum Vergrößern & Tage reparieren',
                tr: 'Genişletmek ve kaçırılan günleri onarmak için tıkla',
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClaim}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all shrink-0 ${
              hasClaimedToday
                ? 'bg-[#B6F36A]/15 text-[#B6F36A] border border-[#B6F36A]/45'
                : 'sq-btn-primary text-white'
            } ${justClaimed ? 'scale-105' : ''}`}
          >
            {hasClaimedToday ? (
              <>
                <Check className="w-4 h-4" />
                <span>
                  {translateTriOrMulti(preferredLanguage, {
                    en: 'Claimed',
                    ar: 'تم التسجيل',
                    fr: 'Validé',
                    es: 'Reclamado',
                    de: 'Erhalten',
                    tr: 'Alındı',
                  })}
                </span>
              </>
            ) : (
              <>
                <Gift className="w-4 h-4 text-[#B6F36A]" />
                <span>+{dailyRewardXp} XP</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openExpanded();
            }}
            aria-label="Expand Daily Check-In"
            className="w-10 h-10 rounded-xl border border-[#F59E0B]/40 bg-[#0D1326] hover:bg-[#F59E0B]/15 text-[#FDE68A] flex items-center justify-center transition-colors shrink-0"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 7-Day Progression Strip */}
      <div className="relative z-10 grid grid-cols-7 gap-1.5 sm:gap-2 mt-5">
        {weeklyDays.map((d, idx) => {
          const isMissed = !d.completed && (idx < highestCompletedIdx || idx < todayIndex);
          const isCurrentTarget = idx === todayIndex && !d.completed && !isMissed;
          const isBonusDay = idx === weeklyDays.length - 1;
          return (
            <button
              key={d.day}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (isMissed) {
                  openExpanded();
                } else {
                  onToggleDay(idx);
                }
              }}
              title={isMissed ? `Repair ${d.day} via Pi Ad` : `Toggle ${d.day} activity`}
              className={`group rounded-xl py-2.5 px-1 border text-center transition-all relative ${
                d.completed
                  ? 'bg-gradient-to-b from-[#B6F36A]/20 to-[#B6F36A]/8 border-[#B6F36A]/55 text-[#F3F4F6] shadow-[0_0_16px_-6px_rgba(182,243,106,0.5)]'
                  : isMissed
                    ? 'bg-amber-500/15 border-amber-400/55 text-amber-200 hover:bg-amber-500/25'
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

              <p className="text-[11px] font-semibold">{translateDay(d.day, preferredLanguage)}</p>
              <div className="mt-1.5 flex items-center justify-center">
                {d.completed ? (
                  <span className="w-6 h-6 rounded-full bg-[#B6F36A]/20 border border-[#B6F36A]/60 flex items-center justify-center text-[#B6F36A]">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                ) : isMissed ? (
                  <span className="w-6 h-6 rounded-full bg-amber-400/20 border border-amber-300/60 flex items-center justify-center text-amber-300">
                    <Wrench className="w-3 h-3" />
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
                {d.completed
                  ? `${d.minutes}${preferredLanguage === 'ar' ? 'د' : 'm'}`
                  : isMissed
                    ? translateTriOrMulti(preferredLanguage, {
                        en: 'Repair',
                        ar: 'ترقيع',
                        fr: 'Réparer',
                        es: 'Reparar',
                        de: 'Retten',
                        tr: 'Onar',
                      })
                    : isCurrentTarget
                      ? translateTriOrMulti(preferredLanguage, {
                          en: 'Today',
                          ar: 'اليوم',
                          fr: "Auj.",
                          es: 'Hoy',
                          de: 'Heute',
                          tr: 'Bugün',
                        })
                      : '—'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
