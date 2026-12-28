import type { ProjectCategory, ProjectItem } from '../data/portfolio';

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const PLACEHOLDER_PATTERN = /^\s*\[.*\]\s*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Checks whether a configurable URL or email has been replaced with a real value
 * instead of an editable placeholder like "[YOUR EMAIL]" or "[GITHUB REPO URL]".
 */
export function isConfiguredValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }
  return !PLACEHOLDER_PATTERN.test(trimmed);
}

/**
 * Returns only projects matching the selected interactive filter category.
 */
export function filterProjects(
  projects: readonly ProjectItem[],
  category: ProjectCategory
): ProjectItem[] {
  if (category === 'all') {
    return [...projects];
  }
  return projects.filter((project) => project.categories.includes(category));
}

/**
 * Validates contact form fields without silently accepting empty or invalid values.
 */
export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Please enter your name.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Please add a subject line.';
  }

  const trimmedMessage = values.message.trim();
  if (!trimmedMessage) {
    errors.message = 'Please write a short message.';
  } else if (trimmedMessage.length < 10) {
    errors.message = 'Message must be at least 10 characters.';
  }

  return errors;
}

/**
 * Builds an RFC-compliant mailto URI from validated form inputs when an email is configured.
 */
export function buildMailtoHref(
  recipientEmail: string,
  values: ContactFormValues
): string | null {
  if (!isConfiguredValue(recipientEmail) || !EMAIL_PATTERN.test(recipientEmail.trim())) {
    return null;
  }
  const subject = encodeURIComponent(values.subject.trim());
  const body = encodeURIComponent(
    `Hello Shajina,\n\n${values.message.trim()}\n\n—\n${values.name.trim()}\n${values.email.trim()}`
  );
  return `mailto:${recipientEmail.trim()}?subject=${subject}&body=${body}`;
}

/**
 * Validates safe external HTTP(S) URLs for linking out safely.
 */
export function getSafeExternalUrl(rawUrl: string): string | null {
  if (!isConfiguredValue(rawUrl)) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
