import React, { useState } from 'react';
import { ArrowUpRight, Check, Gift, Sparkles, Wrench } from 'lucide-react';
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
  const { preferredLanguage, isProSubscribed, setDailyCheckInModalOpen } = useSkillQuest();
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

  const completedCount = weeklyDays.filter((d) => d.completed).length;
  const baseRewardXp = streakDays >= 6 ? 75 : 35;
  const dailyRewardXp = isProSubscribed ? Math.round(baseRewardXp * 1.25) : baseRewardXp;

  const handleClaim = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasClaimedToday) {
      openExpanded();
      return;
    }
    setJustClaimed(true);
    onClaimDaily();
    window.setTimeout(() => setJustClaimed(false), 900);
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
      className="rounded-2xl border border-[#F59E0B]/35 bg-[#0A1024] hover:border-[#FBBF24]/65 p-5 sm:p-6 flex flex-col justify-between gap-5 cursor-pointer transition-colors"
    >
      {/* Top Row: Streak Count & Clear Primary Entry CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <GamificationIconContainer size="lg" tone={streakDays > 0 ? 'gold' : 'purple'}>
            <AssetIcon
              name="streak-flame"
              size="lg"
              glow={streakDays > 0 ? 'gold' : 'none'}
              dimmed={streakDays === 0}
            />
          </GamificationIconContainer>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#F8FAFC] tabular-nums" dir="ltr">
                {streakDays}
              </span>
              <span className="text-sm sm:text-base font-bold text-[#FDE68A]">
                {translateTriOrMulti(preferredLanguage, {
                  en: 'Day Streak',
                  ar: 'سلسلة التعلم اليومية',
                  fr: 'Jours de série',
                  es: 'Días de racha',
                  de: 'Tage-Serie',
                  tr: 'Günlük Seri',
                })}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-num text-xs text-[#CBD5E1] tabular-nums">
              <span dir="ltr" className="font-bold text-[#B6F36A]">
                +{dailyRewardXp} XP{isProSubscribed ? ' (PRO)' : ''}
              </span>
              <span className="text-[#6B7280]" aria-hidden="true">·</span>
              <span>
                {translateTriOrMulti(preferredLanguage, {
                  en: 'Completed',
                  ar: 'مكتمل',
                  fr: 'Complétés',
                  es: 'Completados',
                  de: 'Erledigt',
                  tr: 'Tamamlandı',
                })}{' '}
                <span dir="ltr" className="font-bold text-[#F8FAFC]">
                  {completedCount}/7
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClaim}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-transform ${
              hasClaimedToday
                ? 'bg-[#B6F36A]/12 text-[#B6F36A] border border-[#B6F36A]/40'
                : 'sq-btn-lime'
            } ${justClaimed ? 'scale-105' : ''}`}
          >
            {hasClaimedToday ? (
              <>
                <Check className="w-4 h-4" />
                <span>
                  {translateTriOrMulti(preferredLanguage, {
                    en: 'Checked In',
                    ar: 'تم التسجيل',
                    fr: 'Validé',
                    es: 'Registrado',
                    de: 'Erledigt',
                    tr: 'Alındı',
                  })}
                </span>
              </>
            ) : (
              <>
                <Gift className="w-4 h-4" />
                <span>
                  {translateTriOrMulti(preferredLanguage, {
                    en: `Check In +${dailyRewardXp}`,
                    ar: `تسجيل +${dailyRewardXp}`,
                    fr: `Valider +${dailyRewardXp}`,
                    es: `Registrar +${dailyRewardXp}`,
                    de: `Check-in +${dailyRewardXp}`,
                    tr: `Al +${dailyRewardXp}`,
                  })}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openExpanded();
            }}
            aria-label="Open Daily Check-In Hub"
            className="min-h-[40px] px-3 rounded-xl border border-white/12 bg-[#070B18] hover:border-[#F59E0B]/55 text-xs font-semibold text-[#FDE68A] inline-flex items-center gap-1 transition-colors shrink-0"
          >
            <span className="hidden sm:inline">
              {translateTriOrMulti(preferredLanguage, {
                en: 'Hub',
                ar: 'البوابة',
                fr: 'Ouvrir',
                es: 'Abrir',
                de: 'Details',
                tr: 'Aç',
              })}
            </span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Clean 7-Day Cadence Strip */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 pt-3 border-t border-white/10">
        {weeklyDays.map((d, idx) => {
          const isMissed = !d.completed && (idx < highestCompletedIdx || idx < todayIndex);
          const isCurrentTarget = idx === todayIndex && !d.completed && !isMissed;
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
              title={isMissed ? `Repair ${d.day}` : `Toggle ${d.day}`}
              className={`rounded-xl py-2.5 px-1 border text-center transition-colors ${
                d.completed
                  ? 'bg-[#102124] border-[#B6F36A]/45 text-[#F8FAFC]'
                  : isMissed
                    ? 'bg-[#211A0E] border-amber-400/50 text-amber-200 hover:bg-amber-500/20'
                    : isCurrentTarget
                      ? 'bg-[#171638] border-[#8B5CF6]/70 text-[#F8FAFC]'
                      : 'bg-[#070B18] border-white/10 text-[#6B7280] hover:border-white/25'
              }`}
            >
              <p className="text-[11px] font-semibold truncate">
                {translateDay(d.day, preferredLanguage)}
              </p>
              <div className="mt-1.5 flex items-center justify-center">
                {d.completed ? (
                  <span className="w-6 h-6 rounded-full bg-[#B6F36A]/18 border border-[#B6F36A]/55 flex items-center justify-center text-[#B6F36A]">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                ) : isMissed ? (
                  <span className="w-6 h-6 rounded-full bg-amber-400/20 border border-amber-300/55 flex items-center justify-center text-amber-300">
                    <Wrench className="w-3 h-3" />
                  </span>
                ) : isCurrentTarget ? (
                  <span className="w-6 h-6 rounded-full bg-[#8B5CF6]/28 border border-[#C4B5FD]/55 flex items-center justify-center text-[#B6F36A]">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-mono-num tabular-nums">
                    {idx === 6 ? '★' : idx + 1}
                  </span>
                )}
              </div>
              <p className="text-[10px] font-mono-num mt-1 opacity-85 tabular-nums truncate">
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
                          fr: 'Auj.',
                          es: 'Hoy',
                          de: 'Heute',
                          tr: 'Bugün',
                        })
                      : idx === 6
                        ? '+75'
                        : '—'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
