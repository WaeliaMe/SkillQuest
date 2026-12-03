import React, { useState } from 'react';
import { LevelUpOverlay } from './components/gamification/LevelUpOverlay';
import {
  LandingTopBar,
  MobileBottomNav,
  WorkspaceSidebar,
  WorkspaceTopBar,
} from './components/layout/Navigation';
import { WorkspaceSectionNav } from './components/layout/WorkspaceSectionNav';
import { AmbientBackdrop } from './components/ui/AmbientBackdrop';
import { AuthModal } from './components/ui/AuthModal';
import { CurriculumOnboardingModal } from './components/ui/CurriculumOnboardingModal';
import { DailyCheckInModal } from './components/gamification/DailyCheckInModal';
import {
  mapViewToSectionBackdrop,
  SectionBackdrop,
} from './components/ui/SectionBackdrop';
import { ToastBanner } from './components/ui/ToastBanner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SkillQuestProvider, useSkillQuest } from './context/SkillQuestContext';
import { PiAuthProvider } from './pi/PiAuth';
import { AchievementsPage } from './pages/AchievementsPage';
import { AiLearningStudioPage } from './pages/AiLearningStudioPage';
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
import { SubSkillDetailPage } from './pages/SubSkillDetailPage';

function SkillQuestShell() {
  const {
    currentView,
    isLessonTheaterActive,
    dailyCheckInModalOpen,
    setDailyCheckInModalOpen,
    preferredLanguage,
  } = useSkillQuest();
  const { isPasswordRecovery } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [onboardingModalOpen, setOnboardingModalOpen] = useState(false);
  const isLanding = currentView === 'landing';
  const hideOuterWorkspaceChrome = currentView === 'sub-skill' && isLessonTheaterActive;
  const ambientSection = mapViewToSectionBackdrop(currentView);
  const dir = preferredLanguage === 'ar' ? 'rtl' : 'ltr';

  React.useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = preferredLanguage;
  }, [dir, preferredLanguage]);

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return (
          <LandingPage
            onOpenLogin={() => setAuthModalOpen(true)}
            onGetStarted={() => setOnboardingModalOpen(true)}
          />
        );
      case 'dashboard':
        return <DashboardPage />;
      case 'skill-map':
        return <SkillMapPage />;
      case 'explore':
        return <ExploreSkillsPage />;
      case 'sub-skill':
        return <SubSkillDetailPage />;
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
      case 'ai-studio':
        return <AiLearningStudioPage />;
      default:
        return (
          <LandingPage
            onOpenLogin={() => setAuthModalOpen(true)}
            onGetStarted={() => setOnboardingModalOpen(true)}
          />
        );
    }
  };

  const authDialog = (
    <>
      <AuthModal
        isOpen={authModalOpen || isPasswordRecovery}
        initialMode={isPasswordRecovery ? 'recovery' : 'login'}
        onClose={() => setAuthModalOpen(false)}
      />
      <CurriculumOnboardingModal
        isOpen={onboardingModalOpen}
        onClose={() => setOnboardingModalOpen(false)}
      />
      <DailyCheckInModal
        isOpen={dailyCheckInModalOpen}
        onClose={() => setDailyCheckInModalOpen(false)}
      />
    </>
  );

  if (isLanding) {
    return (
      <div dir={dir} className="relative min-h-screen sq-ambient-canvas text-[#F3F4F6] flex flex-col">
        <AmbientBackdrop />
        <div className="relative z-10 flex-1 flex flex-col">
          <LandingTopBar onGetStarted={() => setOnboardingModalOpen(true)} />
          <main className="flex-1">{renderView()}</main>
        </div>
        {authDialog}
        <LevelUpOverlay />
        <ToastBanner />
      </div>
    );
  }

  const sectionGroup: 'learn' | 'progress' | null =
    currentView === 'explore' ||
    currentView === 'my-learning' ||
    currentView === 'skill-map' ||
    currentView === 'assessment'
      ? 'learn'
      : currentView === 'portfolio' ||
          currentView === 'achievements' ||
          currentView === 'levels' ||
          currentView === 'profile'
        ? 'progress'
        : null;

  return (
    <div dir={dir} className="relative min-h-screen sq-ambient-canvas text-[#F3F4F6] flex">
      {ambientSection && <SectionBackdrop section={ambientSection} variant="ambient" />}
      <AmbientBackdrop />
      {!hideOuterWorkspaceChrome && <WorkspaceSidebar />}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {!hideOuterWorkspaceChrome && <WorkspaceTopBar />}
        <main className={`flex-1 ${hideOuterWorkspaceChrome ? 'pb-0' : 'pb-24 md:pb-12'}`}>
          {sectionGroup && (
            <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-5 -mb-2">
              <WorkspaceSectionNav group={sectionGroup} />
            </div>
          )}
          {renderView()}
        </main>
      </div>
      {!hideOuterWorkspaceChrome && <MobileBottomNav />}
      {authDialog}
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
