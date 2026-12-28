export type ProjectCategory = 'all' | 'ai-ml' | 'iot' | 'web';

export type EditableProjectCategory = Exclude<ProjectCategory, 'all'>;

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  technologies: string[];
  categories: EditableProjectCategory[];
  image: string;
  imageAlt: string;
  githubUrl: string;
  liveDemoUrl?: string;
  isFeatured?: boolean;
  domainLabel: string;
  order?: number;
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  items: string[];
  order?: number;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  type: string;
  period?: string;
  summary: string;
  note: string;
  order?: number;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  stage: string;
  cgpa: string;
  graduationYear?: string;
  details?: string;
  order?: number;
}

export type CredentialEntryType = 'certification' | 'achievement';

export interface CredentialItem {
  id: string;
  entryType?: CredentialEntryType;
  category: string;
  title: string;
  description: string;
  placeholderNote: string;
  issuer?: string;
  date?: string;
  certificateNumber?: string;
  certificateUrl?: string;
  certificateFileName?: string;
  certificateStoragePath?: string;
  order?: number;
}

export interface MembershipData {
  organization: string;
  category: string;
  memberName: string;
  memberId: string;
  section: string;
  institution: string;
  validity: string;
}

export interface ContactConfig {
  email: string;
  phone?: string;
  linkedinUrl: string;
  githubUrl: string;
  formEndpoint: string;
  heading: string;
  intro: string;
}

export interface ResumeMeta {
  url: string;
  fileName: string;
  storagePath: string;
}

export interface ProfileData {
  name: string;
  monogram: string;
  headline: string;
  subtitle: string;
  roleLine: string;
  location: string;
  college: string;
  degree: string;
  academicYear: string;
  cgpa: string;
  portraitImage: string;
  portraitAlt: string;
  portraitCaption: string;
  aboutSummary: string;
  careerInterests: string[];
  aboutParagraphs: string[];
}

export interface PortfolioData {
  profile: ProfileData;
  contact: ContactConfig;
  resume?: ResumeMeta;
  membership: MembershipData;
  skillGroups: SkillGroup[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  credentials: CredentialItem[];
  marqueeItems: string[];
  footerNote: string;
}

export type AdminSection =
  | 'overview'
  | 'profile'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'credentials'
  | 'membership'
  | 'resume'
  | 'backup';
