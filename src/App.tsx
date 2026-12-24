import { useState } from 'react';
import { AuthAndStudyProvider, useStudy } from './context/AuthAndStudyContext';
import { EducationTypesSection } from './components/EducationTypesSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LearningMaterialsSection } from './components/LearningMaterialsSection';
import { ProviderHubSection } from './components/ProviderHubSection';
import { StudyWorkspace } from './components/StudyWorkspace';
import { SubjectsAndInclusivitySection } from './components/SubjectsAndInclusivitySection';
import { TransitionAndDegreesSection } from './components/TransitionAndDegreesSection';
import { ProgramCategory } from './types/allestudia';

function AlleStudiaShell() {
  const { selectDraftTrack } = useStudy();
  const [activeView, setActiveView] = useState<'overview' | 'workspace'>('overview');
  const [workspaceSubjectId, setWorkspaceSubjectId] = useState<string | undefined>(undefined);

  const handleNavigateSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectTrackAndOpen = (params: {
    programCategory: ProgramCategory;
    programId: string;
    gradeOrYear: string;
  }) => {
    selectDraftTrack(params);
    setActiveView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSubjectInWorkspace = (subjectId: string) => {
    setWorkspaceSubjectId(subjectId);
    setActiveView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Header
        activeView={activeView}
        onSwitchView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1">
        {activeView === 'overview' ? (
          <>
            <HeroSection
              onSelectTrackAndOpen={handleSelectTrackAndOpen}
              onExploreEducationTypes={() => handleNavigateSection('education-types')}
              onOpenAccessibility={() => handleNavigateSection('inclusive-support')}
            />
            <EducationTypesSection onSelectTrackAndOpen={handleSelectTrackAndOpen} />
            <TransitionAndDegreesSection onSelectTrackAndOpen={handleSelectTrackAndOpen} />
            <SubjectsAndInclusivitySection
              onOpenSubjectInWorkspace={handleOpenSubjectInWorkspace}
            />
            <LearningMaterialsSection
              onJumpToProviders={() => handleNavigateSection('provider-program')}
            />
            <ProviderHubSection />
          </>
        ) : (
          <StudyWorkspace
            initialSubjectId={workspaceSubjectId}
            onOpenOverviewSection={(sectionId) => {
              setActiveView('overview');
              setTimeout(() => handleNavigateSection(sectionId), 80);
            }}
          />
        )}
      </main>

      <Footer
        onSwitchView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateSection={handleNavigateSection}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthAndStudyProvider>
        <AlleStudiaShell />
      </AuthAndStudyProvider>
    </ErrorBoundary>
  );
}
