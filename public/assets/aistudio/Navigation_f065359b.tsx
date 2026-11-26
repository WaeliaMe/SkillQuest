// @ts-nocheck -- imported SkillQuest code written for a looser tsconfig; remove once strict-index fixes land.
import React, { useState } from 'react';
import {
  Bell,
  Briefcase,
  Check,
  Crown,
  GraduationCap,
  Home,
  LayoutGrid,
  Radar,
  Search,
  Sparkles,
  Target,
  Trophy,
  User,
  Zap,
} from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { ACHIEVEMENTS, QUESTS } from '../../data/catalog';
import { ViewRoute } from '../../types/skillquest';
import { LevelEmblem } from '../gamification/LevelEmblem';
import { SafeImage } from '../ui/SafeImage';
import { SkillQuestLogo } from '../ui/SkillQuestLogo';
import { PiSignInButton } from '../../pi/PiAuth';

export function LandingTopBar() {
  const { currentView, navigate } = useSkillQuest();

  const links: { id: ViewRoute; label: string }[] = [
    { id: 'landing', label: 'Home' },
    { id: 'explore', label: 'Explore' },
    { id: 'quests', label: 'Quests' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'my-learning', label: 'Career' },
  ];

  return (
    <header className="sticky top-0 z-40 h-[58px] md:h-16 border-b border-[#8B5CF6]/20 bg-[#0D1222]/85 backdrop-blur-xl">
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
                className={`text-sm font-medium py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#8B5CF6] text-[#F3F4F6]'
                    : 'border-transparent text-[#D1D5DB] hover:text-[#F3F4F6] hover:border-[#8B5CF6]/60'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <PiSignInButton />
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="sq-glass-btn min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs md:text-sm font-medium text-[#F3F4F6] whitespace-nowrap shrink-0"
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => navigate('assessment')}
            className="sq-btn-primary min-h-[38px] px-4 py-1.5 rounded-xl text-xs md:text-sm font-semibold whitespace-nowrap shrink-0"
          >
            Get Started
          </button>
        </div>
      </div>
    </header>
  );
}

const SIDEBAR_ITEMS: {
  id: ViewRoute;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'skill-map', label: 'Skill Map', icon: Radar },
  { id: 'explore', label: 'Explore Skills', icon: LayoutGrid },
  { id: 'my-learning', label: 'My Learning', icon: GraduationCap },
  { id: 'quests', label: 'Quests', icon: Target },
  { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'levels', label: 'Level & Ranks', icon: Crown },
  { id: 'profile', label: 'Profile', icon: User },
];

export function WorkspaceSidebar() {
  const { currentView, navigate, profile, levelInfo } = useSkillQuest();

  return (
    <aside
      aria-label="Workspace navigation"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#8B5CF6]/20 bg-[#0B0F1E]/90 backdrop-blur-xl min-h-screen sticky top-0 h-screen justify-between p-5 z-20"
    >
      <div className="space-y-7">
        <div className="px-2 pt-1">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B5CF6] rounded-lg"
          >
            <SkillQuestLogo variant="horizontal" size="md" />
          </button>
        </div>

        <nav className="space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              currentView === item.id ||
              (item.id === 'quests' && currentView === 'quest-detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'sq-btn-primary text-white'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/5'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#C4B5FD]'}`}
                  strokeWidth={1.85}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-white/10">
        <button
          type="button"
          onClick={() => navigate('assessment')}
          className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-2.5 transition-colors ${
            currentView === 'assessment'
              ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F3F4F6]'
              : 'border-[#8B5CF6]/25 bg-[#151C32] hover:border-[#8B5CF6]/60 text-[#D1D5DB]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#B6F36A] shrink-0" strokeWidth={1.8} />
          <span>Skill Assessment</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('profile')}
          className="w-full rounded-xl border border-[#8B5CF6]/25 bg-[#151C32] hover:border-[#8B5CF6]/60 p-2.5 flex items-center gap-3 text-left transition-colors"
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
  explore: 'Explore Skills',
  'my-learning': 'My Learning',
  assessment: 'Skill Assessment',
  quests: 'Quests',
  'quest-detail': 'Quest Details',
  portfolio: 'Project Portfolio',
  achievements: 'Achievements & Badges',
  levels: 'Level & Ranks',
  profile: 'User Profile',
};

export function WorkspaceTopBar() {
  const { currentView, navigate, profile, levelInfo } = useSkillQuest();
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadRead, setUnreadRead] = useState(false);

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

  return (
    <header className="sticky top-0 z-30 h-[52px] lg:h-16 border-b border-[#8B5CF6]/20 bg-[#0D1222]/85 backdrop-blur-xl">
      <div className="h-full px-4 md:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6] rounded-lg"
          >
            <SkillQuestLogo variant="horizontal" size="sm" />
          </button>
          <span className="hidden lg:inline-block font-display text-sm font-semibold text-[#D1D5DB]">
            {VIEW_LABELS[currentView]}
          </span>
        </div>

        <nav aria-label="Tablet navigation" className="hidden md:flex lg:hidden items-center gap-3.5 overflow-x-auto min-w-0">
          {SIDEBAR_ITEMS.filter((item) => item.id !== 'profile').map((item) => {
            const active =
              currentView === item.id ||
              (item.id === 'quests' && currentView === 'quest-detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`text-xs font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#8B5CF6] text-[#F3F4F6]'
                    : 'border-transparent text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Notification Bell + Profile Avatar */}
        <div className="relative flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Open notifications"
            aria-expanded={notifOpen}
            className="relative w-10 h-10 rounded-xl border border-[#8B5CF6]/25 bg-[#151C32] hover:border-[#8B5CF6]/60 flex items-center justify-center text-[#C4B5FD] transition-colors"
          >
            <Bell className="w-4 h-4" strokeWidth={1.85} />
            {!unreadRead && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#B6F36A]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('profile')}
            className="min-h-[40px] pl-1.5 pr-3 py-1 rounded-xl border border-[#8B5CF6]/25 bg-[#151C32] hover:border-[#8B5CF6]/60 text-xs font-medium text-[#F3F4F6] inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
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
  }[] = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Search },
    { id: 'quests', label: 'Quests', icon: Zap },
    { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#8B5CF6]/25 bg-[#0B0F1E]/95 backdrop-blur-xl pb-safe"
    >
      <div className="grid grid-cols-5 h-16 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            currentView === tab.id ||
            (tab.id === 'quests' && currentView === 'quest-detail') ||
            (tab.id === 'dashboard' && currentView === 'my-learning');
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
                className={`w-5 h-5 ${active ? 'text-[#8B5CF6]' : 'text-[#C4B5FD]/80'}`}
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
