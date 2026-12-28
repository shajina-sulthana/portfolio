import { useState, type ComponentType } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Layers,
  Loader2,
  LogOut,
  Menu,
  ShieldCheck,
  UserCircle,
  X,
} from 'lucide-react';
import { DEFAULT_PORTFOLIO_DATA } from '../../data/portfolio';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { seedPortfolioDataToFirestore } from '../../services/portfolioService';
import type { AdminSection } from '../../types/portfolio';
import { AdminAboutPanel } from './AdminAboutPanel';
import { AdminBackupPanel } from './AdminBackupPanel';
import { AdminCredentialsPanel } from './AdminCredentialsPanel';
import { AdminEducationPanel, AdminExperiencePanel } from './AdminExperienceEducationPanel';
import { AdminMembershipPanel } from './AdminMembershipPanel';
import { AdminProfilePanel } from './AdminProfilePanel';
import { AdminProjectsPanel } from './AdminProjectsPanel';
import { AdminResumePanel } from './AdminResumePanel';
import { AdminSkillsPanel } from './AdminSkillsPanel';
import {
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

const NAV_ITEMS: Array<{ id: AdminSection; label: string; icon: ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Personal Profile', icon: UserCircle },
  { id: 'about', label: 'About Me', icon: BookOpen },
  { id: 'skills', label: 'Technical Skills', icon: Layers },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'credentials', label: 'Certifications & Awards', icon: Award },
  { id: 'membership', label: 'IEEE Membership', icon: ShieldCheck },
  { id: 'resume', label: 'Resume PDF', icon: FileText },
  { id: 'backup', label: 'Backup & Restore', icon: Database },
];

export function AdminDashboard({ onNavigateHome }: { onNavigateHome: () => void }) {
  const { user, signOut } = useAuth();
  const { data, isLiveFromFirestore, toastMessage, notify } = usePortfolio();
  const [active, setActive] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [status, setStatus] = useState<StatusState | null>(null);

  const handleSeedInitialData = async () => {
    setSeeding(true);
    setStatus(null);
    try {
      await seedPortfolioDataToFirestore(DEFAULT_PORTFOLIO_DATA);
      setStatus({
        type: 'success',
        message: 'Initial portfolio content has been saved to Cloud Firestore.',
      });
      notify('Portfolio initialized in Firestore.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSeeding(false);
    }
  };

  const renderSection = () => {
    switch (active) {
      case 'profile':
        return <AdminProfilePanel />;
      case 'about':
        return <AdminAboutPanel />;
      case 'skills':
        return <AdminSkillsPanel />;
      case 'projects':
        return <AdminProjectsPanel />;
      case 'experience':
        return <AdminExperiencePanel />;
      case 'education':
        return <AdminEducationPanel />;
      case 'credentials':
        return <AdminCredentialsPanel />;
      case 'membership':
        return <AdminMembershipPanel />;
      case 'resume':
        return <AdminResumePanel />;
      case 'backup':
        return <AdminBackupPanel />;
      case 'overview':
      default:
        return (
          <div className="space-y-8">
            <div className="border-b border-[#F5F0E8]/[0.08] pb-5">
              <p className="text-[11.5px] tracking-[0.08em] text-[#D4B47C] uppercase mb-1.5 font-medium">
                Dashboard Overview
              </p>
              <h1 className="font-serif text-4xl font-medium text-[#F5F0E8] tracking-[-0.02em]">
                Portfolio Control Center
              </h1>
              <p className="mt-1.5 text-[14px] text-[#9C9486]">
                Every change saved here updates Cloud Firestore and immediately reflects on your public portfolio.
              </p>
            </div>

            <StatusBanner status={status} onDismiss={() => setStatus(null)} />

            {!isLiveFromFirestore && (
              <div className="rounded-sm border border-[#D4B47C]/40 bg-[#D4B47C]/10 p-6 space-y-3">
                <h2 className="font-serif text-2xl text-[#F5F0E8]">
                  Initialize your Cloud Firestore database
                </h2>
                <p className="text-[13.5px] leading-relaxed text-[#C9C2B6] max-w-[65ch]">
                  Your public portfolio is currently displaying the default starter content because no records have been saved to Firestore yet. Click below once to save the complete portfolio into Cloud Firestore so every section can be managed live.
                </p>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeedInitialData}
                  className={ADMIN_PRIMARY_BTN}
                >
                  {seeding ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Database className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Initialize Portfolio in Firestore</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Skill Categories', value: data.skillGroups.length, target: 'skills' as AdminSection },
                { label: 'Projects', value: data.projects.length, target: 'projects' as AdminSection },
                { label: 'Experience', value: data.experience.length, target: 'experience' as AdminSection },
                { label: 'Credentials', value: data.credentials.length, target: 'credentials' as AdminSection },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setActive(stat.target)}
                  className="rounded-sm bg-[#111115] hairline-border hover:border-[#D4B47C]/45 p-5 text-left transition-colors cursor-pointer"
                >
                  <p className="text-[12px] text-[#9C9486] mb-2">{stat.label}</p>
                  <p className="font-serif text-4xl text-[#D4B47C] tabular-nums">{stat.value}</p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-sm bg-[#111115] hairline-border p-6 space-y-3">
                <h2 className="font-serif text-2xl text-[#F5F0E8]">Live Database</h2>
                <p className="text-[13.5px] text-[#C9C2B6]">
                  Status:{' '}
                  <span className={isLiveFromFirestore ? 'text-[#D4B47C] font-medium' : 'text-[#9C9486]'}>
                    {isLiveFromFirestore ? 'Synced with Cloud Firestore' : 'Awaiting initial save'}
                  </span>
                </p>
                <p className="text-[13px] text-[#9C9486]">
                  Authorized Admin: <span className="text-[#F5F0E8]">{user?.email}</span>
                </p>
                <p className="text-[13px] text-[#9C9486]">
                  Resume PDF:{' '}
                  <span className="text-[#F5F0E8]">
                    {data.resume?.url ? data.resume.fileName || 'Custom PDF uploaded' : 'Dynamic PDF fallback active'}
                  </span>
                </p>
              </div>

              <div className="rounded-sm bg-[#111115] hairline-border p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#F5F0E8]">Quick Actions</h2>
                <div className="flex flex-wrap gap-2.5">
                  <button type="button" onClick={() => setActive('projects')} className={ADMIN_SECONDARY_BTN}>
                    Manage Projects
                  </button>
                  <button type="button" onClick={() => setActive('profile')} className={ADMIN_SECONDARY_BTN}>
                    Edit Profile
                  </button>
                  <button type="button" onClick={() => setActive('resume')} className={ADMIN_SECONDARY_BTN}>
                    Update Resume
                  </button>
                  <button type="button" onClick={() => setActive('backup')} className={ADMIN_SECONDARY_BTN}>
                    Export Backup
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  const renderNavButtons = (onAfterSelect?: () => void) => (
    <nav aria-label="Admin dashboard navigation" className="space-y-1">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActive(id);
              onAfterSelect?.();
            }}
            className={`flex w-full items-center gap-3 rounded-sm px-3.5 py-2.5 text-[13.5px] transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#D4B47C]/12 text-[#D4B47C] border border-[#D4B47C]/35 font-medium'
                : 'text-[#C9C2B6] border border-transparent hover:bg-[#F5F0E8]/[0.04] hover:text-[#F5F0E8]'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F0E8] flex flex-col lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[#F5F0E8]/[0.08] bg-[#0D0D10] p-5 sticky top-0 h-screen">
        <div className="pb-6 mb-5 border-b border-[#F5F0E8]/[0.08]">
          <p className="text-[11px] tracking-[0.08em] text-[#D4B47C] uppercase font-medium">Private CMS</p>
          <p className="font-serif text-xl text-[#F5F0E8] mt-1 truncate">{data.profile.name}</p>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavButtons()}</div>

        <div className="pt-5 mt-5 border-t border-[#F5F0E8]/[0.08] space-y-2">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`${ADMIN_SECONDARY_BTN} w-full justify-start`}
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>View Public Site</span>
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center gap-2 rounded-sm px-4 py-2.5 text-[13px] text-[#9C9486] hover:text-[#E5A09B] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-[#F5F0E8]/[0.08] bg-[#0D0D10]/95 backdrop-blur-md px-5 h-16">
        <div>
          <p className="text-[10.5px] tracking-[0.08em] text-[#D4B47C] uppercase font-medium">Private CMS</p>
          <p className="font-serif text-lg text-[#F5F0E8] leading-tight">{data.profile.name}</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#F5F0E8]/15 text-[#F5F0E8]"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-30 bg-[#0D0D10]/98 backdrop-blur-xl p-6 overflow-y-auto flex flex-col justify-between gap-6">
          {renderNavButtons(() => setMobileMenuOpen(false))}
          <div className="space-y-2 border-t border-[#F5F0E8]/[0.08] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateHome();
              }}
              className={`${ADMIN_SECONDARY_BTN} w-full`}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>View Public Site</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex w-full items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-[13px] text-[#E5A09B] border border-[#E5A09B]/35 bg-[#E5A09B]/10"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-5 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-6xl w-full mx-auto">
        {renderSection()}
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[75] rounded-sm border border-[#D4B47C]/50 bg-[#121216]/95 backdrop-blur-md px-5 py-3 text-[13px] text-[#F5F0E8] shadow-2xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
