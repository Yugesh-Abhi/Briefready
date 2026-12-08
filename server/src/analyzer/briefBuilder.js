const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

const CATEGORY_IMPACT_RANK = {
  scope: 0,
  deliverables: 1,
  timeline: 2,
  budget: 3,
  goal: 4,
  technical: 5,
  content: 6,
  design: 7,
  audience: 8,
  stakeholders: 9
};

export const DIMENSION_LABELS = {
  overview: 'Project Overview',
  goal: 'Objectives & Success Criteria',
  audience: 'Target Audience',
  scope: 'Scope & Features',
  deliverables: 'Deliverables',
  design: 'Design & Brand Direction',
  technical: 'Technical Stack & Integrations',
  timeline: 'Timeline & Deadlines',
  budget: 'Budget & Commercials',
  content: 'Content, Assets & Responsibilities',
  stakeholders: 'Stakeholders & Approval Process'
};

/**
 * Ensures all supporting phrases exist verbatim in originalText.
 */
export function filterGroundedPhrases(phrases, originalText) {
  if (!Array.isArray(phrases) || typeof originalText !== 'string') return [];
  const seen = new Set();
  const valid = [];
  for (const p of phrases) {
    if (typeof p !== 'string') continue;
    const trimmed = p.trim();
    if (!trimmed) continue;
    if (originalText.includes(trimmed) && !seen.has(trimmed)) {
      seen.add(trimmed);
      valid.push(trimmed);
    }
  }
  return valid;
}

/**
 * Builds the editable project brief strictly from confirmed items.
 * Unresolved sections are explicitly set to "To be confirmed".
 */
export function buildProjectBrief({ confirmed, unclear, missing }) {
  const byCategory = (categories) =>
    confirmed.filter((item) => categories.includes(item.categoryKey));

  const formatConfirmedLines = (items) => {
    if (!items.length) return 'To be confirmed';
    return items.map((i) => `- ${i.summary} (Ref: "${i.supportingPhrases[0]}")`).join('\n');
  };

  const unresolvedItems = [
    ...unclear.map((u) => `[Unclear - ${u.category}] ${u.summary} — To be confirmed`),
    ...missing.map((m) => `[Missing - ${m.category}] ${m.summary} — To be confirmed`)
  ];

  const sections = [
    {
      id: 'overview',
      title: 'Project Summary',
      status: byCategory(['overview']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['overview']))
    },
    {
      id: 'goal',
      title: 'Confirmed Objectives',
      status: byCategory(['goal']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['goal']))
    },
    {
      id: 'audience',
      title: 'Target Audience',
      status: byCategory(['audience']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['audience']))
    },
    {
      id: 'scope',
      title: 'Confirmed Scope & Features',
      status: byCategory(['scope', 'deliverables']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['scope', 'deliverables']))
    },
    {
      id: 'technical',
      title: 'Technical & Platform Requirements',
      status: byCategory(['technical']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['technical']))
    },
    {
      id: 'design',
      title: 'Design & Brand Direction',
      status: byCategory(['design']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['design']))
    },
    {
      id: 'timeline',
      title: 'Timeline & Deadlines',
      status: byCategory(['timeline']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['timeline']))
    },
    {
      id: 'budget',
      title: 'Budget & Commercial Terms',
      status: byCategory(['budget']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['budget']))
    },
    {
      id: 'content',
      title: 'Content, Assets & Responsibilities',
      status: byCategory(['content', 'stakeholders']).length ? 'confirmed' : 'tbc',
      content: formatConfirmedLines(byCategory(['content', 'stakeholders']))
    },
    {
      id: 'unresolved',
      title: 'Unresolved Items (To Be Confirmed)',
      status: unresolvedItems.length ? 'tbc' : 'confirmed',
      content: unresolvedItems.length ? unresolvedItems.join('\n') : 'All core brief areas confirmed.'
    }
  ];

  return {
    title: 'Project Brief (Confirmed Facts Only)',
    sections
  };
}

/**
 * Builds an editable deliverables checklist strictly from confirmed deliverables/scope.
 * Never invents page counts, features, or responsibilities.
 */
export function buildDeliverablesChecklist({ confirmed, unclear, missing }) {
  const checklist = [];
  const seenLabels = new Set();

  for (const item of confirmed) {
    if (item.isExclusion) continue;
    if (item.categoryKey === 'deliverables' || item.categoryKey === 'scope' || item.categoryKey === 'technical') {
      const label = item.deliverableTitle || item.summary;
      if (!seenLabels.has(label.toLowerCase())) {
        seenLabels.add(label.toLowerCase());
        checklist.push({
          id: `deliv-${checklist.length + 1}`,
          text: label,
          completed: false,
          confirmed: true,
          supportingPhrase: item.supportingPhrases[0] || null
        });
      }
    }
  }

  const scopeUnclear = unclear.some((u) => ['scope', 'deliverables'].includes(u.categoryKey));
  const scopeMissing = missing.some((m) => ['scope', 'deliverables'].includes(m.categoryKey));

  if (checklist.length === 0) {
    checklist.push({
      id: 'deliv-tbc-1',
      text: 'To be confirmed: Define concrete deliverables, pages/screens, and acceptance criteria with client',
      completed: false,
      confirmed: false,
      supportingPhrase: null
    });
  } else if (scopeUnclear || scopeMissing) {
    checklist.push({
      id: `deliv-tbc-${checklist.length + 1}`,
      text: 'To be confirmed: Finalise remaining unspecified deliverables and out-of-scope boundaries',
      completed: false,
      confirmed: false,
      supportingPhrase: null
    });
  }

  return checklist;
}

/**
 * Generates a prioritised list of client questions from Unclear and Missing items.
 * Contradictions rank first, redundant timeline/budget missing questions are merged
 * into existing contextual Unclear questions, and questions are ordered by delivery impact.
 */
export function buildClientQuestions({ unclear, missing }) {
  const questions = [];
  const seenQuestions = new Set();
  const unclearCategoriesWithDateOrBudgetAsk = new Set();

  for (const item of unclear) {
    const qText = item.suggestedQuestion;
    if (!qText || seenQuestions.has(qText.toLowerCase())) continue;
    seenQuestions.add(qText.toLowerCase());

    if (item.categoryKey === 'timeline' || item.categoryKey === 'budget') {
      unclearCategoriesWithDateOrBudgetAsk.add(item.categoryKey);
    }

    questions.push({
      id: `q-unclear-${questions.length + 1}`,
      priority: item.isContradiction ? 'High' : item.priority || 'High',
      categoryKey: item.categoryKey,
      category: item.category,
      sourceType: 'unclear',
      isContradiction: Boolean(item.isContradiction),
      question: qText,
      reason: item.detail,
      supportingPhrase: item.supportingPhrases[0] || null
    });
  }

  for (const item of missing) {
    // Avoid asking two redundant timeline/budget questions when an Unclear question already asks for exact date/amount
    if (
      (item.categoryKey === 'timeline' || item.categoryKey === 'budget') &&
      unclearCategoriesWithDateOrBudgetAsk.has(item.categoryKey)
    ) {
      continue;
    }

    const qText = item.suggestedQuestion;
    if (!qText || seenQuestions.has(qText.toLowerCase())) continue;
    seenQuestions.add(qText.toLowerCase());
    questions.push({
      id: `q-missing-${questions.length + 1}`,
      priority: item.priority || 'Medium',
      categoryKey: item.categoryKey,
      category: item.category,
      sourceType: 'missing',
      isContradiction: false,
      question: qText,
      reason: item.detail,
      supportingPhrase: null
    });
  }

  questions.sort((a, b) => {
    const pDiff = (PRIORITY_ORDER[a.priority] ?? 2) - (PRIORITY_ORDER[b.priority] ?? 2);
    if (pDiff !== 0) return pDiff;

    // Contradictions always surface at the very top of High priority
    if (a.isContradiction !== b.isContradiction) {
      return a.isContradiction ? -1 : 1;
    }

    // Order by business/delivery impact across categories
    const rankA = CATEGORY_IMPACT_RANK[a.categoryKey] ?? 99;
    const rankB = CATEGORY_IMPACT_RANK[b.categoryKey] ?? 99;
    if (rankA !== rankB) return rankA - rankB;

    // Unclear items first within same category because the client already brought them up
    if (a.sourceType !== b.sourceType) return a.sourceType === 'unclear' ? -1 : 1;
    return 0;
  });

  return questions;
}
