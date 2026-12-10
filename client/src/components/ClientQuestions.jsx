
import React, { useEffect, useState } from 'react';
import {
  MessageSquareText,
  Quote,
  Save,
  CheckCircle2,
  Clock,
  Loader2,
  Lock
} from 'lucide-react';

import CopyButton from './CopyButton.jsx';
import { formatQuestionsAsText } from '../utils/formatters.js';

const PRIORITY_STYLES = {
  High: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
  Medium: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
  Low: 'border-slate-600/60 bg-slate-700/30 text-slate-300'
};

export default function ClientQuestions({
  questions = [],
  onSaveAnswer,
  readOnly = false
}) {
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [answerDrafts, setAnswerDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [saveError, setSaveError] = useState('');

  // Initialize drafts from answers loaded from Supabase.
  useEffect(() => {
    const drafts = {};

    questions.forEach((q) => {
      drafts[q.id] = q.clientAnswer || '';
    });

    setAnswerDrafts(drafts);
  }, [questions]);

  const visibleQuestions =
    priorityFilter === 'All'
      ? questions
      : questions.filter((q) => q.priority === priorityFilter);

  const counts = {
    All: questions.length,
    High: questions.filter((q) => q.priority === 'High').length,
    Medium: questions.filter((q) => q.priority === 'Medium').length,
    Low: questions.filter((q) => q.priority === 'Low').length
  };

  const answeredCount = questions.filter(
    (q) => String(q.clientAnswer || '').trim()
  ).length;

  const handleDraftChange = (questionId, value) => {
    if (readOnly) return;

    setAnswerDrafts((previous) => ({
      ...previous,
      [questionId]: value
    }));
  };

  const handleSaveAnswer = async (questionId) => {
    if (readOnly) return;

    if (!onSaveAnswer) {
      setSaveError('Answer saving is not connected yet.');
      return;
    }

    const answer = String(answerDrafts[questionId] || '').trim();

    setSavingId(questionId);
    setSaveError('');

    try {
      await onSaveAnswer(questionId, answer);
    } catch (error) {
      setSaveError(error.message || 'Could not save the answer.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="animate-fade-in-up rounded-2xl border border-slate-800/90 bg-[#0B1120]/90 p-5 shadow-xl shadow-black/30">

      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-300">
            <MessageSquareText className="h-4 w-4" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-white sm:text-base">
                Prioritised Client Questions
              </h2>

              {readOnly && (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                  <Lock className="h-3 w-3" />
                  Read-only demo
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400">
              {readOnly
                ? 'Explore example client questions and their sample responses.'
                : 'Record client responses before finalising project requirements.'}
            </p>
          </div>
        </div>

        <CopyButton
          getText={() => formatQuestionsAsText(questions)}
          label="Copy Questions"
        />
      </div>

      {/* Answer progress */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <div>
          <p className="text-xs font-medium text-slate-300">
            Client Response Progress
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {answeredCount} of {questions.length} questions answered
          </p>
        </div>

        <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
          {questions.length > 0
            ? Math.round((answeredCount / questions.length) * 100)
            : 0}% Complete
        </span>
      </div>

      {/* Priority filters */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {['All', 'High', 'Medium', 'Low'].map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setPriorityFilter(level)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              priorityFilter === level
                ? 'bg-violet-600/25 text-violet-200 ring-1 ring-violet-500/50'
                : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
            }`}
          >
            <span>
              {level === 'All' ? 'All Priorities' : `${level} Priority`}
            </span>

            <span className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              {counts[level]}
            </span>
          </button>
        ))}
      </div>

      {/* Save error: only relevant in editable mode */}
      {!readOnly && saveError && (
        <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
          {saveError}
        </div>
      )}

      {/* Questions */}
      {visibleQuestions.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#060913]/70 p-6 text-center text-xs text-slate-400">
          No questions in this priority tier.
        </div>
      ) : (
        <ol className="space-y-3">
          {visibleQuestions.map((item, idx) => {
            const savedAnswer = item.clientAnswer || '';
            const draft = answerDrafts[item.id] ?? savedAnswer;
            const hasAnswer = Boolean(savedAnswer.trim());
            const hasChanges = draft.trim() !== savedAnswer.trim();
            const isSaving = savingId === item.id;

            return (
              <li
                key={item.id}
                className="rounded-xl border border-slate-800/90 bg-[#060913]/80 p-4 transition hover:border-violet-500/30"
              >
                {/* Question metadata */}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">
                      #{idx + 1}
                    </span>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        PRIORITY_STYLES[item.priority] ||
                        PRIORITY_STYLES.Medium
                      }`}
                    >
                      {item.priority} Priority
                    </span>

                    <span className="rounded-md border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 text-[11px] text-slate-300">
                      {item.category}
                    </span>
                  </div>

                  <span
                    className={`text-[11px] font-medium ${
                      item.sourceType === 'unclear'
                        ? 'text-amber-300/90'
                        : 'text-rose-300/90'
                    }`}
                  >
                    {item.sourceType === 'unclear'
                      ? 'From unclear statement'
                      : 'Missing from request'}
                  </span>
                </div>

                {/* Question */}
                <p className="text-sm font-medium text-slate-100">
                  {item.question}
                </p>

                {item.reason && (
                  <p className="mt-1 text-xs text-slate-400">
                    {item.reason}
                  </p>
                )}

                {item.supportingPhrase && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-xs text-slate-300">
                    <Quote className="mt-0.5 h-3 w-3 shrink-0 text-amber-400/70" />
                    <span className="italic">
                      &ldquo;{item.supportingPhrase}&rdquo;
                    </span>
                  </div>
                )}

                {/* Answer status */}
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      hasAnswer
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                    }`}
                  >
                    {hasAnswer ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Answered
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" />
                        Awaiting Answer
                      </>
                    )}
                  </span>

                  {item.answeredAt && (
                    <span className="text-[10px] text-slate-500">
                      Saved: {new Date(item.answeredAt).toLocaleString()}
                    </span>
                  )}
                </div>

                {/* Client answer */}
                <div className="mt-3">
                  <label
                    htmlFor={`answer-${item.id}`}
                    className="mb-2 block text-xs font-medium text-slate-300"
                  >
                    Client's Answer
                  </label>

                  <textarea
                    id={`answer-${item.id}`}
                    value={draft}
                    readOnly={readOnly}
                    onChange={(e) =>
                      handleDraftChange(item.id, e.target.value)
                    }
                    placeholder="Enter the response received from the client..."
                    rows={3}
                    className={`w-full resize-y rounded-xl border px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-600 ${
                      readOnly
                        ? 'cursor-default border-slate-800 bg-slate-900/60 text-slate-300'
                        : 'border-slate-700/80 bg-[#0B1120] text-slate-200 focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30'
                    }`}
                  />

                  {readOnly ? (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] text-slate-500">
                      <Lock className="h-3 w-3" />
                      Illustrative sample response — editing is disabled.
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[10px] text-slate-500">
                        {hasAnswer && !hasChanges
                          ? 'Your saved answer is up to date.'
                          : 'Save the response to store it in your project.'}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleSaveAnswer(item.id)}
                        disabled={!hasChanges || isSaving || savingId !== null}
                        className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="h-3.5 w-3.5" />
                            {hasAnswer ? 'Update Answer' : 'Save Answer'}
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
