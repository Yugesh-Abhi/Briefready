import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2, Mail } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar.jsx';
import SupabaseConfigBanner from '../components/SupabaseConfigBanner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { validateEmail, validateSignIn } from '../utils/authValidation.js';

export default function SignInPage() {
  const { signIn, requestPasswordReset, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [mode, setMode] = useState('signin'); // 'signin' | 'forgot'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');

  const fromPath = location.state?.from || '/dashboard';

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setNeedsVerification(false);

    const validationErr = validateSignIn({ email, password });
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn({ email, password });
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
      if (err.needsVerification) {
        setNeedsVerification(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setInfoMessage(
        'If an account exists for that email, a password reset link has been sent. Check your inbox.'
      );
    } catch (err) {
      setError(err.message || 'Failed to send password reset email.');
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

          <div className="mb-6">
            <h1 className="text-xl font-bold text-white sm:text-2xl">
              {mode === 'signin' ? 'Sign in to BriefReady' : 'Reset your password'}
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              {mode === 'signin'
                ? 'Access your saved client requests, briefs, and checklists.'
                : 'Enter your account email and we will send a password reset link.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 space-y-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
              <p>{error}</p>
              {needsVerification && (
                <Link
                  to="/verify-email"
                  state={{ email }}
                  className="inline-block font-semibold text-violet-300 underline hover:text-violet-200"
                >
                  Go to email verification &rarr;
                </Link>
              )}
            </div>
          )}

          {infoMessage && (
            <div className="mb-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              {infoMessage}
            </div>
          )}

          {mode === 'signin' ? (
            <>
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label htmlFor="signin-email" className="mb-1.5 block text-xs font-medium text-slate-300">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="signin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@studio.com"
                      className="w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 py-2.5 pl-10 pr-3.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="signin-password" className="text-xs font-medium text-slate-300">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setInfoMessage('');
                      }}
                      className="text-xs font-medium text-violet-400 hover:text-violet-300"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="signin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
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

                <button
                  type="submit"
                  disabled={isSubmitting || !isSupabaseConfigured}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-800" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">or</span>
                <div className="h-px flex-1 bg-slate-800" />
              </div>

              <button
                type="button"
                onClick={() => navigate('/demo')}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/10 px-4 py-3 text-sm font-semibold text-violet-200 transition hover:border-violet-400/70 hover:bg-violet-500/15"
              >
                <Eye className="h-4 w-4" />
                Explore Demo Account
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <p className="mt-2 text-center text-[11px] text-slate-500">
                For judges and visitors · No email or password required
              </p>
            </>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-medium text-slate-300">
                  Account email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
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
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <span>Send Password Reset Link</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                  setInfoMessage('');
                }}
                className="w-full text-center text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                &larr; Back to Sign In
              </button>
            </form>
          )}

          <p className="mt-6 border-t border-slate-800/80 pt-5 text-center text-xs text-slate-400">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-semibold text-violet-400 hover:text-violet-300">
              Get started
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
