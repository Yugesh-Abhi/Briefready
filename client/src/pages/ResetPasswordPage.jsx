import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Mail } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar.jsx';
import SupabaseConfigBanner from '../components/SupabaseConfigBanner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabase.js';
import { formatAuthError, validateEmail, validatePasswordReset } from '../utils/authValidation.js';

export default function ResetPasswordPage() {
  const { updatePassword, requestPasswordReset, isSupabaseConfigured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [checkingLink, setCheckingLink] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function initRecovery() {
      if (!supabase) {
        if (active) setCheckingLink(false);
        return;
      }

      const searchParams = new URLSearchParams(location.search);
      const hashParams = new URLSearchParams((location.hash || '').replace(/^#/, ''));
      const urlError =
        searchParams.get('error_description') ||
        searchParams.get('error') ||
        hashParams.get('error_description') ||
        hashParams.get('error');

      if (urlError) {
        if (active) {
          setError(formatAuthError(decodeURIComponent(urlError)));
          setCheckingLink(false);
        }
        return;
      }

      const code = searchParams.get('code');
      const tokenHash = searchParams.get('token_hash');
      const otpType = searchParams.get('type');

      if (code) {
        const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;
        if (exErr) {
          setError(formatAuthError(exErr));
          setCheckingLink(false);
          return;
        }
        setHasRecoverySession(true);
        setCheckingLink(false);
        return;
      }

      if (tokenHash && otpType === 'recovery') {
        const { error: otpErr } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: 'recovery'
        });
        if (!active) return;
        if (otpErr) {
          setError(formatAuthError(otpErr));
          setCheckingLink(false);
          return;
        }
        setHasRecoverySession(true);
        setCheckingLink(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data?.session || hashParams.get('type') === 'recovery') {
        setHasRecoverySession(true);
      }
      setCheckingLink(false);
    }

    initRecovery();

    const listener = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' && active) {
        setHasRecoverySession(true);
        setCheckingLink(false);
      }
    });

    return () => {
      active = false;
      listener?.data?.subscription?.unsubscribe();
    };
  }, [location.search, location.hash]);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const validationErr = validatePasswordReset({ password, confirmPassword });
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setIsSubmitting(true);
    try {
      await updatePassword(password);
      setSuccessMessage('Your password has been updated. Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard', { replace: true }), 1200);
    } catch (err) {
      setError(err.message || 'Unable to update password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestLink = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSuccessMessage('If an account exists for that email, a password reset link has been sent.');
    } catch (err) {
      setError(err.message || 'Unable to send reset link.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-800/90 bg-[#0B1120]/95 p-6 shadow-2xl shadow-black/50 sm:p-8">
          <SupabaseConfigBanner />

          {checkingLink ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
              <p className="text-xs text-slate-300">Validating reset session...</p>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-xl font-bold text-white sm:text-2xl">
                  {hasRecoverySession ? 'Choose a new password' : 'Reset your password'}
                </h1>
                <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                  {hasRecoverySession
                    ? 'Enter your new BriefReady account password below.'
                    : 'Request a password reset email to continue.'}
                </p>
              </div>

              {error && (
                <div className="mb-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {error}
                </div>
              )}

              {successMessage && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{successMessage}</span>
                </div>
              )}

              {hasRecoverySession ? (
                <form onSubmit={handleUpdatePassword} className="space-y-4">
                  <div>
                    <label htmlFor="reset-password" className="mb-1.5 block text-xs font-medium text-slate-300">
                      New password <span className="text-slate-500">(min 8 characters)</span>
                    </label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        id="reset-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-medium text-slate-300">
                      Confirm new password
                    </label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        id="reset-confirm"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 py-2.5 pl-10 pr-3.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !isSupabaseConfigured}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <span>Update Password</span>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRequestLink} className="space-y-4">
                  <div>
                    <label htmlFor="reset-email" className="mb-1.5 block text-xs font-medium text-slate-300">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        id="reset-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@studio.com"
                        className="w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 py-2.5 pl-10 pr-3.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !isSupabaseConfigured}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <span>Send Reset Link</span>
                    )}
                  </button>
                </form>
              )}

              <p className="mt-6 border-t border-slate-800/80 pt-5 text-center text-xs text-slate-400">
                <Link to="/signin" className="font-semibold text-violet-400 hover:text-violet-300">
                  &larr; Return to Sign In
                </Link>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
