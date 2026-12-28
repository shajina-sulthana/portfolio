import type {
  CredentialEntryType,
  CredentialItem,
  EditableProjectCategory,
  EducationItem,
  ExperienceItem,
  PortfolioData,
  ProjectItem,
  SkillGroup,
} from '../types/portfolio';

const VALID_PROJECT_CATEGORIES: EditableProjectCategory[] = ['ai-ml', 'iot', 'web'];

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) {
    return [...fallback];
  }
  return value.filter((item): item is string => typeof item === 'string');
}

function reindex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/**
 * Safely merges and validates arbitrary imported JSON against defaults
 * so malformed payloads can never crash rendering or Firestore writes.
 */
export function normalizePortfolioData(
  raw: unknown,
  defaults: PortfolioData
): PortfolioData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(defaults);
  }

  const input = raw as Partial<Record<keyof PortfolioData, unknown>>;
  const rawProfile =
    input.profile && typeof input.profile === 'object'
      ? (input.profile as Record<string, unknown>)
      : {};
  const rawContact =
    input.contact && typeof input.contact === 'object'
      ? (input.contact as Record<string, unknown>)
      : {};
  const rawResume =
    input.resume && typeof input.resume === 'object'
      ? (input.resume as Record<string, unknown>)
      : {};
  const rawMembership =
    input.membership && typeof input.membership === 'object'
      ? (input.membership as Record<string, unknown>)
      : {};

  const skillGroups: SkillGroup[] = Array.isArray(input.skillGroups)
    ? input.skillGroups
        .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === 'object'))
        .map((g, idx) => ({
          id: asString(g.id, `skill-${idx + 1}`),
          index: reindex(idx),
          title: asString(g.title, 'Skill Category'),
          items: asStringArray(g.items, []),
          order: typeof g.order === 'number' ? g.order : idx,
        }))
    : structuredClone(defaults.skillGroups);

  const projects: ProjectItem[] = Array.isArray(input.projects)
    ? input.projects
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .map((p, idx) => {
          const rawCats = Array.isArray(p.categories) ? p.categories : [];
          const categories = rawCats.filter((c): c is EditableProjectCategory =>
            VALID_PROJECT_CATEGORIES.includes(c as EditableProjectCategory)
          );
          return {
            id: asString(p.id, `project-${idx + 1}`),
            index: reindex(idx),
            title: asString(p.title, 'Untitled Project'),
            subtitle: asString(p.subtitle, ''),
            description: asString(p.description, ''),
            technologies: asStringArray(p.technologies, []),
            categories: categories.length > 0 ? categories : ['ai-ml'],
            image: asString(p.image, ''),
            imageAlt: asString(p.imageAlt, asString(p.title, 'Project preview')),
            githubUrl: asString(p.githubUrl, ''),
            liveDemoUrl: asString(p.liveDemoUrl, ''),
            isFeatured: Boolean(p.isFeatured),
            domainLabel: asString(p.domainLabel, 'Engineering Project'),
            order: typeof p.order === 'number' ? p.order : idx,
          };
        })
    : structuredClone(defaults.projects);

  const experience: ExperienceItem[] = Array.isArray(input.experience)
    ? input.experience
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .map((e, idx) => ({
          id: asString(e.id, `exp-${idx + 1}`),
          organization: asString(e.organization, ''),
          role: asString(e.role, ''),
          type: asString(e.type, 'Experience'),
          period: typeof e.period === 'string' ? e.period : '',
          summary: asString(e.summary, ''),
          note: asString(e.note, ''),
          order: typeof e.order === 'number' ? e.order : idx,
        }))
    : structuredClone(defaults.experience);

  const education: EducationItem[] = Array.isArray(input.education)
    ? input.education
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .map((e, idx) => ({
          id: asString(e.id, `edu-${idx + 1}`),
          degree: asString(e.degree, ''),
          institution: asString(e.institution, ''),
          location: asString(e.location, ''),
          stage: asString(e.stage, ''),
          cgpa: asString(e.cgpa, ''),
          graduationYear: asString(e.graduationYear, ''),
          details: asString(e.details, ''),
          order: typeof e.order === 'number' ? e.order : idx,
        }))
    : structuredClone(defaults.education);

  const credentials: CredentialItem[] = Array.isArray(input.credentials)
    ? input.credentials
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .map((c, idx) => {
          const rawEntryType = c.entryType;
          const entryType: CredentialEntryType =
            rawEntryType === 'achievement' ||
            (typeof c.category === 'string' && /achievement|award/i.test(c.category))
              ? 'achievement'
              : 'certification';
          return {
            id: asString(c.id, `cred-${idx + 1}`),
            entryType,
            category: asString(c.category, 'Credential'),
            title: asString(c.title, ''),
            description: asString(c.description, ''),
            placeholderNote: asString(c.placeholderNote, ''),
            issuer: asString(c.issuer, ''),
            date: asString(c.date, ''),
            certificateNumber: asString(c.certificateNumber, ''),
            certificateUrl: asString(c.certificateUrl, ''),
            certificateFileName: asString(c.certificateFileName, ''),
            certificateStoragePath: asString(c.certificateStoragePath, ''),
            order: typeof c.order === 'number' ? c.order : idx,
          };
        })
    : structuredClone(defaults.credentials);

  return {
    profile: {
      name: asString(rawProfile.name, defaults.profile.name),
      monogram: asString(rawProfile.monogram, defaults.profile.monogram),
      headline: asString(rawProfile.headline, defaults.profile.headline),
      subtitle: asString(rawProfile.subtitle, defaults.profile.subtitle),
      roleLine: asString(rawProfile.roleLine, defaults.profile.roleLine),
      location: asString(rawProfile.location, defaults.profile.location),
      college: asString(rawProfile.college, defaults.profile.college),
      degree: asString(rawProfile.degree, defaults.profile.degree),
      academicYear: asString(rawProfile.academicYear, defaults.profile.academicYear),
      cgpa: asString(rawProfile.cgpa, defaults.profile.cgpa),
      portraitImage: (() => {
        const rawUrl = asString(rawProfile.portraitImage, defaults.profile.portraitImage);
        return rawUrl === '/src/assets/images/hero_portrait_placeholder_1798460679563.jpg' ||
          rawUrl === '/assets/aistudio/Professional_Corporate_Portrait_54e99564.png'
          ? defaults.profile.portraitImage
          : rawUrl;
      })(),
      portraitAlt: asString(rawProfile.portraitAlt, defaults.profile.portraitAlt),
      portraitCaption: asString(
        rawProfile.portraitCaption,
        defaults.profile.portraitCaption
      ),
      aboutSummary: asString(rawProfile.aboutSummary, defaults.profile.aboutSummary),
      careerInterests: asStringArray(
        rawProfile.careerInterests,
        defaults.profile.careerInterests
      ),
      aboutParagraphs: asStringArray(
        rawProfile.aboutParagraphs,
        defaults.profile.aboutParagraphs
      ),
    },
    contact: {
      email:
        asString(rawContact.email, defaults.contact.email) === '[YOUR EMAIL]'
          ? defaults.contact.email
          : asString(rawContact.email, defaults.contact.email),
      phone: asString(rawContact.phone, defaults.contact.phone ?? ''),
      linkedinUrl:
        asString(rawContact.linkedinUrl, defaults.contact.linkedinUrl) === '[YOUR LINKEDIN URL]'
          ? defaults.contact.linkedinUrl
          : asString(rawContact.linkedinUrl, defaults.contact.linkedinUrl),
      githubUrl: asString(rawContact.githubUrl, defaults.contact.githubUrl),
      formEndpoint: asString(rawContact.formEndpoint, defaults.contact.formEndpoint),
      heading: asString(rawContact.heading, defaults.contact.heading),
      intro: asString(rawContact.intro, defaults.contact.intro),
    },
    resume: {
      url: asString(rawResume.url, defaults.resume?.url ?? ''),
      fileName: asString(rawResume.fileName, defaults.resume?.fileName ?? ''),
      storagePath: asString(rawResume.storagePath, defaults.resume?.storagePath ?? ''),
    },
    membership: {
      organization: asString(rawMembership.organization, defaults.membership.organization),
      category: asString(rawMembership.category, defaults.membership.category),
      memberName: asString(rawMembership.memberName, defaults.membership.memberName),
      memberId: asString(rawMembership.memberId, defaults.membership.memberId),
      section: asString(rawMembership.section, defaults.membership.section),
      institution: asString(rawMembership.institution, defaults.membership.institution),
      validity: asString(rawMembership.validity, defaults.membership.validity),
    },
    skillGroups,
    projects,
    experience,
    education,
    credentials,
    marqueeItems: asStringArray(input.marqueeItems, defaults.marqueeItems),
    footerNote: asString(input.footerNote, defaults.footerNote),
  };
}

/**
 * Parses an imported JSON backup safely and returns normalized PortfolioData or an error.
 */
export function parsePortfolioJson(
  jsonText: string,
  defaults: PortfolioData
): { data: PortfolioData | null; error: string | null } {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { data: null, error: 'JSON file must contain a portfolio object.' };
    }
    return { data: normalizePortfolioData(parsed, defaults), error: null };
  } catch {
    return { data: null, error: 'Could not parse JSON. Please select a valid backup file.' };
  }
}

/**
 * Generates a ready-to-commit src/data/portfolio.ts snapshot from live Firestore data.
 */
export function generatePortfolioTsSource(data: PortfolioData): string {
  const serialized = JSON.stringify(data, null, 2);
  return `import type { PortfolioData, ProjectCategory } from '../types/portfolio';

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = ${serialized};

export const PROJECT_FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai-ml', label: 'AI & ML' },
  { id: 'iot', label: 'Embedded & IoT' },
  { id: 'web', label: 'Web Applications' },
];

export const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Credentials', href: '#credentials' },
] as const;

export const PROFILE = DEFAULT_PORTFOLIO_DATA.profile;
export const CONTACT = DEFAULT_PORTFOLIO_DATA.contact;
export const SKILL_GROUPS = DEFAULT_PORTFOLIO_DATA.skillGroups;
export const PROJECTS = DEFAULT_PORTFOLIO_DATA.projects;
export const EXPERIENCE_ITEMS = DEFAULT_PORTFOLIO_DATA.experience;
export const EDUCATION_ITEMS = DEFAULT_PORTFOLIO_DATA.education;
export const CREDENTIAL_PLACEHOLDERS = DEFAULT_PORTFOLIO_DATA.credentials;
`;
}

export function triggerTextFileDownload(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
