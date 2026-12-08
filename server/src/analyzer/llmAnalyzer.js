import { detectVagueTerms } from './vagueTerms.js';
import {
  buildClientQuestions,
  buildDeliverablesChecklist,
  buildProjectBrief,
  DIMENSION_LABELS,
  filterGroundedPhrases
} from './briefBuilder.js';

export function getEngineStatus() {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim());

  if (hasOpenAI) {
    return {
      mode: 'llm',
      provider: 'OpenAI',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      llmConnected: true,
      label: `Connected: OpenAI (${process.env.OPENAI_MODEL || 'gpt-4o-mini'})`
    };
  }

  if (hasGemini) {
    return {
      mode: 'llm',
      provider: 'Gemini',
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
      llmConnected: true,
      label: `Connected: Gemini (${process.env.GEMINI_MODEL || 'gemini-2.0-flash'})`
    };
  }

  return {
    mode: 'deterministic',
    provider: null,
    model: null,
    llmConnected: false,
    label: 'Local Rule Engine (No external AI API configured)'
  };
}

const SYSTEM_PROMPT = `You are BriefReady, a strict project-scoping analyst for freelancers and small teams.
Rules you MUST NEVER violate:
1. NEVER invent deadlines, page counts, features, budgets, or responsibilities.
2. NEVER present assumptions or vague phrases (like "modern", "simple", "ASAP", "around $X", "a few") as confirmed facts.
3. For every "confirmed" and "unclear" item, include exact verbatim substrings copied character-for-character from the user's request in "supportingPhrases".
4. Clearly distinguish "unclear" (mentioned in the request with vague/ambiguous phrasing) from "missing" (not mentioned at all in the request).
5. Use categoryKey from: overview, goal, audience, scope, deliverables, design, technical, timeline, budget, content, stakeholders.
Return valid JSON matching:
{
  "confirmed": [{ "categoryKey": "...", "summary": "...", "supportingPhrases": ["exact quote"], "deliverableTitle": "optional string or null" }],
  "unclear": [{ "categoryKey": "...", "summary": "...", "detail": "...", "vagueTerms": ["..."], "supportingPhrases": ["exact quote"], "priority": "High|Medium|Low", "suggestedQuestion": "..." }],
  "missing": [{ "categoryKey": "...", "summary": "...", "detail": "...", "priority": "High|Medium|Low", "suggestedQuestion": "..." }]
}`;

async function callOpenAI(originalText, model) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY.trim()}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Analyse this client project request:\n\n${originalText}` }
      ]
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  return JSON.parse(content);
}

async function callGemini(originalText, model) {
  const apiKey = process.env.GEMINI_API_KEY.trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${SYSTEM_PROMPT}\n\nClient project request:\n\n${originalText}` }]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return JSON.parse(text);
}

/**
 * Runs real backend LLM analysis if an API key is configured, and enforces
 * server-side verbatim phrase grounding before returning results.
 */
export async function analyzeWithLLM(originalText, status) {
  const raw =
    status.provider === 'OpenAI'
      ? await callOpenAI(originalText, status.model)
      : await callGemini(originalText, status.model);

  const vagueTerms = detectVagueTerms(originalText);

  const confirmed = (Array.isArray(raw.confirmed) ? raw.confirmed : [])
    .map((item, idx) => {
      const phrases = filterGroundedPhrases(item.supportingPhrases, originalText);
      if (!phrases.length) return null;
      return {
        id: `conf-${idx + 1}`,
        categoryKey: item.categoryKey || 'scope',
        category: DIMENSION_LABELS[item.categoryKey] || item.categoryKey || 'Scope',
        summary: String(item.summary || '').trim(),
        supportingPhrases: phrases,
        deliverableTitle: item.deliverableTitle || null
      };
    })
    .filter(Boolean);

  const unclear = (Array.isArray(raw.unclear) ? raw.unclear : [])
    .map((item, idx) => {
      const phrases = filterGroundedPhrases(item.supportingPhrases, originalText);
      if (!phrases.length) return null;
      return {
        id: `unc-${idx + 1}`,
        categoryKey: item.categoryKey || 'scope',
        category: DIMENSION_LABELS[item.categoryKey] || item.categoryKey || 'Scope',
        summary: String(item.summary || '').trim(),
        detail: String(item.detail || '').trim(),
        vagueTerms: Array.isArray(item.vagueTerms) ? item.vagueTerms : [],
        supportingPhrases: phrases,
        priority: ['High', 'Medium', 'Low'].includes(item.priority) ? item.priority : 'High',
        suggestedQuestion: String(item.suggestedQuestion || '').trim()
      };
    })
    .filter(Boolean);

  const missing = (Array.isArray(raw.missing) ? raw.missing : []).map((item, idx) => ({
    id: `miss-${idx + 1}`,
    categoryKey: item.categoryKey || 'scope',
    category: DIMENSION_LABELS[item.categoryKey] || item.categoryKey || 'Missing',
    summary: String(item.summary || '').trim(),
    detail: String(item.detail || '').trim(),
    priority: ['High', 'Medium', 'Low'].includes(item.priority) ? item.priority : 'Medium',
    suggestedQuestion: String(item.suggestedQuestion || '').trim()
  }));

  const brief = buildProjectBrief({ confirmed, unclear, missing });
  const deliverables = buildDeliverablesChecklist({ confirmed, unclear, missing });
  const questions = buildClientQuestions({ unclear, missing });

  const coreKeys = ['overview', 'goal', 'audience', 'scope', 'deliverables', 'design', 'technical', 'timeline', 'budget', 'content'];
  const confirmedCoreCount = new Set(confirmed.map((c) => c.categoryKey)).size;
  const vaguePenalty = Math.min(25, vagueTerms.length * 3);
  const readinessScore = Math.max(0, Math.min(100, Math.round((confirmedCoreCount / coreKeys.length) * 100) - vaguePenalty));

  return {
    originalText: originalText.trim(),
    engine: status,
    metrics: {
      readinessScore,
      confirmedCount: confirmed.length,
      unclearCount: unclear.length,
      missingCount: missing.length,
      vagueTermCount: vagueTerms.length
    },
    vagueTerms,
    analysis: {
      confirmed,
      unclear,
      missing
    },
    brief,
    deliverables,
    questions
  };
}
