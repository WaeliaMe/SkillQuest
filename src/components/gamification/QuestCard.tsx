import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLocalizedQuest } from '../../data/catalog';
import { getUiCopy } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import { Quest } from '../../types/skillquest';
import {
  AssetIcon,
  getQuestPedestalSpritePath,
  KitCategoryBadge,
  KitDifficultyBadge,
  KitStatChip,
} from '../ui/AssetKitPrimitives';
import { XpProgressTrack } from './XpProgressTrack';

interface QuestCardProps {
  quest: Quest;
  completed: boolean;
  checkedCount: number;
  onOpen: (questId: string) => void;
}

export function QuestCard({
  quest,
  completed,
  checkedCount,
  onOpen,
}: QuestCardProps) {
  const { preferredLanguage } = useSkillQuest();
  const copy = getUiCopy(preferredLanguage);
  const locQuest = getLocalizedQuest(quest, preferredLanguage);
  const pedestalSpriteSrc = getQuestPedestalSpritePath(quest.id, quest.categoryId);
  const totalReqs = locQuest.requirements.length;
  const inProgress = !completed && checkedCount > 0;
  const stepPercent = completed
    ? 100
    : totalReqs > 0
    ? Math.round((checkedCount / totalReqs) * 100)
    : 0;

  const ctaLabel = completed
    ? translateTriOrMulti(preferredLanguage, {
        en: 'Review Quest',
        ar: 'مراجعة المهمة',
        fr: 'Revoir la quête',
        es: 'Revisar misión',
        de: 'Quest ansehen',
        tr: 'Görevi İncele',
      })
    : inProgress
    ? translateTriOrMulti(preferredLanguage, {
        en: 'Continue Quest',
        ar: 'متابعة المهمة',
        fr: 'Continuer',
        es: 'Continuar misión',
        de: 'Quest fortsetzen',
        tr: 'Göreve Devam Et',
      })
    : translateTriOrMulti(preferredLanguage, {
        en: 'Start Quest',
        ar: 'ابدأ المهمة',
        fr: 'Démarrer',
        es: 'Iniciar misión',
        de: 'Quest starten',
        tr: 'Göreve Başla',
      });

  return (
    <article
      onClick={() => onOpen(locQuest.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(locQuest.id);
        }
      }}
      className={`sq-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden ${
        completed ? 'border-[#B6F36A]/45' : ''
      }`}
    >
      <div
        className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl opacity-16 group-hover:opacity-28 transition-opacity"
        style={{ background: completed ? '#B6F36A' : '#38BDF8' }}
        aria-hidden="true"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <KitCategoryBadge categoryId={locQuest.categoryId} />
            {locQuest.isDailyQuest && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B6F36A] bg-[#0B1218]/90 border border-[#B6F36A]/45 px-2 py-0.5 rounded-full">
                {translateTriOrMulti(preferredLanguage, {
                  en: 'Daily',
                  ar: 'يومية',
                  fr: 'Quotidienne',
                  es: 'Diaria',
                  de: 'Täglich',
                  tr: 'Günlük',
                })}
              </span>
            )}
            {completed && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#B6F36A] bg-[#0B1218]/85 border border-[#B6F36A]/35 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                {copy.checkIn.done}
              </span>
            )}
          </div>
          <KitStatChip
            icon={completed ? 'verified-shield' : 'sq-emblem-3d'}
            label={`+${locQuest.xpReward} XP`}
            tone="lime"
            className="shrink-0"
          />
        </div>

        <div className="flex items-center gap-3.5 sm:gap-4">
          <div className="relative w-24 h-24 sm:w-28 sm:h-24 flex items-center justify-center shrink-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-full bg-[#8B5CF6]/35 blur-xl"
            />
            <img
              src={pedestalSpriteSrc}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="relative z-10 w-full h-full object-contain drop-shadow-[0_10px_22px_rgba(56,189,248,0.35)] transition-transform duration-300 group-hover:scale-105"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-display text-[15px] sm:text-base font-bold text-[#F3F4F6] group-hover:text-white transition-colors leading-snug">
              {locQuest.title}
            </h3>
            <p className="text-xs text-[#9CA3AF] mt-1.5 leading-relaxed line-clamp-2 sm:line-clamp-3">
              {locQuest.summary}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <KitDifficultyBadge difficulty={locQuest.difficulty} />
              <span aria-hidden="true" className="text-white/20 text-xs">
                |
              </span>
              <KitStatChip
                icon="quest-checklist"
                label={`${totalReqs} ${copy.classroom.stepsLabel}`}
              />
            </div>
          </div>
        </div>

        <div className="mt-4">
          <XpProgressTrack
            variant="compact"
            percent={stepPercent}
            currentValueLabel={translateTriOrMulti(preferredLanguage, {
              en: 'Checklist',
              ar: 'قائمة التحقق',
              fr: 'Étapes',
              es: 'Lista',
              de: 'Checkliste',
              tr: 'Liste',
            })}
            targetValueLabel={`${checkedCount}/${totalReqs} ${copy.classroom.stepsLabel}`}
          />
        </div>
      </div>

      <div className="relative z-10 mt-4 pt-3.5 border-t border-[#8B5CF6]/20 flex items-center justify-between gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#D1D5DB] min-w-0">
          <AssetIcon
            name={completed ? 'verified-shield' : 'quest-checklist'}
            size="xs"
            glow="none"
          />
          <span className="truncate">
            {completed
              ? translateTriOrMulti(preferredLanguage, {
                  en: 'Deliverable logged',
                  ar: 'تم توثيق الإنجاز',
                  fr: 'Livrable enregistré',
                  es: 'Entregable guardado',
                  de: 'Ergebnis gespeichert',
                  tr: 'Çıktı kaydedildi',
                })
              : `${totalReqs} ${copy.classroom.stepsLabel}`}
          </span>
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full transition-all whitespace-nowrap shrink-0 ${
            completed
              ? 'bg-white/5 text-[#D1D5DB] border border-white/15 group-hover:border-[#B6F36A]/45'
              : 'sq-btn-primary text-white'
          }`}
        >
          {ctaLabel}
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180" />
        </span>
      </div>
    </article>
  );
}

interface DailyQuestSpotlightCardProps {
  quest: Quest;
  completed: boolean;
  checkedCount: number;
  onStart: (questId: string) => void;
}

export function DailyQuestSpotlightCard({
  quest,
  completed,
  checkedCount,
  onStart,
}: DailyQuestSpotlightCardProps) {
  const { preferredLanguage } = useSkillQuest();
  const copy = getUiCopy(preferredLanguage);
  const locQuest = getLocalizedQuest(quest, preferredLanguage);
  const totalReqs = locQuest.requirements.length;
  const stepPercent = completed
    ? 100
    : totalReqs > 0
    ? Math.round((checkedCount / totalReqs) * 100)
    : 0;

  return (
    <div className="sq-card-cyan rounded-2xl p-6 relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-20 -right-12 w-56 h-56 rounded-full bg-[#38BDF8]/15 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="relative w-20 h-20 sm:w-28 sm:h-24 flex items-center justify-center shrink-0">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-1.5 rounded-full blur-xl ${
                completed ? 'bg-[#B6F36A]/30' : 'bg-[#8B5CF6]/40'
              }`}
            />
            <img
              src={getQuestPedestalSpritePath(locQuest.id, locQuest.categoryId)}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="relative z-10 w-full h-full object-contain drop-shadow-[0_10px_22px_rgba(139,92,246,0.55)]"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#DDD6FE]">
                {translateTriOrMulti(preferredLanguage, {
                  en: 'Daily Quest',
                  ar: 'مهمة اليوم',
                  fr: 'Quête du jour',
                  es: 'Misión diaria',
                  de: 'Tages-Quest',
                  tr: 'Günlük Görev',
                })}
              </span>
              <KitCategoryBadge categoryId={locQuest.categoryId} />
              <KitDifficultyBadge difficulty={locQuest.difficulty} />
              <KitStatChip
                icon="quest-checklist"
                label={`${totalReqs} ${copy.classroom.stepsLabel}`}
              />
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[#F3F4F6] mt-2">
              {locQuest.title}
            </h2>
            <p className="text-sm text-[#9CA3AF] mt-1 leading-relaxed max-w-2xl">
              {locQuest.summary}
            </p>

            {(checkedCount > 0 || completed) && (
              <div className="mt-3 max-w-md">
                <XpProgressTrack
                  variant="compact"
                  percent={stepPercent}
                  currentValueLabel={translateTriOrMulti(preferredLanguage, {
                    en: 'Quest Readiness',
                    ar: 'جاهزية المهمة',
                    fr: 'Avancement',
                    es: 'Progreso',
                    de: 'Fortschritt',
                    tr: 'Hazırlık',
                  })}
                  targetValueLabel={`${checkedCount}/${totalReqs} ${copy.classroom.stepsLabel}`}
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
          <KitStatChip
            icon="sq-emblem-3d"
            label={`+${locQuest.xpReward} XP`}
            tone="lime"
            className="px-3 py-1 text-xs"
          />
          <button
            type="button"
            onClick={() => onStart(locQuest.id)}
            className="sq-btn-primary text-sm font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-2 whitespace-nowrap"
          >
            {completed
              ? translateTriOrMulti(preferredLanguage, {
                  en: 'Review Quest',
                  ar: 'مراجعة المهمة',
                  fr: 'Revoir',
                  es: 'Revisar',
                  de: 'Ansehen',
                  tr: 'İncele',
                })
              : checkedCount > 0
              ? translateTriOrMulti(preferredLanguage, {
                  en: 'Continue Quest',
                  ar: 'متابعة المهمة',
                  fr: 'Continuer',
                  es: 'Continuar',
                  de: 'Fortsetzen',
                  tr: 'Devam Et',
                })
              : translateTriOrMulti(preferredLanguage, {
                  en: 'Start Quest',
                  ar: 'ابدأ المهمة',
                  fr: 'Démarrer',
                  es: 'Iniciar',
                  de: 'Starten',
                  tr: 'Başla',
                })}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}
