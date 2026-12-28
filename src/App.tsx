import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeDivider } from './components/MarqueeDivider';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ProjectModal } from './components/ProjectModal';
import { ExperienceEducationSection } from './components/ExperienceEducationSection';
import { CredentialsSection } from './components/CredentialsSection';
import { AchievementsSection } from './components/AchievementsSection';
import { MembershipSection } from './components/MembershipSection';
import { ContactSection } from './components/ContactSection';
import { ResumePreviewModal } from './components/ResumePreviewModal';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLoginView } from './components/admin/AdminLoginView';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import type { ProjectItem } from './types/portfolio';
import { isAdminRoutePath } from './utils/adminAuth';
import { triggerResumeDownload } from './utils/resumePdf';

function PublicPortfolioView() {
  const { data, toastMessage, notify } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumePreviewOpen, setResumePreviewOpen] = useState(false);

  const handleDownloadResume = () => {
    const uploadedUrl = data.resume?.url?.trim();
    if (uploadedUrl && (uploadedUrl.startsWith('https://') || uploadedUrl.startsWith('http://'))) {
      const link = document.createElement('a');
      link.href = uploadedUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
      notify('Opened resume PDF.');
      return;
    }
    try {
      triggerResumeDownload(data);
      notify('Downloaded resume PDF.');
    } catch {
      notify('Unable to generate PDF download in this browser.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F0E8] font-sans">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-sm focus:bg-[#D4B47C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0A0A0C]"
      >
        Skip to content
      </a>

      <Navbar />

      <main>
        <HeroSection
          onDownloadResume={handleDownloadResume}
          onOpenResumePreview={() => setResumePreviewOpen(true)}
        />
        <MarqueeDivider />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection onSelectProject={setSelectedProject} />
        <ExperienceEducationSection />
        <CredentialsSection />
        <AchievementsSection />
        <MembershipSection />
        <ContactSection />
      </main>

      <Footer />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ResumePreviewModal
        open={resumePreviewOpen}
        onClose={() => setResumePreviewOpen(false)}
        onDownload={handleDownloadResume}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-[70] rounded-sm border border-[#D4B47C]/50 bg-[#121216]/95 px-5 py-3 text-[13px] text-[#F5F0E8] backdrop-blur-md shadow-2xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

function AdminRouteGate({ onNavigateHome }: { onNavigateHome: () => void }) {
  const { user, authReady, isAuthorizedAdmin, adminCheckLoading } = useAuth();

  if (!authReady || adminCheckLoading || !user || !isAuthorizedAdmin) {
    return <AdminLoginView onNavigateHome={onNavigateHome} />;
  }

  return <AdminDashboard onNavigateHome={onNavigateHome} />;
}

function AppRouter() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setPathname(to);
    window.scrollTo({ top: 0 });
  }, []);

  if (isAdminRoutePath(pathname)) {
    return <AdminRouteGate onNavigateHome={() => navigate('/')} />;
  }

  return <PublicPortfolioView />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PortfolioProvider>
          <AppRouter />
        </PortfolioProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
