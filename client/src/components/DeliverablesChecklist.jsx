
import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Square,
  Trash2,
  ClipboardList,
  Clock,
  Lock
} from 'lucide-react';

import CopyButton from './CopyButton.jsx';
import { formatDeliverablesAsMarkdown } from '../utils/formatters.js';

export default function DeliverablesChecklist({
  deliverables = [],
  onToggle,
  onEdit,
  onAdd,
  onRemove,
  readOnly = false,
  allowToggleWhenReadOnly = false
}) {
  const [newItemText, setNewItemText] = useState('');

  const canToggle = !readOnly || allowToggleWhenReadOnly;

  const handleAdd = (e) => {
    e.preventDefault();

    if (readOnly) return;

    const trimmed = newItemText.trim();
    if (!trimmed) return;

    onAdd?.(trimmed);
    setNewItemText('');
  };

  const confirmedItems = deliverables.filter(
    (item) => item.confirmed === true
  );

  const pendingItems = deliverables.filter(
    (item) => item.confirmed !== true
  );

  const completedCount = deliverables.filter(
    (item) => item.completed
  ).length;

  const renderItem = (item) => (
    <div
      key={item.id}
      className="group flex items-start gap-3 rounded-xl border border-slate-800/90 bg-[#060913]/80 p-3 transition hover:border-violet-500/30"
    >
      {canToggle ? (
        <button
          type="button"
          onClick={() => onToggle?.(item.id)}
          aria-label={
            item.completed
              ? 'Mark deliverable incomplete'
              : 'Mark deliverable complete'
          }
          aria-pressed={Boolean(item.completed)}
          className="mt-1 shrink-0 text-slate-400 transition hover:text-violet-300"
        >
          {item.completed ? (
            <CheckSquare className="h-4.5 w-4.5 text-emerald-400" />
          ) : (
            <Square className="h-4.5 w-4.5" />
          )}
        </button>
      ) : (
        <span className="mt-1 shrink-0 text-slate-400">
          {item.completed ? (
            <CheckSquare className="h-4.5 w-4.5 text-emerald-400" />
          ) : (
            <Square className="h-4.5 w-4.5" />
          )}
        </span>
      )}

      <div className="min-w-0 flex-1 space-y-1.5">
        {readOnly ? (
          <p
            className={`w-full px-1.5 py-0.5 text-sm ${
              item.completed
                ? 'text-slate-500 line-through'
                : 'text-slate-100'
            }`}
          >
            {item.text}
          </p>
        ) : (
          <input
            type="text"
            value={item.text}
            onChange={(e) => onEdit?.(item.id, e.target.value)}
            aria-label="Edit deliverable"
            className={`w-full rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm outline-none transition focus:border-violet-500/50 focus:bg-[#0B1120] ${
              item.completed
                ? 'text-slate-500 line-through'
                : 'text-slate-100'
            }`}
          />
        )}

        <div className="flex flex-wrap items-center gap-2 px-1.5">
          {item.confirmed ? (
            <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
              Confirmed in request
            </span>
          ) : (
            <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
              To be confirmed
            </span>
          )}

          {item.supportingPhrase && (
            <span className="truncate text-[11px] italic text-slate-500">
              Ref: &ldquo;{item.supportingPhrase}&rdquo;
            </span>
          )}
        </div>
      </div>

      {!readOnly && (
        <button
          type="button"
          onClick={() => onRemove?.(item.id)}
          aria-label="Remove deliverable"
          className="mt-1 shrink-0 rounded-lg p-1 text-slate-500 opacity-70 transition hover:bg-rose-500/10 hover:text-rose-300 group-hover:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  return (
    <div className="animate-fade-in-up rounded-2xl border border-slate-800/90 bg-[#0B1120]/90 p-5 shadow-xl shadow-black/30">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-300">
            <CheckSquare className="h-4 w-4" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-white sm:text-base">
                Deliverables Checklist
              </h2>

              {readOnly && (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                  <Lock className="h-3 w-3" />
                  {allowToggleWhenReadOnly
                    ? 'Interactive demo'
                    : 'Read-only demo'}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400">
              {completedCount} of {deliverables.length} completed
            </p>
          </div>
        </div>

        <CopyButton
          getText={() => formatDeliverablesAsMarkdown(deliverables)}
          label="Copy Checklist"
        />
      </div>

      <section className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              Confirmed Deliverables
            </h3>
          </div>

          <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
            {confirmedItems.length} confirmed
          </span>
        </div>

        {confirmedItems.length > 0 ? (
          <div className="space-y-2.5">
            {confirmedItems.map(renderItem)}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-700 bg-[#060913]/50 p-4 text-center">
            <p className="text-xs text-slate-400">
              No confirmed deliverables yet.
            </p>
          </div>
        )}
      </section>

      <section className="mb-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              Pending Confirmation
            </h3>
          </div>

          <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
            {pendingItems.length} pending
          </span>
        </div>

        {pendingItems.length > 0 ? (
          <div className="space-y-2.5">
            {pendingItems.map(renderItem)}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-700 bg-[#060913]/50 p-4 text-center">
            <p className="text-xs text-slate-400">
              No pending deliverables. All items are confirmed.
            </p>
          </div>
        )}
      </section>

      {readOnly ? (
        <div className="flex items-center gap-2 border-t border-slate-800/80 pt-4 text-xs text-slate-500">
          <Lock className="h-3.5 w-3.5 shrink-0" />
          <span>
            {allowToggleWhenReadOnly
              ? 'You can update completion status. Changes are temporary and will not affect real projects.'
              : 'This sample checklist is locked. Changes are disabled in the judge demo.'}
          </span>
        </div>
      ) : (
        <form
          onSubmit={handleAdd}
          className="flex flex-col gap-2 border-t border-slate-800/80 pt-4 sm:flex-row"
        >
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Add confirmed deliverable after client sign-off..."
            className="flex-1 rounded-xl border border-slate-700/80 bg-[#060913]/90 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30"
          />

          <button
            type="submit"
            disabled={!newItemText.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            <span>Add Deliverable</span>
          </button>
        </form>
      )}
    </div>
  );
}
