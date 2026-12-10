
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  isSupabaseConfigured,
  supabase
} from '../lib/supabase.js';

import {
  formatAuthError,
  isEmailVerified
} from '../utils/authValidation.js';

const AuthContext = createContext(null);

// Use the deployed website for production authentication emails.
// Use the current local origin during local development.
const getAuthRedirectUrl = (path = '/verify-email') => {
  const baseUrl = import.meta.env.PROD
    ? 'https://briefready-db8573i3o-yugeshabhi-2547.vercel.app'
    : window.location.origin;

  return `${baseUrl}${path}`;
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;

        if (!error) {
          setSession(data?.session || null);
          setUser(data?.session?.user || null);
        }

        setLoading(false);
      })
      .catch(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (!mounted) return;

        setSession(nextSession || null);
        setUser(nextSession?.user || null);
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const requireClient = () => {
    if (!supabase) {
      throw new Error(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.'
      );
    }

    return supabase;
  };

  // SIGN UP
  const signUp = async ({ email, password, fullName }) => {
    const client = requireClient();

    const redirectUrl = getAuthRedirectUrl('/verify-email');

    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: fullName
          ? { full_name: fullName.trim() }
          : {}
      }
    });

    if (error) {
      throw new Error(formatAuthError(error));
    }

    // Detect an already registered email when enumeration protection is enabled.
    if (
      data?.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      throw new Error(
        'An account with this email may already exist. Try signing in or resetting your password.'
      );
    }

    return data;
  };

  // SIGN IN
  const signIn = async ({ email, password }) => {
    const client = requireClient();

    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) {
      const formatted = formatAuthError(error);
      const err = new Error(formatted);

      err.needsVerification = String(error.message || '')
        .toLowerCase()
        .includes('email not confirmed');

      throw err;
    }

    if (data?.user && !isEmailVerified(data.user)) {
      const err = new Error(
        'Please verify your email address before accessing your dashboard.'
      );

      err.needsVerification = true;
      throw err;
    }

    return data;
  };

  // SIGN OUT
  const signOut = async () => {
    const client = requireClient();

    const { error } = await client.auth.signOut();

    if (error) {
      throw new Error(formatAuthError(error));
    }

    setSession(null);
    setUser(null);
  };

  // RESEND VERIFICATION EMAIL
  const resendVerification = async (email) => {
    const client = requireClient();

    const redirectUrl = getAuthRedirectUrl('/verify-email');

    const { error } = await client.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: redirectUrl
      }
    });

    if (error) {
      throw new Error(formatAuthError(error));
    }
  };

  // REQUEST PASSWORD RESET
  const requestPasswordReset = async (email) => {
    const client = requireClient();

    const redirectTo = getAuthRedirectUrl('/reset-password');

    const { error } = await client.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo
      }
    );

    if (error) {
      throw new Error(formatAuthError(error));
    }
  };

  // UPDATE PASSWORD
  const updatePassword = async (newPassword) => {
    const client = requireClient();

    const { data, error } = await client.auth.updateUser({
      password: newPassword
    });

    if (error) {
      throw new Error(formatAuthError(error));
    }

    return data;
  };

  const value = useMemo(
    () => ({
      session,
      user,
      isAuthenticated: Boolean(user),
      isVerified: isEmailVerified(user),
      loading,
      isSupabaseConfigured,
      signUp,
      signIn,
      signOut,
      resendVerification,
      requestPasswordReset,
      updatePassword
    }),
    [session, user, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return ctx;
}
