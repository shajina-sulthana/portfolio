import { useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, Loader2, LogOut, Mail, RefreshCw, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AUTHORIZED_ADMIN_EMAIL, formatFriendlyFirebaseError } from '../../lib/firebase';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

interface AdminLoginViewProps {
  onNavigateHome: () => void;
}

export function AdminLoginView({ onNavigateHome }: AdminLoginViewProps) {
  const {
    user,
    authReady,
    adminCheckLoading,
    signIn,
    signOut,
    requestPasswordReset,
    resendVerificationEmail,
    refreshAdminStatus,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [status, setStatus] = useState<StatusState | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!email.trim() || !password) {
      setStatus({ type: 'error', message: 'Please enter both your email address and password.' });
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!email.trim()) {
      setStatus({ type: 'error', message: 'Enter your admin email address to receive a reset link.' });
      return;
    }
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setStatus({
        type: 'success',
        message: 'If this email is registered in Firebase Authentication, a password reset link has been sent.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setStatus(null);
    setSubmitting(true);
    try {
      await resendVerificationEmail();
      setStatus({
        type: 'success',
        message: `Verification email sent to ${user?.email}. Verify it, then click "I Verified — Recheck Access".`,
      });
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecheck = async () => {
    setStatus(null);
    setSubmitting(true);
    try {
      await refreshAdminStatus();
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  if (!authReady || adminCheckLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] text-[#F5F0E8] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-[#C9C2B6]">
          <Loader2 className="h-4 w-4 animate-spin text-[#D4B47C]" aria-hidden="true" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  // Signed in, but NOT authorized as admin
  if (user) {
    const isAdminEmailUnverified =
      user.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase() &&
      !user.emailVerified;

    return (
      <div className="min-h-screen bg-[#0A0A0C] text-[#F5F0E8] flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg rounded-sm bg-[#111115] hairline-border p-8 sm:p-10 space-y-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-3 text-[#E5A09B]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            <span className="text-[12px] tracking-[0.08em] uppercase font-medium">Access Restricted</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-medium text-[#F5F0E8]">
              {isAdminEmailUnverified
                ? 'Verify your admin email'
                : 'Not authorized for admin access'}
            </h1>
            <p className="text-[14px] leading-relaxed text-[#C9C2B6]">
              {isAdminEmailUnverified
                ? 'You signed in with the authorized admin email, but Firebase requires email verification before granting write access to Cloud Firestore.'
                : 'This Firebase account is not authorized to edit this portfolio. Only the authorized admin UID or verified admin email can access the dashboard.'}
            </p>
          </div>

          <div className="rounded-sm bg-[#0A0A0C] border border-[#F5F0E8]/[0.10] p-4 text-[12.5px] space-y-1.5 text-[#C9C2B6]">
            <p>
              <span className="text-[#9C9486]">Signed in as:</span> {user.email}
            </p>
            <p>
              <span className="text-[#9C9486]">Email verified:</span>{' '}
              {user.emailVerified ? 'Yes' : 'No'}
            </p>
            <p className="break-all">
              <span className="text-[#9C9486]">Account UID:</span>{' '}
              <span className="text-[#D4B47C] font-medium select-all">{user.uid}</span>
            </p>
          </div>

          <StatusBanner status={status} onDismiss={() => setStatus(null)} />

          <div className="flex flex-wrap gap-3">
            {isAdminEmailUnverified && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleResendVerification}
                className={ADMIN_PRIMARY_BTN}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send Verification Email</span>
              </button>
            )}
            <button
              type="button"
              disabled={submitting}
              onClick={handleRecheck}
              className={ADMIN_SECONDARY_BTN}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Recheck Access</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void signOut()}
              className={ADMIN_SECONDARY_BTN}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="border-t border-[#F5F0E8]/[0.08] pt-4 text-[12px] text-[#9C9486] leading-relaxed">
            If using a different admin email, add a document in Cloud Firestore at{' '}
            <span className="text-[#F5F0E8] font-medium">admins/{user.uid}</span> with fields{' '}
            <span className="text-[#F5F0E8] font-medium">active: true</span> and{' '}
            <span className="text-[#F5F0E8] font-medium">email: "{user.email}"</span>.
          </div>

          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-[12.5px] text-[#C9C2B6] hover:text-[#D4B47C] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Public Portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0A0A0C] text-[#F5F0E8] flex items-center justify-center px-6 py-12 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 right-[-8%] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(212,180,124,0.12)_0%,transparent_70%)] blur-3xl" />
        <div className="absolute bottom-[-20%] left-[-8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(245,240,232,0.03)_0%,transparent_70%)] blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-sm bg-[#111115] hairline-border p-8 sm:p-10 space-y-7 shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
        <div className="space-y-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-[12.5px] text-[#9C9486] hover:text-[#D4B47C] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Public Portfolio</span>
          </button>
          <div className="pt-2">
            <p className="text-[11.5px] tracking-[0.08em] text-[#D4B47C] uppercase mb-2 font-medium">
              Private CMS
            </p>
            <h1 className="font-serif text-4xl font-medium tracking-[-0.02em] text-[#F5F0E8]">
              {resetMode ? 'Reset Password' : 'Admin Sign In'}
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#9C9486]">
              {resetMode
                ? 'Receive a password reset email via Firebase Authentication.'
                : 'Authorized owner access only. Public registration is disabled.'}
            </p>
          </div>
        </div>

        <StatusBanner status={status} onDismiss={() => setStatus(null)} />

        {resetMode ? (
          <form onSubmit={handlePasswordReset} className="space-y-5">
            <div>
              <label htmlFor="reset-email" className={ADMIN_LABEL_CLASS}>
                Authorized Admin Email
              </label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <button type="submit" disabled={submitting} className={`${ADMIN_PRIMARY_BTN} w-full`}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Send Reset Link</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setStatus(null);
              }}
              className="w-full text-center text-[12.5px] text-[#C9C2B6] hover:text-[#D4B47C] transition-colors cursor-pointer"
            >
              Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="admin-email" className={ADMIN_LABEL_CLASS}>
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="admin-password" className="text-[12px] font-medium text-[#C9C2B6]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setStatus(null);
                  }}
                  className="text-[12px] text-[#9C9486] hover:text-[#D4B47C] transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <button type="submit" disabled={submitting} className={`${ADMIN_PRIMARY_BTN} w-full`}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Sign In to Dashboard</span>
            </button>
          </form>
        )}

        <p className="border-t border-[#F5F0E8]/[0.08] pt-5 text-[11.5px] leading-relaxed text-[#9C9486]">
          Secured with Firebase Authentication and Firestore Security Rules restricting write access strictly to the authorized admin account.
        </p>
      </div>
    </div>
  );
}
