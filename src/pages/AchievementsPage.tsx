import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Gift,
  Lock,
  Sparkles,
  X,
} from '@/src/components/ui/lucideIcons';
import {
  BadgeArtworkSvg,
  RARITY_THEMES,
  translateRarity,
} from '../components/gamification/AchievementBadge';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { XpProgressTrack } from '../components/gamification/XpProgressTrack';
import {
  AssetIcon,
  AssetIconName,
  KitStatChip,
  PlatformStage,
} from '../components/ui/AssetKitPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionBackdrop } from '../components/ui/SectionBackdrop';
import { useSkillQuest } from '../context/SkillQuestContext';
import {
  ACHIEVEMENTS,
  getAchievementProgress,
  getLocalizedAchievement,
  SPECIAL_REWARD_MILESTONES,
} from '../data/catalog';
import { getUiCopy } from '../lib/i18n';
import { translateTriOrMulti } from '../lib/languages';
import {
  Achievement,
  AchievementCategory,
  BadgeRarity,
  LearningLanguage,
} from '../types/skillquest';

const CATEGORY_TABS: {
  id: 'All' | AchievementCategory;
  labels: Record<LearningLanguage, string>;
  asset: AssetIconName;
}[] = [
  {
    id: 'All',
    labels: { en: 'All', ar: 'الكل', fr: 'Tout', es: 'Todo', de: 'Alle', tr: 'Tümü' },
    asset: 'sq-emblem-3d',
  },
  {
    id: 'Learning',
    labels: { en: 'Learning', ar: 'التعلّم', fr: 'Apprentissage', es: 'Aprendizaje', de: 'Lernen', tr: 'Öğrenme' },
    asset: 'learn-books',
  },
  {
    id: 'Quests',
    labels: { en: 'Quests', ar: 'المهام', fr: 'Quêtes', es: 'Misiones', de: 'Quests', tr: 'Görevler' },
    asset: 'target',
  },
  {
    id: 'Projects',
    labels: { en: 'Projects', ar: 'المشاريع', fr: 'Projets', es: 'Proyectos', de: 'Projekte', tr: 'Projeler' },
    asset: 'project-layers',
  },
  {
    id: 'Skills',
    labels: { en: 'Skills', ar: 'المهارات', fr: 'Compétences', es: 'Habilidades', de: 'Skills', tr: 'Beceriler' },
    asset: 'growth-chart',
  },
  {
    id: 'Streak',
    labels: { en: 'Streak', ar: 'السلسلة', fr: 'Série', es: 'Racha', de: 'Serie', tr: 'Seri' },
    asset: 'streak-flame',
  },
  {
    id: 'Career',
    labels: { en: 'Career', ar: 'المسار المهني', fr: 'Carrière', es: 'Carrera', de: 'Karriere', tr: 'Kariyer' },
    asset: 'briefcase',
  },
];

const RARITIES: BadgeRarity[] = ['Legendary', 'Epic', 'Rare', 'Common'];

export function AchievementsPage() {
  const { profile, claimSpecialReward, navigate, preferredLanguage } = useSkillQuest();
  const ui = getUiCopy(preferredLanguage);
  const t = <T,>(map: Record<LearningLanguage, T>): T =>
    translateTriOrMulti(preferredLanguage, map);

  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [rarityFilter, setRarityFilter] = useState<BadgeRarity | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | AchievementCategory>('All');
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  const unlockedCount = profile.unlockedAchievementIds.length;
  const totalCount = ACHIEVEMENTS.length;
  const lockedCount = totalCount - unlockedCount;
  const overallPercent = Math.round((unlockedCount / Math.max(1, totalCount)) * 100);

  const categoryLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    CATEGORY_TABS.forEach((tab) => {
      map[tab.id] = translateTriOrMulti(preferredLanguage, tab.labels);
    });
    return map;
  }, [preferredLanguage]);

  const routeActionLabels: Record<string, string> = {
    assessment: ui.nav.assessment,
    quests: ui.nav.quests,
    explore: ui.nav.exploreSkills,
    'my-learning': ui.nav.myLearning,
    portfolio: ui.nav.portfolio,
    'skill-map': ui.nav.skillMap,
    dashboard: ui.nav.dashboard,
    profile: ui.nav.profile,
  };

  const rarityCounts = useMemo(() => {
    const counts: Record<BadgeRarity, number> = {
      Legendary: 0,
      Epic: 0,
      Rare: 0,
      Common: 0,
    };
    ACHIEVEMENTS.forEach((a) => {
      counts[a.rarity] += 1;
    });
    return counts;
  }, []);

  const filteredAchievements = useMemo(() => {
    return ACHIEVEMENTS.filter((ach) => {
      const isUnlocked = profile.unlockedAchievementIds.includes(ach.id);
      if (statusFilter === 'unlocked' && !isUnlocked) return false;
      if (statusFilter === 'locked' && isUnlocked) return false;
      if (rarityFilter !== 'All' && ach.rarity !== rarityFilter) return false;
      if (categoryFilter !== 'All' && ach.category !== categoryFilter) return false;
      return true;
    }).sort((a, b) => {
      const aUnlocked = profile.unlockedAchievementIds.includes(a.id) ? 1 : 0;
      const bUnlocked = profile.unlockedAchievementIds.includes(b.id) ? 1 : 0;
      return bUnlocked - aUnlocked;
    });
  }, [categoryFilter, profile.unlockedAchievementIds, rarityFilter, statusFilter]);

  const claimedMilestones = profile.claimedRewardMilestones ?? [];
  const claimableMilestone = SPECIAL_REWARD_MILESTONES.find(
    (m) => unlockedCount >= m.threshold && !claimedMilestones.includes(m.threshold)
  );
  const nextMilestone =
    claimableMilestone ??
    SPECIAL_REWARD_MILESTONES.find((m) => unlockedCount < m.threshold) ??
    SPECIAL_REWARD_MILESTONES[SPECIAL_REWARD_MILESTONES.length - 1];

  const remainingToReward = Math.max(0, nextMilestone.threshold - unlockedCount);
  const rewardProgressPct = Math.min(
    100,
    Math.round((unlockedCount / Math.max(1, nextMilestone.threshold)) * 100)
  );
  const allRewardsClaimed =
    !claimableMilestone &&
    unlockedCount >= nextMilestone.threshold &&
    claimedMilestones.includes(nextMilestone.threshold);

  const localizedSelected = selectedAchievement
    ? getLocalizedAchievement(selectedAchievement, preferredLanguage)
    : null;
  const selectedProgress = selectedAchievement
    ? getAchievementProgress(selectedAchievement, profile)
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      {/* Achievements Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[#FBBF24]/25 bg-[#080D1F] p-5 sm:p-6 md:p-7 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
        <SectionBackdrop section="achievements" variant="banner" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 flex items-center gap-4">
            <GamificationIconContainer size="lg" tone="gold">
              <AssetIcon name="trophy-laurel" size="lg" glow="gold" />
            </GamificationIconContainer>
            <div>
              <p className="text-xs font-semibold text-[#FDE68A] mb-0.5">
                {t({
                  en: `Hall of Mastery · ${profile.displayName.split(' ')[0]}`,
                  ar: `قاعة الإتقان · ${profile.displayName.split(' ')[0]}`,
                  fr: `Temple de maîtrise · ${profile.displayName.split(' ')[0]}`,
                  es: `Salón de maestría · ${profile.displayName.split(' ')[0]}`,
                  de: `Halle der Meisterschaft · ${profile.displayName.split(' ')[0]}`,
                  tr: `Ustalık Salonu · ${profile.displayName.split(' ')[0]}`,
                })}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F3F4F6]">
                {ui.nav.achievements}
              </h1>
              <p className="text-xs sm:text-sm text-[#D1D5DB] mt-1">
                {t({
                  en: 'Collect badges, prove your progress, and unlock exclusive rewards.',
                  ar: 'اجمع الأوسمة، وأثبت تقدمك، وافتح المكافآت الحصرية.',
                  fr: 'Collectionnez des badges, prouvez vos progrès et débloquez des récompenses.',
                  es: 'Colecciona insignias, demuestra tu progreso y desbloquea recompensas.',
                  de: 'Sammle Abzeichen, beweise deinen Fortschritt und schalte Belohnungen frei.',
                  tr: 'Rozet topla, ilerlemeni kanıtla ve özel ödüllerin kilidini aç.',
                })}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#FBBF24]/30 bg-[#070B18]/80 backdrop-blur-md p-4 sm:p-5 flex items-center gap-4 relative overflow-hidden">
            <div className="relative z-10 w-20 h-18 sm:w-24 sm:h-20 flex items-center justify-center shrink-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-1 rounded-full bg-[#F59E0B]/30 blur-xl"
              />
              <img
                src="/assets/illustrations/trophy-hero.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                draggable={false}
                referrerPolicy="no-referrer"
                className="relative z-10 w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(245,158,11,0.45)]"
              />
            </div>
            <div className="relative z-10 flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <div>
                  <h2 className="font-display text-sm sm:text-base font-bold text-[#F3F4F6]">
                    {t({
                      en: 'Achievement Progress',
                      ar: 'تقدّم الأوسمة والإنجازات',
                      fr: 'Progression des succès',
                      es: 'Progreso de logros',
                      de: 'Erfolgsfortschritt',
                      tr: 'Başarım İlerlemesi',
                    })}
                  </h2>
                  <p className="font-mono-num text-xs text-[#D1D5DB] mt-0.5 tabular-nums">
                    {unlockedCount} / {totalCount} {ui.common.unlocked}
                  </p>
                </div>
                <span className="font-mono-num text-base sm:text-lg font-extrabold text-[#B6F36A] tabular-nums">
                  {overallPercent}%
                </span>
              </div>
              <XpProgressTrack variant="compact" percent={overallPercent} />
            </div>
          </div>
        </div>
      </section>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 space-y-5">
          <div className="sq-kit-card rounded-2xl p-4 space-y-4">
            <div className="space-y-1.5" role="group" aria-label="Filter by badge unlock status">
              {(
                [
                  {
                    id: 'all',
                    label: t({
                      en: 'All Badges',
                      ar: 'جميع الأوسمة',
                      fr: 'Tous les badges',
                      es: 'Todas las insignias',
                      de: 'Alle Abzeichen',
                      tr: 'Tüm Rozetler',
                    }),
                    count: totalCount,
                    icon: Sparkles,
                  },
                  { id: 'unlocked', label: ui.common.unlocked, count: unlockedCount, icon: CheckCircle2 },
                  { id: 'locked', label: ui.common.locked, count: lockedCount, icon: Lock },
                ] as const
              ).map((row) => {
                const Icon = row.icon;
                const active = statusFilter === row.id;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => setStatusFilter(row.id)}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center justify-between text-xs font-semibold transition-all ${
                      active
                        ? 'sq-btn-primary text-white'
                        : 'text-[#D1D5DB] hover:bg-white/5'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{row.label}</span>
                    </span>
                    <span
                      className={`font-mono-num text-xs px-2 py-0.5 rounded-md ${
                        active ? 'bg-black/25 text-white' : 'bg-white/5 text-[#9CA3AF]'
                      }`}
                    >
                      {row.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF] px-2 mb-2">
                {t({
                  en: 'By Rarity',
                  ar: 'حسب الندرة',
                  fr: 'Par rareté',
                  es: 'Por rareza',
                  de: 'Nach Seltenheit',
                  tr: 'Nadirliğe Göre',
                })}
              </p>
              <div className="space-y-1" role="group" aria-label="Filter by rarity">
                {RARITIES.map((rarity) => {
                  const theme = RARITY_THEMES[rarity];
                  const active = rarityFilter === rarity;
                  return (
                    <button
                      key={rarity}
                      type="button"
                      onClick={() => setRarityFilter(active ? 'All' : rarity)}
                      className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl flex items-center justify-between text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#8B5CF6]/20 border border-[#8B5CF6]/50 text-[#F3F4F6]'
                          : 'text-[#D1D5DB] hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-[3px] rotate-45 shrink-0"
                          style={{
                            backgroundColor: theme.gemColor,
                            boxShadow: `0 0 8px ${theme.glow}`,
                          }}
                          aria-hidden="true"
                        />
                        <span>{translateRarity(rarity, preferredLanguage)}</span>
                      </span>
                      <span className="font-mono-num text-xs text-[#9CA3AF]">
                        {rarityCounts[rarity]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Next Reward Panel */}
          <div className="sq-card-gold rounded-2xl p-5 text-center relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-36 h-36 rounded-full bg-[#F59E0B]/22 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col items-center space-y-3">
              <div className="w-36 h-22 rounded-xl overflow-hidden border border-[#FBBF24]/35 bg-[#0D1026] shadow-[0_8px_24px_-6px_rgba(245,158,11,0.35)]">
                <img
                  src="/assets/illustrations/ill-mystery-box.webp"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#F3F4F6]">
                  {t({
                    en: 'Next Reward',
                    ar: 'المكافأة القادمة',
                    fr: 'Prochaine récompense',
                    es: 'Próxima recompensa',
                    de: 'Nächste Belohnung',
                    tr: 'Sonraki Ödül',
                  })}
                </h2>
                <p className="text-xs font-semibold text-[#DDD6FE] mt-0.5">
                  {nextMilestone.title} (+{nextMilestone.xpReward} {ui.common.xp})
                </p>
                <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
                  {claimableMilestone
                    ? t({
                        en: 'Milestone reached! Claim your special XP reward now.',
                        ar: 'وصلت إلى الهدف! استلم مكافأة نقاط الخبرة الخاصة الآن.',
                        fr: 'Palier atteint ! Réclamez votre récompense XP maintenant.',
                        es: '¡Meta alcanzada! Reclama tu recompensa especial de XP ahora.',
                        de: 'Meilenstein erreicht! Hol dir jetzt deine XP-Belohnung.',
                        tr: 'Hedefe ulaşıldı! Özel XP ödülünü şimdi al.',
                      })
                    : allRewardsClaimed
                    ? t({
                        en: 'All badge milestone rewards claimed!',
                        ar: 'تم استلام جميع مكافآت معالم الأوسمة!',
                        fr: 'Toutes les récompenses de paliers ont été réclamées !',
                        es: '¡Todas las recompensas de hitos reclamadas!',
                        de: 'Alle Abzeichen-Belohnungen abgeholt!',
                        tr: 'Tüm rozet dönüm noktası ödülleri alındı!',
                      })
                    : t({
                        en: `Unlock ${remainingToReward} more badge${remainingToReward === 1 ? '' : 's'} to claim a Special Reward!`,
                        ar: `افتح ${remainingToReward} أوسمة إضافية لاستلام المكافأة الخاصة!`,
                        fr: `Débloquez encore ${remainingToReward} badge(s) pour réclamer une récompense !`,
                        es: `¡Desbloquea ${remainingToReward} insignia(s) más para reclamar una recompensa!`,
                        de: `Schalte noch ${remainingToReward} Abzeichen für die Sonderbelohnung frei!`,
                        tr: `Özel ödül için ${remainingToReward} rozet daha aç!`,
                      })}
                </p>
              </div>

              <div className="w-full">
                <XpProgressTrack
                  variant="compact"
                  percent={rewardProgressPct}
                  currentValueLabel={t({
                    en: 'Milestone',
                    ar: 'المعلم',
                    fr: 'Palier',
                    es: 'Hito',
                    de: 'Meilenstein',
                    tr: 'Hedef',
                  })}
                  targetValueLabel={`${Math.min(unlockedCount, nextMilestone.threshold)} / ${
                    nextMilestone.threshold
                  }`}
                />
              </div>

              {claimableMilestone && (
                <button
                  type="button"
                  onClick={() => claimSpecialReward(claimableMilestone.threshold)}
                  className="sq-btn-primary w-full min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2"
                >
                  <Gift className="w-4 h-4 text-[#B6F36A]" aria-hidden="true" />
                  <span>
                    {t({
                      en: `Claim +${claimableMilestone.xpReward} XP`,
                      ar: `استلام +${claimableMilestone.xpReward} XP`,
                      fr: `Réclamer +${claimableMilestone.xpReward} XP`,
                      es: `Reclamar +${claimableMilestone.xpReward} XP`,
                      de: `+${claimableMilestone.xpReward} XP abholen`,
                      tr: `+${claimableMilestone.xpReward} XP Al`,
                    })}
                  </span>
                </button>
              )}
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-5">
          {/* Category Filter Bar */}
          <div
            role="group"
            aria-label="Filter badges by category"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 border transition-all ${
                    active
                      ? 'sq-btn-primary text-white border-[#C4B5FD]/40'
                      : 'bg-[#151C34]/90 border-[#8B5CF6]/25 text-[#D1D5DB] hover:border-[#8B5CF6]/55 hover:text-white'
                  }`}
                >
                  <AssetIcon name={tab.asset} size="xs" glow={active ? 'lime' : 'purple'} />
                  <span>{translateTriOrMulti(preferredLanguage, tab.labels)}</span>
                </button>
              );
            })}
          </div>

          {/* Collectible Badges Grid */}
          {filteredAchievements.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              illustration="/assets/illustrations/ill-checklist-verified.webp"
              title={t({
                en: 'No badges match these filters',
                ar: 'لا توجد أوسمة مطابقة للفلاتر المختارة',
                fr: 'Aucun badge ne correspond à ces filtres',
                es: 'Ninguna insignia coincide con estos filtros',
                de: 'Keine Abzeichen für diese Filter gefunden',
                tr: 'Bu filtrelere uyan rozet yok',
              })}
              description={t({
                en: 'Reset your status, rarity, or category filters to explore every collectible badge.',
                ar: 'أعد ضبط فلاتر الحالة أو الندرة أو الفئة لعرض جميع الأوسمة.',
                fr: 'Réinitialisez vos filtres pour explorer tous les badges.',
                es: 'Restablece los filtros para explorar todas las insignias.',
                de: 'Setze die Filter zurück, um alle sammelbaren Abzeichen anzuzeigen.',
                tr: 'Tüm rozetleri görmek için durum, nadirlik ve kategori filtrelerini sıfırla.',
              })}
              actionLabel={t({
                en: 'Show All Badges',
                ar: 'عرض كل الأوسمة',
                fr: 'Afficher tous les badges',
                es: 'Mostrar todas las insignias',
                de: 'Alle Abzeichen anzeigen',
                tr: 'Tüm Rozetleri Göster',
              })}
              onAction={() => {
                setStatusFilter('all');
                setRarityFilter('All');
                setCategoryFilter('All');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {filteredAchievements.map((rawAch) => {
                const ach = getLocalizedAchievement(rawAch, preferredLanguage);
                const progress = getAchievementProgress(rawAch, profile);
                const theme = RARITY_THEMES[ach.rarity];

                return (
                  <button
                    key={ach.id}
                    type="button"
                    onClick={() => setSelectedAchievement(rawAch)}
                    className={`group text-start rounded-2xl border p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden transition-all duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[#8B5CF6] ${
                      progress.unlocked
                        ? `bg-gradient-to-b ${theme.cardBg} ${theme.cardBorder} shadow-[0_14px_30px_-14px_rgba(0,0,0,0.85)]`
                        : 'bg-gradient-to-b from-[#131932]/90 to-[#0B0F1E]/95 border-white/10 hover:border-[#8B5CF6]/45'
                    }`}
                  >
                    {progress.unlocked && (
                      <div
                        className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full blur-2xl opacity-30 group-hover:opacity-45 transition-opacity"
                        style={{ background: theme.rimMid }}
                        aria-hidden="true"
                      />
                    )}

                    <div className="relative z-10 flex items-center justify-between w-full mb-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                        {categoryLabelMap[ach.category] ?? ach.category}
                      </span>
                      {progress.unlocked ? (
                        <span
                          className="w-6 h-6 rounded-full bg-[#B6F36A] text-[#0B0F1E] flex items-center justify-center shadow-[0_0_12px_rgba(182,243,106,0.75)]"
                          aria-label={ui.common.unlocked}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span
                          className="w-6 h-6 rounded-full bg-[#1C233D] border border-white/15 text-[#9CA3AF] flex items-center justify-center"
                          aria-label={ui.common.locked}
                        >
                          <Lock className="w-3 h-3" />
                        </span>
                      )}
                    </div>

                    <div className="relative z-10 flex flex-col items-center text-center my-2">
                      <div className="transition-transform duration-300 group-hover:scale-105">
                        <BadgeArtworkSvg
                          artwork={ach.artwork}
                          rarity={ach.rarity}
                          unlocked={progress.unlocked}
                          size="lg"
                        />
                      </div>

                      <span
                        className={`mt-2.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          progress.unlocked
                            ? theme.tagClass
                            : 'bg-white/5 text-[#9CA3AF] border-white/15'
                        }`}
                      >
                        {translateRarity(ach.rarity, preferredLanguage)}
                      </span>

                      <h3 className="font-display text-sm sm:text-base font-bold text-[#F3F4F6] mt-2.5 leading-snug">
                        {ach.title}
                      </h3>
                      <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed line-clamp-2">
                        {ach.description}
                      </p>
                    </div>

                    <div className="relative z-10 mt-4 pt-3 border-t border-white/10 w-full flex justify-center">
                      {progress.unlocked ? (
                        <KitStatChip
                          icon="sq-emblem-3d"
                          label={`+${ach.xpBonus} ${ui.common.xp}`}
                          tone="lime"
                        />
                      ) : (
                        <div className="w-full">
                          <XpProgressTrack
                            variant="compact"
                            percent={progress.percent}
                            currentValueLabel={ach.criteriaLabel}
                            targetValueLabel={`${progress.current} / ${progress.target}`}
                          />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Detailed Collectible Badge Modal */}
      {selectedAchievement && localizedSelected && selectedProgress && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="badge-modal-title"
          className="fixed inset-0 z-50 bg-[#070A14]/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="sq-kit-card sq-level-pop max-w-md w-full rounded-3xl p-6 sm:p-7 relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full blur-3xl opacity-35"
              style={{ background: RARITY_THEMES[selectedAchievement.rarity].rimMid }}
              aria-hidden="true"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    RARITY_THEMES[selectedAchievement.rarity].tagClass
                  }`}
                >
                  {translateRarity(selectedAchievement.rarity, preferredLanguage)} ·{' '}
                  {categoryLabelMap[selectedAchievement.category] ?? selectedAchievement.category}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAchievement(null)}
                  aria-label={ui.common.close}
                  className="w-9 h-9 rounded-xl border border-white/10 bg-[#0D1322]/80 flex items-center justify-center text-[#9CA3AF] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col items-center text-center">
                <PlatformStage
                  size="lg"
                  glow={selectedProgress.unlocked ? 'gold' : 'purple'}
                >
                  <BadgeArtworkSvg
                    artwork={selectedAchievement.artwork}
                    rarity={selectedAchievement.rarity}
                    unlocked={selectedProgress.unlocked}
                    size="xl"
                  />
                </PlatformStage>

                <h2
                  id="badge-modal-title"
                  className="font-display text-xl sm:text-2xl font-extrabold text-[#F3F4F6] mt-4"
                >
                  {localizedSelected.title}
                </h2>
                <p className="text-sm text-[#D1D5DB] mt-2 leading-relaxed">
                  {localizedSelected.description}
                </p>

                <div className="w-full mt-5 rounded-2xl border border-white/10 bg-[#0C1122]/90 p-4 space-y-3 text-start">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="text-[#9CA3AF]">
                      {t({
                        en: 'Unlock Requirement',
                        ar: 'شرط الفتح',
                        fr: 'Condition',
                        es: 'Requisito',
                        de: 'Voraussetzung',
                        tr: 'Açma Koşulu',
                      })}
                    </span>
                    <span className="font-semibold text-[#F3F4F6]">
                      {localizedSelected.criteriaLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="text-[#9CA3AF]">
                      {t({
                        en: 'Completion Reward',
                        ar: 'مكافأة الإنجاز',
                        fr: 'Récompense',
                        es: 'Recompensa',
                        de: 'Belohnung',
                        tr: 'Ödül',
                      })}
                    </span>
                    <KitStatChip
                      icon="sq-emblem-3d"
                      label={`+${selectedAchievement.xpBonus} ${ui.common.xp}`}
                      tone="lime"
                    />
                  </div>
                  <XpProgressTrack
                    variant="compact"
                    percent={selectedProgress.percent}
                    currentValueLabel={
                      selectedProgress.unlocked ? ui.common.unlocked : ui.common.inProgress
                    }
                    targetValueLabel={`${selectedProgress.current} / ${selectedProgress.target}`}
                  />
                </div>

                <div className="w-full mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedAchievement(null)}
                    className="sq-glass-btn flex-1 min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold text-[#F3F4F6]"
                  >
                    {ui.common.close}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const dest = selectedAchievement.actionRoute;
                      setSelectedAchievement(null);
                      navigate(dest);
                    }}
                    className="sq-btn-primary flex-1 min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <span>{routeActionLabels[selectedAchievement.actionRoute] ?? ui.nav.dashboard}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

