import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { checkAdminDocument } from '../services/portfolioService';
import { isAuthorizedAdminClaims } from '../utils/adminAuth';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAuthorizedAdmin: boolean;
  adminCheckLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);

  const verifyUserAdminStatus = useCallback(async (nextUser: User | null) => {
    if (!nextUser) {
      setHasAdminDoc(false);
      setAdminCheckLoading(false);
      return;
    }
    setAdminCheckLoading(true);
    try {
      const ok = await checkAdminDocument(nextUser.uid);
      setHasAdminDoc(ok);
    } finally {
      setAdminCheckLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await verifyUserAdminStatus(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, [verifyUserAdminStatus]);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('No signed-in user found.');
    }
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    setUser(auth.currentUser);
    await verifyUserAdminStatus(auth.currentUser);
  }, [verifyUserAdminStatus]);

  const isAuthorizedAdmin = useMemo(() => {
    if (!user) return false;
    return isAuthorizedAdminClaims({
      email: user.email,
      emailVerified: user.emailVerified,
      hasActiveAdminDoc: hasAdminDoc,
    });
  }, [user, hasAdminDoc]);

  const value = useMemo(
    () => ({
      user,
      authReady,
      isAuthorizedAdmin,
      adminCheckLoading,
      signIn,
      signOut,
      requestPasswordReset,
      resendVerificationEmail,
      refreshAdminStatus,
    }),
    [
      user,
      authReady,
      isAuthorizedAdmin,
      adminCheckLoading,
      signIn,
      signOut,
      requestPasswordReset,
      resendVerificationEmail,
      refreshAdminStatus,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
