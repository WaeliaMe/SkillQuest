import React from 'react';
import { ArrowRight, Compass, GraduationCap } from 'lucide-react';
import { AchievementBadge } from '../components/gamification/AchievementBadge';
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
import { useSkillQuest } from '../context/SkillQuestContext';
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
    switchPersona,
    toggleWeeklyDay,
    hasClaimedDailyToday,
    claimDailyReward,
    setDailyCheckInModalOpen,
    isSwitchingProfile,
    preferredLanguage,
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
    <div
      className={`max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6 transition-opacity duration-200 ${
        isSwitchingProfile ? 'opacity-50' : 'opacity-100'
      }`}
    >
      {/* Immersive Home Hero Banner with Standing Traveler Landscape */}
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
                  {profile.personaId === 'fresh'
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
                        ar: 'واصل التقدّم! أنت على بُعد مهمة واحدة من رتبتك القادمة.',
                        fr: 'Continuez ! Vous êtes à une quête du prochain palier.',
                        es: '¡Sigue así! Estás a una misión de tu próximo rango.',
                        de: 'Weiter so! Nur noch eine Quest bis zum nächsten Meilenstein.',
                        tr: 'Devam et! Bir sonraki rütbe hedefine bir adım daha yakınsın.',
                      })}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div
                role="group"
                aria-label="Switch demo profile"
                className="inline-flex items-center p-1 rounded-xl sq-tab-group"
              >
                <button
                  type="button"
                  onClick={() => switchPersona('experienced')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    profile.personaId === 'experienced'
                      ? 'sq-btn-primary text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {t({
                    en: 'Experienced (Lv.4)',
                    ar: 'متمرس (م.4)',
                    fr: 'Expérimenté (Nv.4)',
                    es: 'Avanzado (Nv.4)',
                    de: 'Erfahren (Lv.4)',
                    tr: 'Deneyimli (Sv.4)',
                  })}
                </button>
                <button
                  type="button"
                  onClick={() => switchPersona('fresh')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    profile.personaId === 'fresh'
                      ? 'sq-btn-primary text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {t({
                    en: 'Fresh Start (Lv.1)',
                    ar: 'بداية جديدة (م.1)',
                    fr: 'Départ neuf (Nv.1)',
                    es: 'Inicio nuevo (Nv.1)',
                    de: 'Neustart (Lv.1)',
                    tr: 'Yeni Başlangıç (Sv.1)',
                  })}
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('assessment')}
                className="sq-glass-btn min-h-[42px] px-4 py-2 rounded-xl text-xs md:text-sm font-medium text-[#F3F4F6] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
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

          {/* Scannable KPI Strip & Direct Next-Action Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-4 border-t border-white/12 items-stretch">
            <button
              type="button"
              onClick={() => setDailyCheckInModalOpen(true)}
              className="rounded-xl bg-[#070B18]/78 border border-[#F59E0B]/35 hover:border-[#FBBF24]/75 px-3.5 py-2.5 flex items-center justify-between gap-2 text-start transition-colors"
            >
              <div>
                <p className="text-[11px] text-[#9CA3AF]">{ui.checkIn.streakDaysLabel}</p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#FDE68A] tabular-nums">
                  {profile.streakDays} {ui.common.days}
                </p>
              </div>
              <AssetIcon name="streak-flame" size="sm" glow="gold" />
            </button>

            <div className="rounded-xl bg-[#070B18]/78 border border-[#38BDF8]/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#9CA3AF]">
                  {t({
                    en: 'Active Quests',
                    ar: 'المهام المتاحة',
                    fr: 'Quêtes actives',
                    es: 'Misiones activas',
                    de: 'Aktive Quests',
                    tr: 'Aktif Görevler',
                  })}
                </p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#BAE6FD] tabular-nums">
                  {activeQuestsCount}{' '}
                  {t({
                    en: 'Open',
                    ar: 'مفتوحة',
                    fr: 'ouvertes',
                    es: 'abiertas',
                    de: 'offen',
                    tr: 'açık',
                  })}
                </p>
              </div>
              <AssetIcon name="target" size="sm" glow="cyan" />
            </div>

            <div className="rounded-xl bg-[#070B18]/78 border border-[#B6F36A]/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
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
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#B6F36A] tabular-nums">
                  {profile.xp.toLocaleString()}
                </p>
              </div>
              <AssetIcon name="sq-emblem-3d" size="sm" glow="lime" />
            </div>

            <div className="rounded-xl bg-[#070B18]/78 border border-[#8B5CF6]/30 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-[#9CA3AF]">
                  {t({
                    en: 'Current Level',
                    ar: 'المستوى الحالي',
                    fr: 'Niveau actuel',
                    es: 'Nivel actual',
                    de: 'Aktuelles Level',
                    tr: 'Mevcut Seviye',
                  })}
                </p>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[#F3F4F6] tabular-nums truncate">
                  {ui.common.level} {levelInfo.level} · {localizedRank.label}
                </p>
              </div>
              <AssetIcon name="crown" size="sm" glow="gold" />
            </div>

            <button
              type="button"
              onClick={() => navigate('quest-detail', { questId: dailyQuest.id })}
              className="col-span-2 lg:col-span-1 sq-btn-lime rounded-xl px-4 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>{ui.common.continueLearning}</span>
              <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Top Row: Premium Level Rank Emblem & Advanced XP Track + Streak & Daily Rewards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 flex flex-col [&>div]:flex-1">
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
        </div>

        <div className="xl:col-span-5 flex flex-col [&>div]:flex-1">
          <StreakRewardsCard
            streakDays={profile.streakDays}
            weeklyDays={profile.weeklyDays}
            hasClaimedToday={hasClaimedDailyToday}
            onClaimDaily={claimDailyReward}
            onToggleDay={toggleWeeklyDay}
          />
        </div>
      </div>

      {/* Daily Quest Spotlight */}
      <DailyQuestSpotlightCard
        quest={dailyQuest}
        completed={isDailyCompleted}
        checkedCount={dailyCheckedCount}
        onStart={(questId) => navigate('quest-detail', { questId })}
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
                <p className="font-display text-xl font-bold text-[#F3F4F6] tabular-nums">
                  {profile.weeklyEarnedXp.toLocaleString()} / {profile.weeklyGoalXp.toLocaleString()} {ui.common.xp}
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

