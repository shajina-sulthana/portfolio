import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolio';
import { testConnection } from '../lib/firebase';
import { subscribeToPublicPortfolio } from '../services/portfolioService';
import type { PortfolioData } from '../types/portfolio';

interface PortfolioContextValue {
  data: PortfolioData;
  isLiveFromFirestore: boolean;
  isLoading: boolean;
  syncError: string | null;
  toastMessage: string | null;
  notify: (message: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [siteExists, setSiteExists] = useState(false);
  const [siteData, setSiteData] = useState<{
    profile: PortfolioData['profile'];
    contact: PortfolioData['contact'];
    resume: NonNullable<PortfolioData['resume']>;
    membership: PortfolioData['membership'];
    marqueeItems: string[];
    footerNote: string;
  } | null>(null);
  const [skills, setSkills] = useState<PortfolioData['skillGroups'] | null>(null);
  const [projects, setProjects] = useState<PortfolioData['projects'] | null>(null);
  const [experience, setExperience] = useState<PortfolioData['experience'] | null>(null);
  const [education, setEducation] = useState<PortfolioData['education'] | null>(null);
  const [credentials, setCredentials] = useState<PortfolioData['credentials'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    testConnection().catch(() => {
      // Logged inside testConnection
    });

    const unsub = subscribeToPublicPortfolio(
      (partial) => {
        if ('siteExists' in partial && typeof partial.siteExists === 'boolean') {
          setSiteExists(partial.siteExists);
        }
        if ('site' in partial) {
          setSiteData(partial.site ?? null);
        }
        if ('skillGroups' in partial && Array.isArray(partial.skillGroups)) {
          setSkills(partial.skillGroups);
        }
        if ('projects' in partial && Array.isArray(partial.projects)) {
          setProjects(partial.projects);
        }
        if ('experience' in partial && Array.isArray(partial.experience)) {
          setExperience(partial.experience);
        }
        if ('education' in partial && Array.isArray(partial.education)) {
          setEducation(partial.education);
        }
        if ('credentials' in partial && Array.isArray(partial.credentials)) {
          setCredentials(partial.credentials);
        }
        setIsLoading(false);
        setSyncError(null);
      },
      (msg) => {
        setSyncError(msg);
        setIsLoading(false);
      }
    );

    // Ensure loading resolves quickly even if network is slow
    const fallbackTimer = window.setTimeout(() => setIsLoading(false), 3000);

    return () => {
      window.clearTimeout(fallbackTimer);
      unsub();
    };
  }, []);

  const data: PortfolioData = useMemo(() => {
    if (!siteExists || !siteData) {
      return DEFAULT_PORTFOLIO_DATA;
    }
    return {
      profile: siteData.profile,
      contact: siteData.contact,
      resume: siteData.resume,
      membership: siteData.membership ?? DEFAULT_PORTFOLIO_DATA.membership,
      marqueeItems: siteData.marqueeItems,
      footerNote: siteData.footerNote,
      skillGroups: skills ?? DEFAULT_PORTFOLIO_DATA.skillGroups,
      projects: projects ?? DEFAULT_PORTFOLIO_DATA.projects,
      experience: experience ?? DEFAULT_PORTFOLIO_DATA.experience,
      education: education ?? DEFAULT_PORTFOLIO_DATA.education,
      credentials: credentials ?? DEFAULT_PORTFOLIO_DATA.credentials,
    };
  }, [siteExists, siteData, skills, projects, experience, education, credentials]);

  const value = useMemo(
    () => ({
      data,
      isLiveFromFirestore: siteExists,
      isLoading,
      syncError,
      toastMessage,
      notify,
    }),
    [data, siteExists, isLoading, syncError, toastMessage, notify]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider.');
  }
  return ctx;
}
