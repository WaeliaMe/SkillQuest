import React from 'react';
import { ArrowRight } from '@/src/components/ui/lucideIcons';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { QUESTS, SKILL_CATEGORIES } from '../../data/catalog';
import { translateTriOrMulti } from '../../lib/languages';
import { LearningLanguage, ViewRoute } from '../../types/skillquest';
import {
  AssetIcon,
  AssetIconName,
  MountainBackdrop,
  PlatformStage,
} from '../ui/AssetKitPrimitives';

interface FeaturePanelItem {
  id: string;
  titlePrefix?: Record<LearningLanguage, string>;
  titleLime: Record<LearningLanguage, string>;
  description: Record<LearningLanguage, string>;
  route: ViewRoute;
  asset: AssetIconName;
  glow: 'purple' | 'lime' | 'gold';
}

const FEATURE_PANELS: FeaturePanelItem[] = [
  {
    id: 'ai-learning',
    titlePrefix: {
      en: 'AI ',
      ar: 'التعلّم ',
      fr: 'Apprentissage ',
      es: 'Estudio ',
      de: 'KI-',
      tr: 'YZ ',
    },
    titleLime: {
      en: 'Learning',
      ar: 'بالذكاء الاصطناعي',
      fr: 'IA',
      es: 'con IA',
      de: 'Lernen',
      tr: 'Öğrenimi',
    },
    description: {
      en: 'Personalized skill paths & visual lessons powered by AI.',
      ar: 'مسارات مهارات مخصصة ودروس مرئية وصوتية مدعومة بالذكاء الاصطناعي.',
      fr: 'Parcours personnalisés et leçons visuelles propulsés par l’IA.',
      es: 'Rutas personalizadas y lecciones visuales con IA.',
      de: 'Personalisierte Lernpfade und visuelle KI-Lektionen.',
      tr: 'YZ destekli kişisel beceri yolları ve görsel dersler.',
    },
    route: 'assessment',
    asset: 'ai-brain-chip',
    glow: 'purple',
  },
  {
    id: 'quests',
    titleLime: {
      en: 'Quests',
      ar: 'المهام العملية',
      fr: 'Quêtes',
      es: 'Misiones',
      de: 'Quests',
      tr: 'Görevler',
    },
    description: {
      en: 'Real-world challenges that turn knowledge into action.',
      ar: 'تحديات واقعية تحوّل المعرفة النظرية إلى مهارة تطبيقية.',
      fr: 'Des défis concrets pour passer de la théorie à l’action.',
      es: 'Retos reales que convierten el conocimiento en acción.',
      de: 'Praxisnahe Herausforderungen für sofortige Anwendung.',
      tr: 'Bilgiyi pratiğe dönüştüren gerçek dünya görevleri.',
    },
    route: 'quests',
    asset: 'target-growth',
    glow: 'lime',
  },
  {
    id: 'projects',
    titleLime: {
      en: 'Projects',
      ar: 'معرض المشاريع',
      fr: 'Projets',
      es: 'Proyectos',
      de: 'Projekte',
      tr: 'Projeler',
    },
    description: {
      en: 'Build tangible work and showcase your abilities.',
      ar: 'ابنِ أعمالاً ملموسة وأثبت كفاءتك المهنية.',
      fr: 'Réalisez des livrables tangibles et valorisez vos compétences.',
      es: 'Crea entregables reales y demuestra tu talento.',
      de: 'Erstelle greifbare Arbeitsproben für dein Portfolio.',
      tr: 'Somut projeler üret ve yetkinliklerini sergile.',
    },
    route: 'portfolio',
    asset: 'project-layers',
    glow: 'purple',
  },
  {
    id: 'career-growth',
    titleLime: {
      en: 'Career Growth & SQT',
      ar: 'النمو المهني وعملات SQT',
      fr: 'Carrière & SQT',
      es: 'Crecimiento & SQT',
      de: 'Karriere & SQT',
      tr: 'Kariyer & SQT',
    },
    description: {
      en: 'Track mastery, earn SQT tokens daily, and climb rank tiers.',
      ar: 'تابع تقدمك، واجمع عملات SQT يومياً، وارتقِ في الرتب.',
      fr: 'Suivez votre progression, gagnez des SQT et montez de rang.',
      es: 'Mide tu progreso, gana SQT diarios y sube de rango.',
      de: 'Verfolge deinen Fortschritt, sammle SQT und steige im Rang auf.',
      tr: 'İlerlemeni izle, günlük SQT kazan ve rütbe atla.',
    },
    route: 'levels',
    asset: 'growth-pedestal',
    glow: 'lime',
  },
];

interface JourneyStageItem {
  num: string;
  title: Record<LearningLanguage, string>;
  description: Record<LearningLanguage, string>;
  asset: AssetIconName;
  glow: 'purple' | 'lime' | 'gold';
  desktopOffset: string;
}

const JOURNEY_ISLANDS: JourneyStageItem[] = [
  {
    num: '01',
    title: { en: 'Learn', ar: 'تعلّم', fr: 'Apprendre', es: 'Aprende', de: 'Lernen', tr: 'Öğren' },
    description: {
      en: 'Calibrated curricula to build real, in-demand knowledge.',
      ar: 'مناهج متدرجة لبناء معرفة عملية مطلوبة في سوق العمل.',
      fr: 'Des programmes calibrés pour acquérir des savoirs concrets.',
      es: 'Currículos calibrados para dominar habilidades reales.',
      de: 'Kalibrierte Lehrpläne für gefragtes Praxiswissen.',
      tr: 'Gerçek bilgi için kalibre edilmiş müfredatlar.',
    },
    asset: 'learn-books',
    glow: 'purple',
    desktopOffset: 'lg:mt-20',
  },
  {
    num: '02',
    title: { en: 'Quest', ar: 'تحدَّ', fr: 'Expérimenter', es: 'Practica', de: 'Erproben', tr: 'Uygula' },
    description: {
      en: 'Real-world challenges to apply what you learn immediately.',
      ar: 'تحديات عملية لتطبيق ما تعلمته فوراً وبإشراف ذكي.',
      fr: 'Des défis pratiques pour appliquer vos acquis sans attendre.',
      es: 'Desafíos prácticos para aplicar lo aprendido al instante.',
      de: 'Praxisaufgaben zur sofortigen Anwendung des Gelernten.',
      tr: 'Öğrendiklerini anında uygulayacağın pratik görevler.',
    },
    asset: 'quest-checklist',
    glow: 'lime',
    desktopOffset: 'lg:mt-12',
  },
  {
    num: '03',
    title: { en: 'Prove', ar: 'أثبت', fr: 'Prouver', es: 'Demuestra', de: 'Belegen', tr: 'Kanıtla' },
    description: {
      en: 'Build projects and create a verifiable portfolio.',
      ar: 'أنجز مشاريع موثقة وابنِ معرض أعمال يثبت مهارتك.',
      fr: 'Produisez des projets et construisez un portfolio vérifiable.',
      es: 'Crea proyectos y arma un portafolio verificable.',
      de: 'Erstelle Projekte für ein verifizierbares Portfolio.',
      tr: 'Projeler üret ve doğrulanabilir bir portföy oluştur.',
    },
    asset: 'code-laptop',
    glow: 'purple',
    desktopOffset: 'lg:mt-4',
  },
  {
    num: '04',
    title: { en: 'Grow', ar: 'ارتقِ', fr: 'Évoluer', es: 'Crece', de: 'Wachsen', tr: 'Büyü' },
    description: {
      en: 'Earn XP & SQT, unlock recognition, and grow your career.',
      ar: 'اكسب نقاط الخبرة وعملات SQT وافتح فرصاً مهنية جديدة.',
      fr: 'Gagnez XP & SQT, débloquez des badges et évoluez.',
      es: 'Gana XP y SQT, desbloquea logros e impulsa tu carrera.',
      de: 'Sammle XP & SQT und erschließe neue Karrierechancen.',
      tr: 'XP ve SQT kazan, başarılar aç ve kariyerini büyüt.',
    },
    asset: 'trophy-laurel',
    glow: 'gold',
    desktopOffset: 'lg:-mt-4',
  },
];

export function FeaturePillarsBlueprintSection() {
  const { navigate, preferredLanguage } = useSkillQuest();
  const isAr = preferredLanguage === 'ar';
  const t = <T,>(map: { en: T; ar: T; fr: T; es: T; de: T; tr: T }): T =>
    translateTriOrMulti(preferredLanguage, map);

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 pt-4 pb-12 md:pt-6 md:pb-16">
      {/* Centered Meta Strip powered by UI Asset Library */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-[#E5E7EB] mb-8 md:mb-10">
        <span className="inline-flex items-center gap-2">
          <AssetIcon name="project-layers" size="xs" glow="purple" />
          <span>
            {t({
              en: `${SKILL_CATEGORIES.length} Focused Curricula`,
              ar: `${SKILL_CATEGORIES.length} مناهج تعليمية متكاملة`,
              fr: `${SKILL_CATEGORIES.length} Programmes Ciblés`,
              es: `${SKILL_CATEGORIES.length} Currículos Enfocados`,
              de: `${SKILL_CATEGORIES.length} Fokussierte Lehrpläne`,
              tr: `${SKILL_CATEGORIES.length} Odaklı Müfredat`,
            })}
          </span>
        </span>
        <span className="hidden sm:inline-block h-4 w-px bg-white/20" aria-hidden="true" />
        <span className="inline-flex items-center gap-2">
          <AssetIcon name="sq-emblem-3d" size="xs" glow="lime" />
          <span>
            {t({
              en: `${QUESTS.length} Practical Quests`,
              ar: `${QUESTS.length} مهمة عملية تطبيقية`,
              fr: `${QUESTS.length} Quêtes Pratiques`,
              es: `${QUESTS.length} Misiones Prácticas`,
              de: `${QUESTS.length} Praxis-Quests`,
              tr: `${QUESTS.length} Pratik Görev`,
            })}
          </span>
        </span>
        <span className="hidden sm:inline-block h-4 w-px bg-white/20" aria-hidden="true" />
        <span className="inline-flex items-center gap-2">
          <AssetIcon name="code-laptop" size="xs" glow="purple" />
          <span>
            {t({
              en: 'Built for Pi Browser & Desktop',
              ar: 'متوافق مع Pi Browser والكمبيوتر والجوال',
              fr: 'Conçu pour Pi Browser & Bureau',
              es: 'Optimizado para Pi Browser y Desktop',
              de: 'Für Pi Browser & Desktop optimiert',
              tr: 'Pi Browser ve Masaüstü Uyumlu',
            })}
          </span>
        </span>
      </div>

      {/* Section Header matching Reference */}
      <div className="mb-6 md:mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#8B5CF6]/45 bg-[#19153E]/85 text-[11px] font-semibold text-[#EDE9FE] mb-3 shadow-[0_0_16px_-4px_rgba(139,92,246,0.5)]">
          <AssetIcon name="lightbulb" size="xs" glow="gold" />
          <span>
            {t({
              en: 'Core Features',
              ar: 'المزايا الأساسية',
              fr: 'Fonctionnalités clés',
              es: 'Funciones clave',
              de: 'Kernfunktionen',
              tr: 'Temel Özellikler',
            })}
          </span>
        </span>
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#F3F4F6] text-balance">
          {t({
            en: 'Everything You Need to ',
            ar: 'كل ما تحتاجه كي ',
            fr: 'Tout ce qu’il faut pour ',
            es: 'Todo lo necesario para ',
            de: 'Alles, was du brauchst, um zu ',
            tr: 'Gelişmek İçin ',
          })}
          <span className="text-[#B6F36A]">
            {t({
              en: 'Grow',
              ar: 'تنمو وتتفوق',
              fr: 'progresser',
              es: 'crecer',
              de: 'wachsen',
              tr: 'İhtiyacın Olan Her Şey',
            })}
          </span>
        </h2>
      </div>

      {/* 2x2 UI-Kit Feature Cards with 3D Assets on Illuminated Pedestals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
        {FEATURE_PANELS.map((panel) => (
          <button
            key={panel.id}
            type="button"
            onClick={() => navigate(panel.route)}
            className="sq-kit-card-interactive group relative text-start rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4 overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6F36A]"
          >
            <img
              src="/assets/ui-elements/pattern-dot-matrix.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute right-2 top-1 w-28 h-20 object-cover opacity-[0.14] mix-blend-screen"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -bottom-10 w-44 h-44 rounded-full blur-3xl opacity-25 group-hover:opacity-45 transition-opacity"
              style={{
                background: panel.glow === 'lime' ? '#B6F36A' : '#8B5CF6',
              }}
            />

            <div className="relative z-10 flex items-center gap-3 sm:gap-5 min-w-0 flex-1">
              <div className="transition-transform duration-300 group-hover:scale-105 shrink-0">
                <PlatformStage
                  asset={panel.asset}
                  size="sm"
                  glow={panel.glow}
                  float={false}
                />
              </div>

              <div className="min-w-0">
                <h3 className="font-display text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight leading-tight">
                  {panel.titlePrefix && (
                    <span className="text-[#F3F4F6]">{t(panel.titlePrefix)}</span>
                  )}
                  <span className="text-[#B6F36A]">{t(panel.titleLime)}</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed mt-1.5 max-w-[260px]">
                  {t(panel.description)}
                </p>
              </div>
            </div>

            <span className="relative z-10 w-9 h-9 rounded-full border border-[#8B5CF6]/45 bg-[#121735]/85 group-hover:bg-[#8B5CF6]/35 group-hover:border-[#C4B5FD]/75 flex items-center justify-center text-[#E5E7EB] shrink-0 transition-colors">
              <ArrowRight
                className={`w-4 h-4 group-hover:translate-x-0.5 transition-transform ${
                  isAr ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function HowSkillQuestWorksBlueprintSection() {
  const { preferredLanguage } = useSkillQuest();
  const t = <T,>(map: { en: T; ar: T; fr: T; es: T; de: T; tr: T }): T =>
    translateTriOrMulti(preferredLanguage, map);

  return (
    <section
      aria-labelledby="how-skillquest-works-heading"
      className="relative overflow-hidden border-t border-[#8B5CF6]/30 bg-[#0A0D1E] py-16 md:py-24"
    >
      {/* Atmospheric Mountain Peaks & Purple Horizon Backdrop using extracted 3D mountain range */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src="/assets/backgrounds/section-aurora-mountains.webp"
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover opacity-[0.16] mix-blend-screen"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 48% at 50% 6%, rgba(139, 92, 246, 0.25), transparent 72%), radial-gradient(ellipse 46% 42% at 86% 36%, rgba(251, 191, 36, 0.12), transparent 68%), linear-gradient(180deg, #10122E 0%, #0A0D1E 62%, #070A16 100%)',
          }}
        />
        <MountainBackdrop className="h-[220px] sm:h-[290px] lg:h-[340px]" opacity={0.62} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6">
        {/* Centered Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#8B5CF6]/40 bg-[#17143A]/85 text-xs font-semibold text-[#C4B5FD] mb-3.5 shadow-[0_0_20px_-6px_rgba(139,92,246,0.5)]">
            <AssetIcon name="mountain-flag" size="xs" glow="lime" />
            <span>
              {t({
                en: 'How SkillQuest Works',
                ar: 'كيف تعمل منصة SkillQuest',
                fr: 'Comment fonctionne SkillQuest',
                es: 'Cómo funciona SkillQuest',
                de: 'So funktioniert SkillQuest',
                tr: 'SkillQuest Nasıl Çalışır',
              })}
            </span>
          </div>
          <h2
            id="how-skillquest-works-heading"
            className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#F3F4F6] text-balance"
          >
            {t({
              en: 'Four Stages from Curiosity to ',
              ar: 'أربع مراحل من التعلّم إلى ',
              fr: 'Quatre étapes vers la ',
              es: 'Cuatro etapas hacia la ',
              de: 'Vier Stufen bis zum ',
              tr: 'Meraktan Kanıta ',
            })}
            <span className="text-[#B6F36A]">
              {t({
                en: 'Credible Proof',
                ar: 'الإثبات المهني الموثق',
                fr: 'preuve crédible',
                es: 'prueba real',
                de: 'echten Nachweis',
                tr: 'Dört Aşama',
              })}
            </span>
          </h2>
        </div>

        {/* Stepped 3D Pedestal Stages Connected by Glowing Waves */}
        <div className="relative">
          {/* Desktop Continuous Glowing Energy Spine + Extracted Wave Connectors */}
          <svg
            viewBox="0 0 1120 320"
            preserveAspectRatio="none"
            className="hidden lg:block pointer-events-none absolute inset-x-0 top-10 w-full h-[250px] z-0"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="sq-works-wave-line" x1="120" y1="250" x2="980" y2="105" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="45%" stopColor="#C084FC" />
                <stop offset="75%" stopColor="#B6F36A" />
                <stop offset="100%" stopColor="#FBBF24" />
              </linearGradient>
              <filter id="sq-works-glow" x="-10%" y="-25%" width="120%" height="150%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M 140 232 C 235 232, 295 190, 415 192 C 525 194, 590 150, 705 152 C 815 154, 880 110, 985 112"
              fill="none"
              stroke="url(#sq-works-wave-line)"
              strokeWidth="4"
              strokeLinecap="round"
              filter="url(#sq-works-glow)"
              opacity="0.9"
            />
          </svg>

          {/* Extracted Wave Connector overlays bridging pedestals on Desktop */}
          <div className="hidden lg:block pointer-events-none absolute inset-x-0 top-0 h-[300px] z-0" aria-hidden="true">
            <img
              src="/assets/extracted/wave-connector.png"
              alt=""
              draggable={false}
              className="absolute left-[18%] top-[168px] w-[20%] opacity-75 -rotate-6"
            />
            <img
              src="/assets/extracted/wave-connector.png"
              alt=""
              draggable={false}
              className="absolute left-[43%] top-[132px] w-[20%] opacity-80 -rotate-6"
            />
            <img
              src="/assets/extracted/wave-connector.png"
              alt=""
              draggable={false}
              className="absolute left-[68%] top-[98px] w-[20%] opacity-85 -rotate-6"
            />
          </div>

          {/* Mobile/Tablet Vertical Glowing Connector */}
          <div
            className="md:hidden pointer-events-none absolute left-1/2 -translate-x-1/2 top-24 bottom-24 w-0.5 bg-gradient-to-b from-[#8B5CF6]/70 via-[#B6F36A]/70 to-[#FBBF24]/80"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4 items-start">
            {JOURNEY_ISLANDS.map((stage, idx) => {
              const hasRightDivider = idx < JOURNEY_ISLANDS.length - 1;
              return (
                <div
                  key={stage.num}
                  className={`relative flex flex-col items-center text-center px-3 ${stage.desktopOffset}`}
                >
                  {/* 3D Pedestal Foundation + Floating Stage Illustration */}
                  <div
                    className="relative sq-float-slow"
                    style={{ animationDelay: `${idx * 0.45}s` }}
                  >
                    <PlatformStage
                      asset={stage.asset}
                      size="lg"
                      glow={stage.glow}
                      float={false}
                    />
                  </div>

                  {/* Lime-Bordered Circular Stage Badge */}
                  <div className="-mt-2 relative z-20 w-10 h-10 rounded-full bg-[#0E1228] border-2 border-[#B6F36A] flex items-center justify-center shadow-[0_0_16px_rgba(182,243,106,0.55)]">
                    <span className="font-mono-num text-sm font-bold text-[#B6F36A]">
                      {stage.num}
                    </span>
                  </div>

                  {/* Stage Title & Copy */}
                  <div className="mt-3.5 max-w-[225px] bg-[#0B0F21]/70 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none rounded-xl px-3 py-2 lg:p-0">
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#F3F4F6]">
                      {t(stage.title)}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed mt-1.5">
                      {t(stage.description)}
                    </p>
                  </div>

                  {hasRightDivider && (
                    <div
                      className="hidden lg:block pointer-events-none absolute right-0 bottom-2 w-px h-28 bg-gradient-to-b from-white/10 to-transparent"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
