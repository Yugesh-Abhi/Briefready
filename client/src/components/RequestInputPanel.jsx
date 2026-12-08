import React from 'react';
import { ArrowRight, FileText, Loader2, ShieldCheck } from 'lucide-react';

const SAMPLE_REQUESTS = [
  {
    id: 'vague-agency',
    label: 'Vague Website Lead',
    text: `Hi there! We need a modern, simple website for our accounting firm ASAP. Something like Stripe's site, clean and professional, with a few pages, a contact form, etc. We want it built in Webflow and our budget is around $3,000. Let me know how soon we can start!`
  },
  {
    id: 'ambiguous-saas',
    label: 'Ambiguous SaaS MVP',
    text: `Looking for a freelancer to build a user-friendly web application for tracking gym workouts. Needs login and signup, a dashboard, maybe payments later, and an admin panel. Should be fast, scalable, and affordable. Hoping to launch in a few weeks.`
  },
  {
    id: 'detailed-brief',
    label: 'Partially Confirmed Brief',
    text: `We need a 5-page marketing website built in Next.js and Tailwind CSS for our B2B logistics startup. Pages include Home, Features, Pricing, About, and Contact with HubSpot integration. Target audience is supply chain managers in North America. We already have Figma designs and final copy ready. Launch deadline is March 28, 2026. Approved budget is $6,500 USD.`
  }
];

export default function RequestInputPanel({
  requestText,
  onChange,
  onAnalyze,
  isLoading,
  error,
  compact = false
}) {
  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (requestText.trim() && !isLoading) {
        onAnalyze();
      }
    }
  };

  return (
    <section
      className={`rounded-2xl border border-slate-800/90 bg-[#0B1120]/90 shadow-2xl shadow-black/40 backdrop-blur-sm ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-300">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-white sm:text-lg">
              Original Client Project Request
            </h1>
            <p className="text-xs text-slate-400">
              Paste an email, Slack message, or discovery note. BriefReady never invents missing details.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Try sample:
          </span>
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onChange(sample.text)}
              className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-xs text-slate-300 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-violet-200"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <textarea
          value={requestText}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={compact ? 6 : 8}
          placeholder="Paste the client's exact message here... e.g. 'Hi, we need a modern, simple website ASAP with a few pages, contact form, etc. Budget is around $3,000.'"
          className="w-full resize-y rounded-xl border border-slate-700/80 bg-[#060913]/90 p-4 text-sm leading-relaxed text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20"
        />
      </div>

      {error && (
        <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="font-mono">{requestText.length.toLocaleString()} / 20,000 chars</span>
          <span className="hidden items-center gap-1.5 text-slate-500 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-violet-400/80" />
            Unresolved items stay marked &ldquo;To be confirmed&rdquo;
          </span>
        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={!requestText.trim() || isLoading}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analysing Request...</span>
            </>
          ) : (
            <>
              <span>Analyse Request</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
