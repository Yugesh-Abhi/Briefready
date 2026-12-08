import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicNavbar({ showSectionLinks = false }) {
  const { user, isVerified, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch {
      // Ignore logout failure in nav
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060913]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <span className="text-base font-semibold tracking-tight text-white">BriefReady</span>
            <p className="hidden text-[11px] text-slate-400 sm:block">
              Zero-assumption client project scoping
            </p>
          </div>
        </Link>

        {showSectionLinks && (
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-violet-300">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-violet-300">
              Workflow
            </a>
            <a href="#benefits" className="transition hover:text-violet-300">
              Benefits
            </a>
          </nav>
        )}

        <div className="hidden items-center gap-2.5 sm:flex">
          {user && isVerified ? (
            <>
              <Link
                to="/dashboard"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500"
              >
                Open Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/signin"
                className="rounded-xl border border-slate-700/80 bg-slate-900/80 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-violet-500/50 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-slate-800 bg-slate-900/80 p-2 text-slate-300 sm:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800/80 bg-[#0B1120] px-4 py-4 sm:hidden">
          <div className="flex flex-col gap-3">
            {showSectionLinks && (
              <div className="flex flex-col gap-2 border-b border-slate-800 pb-3 text-sm text-slate-300">
                <a href="#features" onClick={() => setMobileOpen(false)} className="py-1">
                  Features
                </a>
                <a href="#workflow" onClick={() => setMobileOpen(false)} className="py-1">
                  Workflow
                </a>
                <a href="#benefits" onClick={() => setMobileOpen(false)} className="py-1">
                  Benefits
                </a>
              </div>
            )}
            {user && isVerified ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-center text-xs font-semibold text-white"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-200"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-center text-xs font-semibold text-slate-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-center text-xs font-semibold text-white"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
