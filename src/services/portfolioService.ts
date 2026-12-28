import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import type {
  CredentialItem,
  EducationItem,
  ExperienceItem,
  MembershipData,
  PortfolioData,
  ProfileData,
  ProjectItem,
  ResumeMeta,
  SkillGroup,
  ContactConfig,
} from '../types/portfolio';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolio';
import {
  validateCredential,
  validateEducation,
  validateExperience,
  validateMembership,
  validateProfile,
  validateProject,
  validateSkillGroup,
  validateUploadFile,
} from '../utils/portfolioValidation';

const SITE_DOC_PATH = 'portfolio/site';
const MAX_COLLECTION_ITEMS = 50;

function requireAuthUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as the authorized admin to perform this action.');
  }
  return uid;
}

function cleanOrder(order: number | undefined, fallback: number): number {
  if (typeof order === 'number' && Number.isFinite(order) && order >= 0 && order <= 10000) {
    return order;
  }
  return fallback;
}

function sortByOrder<T extends { order?: number; id: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.id.localeCompare(b.id));
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 100) || 'file';
}

export interface LivePortfolioSnapshot {
  siteExists: boolean;
  site: {
    profile: ProfileData;
    contact: ContactConfig;
    resume: ResumeMeta;
    membership: MembershipData;
    marqueeItems: string[];
    footerNote: string;
  } | null;
  skillGroups: SkillGroup[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  credentials: CredentialItem[];
}

export function subscribeToPublicPortfolio(
  onUpdate: (partial: Partial<LivePortfolioSnapshot>) => void,
  onError: (message: string) => void
): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'portfolio', 'site'),
      (snap) => {
        if (!snap.exists()) {
          onUpdate({ siteExists: false, site: null });
          return;
        }
        const raw = snap.data();
        onUpdate({
          siteExists: true,
          site: {
            profile: raw.profile as ProfileData,
            contact: raw.contact as ContactConfig,
            resume: (raw.resume as ResumeMeta) ?? { url: '', fileName: '', storagePath: '' },
            membership: (raw.membership as MembershipData) ?? DEFAULT_PORTFOLIO_DATA.membership,
            marqueeItems: Array.isArray(raw.marqueeItems) ? raw.marqueeItems : DEFAULT_PORTFOLIO_DATA.marqueeItems,
            footerNote: typeof raw.footerNote === 'string' ? raw.footerNote : DEFAULT_PORTFOLIO_DATA.footerNote,
          },
        });
      },
      (error) => {
        console.error('Portfolio site listener error:', error);
        onError('Live sync paused for site profile.');
      }
    )
  );

  const bindCollection = <T extends { id: string; order?: number }>(
    colName: 'skills' | 'projects' | 'experience' | 'education' | 'credentials',
    key: 'skillGroups' | 'projects' | 'experience' | 'education' | 'credentials'
  ) => {
    const q = query(collection(db, colName), limit(MAX_COLLECTION_ITEMS));
    unsubs.push(
      onSnapshot(
        q,
        (snap) => {
          const items = snap.docs.map((d) => ({ ...d.data(), id: d.id } as T));
          onUpdate({ [key]: sortByOrder(items) } as Partial<LivePortfolioSnapshot>);
        },
        (error) => {
          console.error(`Portfolio ${colName} listener error:`, error);
          onError(`Live sync paused for ${colName}.`);
        }
      )
    );
  };

  bindCollection<SkillGroup>('skills', 'skillGroups');
  bindCollection<ProjectItem>('projects', 'projects');
  bindCollection<ExperienceItem>('experience', 'experience');
  bindCollection<EducationItem>('education', 'education');
  bindCollection<CredentialItem>('credentials', 'credentials');

  return () => {
    for (const unsub of unsubs) {
      unsub();
    }
  };
}

export async function checkAdminDocument(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.active === true;
  } catch {
    return false;
  }
}

export async function saveSiteConfig(payload: {
  profile: ProfileData;
  contact: ContactConfig;
  resume: ResumeMeta;
  membership: MembershipData;
  marqueeItems: string[];
  footerNote: string;
}): Promise<void> {
  const uid = requireAuthUid();
  const profileError = validateProfile(payload.profile);
  if (profileError) throw new Error(profileError);
  const membershipError = validateMembership(payload.membership);
  if (membershipError) throw new Error(membershipError);

  const cleanPayload = {
    profile: {
      name: payload.profile.name.trim(),
      monogram: payload.profile.monogram.trim(),
      headline: payload.profile.headline.trim(),
      subtitle: payload.profile.subtitle.trim(),
      roleLine: payload.profile.roleLine.trim(),
      location: payload.profile.location.trim(),
      college: payload.profile.college.trim(),
      degree: payload.profile.degree.trim(),
      academicYear: payload.profile.academicYear.trim(),
      cgpa: payload.profile.cgpa.trim(),
      portraitImage: payload.profile.portraitImage.trim(),
      portraitAlt: payload.profile.portraitAlt.trim(),
      portraitCaption: payload.profile.portraitCaption.trim(),
      aboutSummary: payload.profile.aboutSummary.trim(),
      careerInterests: payload.profile.careerInterests.map((s) => s.trim()).filter(Boolean).slice(0, 12),
      aboutParagraphs: payload.profile.aboutParagraphs.map((s) => s.trim()).filter(Boolean).slice(0, 10),
    },
    contact: {
      email: payload.contact.email.trim(),
      phone: (payload.contact.phone ?? '').trim().slice(0, 40),
      linkedinUrl: payload.contact.linkedinUrl.trim(),
      githubUrl: payload.contact.githubUrl.trim(),
      formEndpoint: payload.contact.formEndpoint.trim(),
      heading: payload.contact.heading.trim(),
      intro: payload.contact.intro.trim(),
    },
    resume: {
      url: payload.resume.url.trim(),
      fileName: payload.resume.fileName.trim(),
      storagePath: payload.resume.storagePath.trim(),
    },
    membership: {
      organization: payload.membership.organization.trim().slice(0, 120),
      category: payload.membership.category.trim().slice(0, 120),
      memberName: payload.membership.memberName.trim().slice(0, 140),
      memberId: payload.membership.memberId.trim().slice(0, 80),
      section: payload.membership.section.trim().slice(0, 140),
      institution: payload.membership.institution.trim().slice(0, 200),
      validity: payload.membership.validity.trim().slice(0, 80),
    },
    marqueeItems: payload.marqueeItems.map((s) => s.trim()).filter(Boolean).slice(0, 20),
    footerNote: payload.footerNote.trim().slice(0, 200),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'portfolio', 'site'), cleanPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, SITE_DOC_PATH);
  }
}

export async function saveSkillGroup(group: SkillGroup, orderIndex: number): Promise<void> {
  const uid = requireAuthUid();
  const err = validateSkillGroup(group);
  if (err) throw new Error(err);

  try {
    await setDoc(doc(db, 'skills', group.id), {
      id: group.id,
      index: String(orderIndex + 1).padStart(2, '0'),
      title: group.title.trim(),
      items: group.items.map((s) => s.trim()).filter(Boolean).slice(0, 30),
      order: cleanOrder(group.order, orderIndex),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `skills/${group.id}`);
  }
}

export async function deleteSkillGroup(id: string): Promise<void> {
  requireAuthUid();
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
  }
}

export async function saveProject(project: ProjectItem, orderIndex: number): Promise<void> {
  const uid = requireAuthUid();
  const err = validateProject(project);
  if (err) throw new Error(err);

  try {
    await setDoc(doc(db, 'projects', project.id), {
      id: project.id,
      index: String(orderIndex + 1).padStart(2, '0'),
      title: project.title.trim(),
      subtitle: project.subtitle.trim(),
      description: project.description.trim(),
      technologies: project.technologies.map((s) => s.trim()).filter(Boolean).slice(0, 20),
      categories: project.categories.slice(0, 3),
      image: project.image.trim(),
      imageAlt: project.imageAlt.trim(),
      githubUrl: project.githubUrl.trim(),
      liveDemoUrl: (project.liveDemoUrl ?? '').trim(),
      isFeatured: Boolean(project.isFeatured),
      domainLabel: project.domainLabel.trim(),
      order: cleanOrder(project.order, orderIndex),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `projects/${project.id}`);
  }
}

export async function deleteProject(id: string): Promise<void> {
  requireAuthUid();
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
  }
}

export async function saveExperience(item: ExperienceItem, orderIndex: number): Promise<void> {
  const uid = requireAuthUid();
  const err = validateExperience(item);
  if (err) throw new Error(err);

  try {
    await setDoc(doc(db, 'experience', item.id), {
      id: item.id,
      organization: item.organization.trim(),
      role: item.role.trim(),
      type: item.type.trim(),
      period: (item.period ?? '').trim(),
      summary: item.summary.trim(),
      note: item.note.trim(),
      order: cleanOrder(item.order, orderIndex),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `experience/${item.id}`);
  }
}

export async function deleteExperience(id: string): Promise<void> {
  requireAuthUid();
  try {
    await deleteDoc(doc(db, 'experience', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `experience/${id}`);
  }
}

export async function saveEducation(item: EducationItem, orderIndex: number): Promise<void> {
  const uid = requireAuthUid();
  const err = validateEducation(item);
  if (err) throw new Error(err);

  try {
    await setDoc(doc(db, 'education', item.id), {
      id: item.id,
      degree: item.degree.trim(),
      institution: item.institution.trim(),
      location: item.location.trim(),
      stage: item.stage.trim(),
      cgpa: item.cgpa.trim(),
      graduationYear: (item.graduationYear ?? '').trim().slice(0, 40),
      details: (item.details ?? '').trim(),
      order: cleanOrder(item.order, orderIndex),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `education/${item.id}`);
  }
}

export async function deleteEducation(id: string): Promise<void> {
  requireAuthUid();
  try {
    await deleteDoc(doc(db, 'education', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `education/${id}`);
  }
}

export async function saveCredential(item: CredentialItem, orderIndex: number): Promise<void> {
  const uid = requireAuthUid();
  const err = validateCredential(item);
  if (err) throw new Error(err);

  try {
    await setDoc(doc(db, 'credentials', item.id), {
      id: item.id,
      category: item.category.trim(),
      title: item.title.trim(),
      description: item.description.trim(),
      placeholderNote: item.placeholderNote.trim(),
      issuer: (item.issuer ?? '').trim(),
      date: (item.date ?? '').trim(),
      entryType: item.entryType === 'achievement' ? 'achievement' : 'certification',
      certificateNumber: (item.certificateNumber ?? '').trim().slice(0, 80),
      certificateUrl: (item.certificateUrl ?? '').trim(),
      certificateFileName: (item.certificateFileName ?? '').trim(),
      certificateStoragePath: (item.certificateStoragePath ?? '').trim(),
      order: cleanOrder(item.order, orderIndex),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `credentials/${item.id}`);
  }
}

export async function deleteCredential(item: CredentialItem): Promise<void> {
  requireAuthUid();
  if (item.certificateStoragePath) {
    await deleteStorageAsset(item.certificateStoragePath);
  }
  try {
    await deleteDoc(doc(db, 'credentials', item.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `credentials/${item.id}`);
  }
}

export async function seedPortfolioDataToFirestore(data: PortfolioData): Promise<void> {
  const uid = requireAuthUid();
  const batch = writeBatch(db);

  batch.set(doc(db, 'portfolio', 'site'), {
    profile: {
      ...data.profile,
      careerInterests: data.profile.careerInterests.slice(0, 12),
      aboutParagraphs: data.profile.aboutParagraphs.slice(0, 10),
    },
    contact: {
      ...data.contact,
      phone: (data.contact.phone ?? '').trim().slice(0, 40),
    },
    resume: {
      url: data.resume?.url ?? '',
      fileName: data.resume?.fileName ?? '',
      storagePath: data.resume?.storagePath ?? '',
    },
    membership: {
      organization: data.membership.organization.trim().slice(0, 120),
      category: data.membership.category.trim().slice(0, 120),
      memberName: data.membership.memberName.trim().slice(0, 140),
      memberId: data.membership.memberId.trim().slice(0, 80),
      section: data.membership.section.trim().slice(0, 140),
      institution: data.membership.institution.trim().slice(0, 200),
      validity: data.membership.validity.trim().slice(0, 80),
    },
    marqueeItems: data.marqueeItems.slice(0, 20),
    footerNote: data.footerNote.slice(0, 200),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  data.skillGroups.slice(0, 30).forEach((group, idx) => {
    batch.set(doc(db, 'skills', group.id), {
      id: group.id,
      index: String(idx + 1).padStart(2, '0'),
      title: group.title,
      items: group.items.slice(0, 30),
      order: idx,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  data.projects.slice(0, 30).forEach((project, idx) => {
    batch.set(doc(db, 'projects', project.id), {
      id: project.id,
      index: String(idx + 1).padStart(2, '0'),
      title: project.title,
      subtitle: project.subtitle,
      description: project.description,
      technologies: project.technologies.slice(0, 20),
      categories: project.categories.slice(0, 3),
      image: project.image,
      imageAlt: project.imageAlt,
      githubUrl: project.githubUrl,
      liveDemoUrl: project.liveDemoUrl ?? '',
      isFeatured: Boolean(project.isFeatured),
      domainLabel: project.domainLabel,
      order: idx,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  data.experience.slice(0, 30).forEach((item, idx) => {
    batch.set(doc(db, 'experience', item.id), {
      id: item.id,
      organization: item.organization,
      role: item.role,
      type: item.type,
      period: item.period ?? '',
      summary: item.summary,
      note: item.note,
      order: idx,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  data.education.slice(0, 20).forEach((edu, idx) => {
    batch.set(doc(db, 'education', edu.id), {
      id: edu.id,
      degree: edu.degree,
      institution: edu.institution,
      location: edu.location,
      stage: edu.stage,
      cgpa: edu.cgpa,
      graduationYear: (edu.graduationYear ?? '').trim().slice(0, 40),
      details: edu.details ?? '',
      order: idx,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  data.credentials.slice(0, 40).forEach((cred, idx) => {
    batch.set(doc(db, 'credentials', cred.id), {
      id: cred.id,
      category: cred.category,
      title: cred.title,
      description: cred.description,
      placeholderNote: cred.placeholderNote,
      issuer: cred.issuer ?? '',
      date: cred.date ?? '',
      entryType: cred.entryType === 'achievement' ? 'achievement' : 'certification',
      certificateNumber: (cred.certificateNumber ?? '').trim().slice(0, 80),
      certificateUrl: cred.certificateUrl ?? '',
      certificateFileName: cred.certificateFileName ?? '',
      certificateStoragePath: cred.certificateStoragePath ?? '',
      order: idx,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'portfolio/batch-seed');
  }
}

export async function replaceAllPortfolioData(data: PortfolioData): Promise<void> {
  requireAuthUid();
  // Remove obsolete docs not present in backup so restore mirrors backup cleanly
  const collections: Array<{ name: 'skills' | 'projects' | 'experience' | 'education' | 'credentials'; keep: Set<string> }> = [
    { name: 'skills', keep: new Set(data.skillGroups.map((i) => i.id)) },
    { name: 'projects', keep: new Set(data.projects.map((i) => i.id)) },
    { name: 'experience', keep: new Set(data.experience.map((i) => i.id)) },
    { name: 'education', keep: new Set(data.education.map((i) => i.id)) },
    { name: 'credentials', keep: new Set(data.credentials.map((i) => i.id)) },
  ];

  await seedPortfolioDataToFirestore(data);

  for (const col of collections) {
    const snap = await getDocs(query(collection(db, col.name), limit(MAX_COLLECTION_ITEMS)));
    const batch = writeBatch(db);
    let deletes = 0;
    for (const d of snap.docs) {
      if (!col.keep.has(d.id)) {
        batch.delete(d.ref);
        deletes += 1;
      }
    }
    if (deletes > 0) {
      await batch.commit();
    }
  }
}

export async function uploadStorageAsset(
  file: File,
  kind: 'image' | 'pdf' | 'certificate',
  folder: string,
  onProgress?: (percent: number) => void
): Promise<{ url: string; storagePath: string; fileName: string }> {
  requireAuthUid();
  const validationError = validateUploadFile(file, kind);
  if (validationError) {
    throw new Error(validationError);
  }

  const safeName = `${Date.now()}_${sanitizeFileName(file.name)}`;
  const storagePath = `${folder}/${safeName}`;
  const storageRef = ref(storage, storagePath);

  const task = uploadBytesResumable(storageRef, file, {
    contentType: file.type,
    cacheControl: 'public, max-age=3600',
  });

  await new Promise<void>((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      () => resolve()
    );
  });

  const url = await getDownloadURL(task.snapshot.ref);
  return { url, storagePath, fileName: file.name };
}

export async function deleteStorageAsset(storagePath: string): Promise<void> {
  if (!storagePath || !storagePath.startsWith('portfolio/')) {
    return;
  }
  try {
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Asset may already be deleted or storage may be uninitialized; ignore safely.
  }
}
