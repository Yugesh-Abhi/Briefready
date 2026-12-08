import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, Quote } from 'lucide-react';

export default function AnalysisDashboard({ analysis }) {
  const [filter, setFilter] = useState('all');

  const confirmed = analysis?.confirmed || [];
  const unclear = analysis?.unclear || [];
  const missing = analysis?.missing || [];

  const showConfirmed = filter === 'all' || filter === 'confirmed';
  const showUnclear = filter === 'all' || filter === 'unclear';
  const showMissing = filter === 'all' || filter === 'missing';

  return (
    <div className="animate-fade-in-up space-y-5">
      {/* Category Filter Bar + Clear Distinction Explainer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#0B1120]/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'All Categories', count: confirmed.length + unclear.length + missing.length },
            { id: 'confirmed', label: 'Confirmed', count: confirmed.length },
            { id: 'unclear', label: 'Unclear', count: unclear.length },
            { id: 'missing', label: 'Missing', count: missing.length }
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filter === btn.id
                  ? 'bg-violet-600/25 text-violet-200 ring-1 ring-violet-500/50'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
              }`}
            >
              <span>{btn.label}</span>
              <span className="rounded-md bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {btn.count}
              </span>
            </button>
          ))}
        </div>

        <p className="text-[11px] text-slate-400">
          <span className="text-amber-300">Unclear</span> = stated vaguely in text &middot;{' '}
          <span className="text-rose-300">Missing</span> = not mentioned at all
        </p>
      </div>

      {/* Confirmed Requirements */}
      {showConfirmed && (
        <section className="rounded-2xl border border-emerald-500/20 bg-[#0B1120]/90 p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">Confirmed Requirements</h3>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
              {confirmed.length} verified
            </span>
          </div>

          {confirmed.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-[#060913]/70 p-4 text-xs text-slate-400">
              No concrete, unambiguous requirements were confirmed in the client&apos;s request.
            </p>
          ) : (
            <div className="space-y-3">
              {confirmed.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800/90 bg-[#060913]/80 p-3.5 transition hover:border-emerald-500/30"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-100">{item.summary}</p>
                  {item.supportingPhrases?.length > 0 && (
                    <div className="mt-2.5 space-y-1">
                      {item.supportingPhrases.map((phrase, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-xs text-slate-300"
                        >
                          <Quote className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400/70" />
                          <span className="italic">&ldquo;{phrase}&rdquo;</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Unclear Requirements */}
      {showUnclear && (
        <section className="rounded-2xl border border-amber-500/20 bg-[#0B1120]/90 p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4.5 w-4.5 text-amber-400" />
              <h3 className="text-sm font-semibold text-white">Unclear / Ambiguous Statements</h3>
            </div>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-xs text-amber-300">
              {unclear.length} need clarification
            </span>
          </div>

          {unclear.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-[#060913]/70 p-4 text-xs text-slate-400">
              No ambiguous phrases flagged in the provided text.
            </p>
          ) : (
            <div className="space-y-3">
              {unclear.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800/90 bg-[#060913]/80 p-3.5 transition hover:border-amber-500/30"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                      {item.category}
                    </span>
                    {item.vagueTerms?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1">
                        {item.vagueTerms.map((term, idx) => (
                          <span
                            key={idx}
                            className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-200"
                          >
                            &ldquo;{term}&rdquo;
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-100">{item.summary}</p>
                  {item.detail && <p className="mt-1 text-xs text-slate-400">{item.detail}</p>}
                  {item.supportingPhrases?.length > 0 && (
                    <div className="mt-2.5 space-y-1">
                      {item.supportingPhrases.map((phrase, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-xs text-slate-300"
                        >
                          <Quote className="mt-0.5 h-3 w-3 shrink-0 text-amber-400/70" />
                          <span className="italic">&ldquo;{phrase}&rdquo;</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Missing Information */}
      {showMissing && (
        <section className="rounded-2xl border border-rose-500/20 bg-[#0B1120]/90 p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4.5 w-4.5 text-rose-400" />
              <h3 className="text-sm font-semibold text-white">Missing Information</h3>
            </div>
            <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 font-mono text-xs text-rose-300">
              {missing.length} omitted
            </span>
          </div>

          {missing.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-[#060913]/70 p-4 text-xs text-slate-400">
              All core project brief dimensions were at least referenced in the request.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {missing.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800/90 bg-[#060913]/80 p-3.5 transition hover:border-rose-500/30"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="rounded-md border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-300">
                      {item.category}
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      Not mentioned
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-100">{item.summary}</p>
                  {item.detail && <p className="mt-1 text-xs text-slate-400">{item.detail}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
