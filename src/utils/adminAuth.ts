export const ADMIN_EMAIL_ALLOWLIST = ['sshajinkareem@gmail.com'] as const;

export function isAuthorizedAdminClaims(params: {
  email: string | null | undefined;
  emailVerified: boolean;
  hasActiveAdminDoc: boolean;
}): boolean {
  if (params.hasActiveAdminDoc) {
    return true;
  }
  if (!params.email || !params.emailVerified) {
    return false;
  }
  const normalized = params.email.trim().toLowerCase();
  return ADMIN_EMAIL_ALLOWLIST.some((allowed) => allowed.toLowerCase() === normalized);
}

export function isAdminRoutePath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean === '/admin' || clean.startsWith('/admin/');
}

export function sanitizeSlugId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (!cleaned) {
    return `${fallbackPrefix}-${Date.now()}`;
  }
  return cleaned;
}
