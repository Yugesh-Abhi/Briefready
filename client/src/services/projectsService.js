
import { supabase } from '../lib/supabase.js';

// ==========================================
// PROJECT HELPERS
// ==========================================

export function deriveProjectTitle(analysisResult, requestText) {
  const overviewItems = (
    analysisResult?.analysis?.confirmed || []
  ).filter((item) => item.categoryKey === 'overview');

  if (overviewItems.length > 0) {
    const labels = overviewItems
      .slice(0, 2)
      .map((item) => item.supportingPhrases?.[0])
      .filter(Boolean);

    if (labels.length > 0) {
      const joined = labels.join(' — ');
      return joined.charAt(0).toUpperCase() + joined.slice(1);
    }
  }

  const clean = String(requestText || '').trim().replace(/\s+/g, ' ');

  if (!clean) return 'Untitled Project';

  return clean.length > 48 ? `${clean.slice(0, 45)}...` : clean;
}

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  return supabase;
}

// ==========================================
// PROJECT DATA HYDRATION
// ==========================================

export function hydrateProjectPayload({
  project,
  clientRequest,
  projectBrief,
  deliverables,
  questions
}) {
  if (!project) return null;

  if (!clientRequest) {
    throw new Error(
      'This project has incomplete analysis data. Please create a new analysis for this project.'
    );
  }

  const analysisResult = {
    originalText: clientRequest.original_text,

    engine: clientRequest.engine_info || {
      mode: 'deterministic',
      provider: null,
      llmConnected: false,
      label: 'Local Rule Engine (No external AI API configured)'
    },

    metrics: clientRequest.metrics || {
      readinessScore: project.readiness_score || 0,
      confirmedCount:
        clientRequest.analysis_data?.confirmed?.length || 0,
      unclearCount:
        clientRequest.analysis_data?.unclear?.length || 0,
      missingCount:
        clientRequest.analysis_data?.missing?.length || 0,
      vagueTermCount: clientRequest.vague_terms?.length || 0
    },

    vagueTerms: clientRequest.vague_terms || [],

    analysis: clientRequest.analysis_data || {
      confirmed: [],
      unclear: [],
      missing: []
    },

    brief: {
      title: projectBrief?.title || 'Project Brief (Confirmed Facts Only)',
      sections: projectBrief?.sections || []
    },

    deliverables: (deliverables || []).map((d) => ({
      id: d.client_item_id || d.id,
      dbId: d.id,
      text: d.text,
      completed: Boolean(d.completed),
      confirmed: Boolean(d.confirmed),
      supportingPhrase: d.supporting_phrase || null
    })),

    questions: (questions || []).map((q) => ({
      id: q.client_question_id || q.id,
      priority: q.priority,
      category: q.category,
      categoryKey: q.category_key,
      sourceType: q.source_type,
      isContradiction: Boolean(q.is_contradiction),
      question: q.question,
      reason: q.reason || '',
      supportingPhrase: q.supporting_phrase || null,
      clientAnswer: q.client_answer || '',
      answeredAt: q.answered_at || null
    }))
  };

  return {
    project,
    analysisResult,
    briefSections: analysisResult.brief.sections,
    deliverables: analysisResult.deliverables
  };
}

// ==========================================
// PROJECT LIST
// ==========================================

export async function listProjects() {
  const client = requireSupabase();

  const { data, error } = await client
    .from('projects')
    .select('id, title, readiness_score, status, created_at, updated_at')
    .order('updated_at', { ascending: false });

  if (error) throw new Error(error.message);

  return data || [];
}

// ==========================================
// LOAD PROJECT DETAILS
// ==========================================

export async function loadProjectDetail(projectId) {
  const client = requireSupabase();

  if (!projectId) {
    throw new Error('A valid project ID is required.');
  }

  const [
    projectRes,
    reqRes,
    briefRes,
    delivRes,
    quesRes
  ] = await Promise.all([
    client
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single(),

    client
      .from('client_requests')
      .select('*')
      .eq('project_id', projectId)
      .maybeSingle(),

    client
      .from('project_briefs')
      .select('*')
      .eq('project_id', projectId)
      .maybeSingle(),

    client
      .from('deliverables')
      .select('*')
      .eq('project_id', projectId)
      .order('position', { ascending: true }),

    client
      .from('clarification_questions')
      .select('*')
      .eq('project_id', projectId)
      .order('position', { ascending: true })
  ]);

  if (projectRes.error) {
    throw new Error(`Project lookup failed: ${projectRes.error.message}`);
  }

  if (!projectRes.data) {
    throw new Error('Project not found or you do not have access to it.');
  }

  if (reqRes.error) throw new Error(reqRes.error.message);
  if (briefRes.error) throw new Error(briefRes.error.message);
  if (delivRes.error) throw new Error(delivRes.error.message);
  if (quesRes.error) throw new Error(quesRes.error.message);

  return hydrateProjectPayload({
    project: projectRes.data,
    clientRequest: reqRes.data,
    projectBrief: briefRes.data,
    deliverables: delivRes.data,
    questions: quesRes.data
  });
}

// ==========================================
// SAVE CLIENT ANSWER
// ==========================================

export async function saveClarificationAnswer({
  projectId,
  userId,
  questionId,
  answer
}) {
  const client = requireSupabase();

  if (!projectId || !userId || !questionId) {
    throw new Error('Project, user, and question IDs are required.');
  }

  const cleanAnswer = String(answer || '').trim();

  const { data, error } = await client
    .from('clarification_questions')
    .update({
      client_answer: cleanAnswer || null,
      answered_at: cleanAnswer ? new Date().toISOString() : null
    })
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .eq('client_question_id', questionId)
    .select('client_answer, answered_at')
    .single();

  if (error) throw new Error(error.message);

  const { error: projectError } = await client
    .from('projects')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', projectId)
    .eq('user_id', userId);

  if (projectError) throw new Error(projectError.message);

  return {
    clientAnswer: data.client_answer || '',
    answeredAt: data.answered_at || null
  };
}

// ==========================================
// SAVE PROJECT ANALYSIS
// ==========================================

export async function saveProjectAnalysis({
  userId,
  projectId,
  title,
  analysisResult,
  briefSections,
  deliverables
}) {
  const client = requireSupabase();

  const projectTitle = (
    title || deriveProjectTitle(analysisResult, analysisResult.originalText)
  ).trim();

  const readinessScore = analysisResult?.metrics?.readinessScore ?? 0;
  const status = readinessScore >= 70 ? 'ready' : 'draft';

  let activeProject;

  if (projectId) {
    const { data, error } = await client
      .from('projects')
      .update({
        title: projectTitle,
        readiness_score: readinessScore,
        status
      })
      .eq('id', projectId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw new Error(error.message);

    activeProject = data;
  } else {
    const { data, error } = await client
      .from('projects')
      .insert({
        user_id: userId,
        title: projectTitle,
        readiness_score: readinessScore,
        status
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    activeProject = data;
  }

  const pid = activeProject.id;

  const { error: reqErr } = await client
    .from('client_requests')
    .upsert(
      {
        project_id: pid,
        user_id: userId,
        original_text: analysisResult.originalText,
        vague_terms: analysisResult.vagueTerms || [],
        analysis_data: analysisResult.analysis || {},
        metrics: analysisResult.metrics || {},
        engine_info: analysisResult.engine || {}
      },
      { onConflict: 'project_id' }
    );

  if (reqErr) throw new Error(reqErr.message);

  const { error: briefErr } = await client
    .from('project_briefs')
    .upsert(
      {
        project_id: pid,
        user_id: userId,
        title:
          analysisResult.brief?.title ||
          'Project Brief (Confirmed Facts Only)',
        sections: briefSections || analysisResult.brief?.sections || []
      },
      { onConflict: 'project_id' }
    );

  if (briefErr) throw new Error(briefErr.message);

  await syncDeliverables({
    projectId: pid,
    userId,
    deliverables: deliverables || analysisResult.deliverables || []
  });

  // Preserve previous client answers when regenerating questions.
  const { data: existingQuestions, error: existingQErr } = await client
    .from('clarification_questions')
    .select('client_question_id, client_answer, answered_at')
    .eq('project_id', pid)
    .eq('user_id', userId);

  if (existingQErr) throw new Error(existingQErr.message);

  const previousAnswers = new Map(
    (existingQuestions || []).map((q) => [
      q.client_question_id,
      {
        client_answer: q.client_answer,
        answered_at: q.answered_at
      }
    ])
  );

  const questionRows = (analysisResult.questions || []).map((q, idx) => {
    const previous = previousAnswers.get(q.id);

    return {
      project_id: pid,
      user_id: userId,
      client_question_id: q.id,
      priority: q.priority,
      category: q.category,
      category_key: q.categoryKey || null,
      source_type: q.sourceType,
      is_contradiction: Boolean(q.isContradiction),
      question: q.question,
      reason: q.reason || null,
      supporting_phrase: q.supportingPhrase || null,
      client_answer: previous?.client_answer ?? q.clientAnswer ?? null,
      answered_at: previous?.answered_at ?? q.answeredAt ?? null,
      position: idx
    };
  });

  const { error: delQErr } = await client
    .from('clarification_questions')
    .delete()
    .eq('project_id', pid)
    .eq('user_id', userId);

  if (delQErr) throw new Error(delQErr.message);

  if (questionRows.length > 0) {
    const { error: insQErr } = await client
      .from('clarification_questions')
      .insert(questionRows);

    if (insQErr) throw new Error(insQErr.message);
  }

  return activeProject;
}

// ==========================================
// UPDATE PROJECT BRIEF
// ==========================================

export async function updateBriefSections({
  projectId,
  userId,
  sections
}) {
  const client = requireSupabase();

  const { error } = await client
    .from('project_briefs')
    .update({ sections })
    .eq('project_id', projectId)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);

  const { error: projectError } = await client
    .from('projects')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', projectId)
    .eq('user_id', userId);

  if (projectError) throw new Error(projectError.message);
}

// ==========================================
// SYNC DELIVERABLES
// Preserves database IDs for existing rows.
// ==========================================

export async function syncDeliverables({
  projectId,
  userId,
  deliverables
}) {
  const client = requireSupabase();

  if (!projectId || !userId) {
    throw new Error('Project and user IDs are required.');
  }

  const incoming = deliverables || [];

  // Fetch existing deliverables.
  const { data: existingRows, error: fetchError } = await client
    .from('deliverables')
    .select('*')
    .eq('project_id', projectId)
    .eq('user_id', userId);

  if (fetchError) throw new Error(fetchError.message);

  // Match using the stable client ID.
  // Legacy rows without client_item_id are matched using their database ID.
  const existingByClientId = new Map();

  (existingRows || []).forEach((row) => {
    const stableId = row.client_item_id || row.id;

    if (stableId) {
      existingByClientId.set(stableId, row);
    }
  });

  const incomingIds = new Set();

  // Update existing rows or insert new ones.
  for (let index = 0; index < incoming.length; index += 1) {
    const item = incoming[index];

    if (!item.id) {
      throw new Error(
        `Deliverable at position ${index + 1} is missing an ID.`
      );
    }

    if (incomingIds.has(item.id)) {
      throw new Error(`Duplicate deliverable ID: ${item.id}`);
    }

    incomingIds.add(item.id);

    const existing = existingByClientId.get(item.id);

    const row = {
      project_id: projectId,
      user_id: userId,
      client_item_id: item.id,
      text: item.text,
      completed: Boolean(item.completed),
      confirmed: Boolean(item.confirmed),
      supporting_phrase: item.supportingPhrase || null,
      position: index
    };

    if (existing) {
      const { error: updateError } = await client
        .from('deliverables')
        .update(row)
        .eq('id', existing.id)
        .eq('project_id', projectId)
        .eq('user_id', userId);

      if (updateError) throw new Error(updateError.message);
    } else {
      const { error: insertError } = await client
        .from('deliverables')
        .insert(row);

      if (insertError) throw new Error(insertError.message);
    }
  }

  // Delete only rows removed from the incoming checklist.
  const removedRows = (existingRows || []).filter((row) => {
    const stableId = row.client_item_id || row.id;
    return !incomingIds.has(stableId);
  });

  if (removedRows.length > 0) {
    const removedIds = removedRows.map((row) => row.id);

    const { error: deleteError } = await client
      .from('deliverables')
      .delete()
      .in('id', removedIds)
      .eq('project_id', projectId)
      .eq('user_id', userId);

    if (deleteError) throw new Error(deleteError.message);
  }
}

// ==========================================
// DELETE PROJECT
// ==========================================

export async function deleteProject({ projectId, userId }) {
  const client = requireSupabase();

  const { error } = await client
    .from('projects')
    .delete()
    .eq('id', projectId)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);
}

// ==========================================
// DELIVERABLE SUGGESTIONS
// ==========================================

export async function createDeliverableSuggestion({
  projectId,
  userId,
  questionId,
  deliverableDbId = null,
  originalText = null,
  suggestedText,
  clientAnswer
}) {
  const client = requireSupabase();

  if (!projectId || !userId || !questionId) {
    throw new Error('Project, user, and question IDs are required.');
  }

  const cleanSuggestion = String(suggestedText || '').trim();
  const cleanAnswer = String(clientAnswer || '').trim();

  if (!cleanSuggestion || !cleanAnswer) {
    throw new Error(
      'A suggested deliverable and client answer are required.'
    );
  }

  const { data, error } = await client
    .from('deliverable_suggestions')
    .insert({
      project_id: projectId,
      user_id: userId,
      client_question_id: questionId,
      deliverable_db_id: deliverableDbId,
      deliverable_id: deliverableDbId,
      original_text: originalText,
      suggested_text: cleanSuggestion,
      client_answer: cleanAnswer
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  return data;
}

export async function listDeliverableSuggestions(projectId) {
  const client = requireSupabase();

  if (!projectId) {
    throw new Error('A valid project ID is required.');
  }

  const { data, error } = await client
    .from('deliverable_suggestions')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data || []).map((item) => ({
    id: item.id,
    projectId: item.project_id,
    questionId: item.client_question_id,
    deliverableDbId: item.deliverable_db_id,
    originalText: item.original_text || '',
    suggestedText: item.suggested_text,
    clientAnswer: item.client_answer,
    status: item.status,
    createdAt: item.created_at,
    reviewedAt: item.reviewed_at
  }));
}

export async function reviewDeliverableSuggestion({
  suggestionId,
  projectId,
  userId,
  decision,
  editedText = null
}) {
  const client = requireSupabase();

  if (!suggestionId || !projectId || !userId) {
    throw new Error('Suggestion, project, and user IDs are required.');
  }

  if (!['approved', 'rejected'].includes(decision)) {
    throw new Error('Decision must be approved or rejected.');
  }

  const cleanEditedText = String(editedText || '').trim();

  if (decision === 'approved' && !cleanEditedText) {
    throw new Error('The approved deliverable text cannot be empty.');
  }

  const { data, error } = await client.rpc(
    'review_deliverable_suggestion',
    {
      p_suggestion_id: suggestionId,
      p_project_id: projectId,
      p_user_id: userId,
      p_decision: decision,
      p_edited_text:
        decision === 'approved' ? cleanEditedText : null
    }
  );

  if (error) throw new Error(error.message);

  return data;
}
