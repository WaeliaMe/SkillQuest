import React from 'react';
import { LevelUpOverlay } from './components/gamification/LevelUpOverlay';
import {
  LandingTopBar,
  MobileBottomNav,
  WorkspaceSidebar,
  WorkspaceTopBar,
} from './components/layout/Navigation';
import { AmbientBackdrop } from './components/ui/AmbientBackdrop';
import { ToastBanner } from './components/ui/ToastBanner';
import { AuthProvider } from './context/AuthContext';
import { SkillQuestProvider, useSkillQuest } from './context/SkillQuestContext';
import { PiAuthProvider } from './pi/PiAuth';
import { AchievementsPage } from './pages/AchievementsPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExploreSkillsPage } from './pages/ExploreSkillsPage';
import { LandingPage } from './pages/LandingPage';
import { LevelsRanksPage } from './pages/LevelsRanksPage';
import { MyLearningPage } from './pages/MyLearningPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuestDetailPage } from './pages/QuestDetailPage';
import { QuestsPage } from './pages/QuestsPage';
import { SkillMapPage } from './pages/SkillMapPage';

function SkillQuestShell() {
  const { currentView } = useSkillQuest();
  const isLanding = currentView === 'landing';

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'skill-map':
        return <SkillMapPage />;
      case 'explore':
        return <ExploreSkillsPage />;
      case 'my-learning':
        return <MyLearningPage />;
      case 'assessment':
        return <AssessmentPage />;
      case 'quests':
        return <QuestsPage />;
      case 'quest-detail':
        return <QuestDetailPage />;
      case 'portfolio':
        return <PortfolioPage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'levels':
        return <LevelsRanksPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <LandingPage />;
    }
  };

  if (isLanding) {
    return (
      <div className="relative min-h-screen sq-ambient-canvas text-[#F3F4F6] flex flex-col">
        <AmbientBackdrop />
        <div className="relative z-10 flex-1 flex flex-col">
          <LandingTopBar />
          <main className="flex-1">{renderView()}</main>
        </div>
        <LevelUpOverlay />
        <ToastBanner />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen sq-ambient-canvas text-[#F3F4F6] flex">
      <AmbientBackdrop />
      <WorkspaceSidebar />
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <WorkspaceTopBar />
        <main className="flex-1 pb-24 md:pb-12">{renderView()}</main>
      </div>
      <MobileBottomNav />
      <LevelUpOverlay />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SkillQuestProvider>
        <PiAuthProvider>
          <SkillQuestShell />
        </PiAuthProvider>
      </SkillQuestProvider>
    </AuthProvider>
  );
}
