
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Edit3,
  Eye,
  Sparkles,
  Lock
} from 'lucide-react';

export default function OriginalRequestHighlight({
  originalText,
  vagueTerms = [],
  metrics,
  isEditing,
  onToggleEdit,
  readOnly = false
}) {
  const [selectedTerm, setSelectedTerm] = useState(null);

  const segments = useMemo(() => {
    if (!originalText) return [];

    if (!vagueTerms || vagueTerms.length === 0) {
      return [{ type: 'text', text: originalText, key: 'full' }];
    }

    const sorted = [...vagueTerms].sort(
      (a, b) => a.startIndex - b.startIndex
    );

    const parts = [];
    let cursor = 0;

    sorted.forEach((vt, idx) => {
      // Ignore invalid or overlapping highlight positions.
      if (
        typeof vt.startIndex !== 'number' ||
        typeof vt.endIndex !== 'number' ||
        vt.startIndex < cursor ||
        vt.endIndex <= vt.startIndex ||
        vt.endIndex > originalText.length
      ) {
        return;
      }

      if (vt.startIndex > cursor) {
        parts.push({
          type: 'text',
          text: originalText.slice(cursor, vt.startIndex),
          key: `txt-${idx}-${cursor}`
        });
      }

      parts.push({
        type: 'vague',
        text: originalText.slice(vt.startIndex, vt.endIndex),
        meta: vt,
        key: `vague-${idx}-${vt.startIndex}`
      });

      cursor = vt.endIndex;
    });

    if (cursor < originalText.length) {
      parts.push({
        type: 'text',
        text: originalText.slice(cursor),
        key: `txt-end-${cursor}`
      });
    }

    return parts;
  }, [originalText, vagueTerms]);

  const activeTerm =
    selectedTerm ||
    (vagueTerms.length > 0 ? vagueTerms[0] : null);

  return (
    <aside className="flex flex-col gap-4">

      {/* Metrics Summary Card */}
      {metrics && (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1120]/90 p-4 shadow-xl shadow-black/30">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Brief Readiness
            </span>

            <span className="font-mono text-sm font-semibold text-violet-300">
              {metrics.readinessScore}%
            </span>
          </div>

          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-400 transition-all duration-500"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(0, metrics.readinessScore || 0)
                )}%`
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
              <div className="font-mono text-base font-semibold text-emerald-300">
                {metrics.confirmedCount}
              </div>
              <div className="text-[11px] text-slate-400">
                Confirmed
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2">
              <div className="font-mono text-base font-semibold text-amber-300">
                {metrics.unclearCount}
              </div>
              <div className="text-[11px] text-slate-400">
                Unclear
              </div>
            </div>

            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2">
              <div className="font-mono text-base font-semibold text-rose-300">
                {metrics.missingCount}
              </div>
              <div className="text-[11px] text-slate-400">
                Missing
              </div>
            </div>

            <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 px-3 py-2">
              <div className="font-mono text-base font-semibold text-violet-300">
                {metrics.vagueTermCount}
              </div>
              <div className="text-[11px] text-slate-400">
                Vague Terms
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Original Request */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0B1120]/90 p-4 shadow-xl shadow-black/30 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-violet-400" />

            <h2 className="text-sm font-semibold text-white">
              Original Client Request
            </h2>
          </div>

          {readOnly ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/70 px-2 py-1 text-[10px] font-medium text-slate-300">
              <Lock className="h-3 w-3" />
              Read-only
            </span>
          ) : (
            <button
              type="button"
              onClick={onToggleEdit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-violet-500/50 hover:text-violet-200"
            >
              <Edit3 className="h-3 w-3" />
              <span>
                {isEditing ? 'Hide Editor' : 'Edit & Re-analyse'}
              </span>
            </button>
          )}
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            Vague terms highlighted:{' '}
            <strong className="font-mono text-amber-300">
              {vagueTerms.length}
            </strong>
          </span>

          {vagueTerms.length > 0 && (
            <span className="text-slate-500">
              Click any highlight to inspect risk
            </span>
          )}
        </div>

        {/* Highlighted Original Text */}
        <div className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-[#060913]/90 p-3.5 text-sm leading-7 text-slate-200">
          {segments.map((part) => {
            if (part.type === 'text') {
              return (
                <span key={part.key}>
                  {part.text}
                </span>
              );
            }

            const isSelected =
              activeTerm?.startIndex === part.meta.startIndex;

            return (
              <button
                key={part.key}
                type="button"
                onClick={() => setSelectedTerm(part.meta)}
                title={`${part.meta.category}: ${part.meta.reason}`}
                className={`mx-0.5 inline rounded-md border px-1.5 py-0.5 font-medium transition ${
                  isSelected
                    ? 'border-amber-400 bg-amber-500/25 text-amber-100 ring-2 ring-amber-400/30'
                    : 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                }`}
              >
                {part.text}
              </button>
            );
          })}
        </div>

        {/* Selected Vague Term Details */}
        {activeTerm ? (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs">
            <div className="mb-1 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" />

                <span>
                  &ldquo;{activeTerm.matchedText}&rdquo;
                </span>
              </div>

              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                {activeTerm.category}
              </span>
            </div>

            <p className="mb-1.5 text-slate-300">
              {activeTerm.reason}
            </p>

            <p className="text-violet-300/90">
              <span className="font-medium">Clarify:</span>{' '}
              {activeTerm.clarification}
            </p>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />

            <span>
              No common vague buzzwords detected in the original text.
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
