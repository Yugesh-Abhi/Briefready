import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar.jsx';
import SupabaseConfigBanner from '../components/SupabaseConfigBanner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabase.js';
import { formatAuthError, isEmailVerified, validateEmail } from '../utils/authValidation.js';

export default function VerifyEmailPage() {
  const { user, isVerified, resendVerification, isSupabaseConfigured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [emailInput, setEmailInput] = useState(location.state?.email || user?.email || '');
  const [status, setStatus] = useState('checking'); // 'checking' | 'pending' | 'success' | 'failure'
  const [errorMessage, setErrorMessage] = useState('');
  const [resendMessage, setResendMessage] = useState('');
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    let active = true;

    async function processVerificationCallback() {
      const searchParams = new URLSearchParams(location.search);
      const hashParams = new URLSearchParams((location.hash || '').replace(/^#/, ''));

      const urlError =
        searchParams.get('error_description') ||
        searchParams.get('error') ||
        hashParams.get('error_description') ||
        hashParams.get('error');

      if (urlError) {
        if (!active) return;
        setStatus('failure');
        setErrorMessage(formatAuthError(decodeURIComponent(urlError)));
        return;
      }

      const code = searchParams.get('code');
      const tokenHash = searchParams.get('token_hash');
      const otpType = searchParams.get('type');

      if (supabase && code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;
        if (error) {
          setStatus('failure');
          setErrorMessage(formatAuthError(error));
          return;
        }
        if (data?.user && isEmailVerified(data.user)) {
          setStatus('success');
          return;
        }
      }

      if (supabase && tokenHash && otpType) {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: otpType
        });
        if (!active) return;
        if (error) {
          setStatus('failure');
          setErrorMessage(formatAuthError(error));
          return;
        }
        if (data?.user && isEmailVerified(data.user)) {
          setStatus('success');
          return;
        }
      }

      if (isVerified) {
        if (active) setStatus('success');
        return;
      }

      if (active) {
        setStatus('pending');
      }
    }

    processVerificationCallback();

    return () => {
      active = false;
    };
  }, [location.search, location.hash, isVerified]);

  const handleResend = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setResendMessage('');

    const emailErr = validateEmail(emailInput);
    if (emailErr) {
      setErrorMessage(emailErr);
      return;
    }

    setIsResending(true);
    try {
      await resendVerification(emailInput);
      setResendMessage(`A fresh verification link has been sent to ${emailInput.trim()}.`);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to resend verification email.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-800/90 bg-[#0B1120]/95 p-6 shadow-2xl shadow-black/50 sm:p-8">
          <SupabaseConfigBanner />

          {status === 'checking' && (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-violet-400" />
              <h1 className="text-lg font-semibold text-white">Verifying your email...</h1>
              <p className="text-xs text-slate-400">Checking confirmation token with Supabase Auth.</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Email verified!</h1>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Your account is confirmed and ready. You can now access the BriefReady dashboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/dashboard', { replace: true })}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500"
              >
                <span>Continue to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {(status === 'pending' || status === 'failure') && (
            <div className="space-y-5">
              <div className="text-center">
                <div
                  className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${
                    status === 'failure'
                      ? 'border-rose-500/35 bg-rose-500/10 text-rose-400'
                      : 'border-violet-500/35 bg-violet-500/10 text-violet-300'
                  }`}
                >
                  {status === 'failure' ? (
                    <AlertCircle className="h-6 w-6" />
                  ) : (
                    <MailCheck className="h-6 w-6" />
                  )}
                </div>

                <h1 className="text-xl font-bold text-white">
                  {status === 'failure' ? 'Verification failed' : 'Verify your email address'}
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {status === 'failure'
                    ? 'The verification link may have expired or already been used. Request a new link below.'
                    : 'Check your inbox (and spam folder) and click the confirmation link we sent before signing in.'}
                </p>
              </div>

              {errorMessage && (
                <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {errorMessage}
                </div>
              )}

              {resendMessage && (
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  {resendMessage}
                </div>
              )}

              <form onSubmit={handleResend} className="space-y-3 border-t border-slate-800/80 pt-4">
                <label htmlFor="verify-email-input" className="block text-xs font-medium text-slate-300">
                  Resend verification email
                </label>
                <input
                  id="verify-email-input"
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@studio.com"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="submit"
                  disabled={isResending || !isSupabaseConfigured}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isResending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Resend Verification Email</span>
                    </>
                  )}
                </button>
              </form>

              <div className="flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs text-slate-400">
                <Link to="/signin" className="font-medium text-violet-400 hover:text-violet-300">
                  Back to Sign In
                </Link>
                <Link to="/signup" className="hover:text-slate-200">
                  Use different email
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
