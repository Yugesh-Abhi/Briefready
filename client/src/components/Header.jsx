import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, FolderKanban, LogOut, RotateCcw, Sparkles, WifiOff } from 'lucide-react';

export default function Header({
  engineStatus,
  healthError,
  hasResult,
  onReset,
  userEmail,
  onSignOut,
  projectCount = 0,
  showProjectsDrawer = false,
  onToggleProjectsDrawer
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060913]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-white">BriefReady</span>
              <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-violet-300">
                Workspace
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              Convert vague client requests into confirmed, actionable project briefs
            </p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {healthError ? (
            <div
              title={healthError}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs text-rose-300"
            >
              <WifiOff className="h-3.5 w-3.5" />
              <span>Backend offline</span>
            </div>
          ) : engineStatus ? (
            <div
              title={
                engineStatus.llmConnected
                  ? `Backend LLM active: ${engineStatus.label}`
                  : 'Running deterministic local NLP analyzer on backend (no external AI API key configured).'
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
                engineStatus.llmConnected
                  ? 'border-violet-500/35 bg-violet-500/10 text-violet-200'
                  : 'border-slate-700/80 bg-slate-900/90 text-slate-300'
              }`}
            >
              <Cpu className={`h-3.5 w-3.5 ${engineStatus.llmConnected ? 'text-violet-400' : 'text-slate-400'}`} />
              <span className="hidden xl:inline">{engineStatus.label}</span>
              <span className="xl:hidden">{engineStatus.llmConnected ? engineStatus.provider : 'Local Rule Engine'}</span>
            </div>
          ) : null}

          {typeof onToggleProjectsDrawer === 'function' && (
            <button
              type="button"
              onClick={onToggleProjectsDrawer}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                showProjectsDrawer
                  ? 'border-violet-500/50 bg-violet-500/15 text-violet-200'
                  : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>Projects</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {projectCount}
              </span>
            </button>
          )}

          {hasResult && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Request</span>
            </button>
          )}

          {userEmail && (
            <div className="hidden items-center rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-xs text-slate-400 md:inline-flex">
              {userEmail}
            </div>
          )}

          {typeof onSignOut === 'function' && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
