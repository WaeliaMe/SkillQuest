import React, { useMemo, useState } from 'react';
import { Search, Target } from '@/src/components/ui/lucideIcons';
import { GamificationIconContainer } from '../components/gamification/GamificationIcons';
import { QuestCard } from '../components/gamification/QuestCard';
import { AssetIcon, KitStatChip } from '../components/ui/AssetKitPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import { useSkillQuest } from '../context/SkillQuestContext';
import { getLocalizedQuest, QUESTS } from '../data/catalog';
import { getLocalizedCategories } from '../data/taxonomy';
import { getUiCopy } from '../lib/i18n';
import { translateTriOrMulti } from '../lib/languages';
import { LearningLanguage, SkillCategoryId } from '../types/skillquest';

export function QuestsPage() {
  const { profile, navigate, preferredLanguage } = useSkillQuest();
  const ui = getUiCopy(preferredLanguage);
  const t = <T,>(map: Record<LearningLanguage, T>): T =>
    translateTriOrMulti(preferredLanguage, map);
  const localizedCategories = getLocalizedCategories(preferredLanguage);

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'daily'>('all');
  const [categoryFilter, setCategoryFilter] = useState<SkillCategoryId | 'all'>('all');
  const [query, setQuery] = useState('');

  const filteredQuests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUESTS.filter((rawQuest) => {
      const quest = getLocalizedQuest(rawQuest, preferredLanguage);
      const isDone = profile.completedQuestIds.includes(rawQuest.id);
      if (statusFilter === 'active' && isDone) return false;
      if (statusFilter === 'completed' && !isDone) return false;
      if (statusFilter === 'daily' && !rawQuest.isDailyQuest) return false;
      if (categoryFilter !== 'all' && rawQuest.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return (
        quest.title.toLowerCase().includes(q) ||
        quest.summary.toLowerCase().includes(q) ||
        rawQuest.title.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, preferredLanguage, profile.completedQuestIds, query, statusFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-7">
      <section className="sq-card-cyan rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <GamificationIconContainer size="md" tone="cyan">
            <AssetIcon name="target-growth" size="md" glow="cyan" />
          </GamificationIconContainer>
          <div>
            <p className="text-xs font-semibold text-[#B6F36A] mb-1">
              {t({
                en: 'Practical Challenges',
                ar: 'تحديات تطبيقية عملية',
                fr: 'Défis pratiques',
                es: 'Retos prácticos',
                de: 'Praxis-Challenges',
                tr: 'Uygulamalı Görevler',
              })}
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-[#F3F4F6] text-balance">
              {ui.nav.quests}
            </h1>
            <p className="text-sm text-[#D1D5DB] mt-1 max-w-2xl">
              {t({
                en: 'Complete structured tasks, submit tangible deliverables, and earn XP toward your next rank tier.',
                ar: 'أكمل المهام المنظمة، وقدّم مخرجات حقيقية، واكسب نقاط خبرة للارتقاء لرتبتك التالية.',
                fr: 'Réalisez des tâches structurées, livrez des projets concrets et gagnez des XP.',
                es: 'Completa tareas estructuradas, entrega proyectos reales y gana XP.',
                de: 'Schließe strukturierte Aufgaben ab, liefere echte Ergebnisse und sammle XP.',
                tr: 'Yapılandırılmış görevleri tamamla, somut çıktılar sun ve bir sonraki rütbe için XP kazan.',
              })}
            </p>
          </div>
        </div>

        <KitStatChip
          icon="quest-checklist"
          label={`${profile.completedQuestIds.length} / ${QUESTS.length} ${ui.common.completed}`}
          tone="lime"
          className="px-3 py-1.5 text-xs self-start md:self-auto shrink-0"
        />
      </section>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#9CA3AF] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t({
                en: 'Search quests by title or topic...',
                ar: 'ابحث في المهام بالعنوان أو الموضوع...',
                fr: 'Rechercher une quête par titre ou sujet...',
                es: 'Buscar misiones por título o tema...',
                de: 'Quests nach Titel oder Thema suchen...',
                tr: 'Başlık veya konuya göre görev ara...',
              })}
              aria-label={t({
                en: 'Search quests',
                ar: 'بحث المهام',
                fr: 'Rechercher des quêtes',
                es: 'Buscar misiones',
                de: 'Quests suchen',
                tr: 'Görev ara',
              })}
              className="sq-input w-full min-h-[44px] ps-10 pe-4 rounded-xl text-sm"
            />
          </div>

          <div
            role="group"
            aria-label="Filter quests by status"
            className="sq-tab-group self-start overflow-x-auto max-w-full"
          >
            {(
              [
                {
                  id: 'all',
                  label: t({
                    en: 'All Quests',
                    ar: 'جميع المهام',
                    fr: 'Toutes',
                    es: 'Todas',
                    de: 'Alle Quests',
                    tr: 'Tümü',
                  }),
                },
                {
                  id: 'daily',
                  label: t({
                    en: 'Daily',
                    ar: 'يومية',
                    fr: 'Quotidienne',
                    es: 'Diaria',
                    de: 'Täglich',
                    tr: 'Günlük',
                  }),
                },
                {
                  id: 'active',
                  label: t({
                    en: 'To Complete',
                    ar: 'متبقية',
                    fr: 'À faire',
                    es: 'Pendientes',
                    de: 'Offen',
                    tr: 'Yapılacak',
                  }),
                },
                {
                  id: 'completed',
                  label: ui.common.completed,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'sq-btn-primary text-white'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === 'all'
                ? 'border-[#38BDF8]/65 bg-[#38BDF8]/15 text-[#BAE6FD]'
                : 'border-white/10 bg-[#0A1024] text-[#9CA3AF] hover:text-[#F3F4F6] hover:border-white/20'
            }`}
          >
            {t({
              en: 'All Domains',
              ar: 'جميع المناهج',
              fr: 'Tous les domaines',
              es: 'Todos los dominios',
              de: 'Alle Bereiche',
              tr: 'Tüm Alanlar',
            })}
          </button>
          {localizedCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat.id
                  ? 'border-[#38BDF8]/65 bg-[#38BDF8]/15 text-[#BAE6FD]'
                  : 'border-white/10 bg-[#0A1024] text-[#9CA3AF] hover:text-[#F3F4F6] hover:border-white/20'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Quests Grid */}
      {filteredQuests.length === 0 ? (
        <EmptyState
          icon={Target}
          title={t({
            en: 'No quests match your current filter',
            ar: 'لا توجد مهام مطابقة للبحث أو التصفية الحالية',
            fr: 'Aucune quête ne correspond à vos filtres',
            es: 'Ninguna misión coincide con tu filtro actual',
            de: 'Keine Quests passen zu deinem aktuellen Filter',
            tr: 'Mevcut filtrenle eşleşen görev bulunamadı',
          })}
          description={t({
            en: 'Clear your search query or switch status tabs to explore all available challenges.',
            ar: 'امسح نص البحث أو بدّل علامات التبويب لعرض جميع التحديات المتاحة.',
            fr: 'Effacez votre recherche ou changez de filtre pour voir tous les défis.',
            es: 'Limpia tu búsqueda o cambia las pestañas para explorar todos los retos.',
            de: 'Lösche deine Suche oder wechsle den Filter, um alle Challenges zu sehen.',
            tr: 'Tüm görevleri görmek için aramayı temizle veya filtre sekmelerini değiştir.',
          })}
          actionLabel={t({
            en: 'Show All Quests',
            ar: 'عرض كل المهام',
            fr: 'Voir toutes les quêtes',
            es: 'Mostrar todas las misiones',
            de: 'Alle Quests anzeigen',
            tr: 'Tüm Görevleri Göster',
          })}
          onAction={() => {
            setStatusFilter('all');
            setCategoryFilter('all');
            setQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuests.map((quest) => {
            const isDone = profile.completedQuestIds.includes(quest.id);
            const checkedCount = (profile.questChecklist[quest.id] ?? []).length;

            return (
              <QuestCard
                key={quest.id}
                quest={quest}
                completed={isDone}
                checkedCount={checkedCount}
                onOpen={(questId) => navigate('quest-detail', { questId })}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

