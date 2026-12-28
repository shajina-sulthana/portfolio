import type {
  CredentialItem,
  EducationItem,
  ExperienceItem,
  MembershipData,
  ProfileData,
  ProjectItem,
  SkillGroup,
} from '../types/portfolio';

// Mirrored verbatim from firebase-blueprint.json & firestore.rules
export const DOC_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const MAX_ID_LENGTH = 128;

export const LIMITS = {
  profile: {
    name: 120,
    monogram: 8,
    headline: 240,
    subtitle: 600,
    roleLine: 160,
    location: 140,
    college: 200,
    degree: 200,
    academicYear: 100,
    cgpa: 40,
    portraitImage: 1000,
    portraitAlt: 300,
    portraitCaption: 140,
    aboutSummary: 500,
    careerInterestsCount: 12,
    aboutParagraphsCount: 10,
    paragraphLen: 2000,
  },
  contact: {
    email: 200,
    phone: 40,
    url: 500,
    heading: 160,
    intro: 600,
  },
  skill: {
    title: 120,
    itemsCount: 30,
    itemLen: 200,
  },
  project: {
    title: 200,
    subtitle: 260,
    description: 2000,
    technologiesCount: 20,
    image: 1000,
    imageAlt: 300,
    url: 500,
    domainLabel: 120,
  },
  experience: {
    organization: 160,
    role: 160,
    type: 100,
    period: 100,
    summary: 1500,
    note: 500,
  },
  education: {
    degree: 200,
    institution: 200,
    location: 160,
    stage: 100,
    cgpa: 40,
    graduationYear: 40,
    details: 1000,
  },
  credential: {
    category: 100,
    title: 200,
    description: 1200,
    placeholderNote: 300,
    issuer: 160,
    date: 80,
    certificateNumber: 80,
    certificateUrl: 1000,
    certificateFileName: 200,
    certificateStoragePath: 300,
  },
  membership: {
    organization: 120,
    category: 120,
    memberName: 140,
    memberId: 80,
    section: 140,
    institution: 200,
    validity: 80,
  },
  marqueeCount: 20,
  footerNote: 200,
} as const;

export function isValidDocId(id: string): boolean {
  return id.length >= 1 && id.length <= MAX_ID_LENGTH && DOC_ID_PATTERN.test(id);
}

export function isValidOptionalUrl(value: string, maxLen: number): boolean {
  if (value.length > maxLen) return false;
  if (value === '') return true;
  if (/^\[.*\]$/.test(value)) return true;
  if (value.startsWith('/src/assets/') || value.startsWith('/assets/aistudio/')) return true;
  return value.startsWith('https://') || value.startsWith('http://');
}

export function validateProfile(profile: ProfileData): string | null {
  if (!profile.name.trim()) return 'Name is required.';
  if (profile.name.length > LIMITS.profile.name) return `Name must be ${LIMITS.profile.name} characters or fewer.`;
  if (!profile.monogram.trim() || profile.monogram.length > LIMITS.profile.monogram) {
    return `Monogram must be 1–${LIMITS.profile.monogram} characters.`;
  }
  if (!profile.headline.trim() || profile.headline.length > LIMITS.profile.headline) {
    return `Headline must be 1–${LIMITS.profile.headline} characters.`;
  }
  if (!isValidOptionalUrl(profile.portraitImage, LIMITS.profile.portraitImage)) {
    return 'Portrait image URL must be an https://, http://, or local asset path.';
  }
  if (profile.careerInterests.length > LIMITS.profile.careerInterestsCount) {
    return `Keep career interests to ${LIMITS.profile.careerInterestsCount} items or fewer.`;
  }
  if (profile.aboutParagraphs.length > LIMITS.profile.aboutParagraphsCount) {
    return `Keep About paragraphs to ${LIMITS.profile.aboutParagraphsCount} or fewer.`;
  }
  if (profile.aboutParagraphs.some((p) => p.length > LIMITS.profile.paragraphLen)) {
    return `Each About paragraph must be ${LIMITS.profile.paragraphLen} characters or fewer.`;
  }
  return null;
}

export function validateSkillGroup(group: SkillGroup): string | null {
  if (!isValidDocId(group.id)) return 'Invalid skill category ID.';
  if (!group.title.trim()) return 'Skill category title is required.';
  if (group.title.length > LIMITS.skill.title) return `Category title must be ${LIMITS.skill.title} characters or fewer.`;
  if (group.items.length > LIMITS.skill.itemsCount) return `Keep skills per category to ${LIMITS.skill.itemsCount} or fewer.`;
  if (group.items.some((i) => i.length > LIMITS.skill.itemLen)) return 'A skill item exceeds the 200-character limit.';
  return null;
}

export function validateProject(project: ProjectItem): string | null {
  if (!isValidDocId(project.id)) return 'Invalid project ID.';
  if (!project.title.trim()) return 'Project title is required.';
  if (project.title.length > LIMITS.project.title) return `Project title must be ${LIMITS.project.title} characters or fewer.`;
  if (project.description.length > LIMITS.project.description) return `Description must be ${LIMITS.project.description} characters or fewer.`;
  if (project.technologies.length > LIMITS.project.technologiesCount) return `Keep technologies to ${LIMITS.project.technologiesCount} tags or fewer.`;
  if (project.categories.length < 1 || project.categories.length > 3) return 'Select at least one project category.';
  if (!isValidOptionalUrl(project.image, LIMITS.project.image)) return 'Project image URL must use https://, http://, or /src/assets/.';
  if (!isValidOptionalUrl(project.githubUrl, LIMITS.project.url)) return 'GitHub URL must use https:// or http:// (or a [placeholder]).';
  if (!isValidOptionalUrl(project.liveDemoUrl ?? '', LIMITS.project.url)) return 'Live demo URL must use https:// or http://.';
  return null;
}

export function validateExperience(item: ExperienceItem): string | null {
  if (!isValidDocId(item.id)) return 'Invalid experience ID.';
  if (!item.organization.trim()) return 'Organization name is required.';
  if (!item.role.trim()) return 'Role / internship title is required.';
  if (item.organization.length > LIMITS.experience.organization) return 'Organization name is too long.';
  if (item.summary.length > LIMITS.experience.summary) return 'Summary exceeds 1500 characters.';
  return null;
}

export function validateEducation(item: EducationItem): string | null {
  if (!isValidDocId(item.id)) return 'Invalid education ID.';
  if (!item.degree.trim()) return 'Degree is required.';
  if (!item.institution.trim()) return 'Institution is required.';
  if (item.cgpa.length > LIMITS.education.cgpa) return 'CGPA value is too long.';
  if ((item.graduationYear ?? '').length > LIMITS.education.graduationYear) {
    return 'Graduation year value is too long.';
  }
  if ((item.details ?? '').length > LIMITS.education.details) return 'Academic details exceed 1000 characters.';
  return null;
}

export function validateCredential(item: CredentialItem): string | null {
  if (!isValidDocId(item.id)) return 'Invalid credential ID.';
  if (!item.category.trim()) return 'Category is required.';
  if (!item.title.trim()) return 'Title is required.';
  if ((item.certificateNumber ?? '').length > LIMITS.credential.certificateNumber) {
    return 'Certificate number exceeds 80 characters.';
  }
  if (!isValidOptionalUrl(item.certificateUrl ?? '', LIMITS.credential.certificateUrl)) {
    return 'Certificate URL must use https:// or http://.';
  }
  return null;
}

export function validateMembership(membership: MembershipData): string | null {
  if (membership.organization.length > LIMITS.membership.organization) return 'Organization name is too long.';
  if (membership.category.length > LIMITS.membership.category) return 'Membership category is too long.';
  if (membership.memberName.length > LIMITS.membership.memberName) return 'Member name is too long.';
  if (membership.memberId.length > LIMITS.membership.memberId) return 'Membership ID is too long.';
  if (membership.section.length > LIMITS.membership.section) return 'Section name is too long.';
  if (membership.institution.length > LIMITS.membership.institution) return 'Institution name is too long.';
  if (membership.validity.length > LIMITS.membership.validity) return 'Validity text is too long.';
  return null;
}

export function validateUploadFile(
  file: File,
  kind: 'image' | 'pdf' | 'certificate'
): string | null {
  const maxBytes = kind === 'image' ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size <= 0) return 'Selected file is empty.';
  if (file.size > maxBytes) {
    return `File is too large. Maximum size is ${kind === 'image' ? '5 MB' : '10 MB'}.`;
  }
  if (kind === 'image') {
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
      return 'Please upload a JPG, PNG, WebP, or AVIF image.';
    }
  } else if (kind === 'pdf') {
    if (file.type !== 'application/pdf') {
      return 'Please upload a valid PDF (.pdf) resume file.';
    }
  } else {
    if (
      file.type !== 'application/pdf' &&
      !['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)
    ) {
      return 'Certificate must be a PDF, JPG, PNG, or WebP file.';
    }
  }
  return null;
}
