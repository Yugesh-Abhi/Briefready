import React from 'react';
import { CheckCircle2, Clock, FileCheck2, Lock } from 'lucide-react';
import CopyButton from './CopyButton.jsx';
import { formatBriefAsMarkdown } from '../utils/formatters.js';

export default function EditableBrief({
  sections,
  onUpdateSection,
  readOnly = false
}) {
  const confirmedCount = sections.filter(
    (s) =>
      s.id !== 'unresolved' &&
      s.content.trim().toLowerCase() !== 'to be confirmed'
  ).length;

  const tbcCount = sections.filter(
    (s) =>
      s.id !== 'unresolved' &&
      s.content.trim().toLowerCase() === 'to be confirmed'
  ).length;

  return (
    <div className="animate-fade-in-up rounded-2xl border border-slate-800/90 bg-[#0B1120]/90 p-5 shadow-xl shadow-black/30">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-300">
            <FileCheck2 className="h-4 w-4" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white sm:text-base">
              {readOnly ? 'Generated Project Brief' : 'Editable Project Brief'}
            </h2>

            <p className="text-xs text-slate-400">
              Built strictly from confirmed facts · {confirmedCount} confirmed sections, {tbcCount} marked "To be confirmed"
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {readOnly && (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[10px] font-medium text-slate-400">
              <Lock className="h-3 w-3" />
              Read only
            </span>
          )}

          <CopyButton
            getText={() => formatBriefAsMarkdown(sections)}
            label="Copy Brief"
          />
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section) => {
          const isTbc =
            section.content.trim().toLowerCase() === 'to be confirmed' ||
            (section.id === 'unresolved' && section.status === 'tbc');

          const rows = Math.min(
            6,
            Math.max(2, section.content.split('\n').length)
          );

          return (
            <div
              key={section.id}
              className="rounded-xl border border-slate-800/90 bg-[#060913]/80 p-3.5 transition focus-within:border-violet-500/50"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`brief-${section.id}`}
                  className="text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  {section.title}
                </label>

                {isTbc ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                    <Clock className="h-3 w-3" />
                    To be confirmed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Confirmed
                  </span>
                )}
              </div>

              <textarea
                id={`brief-${section.id}`}
                value={section.content}
                readOnly={readOnly}
                onChange={
                  readOnly
                    ? undefined
                    : (e) => onUpdateSection?.(section.id, e.target.value)
                }
                rows={rows}
                className={`w-full resize-y rounded-lg border border-slate-800/80 bg-[#0B1120]/70 px-3 py-2 text-sm leading-relaxed outline-none transition ${
                  readOnly
                    ? 'cursor-default text-slate-300'
                    : 'text-slate-100 focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30'
                } ${
                  isTbc ? 'italic text-amber-300/90' : ''
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}