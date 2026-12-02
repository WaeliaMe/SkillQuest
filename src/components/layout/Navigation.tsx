import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Check,
  ChevronDown,
  Crown,
  GraduationCap,
  Home,
  LayoutGrid,
  Radar,
  Sparkles,
  Target,
  Trophy,
  User,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { ACHIEVEMENTS, QUESTS } from '../../data/catalog';
import { usePiUser } from '../../pi/PiAuth';
import { ViewRoute } from '../../types/skillquest';
import { LevelEmblem } from '../gamification/LevelEmblem';
import { SafeImage } from '../ui/SafeImage';
import { SkillQuestLogo } from '../ui/SkillQuestLogo';

export function LandingTopBar() {
  const { currentView, navigate } = useSkillQuest();
  const { isAuthenticated, profileRecord, user: authUser } = useAuth();
  const { user: piUser } = usePiUser();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const signedInLabel = piUser
    ? `@${piUser.username}`
    : isAuthenticated
      ? profileRecord?.display_name?.split(' ')[0] || authUser?.email?.split('@')[0] || 'Account'
      : null;

  const links: { id: ViewRoute; label: string }[] = [
    { id: 'landing', label: 'Home' },
    { id: 'explore', label: 'Learn' },
    { id: 'quests', label: 'Quests' },
    { id: 'portfolio', label: 'Portfolio' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 h-[58px] md:h-16 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out ${
        isScrolled
          ? 'border-white/10 bg-[#0B0F1E]/75 backdrop-blur-xl shadow-[0_12px_36px_-10px_rgba(5,8,20,0.85)]'
          : 'border-transparent bg-transparent shadow-none'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B5CF6] rounded-lg"
        >
          <SkillQuestLogo variant="horizontal" size="md" />
        </button>

        <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-7">
          {links.map((link) => {
            const active = currentView === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => navigate(link.id)}
                className={`text-sm font-medium py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 drop-shadow-[0_1px_8px_rgba(6,9,20,0.75)] ${
                  active
                    ? 'border-[#8B5CF6] text-[#F3F4F6]'
                    : 'border-transparent text-[#E5E7EB] hover:text-[#F3F4F6] hover:border-[#8B5CF6]/60'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {signedInLabel ? (
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="sq-btn-primary min-h-[40px] px-4 py-1.5 rounded-full text-xs md:text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <span>{signedInLabel}</span>
              <span aria-hidden="true">·</span>
              <span>Dashboard</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('assessment')}
              className="sq-btn-primary min-h-[40px] px-5 py-1.5 rounded-full text-xs md:text-sm font-semibold whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

const LEARN_VIEWS = new Set<ViewRoute>([
  'explore',
  'my-learning',
  'skill-map',
  'sub-skill',
  'assessment',
]);

const PORTFOLIO_VIEWS = new Set<ViewRoute>([
  'portfolio',
  'achievements',
  'levels',
  'profile',
]);

interface PrimaryNavItem {
  id: ViewRoute;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  matchViews: ViewRoute[];
}

const PRIMARY_NAV_ITEMS: PrimaryNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, matchViews: ['dashboard'] },
  {
    id: 'explore',
    label: 'Learn',
    icon: LayoutGrid,
    matchViews: ['explore', 'my-learning', 'skill-map', 'sub-skill', 'assessment'],
  },
  { id: 'ai-studio', label: 'AI Studio', icon: Sparkles, matchViews: ['ai-studio'] },
  { id: 'quests', label: 'Quests', icon: Target, matchViews: ['quests', 'quest-detail'] },
  {
    id: 'portfolio',
    label: 'Portfolio',
    icon: Briefcase,
    matchViews: ['portfolio', 'achievements', 'levels'],
  },
];

const SECONDARY_TOOLS: {
  id: ViewRoute;
  label: string;
  group: 'Learning Tools' | 'Progress & Identity';
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'my-learning', label: 'My Learning', group: 'Learning Tools', icon: GraduationCap },
  { id: 'skill-map', label: 'Skill Map', group: 'Learning Tools', icon: Radar },
  { id: 'assessment', label: 'Skill Assessment', group: 'Learning Tools', icon: Sparkles },
  { id: 'achievements', label: 'Achievements', group: 'Progress & Identity', icon: Trophy },
  { id: 'levels', label: 'Level & Ranks', group: 'Progress & Identity', icon: Crown },
  { id: 'profile', label: 'Profile', group: 'Progress & Identity', icon: User },
];

export function WorkspaceSidebar() {
  const { currentView, navigate, profile, levelInfo } = useSkillQuest();
  const isInLearnGroup = LEARN_VIEWS.has(currentView);
  const isInPortfolioGroup = PORTFOLIO_VIEWS.has(currentView);

  return (
    <aside
      aria-label="Workspace navigation"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-white/10 bg-[#070B18]/92 backdrop-blur-xl min-h-screen sticky top-0 h-screen justify-between p-5 z-20"
    >
      <div className="space-y-6 overflow-y-auto pr-1">
        <div className="px-2 pt-1">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B5CF6] rounded-lg"
          >
            <SkillQuestLogo variant="horizontal" size="md" />
          </button>
        </div>

        {/* 5 Primary Destinations */}
        <nav aria-label="Primary workspace destinations" className="space-y-1.5">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.matchViews.includes(currentView);
            return (
              <div key={item.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'sq-btn-primary text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/5'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-[#B6F36A]' : 'text-[#C4B5FD]'}`}
                    strokeWidth={1.85}
                  />
                  <span>{item.label}</span>
                </button>

                {/* Contextual Learning sub-links when Learn is active */}
                {item.id === 'explore' && isInLearnGroup && (
                  <div className="pl-6 space-y-1 pt-0.5 pb-1">
                    {SECONDARY_TOOLS.filter((t) => t.group === 'Learning Tools').map((sub) => {
                      const SubIcon = sub.icon;
                      const subActive = currentView === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => navigate(sub.id)}
                          className={`w-full min-h-[34px] px-3 py-1.5 rounded-lg flex items-center gap-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            subActive
                              ? 'bg-[#8B5CF6]/20 text-[#F3F4F6] border border-[#8B5CF6]/40'
                              : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/5'
                          }`}
                        >
                          <SubIcon className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" />
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Contextual Progress sub-links when Portfolio/Progress is active */}
                {item.id === 'portfolio' && isInPortfolioGroup && (
                  <div className="pl-6 space-y-1 pt-0.5 pb-1">
                    {SECONDARY_TOOLS.filter(
                      (t) => t.group === 'Progress & Identity' && t.id !== 'profile'
                    ).map((sub) => {
                      const SubIcon = sub.icon;
                      const subActive = currentView === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => navigate(sub.id)}
                          className={`w-full min-h-[34px] px-3 py-1.5 rounded-lg flex items-center gap-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            subActive
                              ? 'bg-[#8B5CF6]/20 text-[#F3F4F6] border border-[#8B5CF6]/40'
                              : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/5'
                          }`}
                        >
                          <SubIcon className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" />
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile Card */}
      <div className="pt-4 border-t border-white/10">
        <button
          type="button"
          onClick={() => navigate('profile')}
          className={`w-full rounded-xl border p-2.5 flex items-center gap-3 text-left transition-colors ${
            currentView === 'profile'
              ? 'border-[#38BDF8]/55 bg-[#38BDF8]/12'
              : 'border-white/10 bg-[#0D1326] hover:border-[#38BDF8]/40'
          }`}
        >
          <LevelEmblem level={levelInfo.level} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#F3F4F6] truncate">{profile.displayName}</p>
            <p className="font-mono-num text-[11px] text-[#B6F36A] tabular-nums truncate">
              {levelInfo.rank.label} · {profile.xp.toLocaleString()} XP
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
}

const VIEW_LABELS: Record<ViewRoute, string> = {
  landing: 'Overview',
  dashboard: 'Dashboard',
  'skill-map': 'My Skill Map',
  explore: 'Learn · Explore Skills',
  'sub-skill': 'Active Lesson',
  'my-learning': 'Learn · My Learning',
  assessment: 'Learn · Skill Assessment',
  quests: 'Quests',
  'quest-detail': 'Quest Details',
  portfolio: 'Project Portfolio',
  achievements: 'Achievements & Badges',
  levels: 'Level & Ranks',
  profile: 'User Profile',
  'ai-studio': 'AI Learning Studio',
};

export function WorkspaceTopBar() {
  const { currentView, navigate, profile, levelInfo } = useSkillQuest();
  const [notifOpen, setNotifOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [unreadRead, setUnreadRead] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const dailyQuest = QUESTS.find((q) => q.isDailyQuest) ?? QUESTS[0];
  const latestAchievement = ACHIEVEMENTS.find((a) =>
    profile.unlockedAchievementIds.includes(a.id)
  );

  const notifications = [
    {
      id: 'notif-daily',
      title: `Daily Quest Ready: ${dailyQuest.title}`,
      meta: `+${dailyQuest.xpReward} XP · ${dailyQuest.estimatedMinutes} min`,
      action: () => {
        setNotifOpen(false);
        navigate('quest-detail', { questId: dailyQuest.id });
      },
    },
    ...(latestAchievement
      ? [
          {
            id: 'notif-ach',
            title: `Achievement Unlocked: ${latestAchievement.title}`,
            meta: `+${latestAchievement.xpBonus} XP bonus`,
            action: () => {
              setNotifOpen(false);
              navigate('achievements');
            },
          },
        ]
      : [
          {
            id: 'notif-assess',
            title: 'Calibrate your starter learning path',
            meta: '2-minute skill assessment',
            action: () => {
              setNotifOpen(false);
              navigate('assessment');
            },
          },
        ]),
  ];

  const isSecondaryActive = SECONDARY_TOOLS.some(
    (t) => t.id === currentView && t.id !== 'profile'
  );

  return (
    <header className="sticky top-0 z-30 h-[52px] lg:h-16 border-b border-white/10 bg-[#070B18]/88 backdrop-blur-xl">
      <div className="h-full px-4 md:px-6 lg:px-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6] rounded-lg"
          >
            <SkillQuestLogo variant="horizontal" size="sm" />
          </button>
          <span className="hidden lg:inline-block font-display text-sm font-semibold text-[#D1D5DB] whitespace-nowrap">
            {VIEW_LABELS[currentView]}
          </span>
        </div>

        {/* Tablet Primary Destinations (5 clean links, zero clutter) */}
        <nav aria-label="Tablet navigation" className="hidden md:flex lg:hidden items-center gap-5">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = item.matchViews.includes(currentView);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`text-xs font-semibold py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#38BDF8] text-[#F3F4F6]'
                    : 'border-transparent text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Contextual Tools Menu + Notification Bell + Profile Avatar */}
        <div ref={menuContainerRef} className="relative flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setToolsOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={toolsOpen}
            aria-label="Open learning tools and progress menu"
            className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isSecondaryActive
                ? 'border-[#38BDF8]/55 bg-[#38BDF8]/15 text-[#F3F4F6]'
                : 'border-white/12 bg-[#0D1326] hover:border-[#38BDF8]/45 text-[#D1D5DB]'
            }`}
          >
            <span>Tools</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#38BDF8]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setToolsOpen(false);
            }}
            aria-label="Open notifications"
            aria-expanded={notifOpen}
            className="relative w-10 h-10 rounded-xl border border-white/12 bg-[#0D1326] hover:border-[#38BDF8]/45 flex items-center justify-center text-[#D1D5DB] transition-colors shrink-0"
          >
            <Bell className={`w-4 h-4 ${!unreadRead ? 'text-[#B6F36A]' : 'text-[#9CA3AF]'}`} strokeWidth={1.85} />
            {!unreadRead && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#B6F36A] text-[#070B18] font-mono-num text-[10px] font-bold flex items-center justify-center tabular-nums">
                {notifications.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('profile')}
            className="min-h-[40px] pl-1.5 pr-3 py-1 rounded-xl border border-white/12 bg-[#0D1326] hover:border-[#38BDF8]/45 text-xs font-medium text-[#F3F4F6] inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            {profile.avatarUrl ? (
              <SafeImage
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-7 h-7 rounded-lg object-cover"
              />
            ) : (
              <span className="w-7 h-7 rounded-lg bg-[#8B5CF6]/30 flex items-center justify-center text-[11px] font-bold">
                {profile.displayName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </span>
            )}
            <span className="hidden sm:inline">{profile.displayName.split(' ')[0]}</span>
            <span className="font-mono-num text-[#B6F36A]">Lv.{levelInfo.level}</span>
          </button>

          {/* Contextual Secondary Tools Dropdown */}
          {toolsOpen && (
            <div className="absolute right-0 top-12 w-64 rounded-2xl sq-card p-3 z-50 space-y-3 border border-[#8B5CF6]/35 shadow-[0_18px_40px_-10px_rgba(4,6,18,0.95)]">
              {(['Learning Tools', 'Progress & Identity'] as const).map((groupName) => (
                <div key={groupName} className="space-y-1">
                  <p className="px-2 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    {groupName}
                  </p>
                  {SECONDARY_TOOLS.filter((t) => t.group === groupName).map((tool) => {
                    const Icon = tool.icon;
                    const active = currentView === tool.id;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => {
                          setToolsOpen(false);
                          navigate(tool.id);
                        }}
                        className={`w-full min-h-[38px] px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#8B5CF6]/25 text-[#F3F4F6] border border-[#8B5CF6]/45'
                            : 'text-[#D1D5DB] hover:bg-white/5 hover:text-[#F3F4F6]'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#B6F36A] shrink-0" />
                        <span>{tool.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* Notifications Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 rounded-2xl sq-card p-4 z-50 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="font-display text-xs font-bold text-[#F3F4F6] inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-[#B6F36A]" />
                  <span>Activity &amp; Quests</span>
                </span>
                <button
                  type="button"
                  onClick={() => setUnreadRead(true)}
                  className="text-[11px] text-[#A78BFA] hover:text-[#B6F36A] inline-flex items-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  <span>Mark read</span>
                </button>
              </div>
              <div className="space-y-2">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={n.action}
                    className="w-full text-left rounded-xl border border-white/10 bg-[#0D1222]/80 hover:border-[#8B5CF6]/50 p-3 transition-colors"
                  >
                    <p className="text-xs font-semibold text-[#F3F4F6] leading-snug">{n.title}</p>
                    <p className="font-mono-num text-[11px] text-[#B6F36A] mt-1">{n.meta}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  const { currentView, navigate } = useSkillQuest();

  if (currentView === 'landing') {
    return null;
  }

  const tabs: {
    id: ViewRoute;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    matchViews: ViewRoute[];
  }[] = [
    { id: 'dashboard', label: 'Home', icon: Home, matchViews: ['dashboard'] },
    {
      id: 'explore',
      label: 'Learn',
      icon: LayoutGrid,
      matchViews: ['explore', 'my-learning', 'skill-map', 'sub-skill', 'assessment'],
    },
    { id: 'ai-studio', label: 'AI Studio', icon: Sparkles, matchViews: ['ai-studio'] },
    { id: 'quests', label: 'Quests', icon: Zap, matchViews: ['quests', 'quest-detail'] },
    {
      id: 'portfolio',
      label: 'Portfolio',
      icon: Briefcase,
      matchViews: ['portfolio', 'achievements', 'levels'],
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/12 bg-[#070B18]/96 backdrop-blur-xl pb-safe"
    >
      <div className="grid grid-cols-5 h-16 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.matchViews.includes(currentView);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.id)}
              className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? 'text-[#B6F36A]' : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              <Icon
                className={`w-5 h-5 ${active ? 'text-[#38BDF8]' : 'text-[#9CA3AF]'}`}
                strokeWidth={1.85}
              />
              <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
