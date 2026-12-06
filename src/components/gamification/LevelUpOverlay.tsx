import React, { useEffect } from 'react';
import { ArrowRight, Award, Sparkles, Zap } from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getLocalizedRankTier, getNextLevelRewards, getRankTierInfo } from '../../data/catalog';
import { getUiCopy } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import { playLevelUpFanfare } from '../../services/gameSoundEffects';
import { LevelEmblem } from './LevelEmblem';

const PARTICLES = [
  { left: '10%', delay: '0s', color: '#B6F36A', size: 'w-2 h-2' },
  { left: '18%', delay: '0.3s', color: '#A78BFA', size: 'w-1.5 h-1.5' },
  { left: '26%', delay: '0.7s', color: '#FDE68A', size: 'w-2 h-2' },
  { left: '35%', delay: '0.15s', color: '#B6F36A', size: 'w-2 h-2' },
  { left: '44%', delay: '0.9s', color: '#DDD6FE', size: 'w-1.5 h-1.5' },
  { left: '54%', delay: '0.45s', color: '#38BDF8', size: 'w-2 h-2' },
  { left: '64%', delay: '0.2s', color: '#B6F36A', size: 'w-2.5 h-2.5' },
  { left: '74%', delay: '0.65s', color: '#FBBF24', size: 'w-1.5 h-1.5' },
  { left: '84%', delay: '0.35s', color: '#A78BFA', size: 'w-2 h-2' },
  { left: '91%', delay: '0.8s', color: '#B6F36A', size: 'w-1.5 h-1.5' },
];

export function LevelUpOverlay() {
  const { levelUpEvent, dismissLevelUp, profile, navigate, preferredLanguage } = useSkillQuest();
  const copy = getUiCopy(preferredLanguage);

  useEffect(() => {
    if (levelUpEvent) {
      playLevelUpFanfare();
    }
  }, [levelUpEvent]);

  if (!levelUpEvent) return null;

  const prevRank = getLocalizedRankTier(getRankTierInfo(levelUpEvent.previousLevel), preferredLanguage);
  const newRank = getLocalizedRankTier(getRankTierInfo(levelUpEvent.newLevel), preferredLanguage);
  const isRankAdvance = prevRank.id !== newRank.id;
  const rewardsPreview = getNextLevelRewards(levelUpEvent.newLevel, profile).slice(0, 2);

  return (
    <div
      dir={preferredLanguage === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060913]/88 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-headline"
    >
      <div className="sq-card sq-level-pop max-w-md w-full rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden border-[#B6F36A]/50">
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-gradient-to-b from-[#8B5CF6]/55 via-[#B6F36A]/22 to-transparent blur-3xl"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute inset-x-0 bottom-10 h-56 overflow-hidden"
          aria-hidden="true"
        >
          {PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className={`sq-particle-rise absolute bottom-0 rounded-full ${p.size}`}
              style={{
                left: p.left,
                animationDelay: p.delay,
                backgroundColor: p.color,
                boxShadow: `0 0 12px ${p.color}`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#B6F36A] bg-[#B6F36A]/15 border border-[#B6F36A]/45 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isRankAdvance
                ? translateTriOrMulti(preferredLanguage, {
                    en: 'New Rank Tier Unlocked',
                    ar: 'تم فتح رتبة جديدة',
                    fr: 'Nouveau rang débloqué',
                    es: 'Nuevo rango desbloqueado',
                    de: 'Neuer Rang freigeschaltet',
                    tr: 'Yeni Rütbe Açıldı',
                  })
                : translateTriOrMulti(preferredLanguage, {
                    en: 'Level Up Achieved',
                    ar: 'ترقية مستوى جديدة',
                    fr: 'Niveau supérieur atteint',
                    es: 'Subida de nivel lograda',
                    de: 'Levelaufstieg erreicht',
                    tr: 'Seviye Atlandı',
                  })}
            </span>
          </div>

          <div className="mt-4 flex justify-center relative">
            <div
              className="pointer-events-none absolute inset-0 m-auto w-36 h-36 rounded-full border border-[#8B5CF6]/45 animate-ping opacity-25"
              aria-hidden="true"
            />
            <LevelEmblem level={levelUpEvent.newLevel} size="hero" className="sq-float-slow" />
          </div>

          <h2
            id="level-up-headline"
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#F3F4F6] via-[#DDD6FE] to-[#B6F36A] mt-2"
          >
            {translateTriOrMulti(preferredLanguage, {
              en: 'LEVEL UP!',
              ar: 'تهانينا! مستوى جديد',
              fr: 'NIVEAU SUPÉRIEUR !',
              es: '¡SUBISTE DE NIVEL!',
              de: 'LEVEL UP!',
              tr: 'SEVİYE ATLADIN!',
            })}
          </h2>

          <div className="mt-3 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-xl bg-[#0B1020]/90 border border-[#8B5CF6]/35 font-mono-num text-sm">
            <span className="text-[#9CA3AF]">{copy.common.level} {levelUpEvent.previousLevel}</span>
            <ArrowRight className="w-4 h-4 text-[#B6F36A] rtl:rotate-180" />
            <span className="text-[#B6F36A] font-bold">{copy.common.level} {levelUpEvent.newLevel}</span>
          </div>

          <p className="text-sm font-semibold text-[#DDD6FE] mt-3">
            {newRank.label} · {newRank.subtitle}
          </p>

          <div className="mt-4 rounded-2xl bg-[#0C1122]/90 border border-white/10 p-4 space-y-3">
            <div>
              <p className="text-xs text-[#9CA3AF]">{levelUpEvent.sourceLabel}</p>
              <p className="font-mono-num text-lg font-bold text-[#B6F36A] mt-0.5 inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span>+{levelUpEvent.xpGained} XP</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-white/10 text-start">
              {rewardsPreview.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl bg-[#141B33] border border-[#8B5CF6]/25 px-3 py-2"
                >
                  <p className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider">
                    {r.subtitle}
                  </p>
                  <p className="text-xs font-bold text-[#F3F4F6] truncate mt-0.5 inline-flex items-center gap-1">
                    <Award className="w-3 h-3 text-[#B6F36A] shrink-0" />
                    <span className="truncate">{r.title}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                dismissLevelUp();
                navigate('levels');
              }}
              className="sq-glass-btn flex-1 min-h-[44px] py-3 rounded-xl text-xs font-semibold text-[#DDD6FE]"
            >
              {copy.nav.levels}
            </button>
            <button
              type="button"
              onClick={dismissLevelUp}
              className="sq-btn-primary flex-1 min-h-[44px] py-3 rounded-xl text-xs font-semibold text-white"
            >
              {translateTriOrMulti(preferredLanguage, {
                en: 'Continue',
                ar: 'متابعة',
                fr: 'Continuer',
                es: 'Continuar',
                de: 'Weiter',
                tr: 'Devam Et',
              })}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
