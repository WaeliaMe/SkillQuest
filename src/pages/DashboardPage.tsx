import React from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Crown,
  Flame,
  GraduationCap,
  Lock,
  PlusCircle,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { AchievementBadge } from '../components/gamification/AchievementBadge';
import { DailyMiningCard } from '../components/gamification/DailyMiningCard';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { LevelRankCard } from '../components/gamification/LevelEmblem';
import { DailyQuestSpotlightCard } from '../components/gamification/QuestCard';
import { SkillMapSection } from '../components/gamification/SkillMapSection';
import { StreakRewardsCard } from '../components/gamification/StreakRewardsCard';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  getCategoryAssetName,
  KitCircularProgress,
  KitStatChip,
} from '../components/ui/AssetKitPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionBackdrop } from '../components/ui/SectionBackdrop';
import { MONTHLY_SUBSCRIPTION_PRICE_PI, useSkillQuest } from '../context/SkillQuestContext';
import {
  ACHIEVEMENTS,
  getLocalizedLearningPath,
  getLocalizedRankTier,
  LEARNING_PATHS,
  QUESTS,
} from '../data/catalog';
import { getLocalizedCategories } from '../data/taxonomy';
import { getUiCopy } from '../lib/i18n';
import { translateTriOrMulti } from '../lib/languages';
import type { LearningLanguage } from '../types/skillquest';

export function DashboardPage() {
  const {
    profile,
    levelInfo,
    navigate,
    toggleWeeklyDay,
    hasClaimedDailyToday,
    claimDailyReward,
    setDailyCheckInModalOpen,
    preferredLanguage,
    isProSubscribed,
  } = useSkillQuest();

  const ui = getUiCopy(preferredLanguage);
  const t = <T,>(map: Record<LearningLanguage, T>): T =>
    translateTriOrMulti(preferredLanguage, map);
  const localizedRank = getLocalizedRankTier(levelInfo.rank, preferredLanguage);
  const localizedCategories = getLocalizedCategories(preferredLanguage);

  const enrolledPaths = LEARNING_PATHS.filter((p) => profile.enrolledPathIds.includes(p.id));
  const dailyQuest =
    QUESTS.find((q) => q.isDailyQuest && !profile.completedQuestIds.includes(q.id)) ??
    QUESTS.find((q) => q.isDailyQuest) ??
    QUESTS[0];

  const isDailyCompleted = profile.completedQuestIds.includes(dailyQuest.id);
  const dailyCheckedCount = (profile.questChecklist[dailyQuest.id] ?? []).length;

  const weeklyGoalPct = Math.min(
    100,
    Math.round((profile.weeklyEarnedXp / Math.max(1, profile.weeklyGoalXp)) * 100)
  );
  const completedDaysCount = profile.weeklyDays.filter((d) => d.completed).length;

  const recentAchievements = ACHIEVEMENTS.filter((a) =>
    profile.unlockedAchievementIds.includes(a.id)
  ).slice(0, 3);

  const activeQuestsCount = QUESTS.filter(
    (q) => !profile.completedQuestIds.includes(q.id)
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-7 space-y-5 md:space-y-6">
      {/* Compact 4-Metric Status Strip (Lives cleanly inside page instead of crowding Top Nav) */}
      <section
        aria-label={ui.views.dashboard}
        className="rounded-2xl border border-white/12 bg-[#0A1024]/95 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-white/10 overflow-hidden"
      >
        <button
          type="button"
          onClick={() => navigate('wallet')}
          className="px-4 py-3 flex items-center justify-between gap-2 text-start hover:bg-white/[0.03] transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg border border-[#F59E0B]/45 bg-[#F59E0B]/12 flex items-center justify-center font-display font-extrabold text-sm text-[#FBBF24] shrink-0">
              π
            </span>
            <div className="min-w-0">
              <p className="text-[11px] text-[#9CA3AF]">Test-π</p>
              <p className="font-mono-num text-sm font-bold text-[#F8FAFC] tabular-nums" dir="ltr">
                {(profile.testPiBalance ?? 0).toFixed(2)}
              </p>
            </div>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[#6B7280] shrink-0 rtl:rotate-180" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => navigate('wallet')}
          className="px-4 py-3 flex items-center justify-between gap-2 text-start hover:bg-white/[0.03] transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/12 flex items-center justify-center shrink-0">
              <AssetIcon name="sq-emblem-3d" size="xs" glow="cyan" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                <span>SQT</span>
                <Lock className="w-2.5 h-2.5 text-amber-300" aria-hidden="true" />
              </p>
              <p className="font-mono-num text-sm font-bold text-[#BAE6FD] tabular-nums" dir="ltr">
                {(profile.skillTokens ?? 0).toLocaleString()}
              </p>
            </div>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[#6B7280] shrink-0 rtl:rotate-180" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setDailyCheckInModalOpen(true)}
          className="px-4 py-3 flex items-center justify-between gap-2 text-start hover:bg-white/[0.03] transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/12 flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] text-[#9CA3AF]">{ui.common.streak}</p>
              <p className="font-mono-num text-sm font-bold text-[#FDE68A] tabular-nums">
                {profile.streakDays} {ui.common.days}
              </p>
            </div>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[#6B7280] shrink-0 rtl:rotate-180" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => navigate('levels')}
          className="px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-white/[0.03] transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="w-8 h-8 rounded-lg border border-[#8B5CF6]/45 bg-[#8B5CF6]/15 flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-1 text-[11px] font-mono-num tabular-nums">
                <span className="font-bold text-[#F3F4F6]">Lv. {levelInfo.level}</span>
                <span className="text-[#B6F36A]" dir="ltr">
                  {levelInfo.xpIntoLevel}/{levelInfo.xpNeededForNext} XP
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#B6F36A]"
                  style={{ width: `${Math.min(100, Math.max(6, levelInfo.progressPercent))}%` }}
                />
              </div>
            </div>
          </div>
        </button>
      </section>

      {/* Immersive Home Hero Banner matching reference visual */}
      <section className="relative rounded-3xl overflow-hidden border border-white/12 bg-[#080D1F] p-5 sm:p-7 md:p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
        <SectionBackdrop section="home" variant="banner" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <GamificationIconContainer size="md" tone="purple">
                <AssetIcon name="sq-emblem-3d" size="md" glow="purple" />
              </GamificationIconContainer>
              <div>
                <p className="text-xs font-semibold text-[#38BDF8] mb-1">
                  SkillQuest · {localizedRank.label}
                </p>
                <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6]">
                  {t({
                    en: `Welcome back, ${profile.displayName.split(' ')[0]}!`,
                    ar: `أهلاً بعودتك، ${profile.displayName.split(' ')[0]}!`,
                    fr: `Bon retour, ${profile.displayName.split(' ')[0]} !`,
                    es: `¡Bienvenido de nuevo, ${profile.displayName.split(' ')[0]}!`,
                    de: `Willkommen zurück, ${profile.displayName.split(' ')[0]}!`,
                    tr: `Tekrar hoş geldin, ${profile.displayName.split(' ')[0]}!`,
                  })}
                </h1>
                <p className="text-sm text-[#D1D5DB] mt-1 leading-relaxed">
                  {profile.xp === 0 && profile.completedQuestIds.length === 0
                    ? t({
                        en: 'Start your skill assessment or pick a starter quest to earn your first XP.',
                        ar: 'ابدأ تقييم المهارات أو اختر مهمة بداية لتكسب أولى نقاط الخبرة.',
                        fr: 'Lancez votre évaluation ou choisissez une quête pour gagner vos premiers XP.',
                        es: 'Inicia tu evaluación o elige una misión inicial para ganar tus primeros XP.',
                        de: 'Starte deine Skill-Bewertung oder wähle eine erste Quest für deine ersten XP.',
                        tr: 'İlk XP puanlarını kazanmak için değerlendirmeyi başlat veya bir görev seç.',
                      })
                    : t({
                        en: "Keep going! You're one quest closer to your next rank milestone.",
                        ar: 'واصل التعلّم وطوّر مهاراتك خطوة بخطوة نحو أهدافك.',
                        fr: 'Continuez ! Vous êtes à une quête du prochain palier.',
                        es: '¡Sigue así! Estás a una misión de tu próximo rango.',
                        de: 'Weiter so! Nur noch eine Quest bis zum nächsten Meilenstein.',
                        tr: 'Devam et! Bir sonraki rütbe hedefine bir adım daha yakınsın.',
                      })}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('quest-detail', { questId: dailyQuest.id })}
                className="sq-btn-lime min-h-[44px] px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{ui.common.continueLearning}</span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => navigate('assessment')}
                className="sq-glass-btn min-h-[44px] px-4 py-2 rounded-xl text-xs md:text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-4 h-4 text-[#B6F36A]" strokeWidth={1.85} aria-hidden="true" />
                <span>
                  {profile.assessmentResult
                    ? t({
                        en: 'Recalibrate Path',
                        ar: 'إعادة ضبط المسار',
                        fr: 'Recalibrer le parcours',
                        es: 'Recalibrar ruta',
                        de: 'Pfad neu kalibrieren',
                        tr: 'Yolu Yeniden Kalibre Et',
                      })
                    : ui.nav.assessment}
                </span>
              </button>
            </div>
          </div>

          {/* Balanced 4-Tile KPI Bar matching reference screenshot */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-white/12 items-stretch">
            <button
              type="button"
              onClick={() => setDailyCheckInModalOpen(true)}
              className="rounded-xl bg-[#070B18]/80 border border-[#F59E0B]/35 hover:border-[#FBBF24]/75 px-3.5 py-2.5 flex items-center justify-between gap-2 text-start transition-colors"
            >
              <div>
                <p className="text-[11px] text-[#9CA3AF]">{ui.checkIn.streakDaysLabel}</p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#FDE68A] tabular-nums">
                  {profile.streakDays} {ui.common.days}
                </p>
              </div>
              <AssetIcon name="streak-flame" size="sm" glow="gold" />
            </button>

            <div className="rounded-xl bg-[#070B18]/80 border border-[#B6F36A]/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#9CA3AF]">
                  {t({
                    en: 'Total XP',
                    ar: 'إجمالي النقاط',
                    fr: 'XP Total',
                    es: 'XP Total',
                    de: 'Gesamt-XP',
                    tr: 'Toplam XP',
                  })}
                </p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#B6F36A] tabular-nums" dir="ltr">
                  {profile.xp.toLocaleString()} XP
                </p>
              </div>
              <AssetIcon name="sq-emblem-3d" size="sm" glow="lime" />
            </div>

            <button
              type="button"
              onClick={() => navigate('levels')}
              className="rounded-xl bg-[#070B18]/80 border border-[#8B5CF6]/30 hover:border-[#C4B5FD]/60 px-3.5 py-2.5 flex items-center justify-between gap-2 text-start transition-colors"
            >
              <div className="min-w-0">
                <p className="text-[11px] text-[#9CA3AF]">
                  {t({
                    en: 'Current Level',
                    ar: 'المستوى',
                    fr: 'Niveau actuel',
                    es: 'Nivel actual',
                    de: 'Aktuelles Level',
                    tr: 'Mevcut Seviye',
                  })}
                </p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#F3F4F6] tabular-nums truncate">
                  {levelInfo.level} · {localizedRank.label}
                </p>
              </div>
              <AssetIcon name="crown" size="sm" glow="gold" />
            </button>

            <button
              type="button"
              onClick={() => navigate('quests')}
              className="rounded-xl bg-[#070B18]/80 border border-[#38BDF8]/25 hover:border-[#38BDF8]/60 px-3.5 py-2.5 flex items-center justify-between gap-2 text-start transition-colors"
            >
              <div>
                <p className="text-[11px] text-[#9CA3AF]">
                  {t({
                    en: 'Active Quests',
                    ar: 'المهام المفتوحة',
                    fr: 'Quêtes actives',
                    es: 'Misiones activas',
                    de: 'Aktive Quests',
                    tr: 'Aktif Görevler',
                  })}
                </p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#BAE6FD] tabular-nums">
                  {activeQuestsCount}
                </p>
              </div>
              <AssetIcon name="target" size="sm" glow="cyan" />
            </button>
          </div>
        </div>
      </section>

      {/* Full-Width Daily Check-In Streak Card */}
      <StreakRewardsCard
        streakDays={profile.streakDays}
        weeklyDays={profile.weeklyDays}
        hasClaimedToday={hasClaimedDailyToday}
        onClaimDaily={claimDailyReward}
        onToggleDay={toggleWeeklyDay}
      />

      {/* Two-Column Row 1: Daily Quest Spotlight + Mining ("تعدين") */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 flex flex-col [&>*]:flex-1">
          <DailyQuestSpotlightCard
            quest={dailyQuest}
            completed={isDailyCompleted}
            checkedCount={dailyCheckedCount}
            onStart={(questId) => navigate('quest-detail', { questId })}
          />
        </div>
        <div className="lg:col-span-6 flex flex-col [&>*]:flex-1">
          <DailyMiningCard />
        </div>
      </div>

      {/* Two-Column Row 2: Test-Pi Wallet Summary + Single Monthly Pro Subscription */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Test-Pi Wallet Card */}
        <section className="lg:col-span-6 rounded-2xl border border-[#F59E0B]/35 bg-[#0A1024] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono-num text-[#FBBF24]">
                {t({
                  en: 'Test-Pi Wallet & Future SQT',
                  ar: 'محفظة Test-Pi',
                  fr: 'Portefeuille Test-Pi',
                  es: 'Billetera Test-Pi',
                  de: 'Test-Pi-Wallet',
                  tr: 'Test-Pi Cüzdanı',
                })}
              </p>
              <p className="text-xs text-[#9CA3AF]">
                {t({
                  en: 'Enter, deposit, and withdraw Test-Pi and track future SQT tokens.',
                  ar: 'أدخل وأودع واسحب رصيدك بسهولة مع متابعة رصيد SQT المستقبلي.',
                  fr: 'Entrez, déposez et retirez des Test-Pi en toute simplicité.',
                  es: 'Ingresa, deposita y retira Test-Pi y revisa tu saldo SQT.',
                  de: 'Test-Pi einzahlen, einbuchen, auszahlen und SQT verwalten.',
                  tr: 'Test-Pi ekleyin, yatırın, çekin ve SQT bakiyenizi izleyin.',
                })}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/12 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 text-[#FBBF24]" aria-hidden="true" />
            </div>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-3 rounded-xl border border-white/10 bg-[#070B18] px-4 py-3">
            <div className="flex items-baseline gap-2" dir="ltr">
              <span className="font-display text-3xl font-extrabold text-[#F8FAFC] tabular-nums">
                {(profile.testPiBalance ?? 0).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="font-mono-num text-sm font-bold text-[#FBBF24]">Test-π</span>
            </div>
            <div className="font-mono-num text-xs text-[#BAE6FD] inline-flex items-center gap-1.5 tabular-nums" dir="ltr">
              <Lock className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>{(profile.skillTokens ?? 0).toLocaleString()} SQT</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('wallet')}
              className="sq-btn-lime min-h-[42px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {t({
                  en: 'Enter',
                  ar: 'إدخال',
                  fr: 'Entrer',
                  es: 'Ingresar',
                  de: 'Eingeben',
                  tr: 'Gir',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('wallet')}
              className="min-h-[42px] px-3 rounded-xl border border-white/15 bg-[#070B18] hover:border-[#38BDF8]/50 text-xs font-semibold text-[#F3F4F6] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <ArrowDownLeft className="w-4 h-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
              <span>
                {t({
                  en: 'Deposit',
                  ar: 'إيداع',
                  fr: 'Dépôt',
                  es: 'Depósito',
                  de: 'Einzahlen',
                  tr: 'Yatır',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('wallet')}
              className="min-h-[42px] px-3 rounded-xl border border-white/15 bg-[#070B18] hover:border-[#F59E0B]/50 text-xs font-semibold text-[#F3F4F6] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <ArrowUpRight className="w-4 h-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
              <span>
                {t({
                  en: 'Withdraw',
                  ar: 'سحب',
                  fr: 'Retrait',
                  es: 'Retirar',
                  de: 'Auszahlen',
                  tr: 'Çek',
                })}
              </span>
            </button>
          </div>
        </section>

        {/* Single Monthly Subscription Plan Card */}
        <section className="lg:col-span-6 rounded-2xl border border-[#8B5CF6]/45 bg-gradient-to-b from-[#13173A] to-[#0A1024] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/12 flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5 text-[#FBBF24]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-extrabold text-[#F8FAFC] truncate">
                  SkillQuest Pro Monthly
                </h2>
                <p className="text-xs text-[#C4B5FD]">
                  {isProSubscribed
                    ? t({
                        en: 'Active Monthly Plan',
                        ar: 'اشتراكك الشهري نشط',
                        fr: 'Abonnement actif',
                        es: 'Suscripción activa',
                        de: 'Monatsabo aktiv',
                        tr: 'Aylık Abonelik Aktif',
                      })
                    : t({
                        en: 'Single Monthly Plan · Test-Pi',
                        ar: 'الباقة الشهرية الوحيدة · Test-Pi',
                        fr: 'Plan Mensuel Unique · Test-Pi',
                        es: 'Plan Mensual Único · Test-Pi',
                        de: 'Einzelnes Monatsabo · Test-Pi',
                        tr: 'Tek Aylık Plan · Test-Pi',
                      })}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#F59E0B]/40 bg-[#070B18]/90 px-3 py-2 text-center shrink-0">
              <p className="font-display text-base font-extrabold text-[#FBBF24] tabular-nums" dir="ltr">
                {MONTHLY_SUBSCRIPTION_PRICE_PI} Test-π
              </p>
              <p className="text-[10px] text-[#9CA3AF]">
                {t({
                  en: '30 days',
                  ar: 'كل 30 يوماً',
                  fr: '30 jours',
                  es: '30 días',
                  de: '30 Tage',
                  tr: '30 gün',
                })}
              </p>
            </div>
          </div>

          <ul className="space-y-2 text-xs text-[#E5E7EB]">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B6F36A] shrink-0" aria-hidden="true" />
              <span>
                {t({
                  en: '+25% Bonus XP on lessons and daily check-ins',
                  ar: 'زيادة تلقائية 25%+ في نقاط XP عند إكمال الدروس',
                  fr: '+25% de bonus XP sur les leçons et présences',
                  es: '+25% de XP extra en lecciones y registros',
                  de: '+25% Bonus-XP auf Lektionen und Check-ins',
                  tr: 'Derslerde ve günlük girişlerde +%25 ekstra XP',
                })}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B6F36A] shrink-0" aria-hidden="true" />
              <span>
                {t({
                  en: 'HD AI lesson visuals & priority interactive teaching',
                  ar: 'شرائح شرح عالية الدقة (HD) وتدريس تفاعلي متقدم',
                  fr: 'Visuels IA haute définition (HD) débloqués',
                  es: 'Diapositivas visuales IA en alta definición (HD)',
                  de: 'HD-KI-Lernfolien im interaktiven Studio',
                  tr: 'Etkileşimli stüdyoda HD görsel ders slaytları',
                })}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B6F36A] shrink-0" aria-hidden="true" />
              <span>
                {t({
                  en: 'Pro supporter distinction & priority streak protection',
                  ar: 'شارة الداعم المحترف وحماية متقدمة لسلسلة الأيام',
                  fr: 'Statut Pro et protection de série sur votre profil',
                  es: 'Distinción Pro y protección de racha avanzada',
                  de: 'Pro-Status und erweiterter Serienschutz',
                  tr: 'Pro destekçi rozeti ve seri koruması',
                })}
              </span>
            </li>
          </ul>

          <button
            type="button"
            onClick={() => navigate('wallet')}
            className={`w-full min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors ${
              isProSubscribed
                ? 'border border-[#B6F36A]/50 bg-[#B6F36A]/15 text-[#B6F36A] hover:bg-[#B6F36A]/22'
                : 'bg-[#F59E0B] hover:bg-[#FBBF24] text-[#070B18]'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isProSubscribed
                ? t({
                    en: 'Manage Pro Monthly Plan',
                    ar: 'إدارة الاشتراك الشهري النشط',
                    fr: 'Gérer l’abonnement Pro',
                    es: 'Administrar Plan Pro',
                    de: 'Pro-Abo verwalten',
                    tr: 'Pro Aboneliği Yönet',
                  })
                : t({
                    en: 'Subscribe Monthly',
                    ar: 'اشترك شهرياً الآن',
                    fr: 'S’abonner mensuellement',
                    es: 'Suscribirse al mes',
                    de: 'Monatsabo starten',
                    tr: 'Aylık Abone Ol',
                  })}
            </span>
            <span dir="ltr" className="font-mono-num">
              ({MONTHLY_SUBSCRIPTION_PRICE_PI} Test-π)
            </span>
          </button>
        </section>
      </div>

      {/* Level Rank Card (Balanced Companion Section) */}
      <LevelRankCard
        xp={profile.xp}
        level={levelInfo.level}
        xpIntoLevel={levelInfo.xpIntoLevel}
        xpNeededForNext={levelInfo.xpNeededForNext}
        progressPercent={levelInfo.progressPercent}
        onActionClick={() => navigate('levels')}
        actionLabel={t({
          en: 'View Rank Tiers',
          ar: 'عرض الرتب والمستويات',
          fr: 'Voir les rangs',
          es: 'Ver rangos',
          de: 'Ränge ansehen',
          tr: 'Rütbeleri Gör',
        })}
      />

      {/* Interactive My Skill Map Section */}
      <SkillMapSection />

      {/* Weekly XP Goal & My Learning Path */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 sq-card-cyan rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <GamificationIconContainer size="md" tone="purple">
                <AssetIcon name="growth-chart" size="md" glow="cyan" />
              </GamificationIconContainer>
              <div>
                <p className="text-xs text-[#9CA3AF]">
                  {t({
                    en: 'Weekly XP Target',
                    ar: 'هدف النقاط الأسبوعي',
                    fr: 'Objectif XP hebdomadaire',
                    es: 'Meta semanal de XP',
                    de: 'Wöchentliches XP-Ziel',
                    tr: 'Haftalık XP Hedefi',
                  })}
                </p>
                <p className="font-display text-xl font-bold text-[#F3F4F6] tabular-nums" dir="ltr">
                  {profile.weeklyEarnedXp.toLocaleString()} / {profile.weeklyGoalXp.toLocaleString()} XP
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <KitStatChip
                icon="calendar"
                label={`${completedDaysCount}/7 ${ui.common.days}`}
                tone="lime"
              />
              <KitCircularProgress percent={weeklyGoalPct} size={42} strokeWidth={4} />
            </div>
          </div>

          <XpProgressTrack
            variant="xp"
            percent={weeklyGoalPct}
            currentValueLabel={`${profile.weeklyEarnedXp.toLocaleString()} ${ui.common.xp}`}
            targetValueLabel={`${profile.weeklyGoalXp.toLocaleString()} ${ui.common.xp}`}
            helperLabel={
              weeklyGoalPct >= 100
                ? t({
                    en: 'Weekly XP target achieved! Keep shipping quests to climb faster.',
                    ar: 'تم تحقيق هدف XP الأسبوعي! واصل إنجاز المهام للصعود أسرع.',
                    fr: 'Objectif hebdomadaire atteint ! Continuez ainsi.',
                    es: '¡Meta semanal lograda! Sigue completando misiones.',
                    de: 'Wöchentliches XP-Ziel erreicht! Mach weiter so.',
                    tr: 'Haftalık XP hedefi tamamlandı! Daha hızlı yükselmek için devam et.',
                  })
                : t({
                    en: `${Math.max(0, profile.weeklyGoalXp - profile.weeklyEarnedXp).toLocaleString()} XP remaining for this week's target`,
                    ar: `متبقٍ ${Math.max(0, profile.weeklyGoalXp - profile.weeklyEarnedXp).toLocaleString()} نقطة لتحقيق هدف هذا الأسبوع`,
                    fr: `Plus que ${Math.max(0, profile.weeklyGoalXp - profile.weeklyEarnedXp).toLocaleString()} XP pour l’objectif`,
                    es: `Faltan ${Math.max(0, profile.weeklyGoalXp - profile.weeklyEarnedXp).toLocaleString()} XP para la meta semanal`,
                    de: `Noch ${Math.max(0, profile.weeklyGoalXp - profile.weeklyEarnedXp).toLocaleString()} XP bis zum Wochenziel`,
                    tr: `Bu haftaki hedef için ${Math.max(0, profile.weeklyGoalXp - profile.weeklyEarnedXp).toLocaleString()} XP kaldı`,
                  })
            }
          />

          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>
              {t({
                en: `${profile.completedQuestIds.length} total quests shipped`,
                ar: `${profile.completedQuestIds.length} مهام منجزة إجمالاً`,
                fr: `${profile.completedQuestIds.length} quêtes livrées`,
                es: `${profile.completedQuestIds.length} misiones completadas`,
                de: `${profile.completedQuestIds.length} Quests abgeschlossen`,
                tr: `Toplam ${profile.completedQuestIds.length} görev tamamlandı`,
              })}
            </span>
            <button
              type="button"
              onClick={() => navigate('quests')}
              className="font-semibold text-[#C4B5FD] hover:text-[#B6F36A] inline-flex items-center gap-1 transition-colors"
            >
              <span>{ui.nav.quests}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 sq-kit-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2.5">
              <AssetIcon name="learn-books" size="sm" glow="purple" />
              <span>{ui.nav.myLearning}</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('my-learning')}
              className="text-xs font-semibold text-[#C4B5FD] hover:text-[#B6F36A] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>{ui.common.viewAll}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>

          {enrolledPaths.length === 0 ? (
            <EmptyState
              icon={Compass}
              title={t({
                en: 'No active learning path yet',
                ar: 'لا يوجد مسار تعلّم نشط بعد',
                fr: 'Aucun parcours actif pour le moment',
                es: 'Aún no hay ruta de aprendizaje activa',
                de: 'Noch kein aktiver Lernpfad',
                tr: 'Henüz aktif öğrenme yolu yok',
              })}
              description={t({
                en: 'Take the quick calibration assessment or browse Explore Curricula to activate your first path.',
                ar: 'ابدأ تقييم المهارات السريع أو تصفح المناهج العشرة لتفعيل مسارك الأول.',
                fr: 'Passez l’évaluation rapide ou explorez les programmes pour activer votre premier parcours.',
                es: 'Realiza la evaluación rápida o explora los currículos para activar tu primera ruta.',
                de: 'Starte die kurze Bewertung oder durchstöbere die Lehrpläne für deinen ersten Pfad.',
                tr: 'İlk yolunu aktifleştirmek için hızlı değerlendirmeyi çöz veya müfredatları incele.',
              })}
              actionLabel={ui.nav.assessment}
              onAction={() => navigate('assessment')}
              secondaryLabel={ui.nav.exploreSkills}
              onSecondaryAction={() => navigate('explore')}
            />
          ) : (
            <div className="space-y-3">
              {enrolledPaths.map((rawPath) => {
                const path = getLocalizedLearningPath(rawPath, preferredLanguage);
                const cat = localizedCategories.find((c) => c.id === path.categoryId);
                const assetName = getCategoryAssetName(path.categoryId);
                const doneCount = path.questIds.filter((qid) =>
                  profile.completedQuestIds.includes(qid)
                ).length;
                const pct = Math.round((doneCount / Math.max(1, path.questIds.length)) * 100);
                const nextQuestId =
                  path.questIds.find((qid) => !profile.completedQuestIds.includes(qid)) ??
                  path.questIds[0];

                return (
                  <button
                    key={path.id}
                    type="button"
                    onClick={() => navigate('quest-detail', { questId: nextQuestId })}
                    className="w-full text-start rounded-xl border border-[#8B5CF6]/25 bg-[#0D1222]/85 hover:border-[#C4B5FD]/60 p-4 flex items-center gap-4 transition-all group"
                  >
                    <GamificationIconContainer size="md" tone={pct >= 100 ? 'lime' : 'purple'}>
                      <AssetIcon name={assetName} size="md" glow={pct >= 100 ? 'lime' : 'purple'} />
                    </GamificationIconContainer>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm md:text-base font-bold text-[#F3F4F6] group-hover:text-[#B6F36A] transition-colors truncate">
                            {path.title}
                          </h3>
                          <p className="text-xs text-[#9CA3AF] tabular-nums">
                            {cat?.shortName} · {doneCount} / {path.questIds.length}{' '}
                            {t({
                              en: 'Modules',
                              ar: 'وحدات',
                              fr: 'Modules',
                              es: 'Módulos',
                              de: 'Module',
                              tr: 'Modül',
                            })}
                          </p>
                        </div>
                        <KitCircularProgress percent={pct} size={38} strokeWidth={3.5} />
                      </div>
                      <XpProgressTrack variant="compact" percent={pct} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Skills Being Developed + Recent Collectible Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 sq-card-cyan rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2.5">
              <AssetIcon name="project-layers" size="sm" glow="cyan" />
              <span>
                {t({
                  en: 'Skills Being Developed',
                  ar: 'المهارات قيد التطوير',
                  fr: 'Compétences en développement',
                  es: 'Habilidades en desarrollo',
                  de: 'Skills in Entwicklung',
                  tr: 'Geliştirilen Beceriler',
                })}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="text-xs font-medium text-[#38BDF8] hover:text-[#B6F36A] transition-colors"
            >
              {ui.nav.exploreSkills}
            </button>
          </div>

          {profile.skillsProgress.length === 0 ? (
            <p className="text-sm text-[#9CA3AF] leading-relaxed">
              {t({
                en: 'Complete your first quest to unlock live skill proficiency tracking across career domains.',
                ar: 'أكمل أول مهمة لفتح تتبع مستوى إتقانك الفعلي عبر مختلف المجالات.',
                fr: 'Terminez votre première quête pour suivre votre maîtrise en direct.',
                es: 'Completa tu primera misión para activar el seguimiento de habilidades.',
                de: 'Schließe deine erste Quest ab, um dein Skill-Tracking freizuschalten.',
                tr: 'Beceri takibini açmak için ilk görevini tamamla.',
              })}
            </p>
          ) : (
            <div className="space-y-4">
              {profile.skillsProgress.map((skill) => {
                const assetName = getCategoryAssetName(skill.categoryId);
                return (
                  <div key={skill.skillName} className="flex items-center gap-3">
                    <GamificationIconContainer size="sm" tone="purple">
                      <AssetIcon name={assetName} size="sm" glow="cyan" />
                    </GamificationIconContainer>
                    <div className="flex-1 min-w-0">
                      <XpProgressTrack
                        variant="compact"
                        percent={skill.proficiency}
                        currentValueLabel={skill.skillName}
                        targetValueLabel={`${skill.proficiency}% · ${skill.questsCompleted} ${ui.common.questsLabel}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 sq-card-gold rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6] inline-flex items-center gap-2.5">
              <AssetIcon name="trophy-laurel" size="sm" glow="gold" />
              <span>
                {t({
                  en: 'Recent Achievements',
                  ar: 'أحدث الأوسمة والإنجازات',
                  fr: 'Succès récents',
                  es: 'Logros recientes',
                  de: 'Neueste Erfolge',
                  tr: 'Son Başarımlar',
                })}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('achievements')}
              className="text-xs font-medium text-[#C4B5FD] hover:text-[#F3F4F6] transition-colors"
            >
              {ui.common.viewAll} ({profile.unlockedAchievementIds.length}/{ACHIEVEMENTS.length})
            </button>
          </div>

          {recentAchievements.length === 0 ? (
            <div className="flex items-start gap-3.5 text-sm text-[#9CA3AF]">
              <GamificationIconContainer size="md" tone="purple">
                <AssetIcon name="badge-ribbon" size="md" glow="purple" />
              </GamificationIconContainer>
              <p className="leading-relaxed">
                {t({
                  en: 'No milestones unlocked yet. Complete the skill calibration or ship your first quest deliverable to earn your initial collectible badge.',
                  ar: 'لم تفتح أي أوسمة بعد. أكمل تقييم المهارات أو سلّم أول مهمة لربح وسامك الأول.',
                  fr: 'Aucun succès débloqué pour l’instant. Complétez l’évaluation ou une quête pour obtenir votre premier badge.',
                  es: 'Aún no hay logros. Completa la evaluación o tu primera misión para ganar tu primera insignia.',
                  de: 'Noch keine Meilensteine freigeschaltet. Schließe die Bewertung oder erste Quest ab.',
                  tr: 'Henüz rozet açılmadı. İlk rozetini kazanmak için değerlendirmeyi veya ilk görevini tamamla.',
                })}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAchievements.map((ach) => (
                <AchievementBadge key={ach.id} achievement={ach} unlocked={true} compact />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
