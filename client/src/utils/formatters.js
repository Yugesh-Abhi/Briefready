export function formatBriefAsMarkdown(sections) {
  if (!Array.isArray(sections)) return '';
  const lines = ['# Project Brief (Confirmed Facts Only)', ''];
  for (const section of sections) {
    lines.push(`## ${section.title}`);
    lines.push(section.content?.trim() || 'To be confirmed');
    lines.push('');
  }
  return lines.join('\n').trim();
}

export function formatQuestionsAsText(questions) {
  if (!Array.isArray(questions) || questions.length === 0) {
    return 'No open questions.';
  }
  const lines = ['Clarifying Questions for Client', '================================', ''];
  questions.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${q.priority} Priority | ${q.category}] ${q.question}`);
    if (q.supportingPhrase) {
      lines.push(`   Ref: "${q.supportingPhrase}"`);
    }
  });
  return lines.join('\n');
}

export function formatDeliverablesAsMarkdown(deliverables) {
  if (!Array.isArray(deliverables) || deliverables.length === 0) {
    return 'No deliverables defined.';
  }
  const lines = ['# Project Deliverables Checklist', ''];
  for (const item of deliverables) {
    const box = item.completed ? '[x]' : '[ ]';
    const tag = item.confirmed ? '' : ' *(To be confirmed)*';
    lines.push(`- ${box} ${item.text}${tag}`);
  }
  return lines.join('\n');
}
