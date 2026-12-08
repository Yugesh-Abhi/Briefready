
import React, {
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react';

import {
  useNavigate,
  useParams
} from 'react-router-dom';

import {
  CheckCircle2,
  CheckSquare,
  Cloud,
  FileCheck2,
  FolderOpen,
  LayoutGrid,
  ListChecks,
  Loader2,
  MessageSquareText,
  Trash2,
  Sparkles,
  PlusCircle,
  Pencil,
  XCircle,
  Clock
} from 'lucide-react';

import Header from '../components/Header.jsx';
import RequestInputPanel from '../components/RequestInputPanel.jsx';
import OriginalRequestHighlight from '../components/OriginalRequestHighlight.jsx';
import AnalysisDashboard from '../components/AnalysisDashboard.jsx';
import EditableBrief from '../components/EditableBrief.jsx';
import ClientQuestions from '../components/ClientQuestions.jsx';
import DeliverablesChecklist from '../components/DeliverablesChecklist.jsx';

import {
  analyzeClientRequest,
  fetchHealth
} from '../api/client.js';

import { useAuth } from '../context/AuthContext.jsx';

import {
  deleteProject,
  listProjects,
  loadProjectDetail,
  saveProjectAnalysis,
  saveClarificationAnswer,
  syncDeliverables,
  updateBriefSections,
  createDeliverableSuggestion,
  listDeliverableSuggestions,
  reviewDeliverableSuggestion
} from '../services/projectsService.js';

const TABS = [
  { id: 'analysis', label: 'Analysis Breakdown', icon: LayoutGrid },
  { id: 'brief', label: 'Project Brief', icon: FileCheck2 },
  { id: 'questions', label: 'Client Questions', icon: MessageSquareText },
  { id: 'deliverables', label: 'Deliverables', icon: CheckSquare }
];

const getProjectTabKey = (id) => `briefready_project_tab_${id}`;

const getSavedProjectTab = (id) => {
  try {
    const savedTab = localStorage.getItem(getProjectTabKey(id));

    return TABS.some((tab) => tab.id === savedTab)
      ? savedTab
      : 'analysis';
  } catch {
    return 'analysis';
  }
};

export default function DashboardPage() {
  const { user, signOut } = useAuth();

  const navigate = useNavigate();
  const { projectId } = useParams();

  const [requestText, setRequestText] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [briefSections, setBriefSections] = useState([]);
  const [deliverables, setDeliverables] = useState([]);
  const [activeTab, setActiveTab] = useState('analysis');
  const [isEditingRequest, setIsEditingRequest] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [engineStatus, setEngineStatus] = useState(null);
  const [healthError, setHealthError] = useState(null);

  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeProjectTitle, setActiveProjectTitle] = useState('');
  const [showProjectsDrawer, setShowProjectsDrawer] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [saveState, setSaveState] = useState('idle');
  const [saveError, setSaveError] = useState('');

  const [suggestions, setSuggestions] = useState([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState('');
  const [selectedDeliverableId, setSelectedDeliverableId] = useState('');
  const [suggestedText, setSuggestedText] = useState('');
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [suggestionError, setSuggestionError] = useState('');
  const [suggestionSuccess, setSuggestionSuccess] = useState('');

  const [editingSuggestionId, setEditingSuggestionId] = useState(null);
  const [editingSuggestionText, setEditingSuggestionText] = useState('');
  const [reviewingSuggestionId, setReviewingSuggestionId] = useState(null);

  const briefSaveTimerRef = useRef(null);

  // PROJECT LIST

  const refreshProjects = useCallback(async () => {
    if (!user) return;

    setLoadingProjects(true);

    try {
      const list = await listProjects();
      setProjects(list);
    } catch (err) {
      setSaveError(`Could not load saved projects: ${err.message}`);
    } finally {
      setLoadingProjects(false);
    }
  }, [user]);

  // LOAD SUGGESTIONS

  const refreshSuggestions = useCallback(async (id) => {
    if (!id) {
      setSuggestions([]);
      return;
    }

    try {
      const data = await listDeliverableSuggestions(id);
      setSuggestions(data);
    } catch (err) {
      setSuggestionError(
        `Could not load deliverable suggestions: ${err.message}`
      );
    }
  }, []);

  // BACKEND HEALTH

  useEffect(() => {
    let active = true;

    fetchHealth()
      .then((data) => {
        if (active) {
          setEngineStatus(data.engine);
          setHealthError(null);
        }
      })
      .catch((err) => {
        if (active) setHealthError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  // RESTORE PROJECT

  useEffect(() => {
    let cancelled = false;

    if (!projectId) {
      setActiveProjectId(null);
      setActiveProjectTitle('');
      setRequestText('');
      setAnalysisResult(null);
      setBriefSections([]);
      setDeliverables([]);
      setSuggestions([]);
      setActiveTab('analysis');
      setIsEditingRequest(false);
      setError(null);
      setSaveState('idle');
      setSaveError('');
      setSelectedQuestionId('');
      setSelectedDeliverableId('');
      setSuggestedText('');
      setSuggestionError('');
      setSuggestionSuccess('');

      return () => {
        cancelled = true;
      };
    }

    const restoreProject = async () => {
      setIsLoading(true);
      setError(null);
      setSaveError('');

      setActiveProjectId(null);
      setActiveProjectTitle('');
      setAnalysisResult(null);
      setBriefSections([]);
      setDeliverables([]);
      setSuggestions([]);

      try {
        const [hydrated, savedSuggestions] = await Promise.all([
          loadProjectDetail(projectId),
          listDeliverableSuggestions(projectId)
        ]);

        if (cancelled) return;

        if (!hydrated) {
          setError('Project not found or you do not have access to it.');
          return;
        }

        setActiveProjectId(hydrated.project.id);
        setActiveProjectTitle(hydrated.project.title);
        setRequestText(hydrated.analysisResult.originalText || '');
        setAnalysisResult(hydrated.analysisResult);
        setBriefSections(hydrated.briefSections || []);
        setDeliverables(hydrated.deliverables || []);
        setSuggestions(savedSuggestions || []);
        setActiveTab(getSavedProjectTab(projectId));
        setIsEditingRequest(false);
        setSaveState('saved');
        setShowProjectsDrawer(false);
      } catch (err) {
        if (!cancelled) {
          setError(`Failed to load project: ${err.message}`);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    restoreProject();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  // CLEAR PENDING TIMERS

  useEffect(() => {
    return () => {
      if (briefSaveTimerRef.current) {
        clearTimeout(briefSaveTimerRef.current);
      }
    };
  }, []);

  // ANALYZE REQUEST

  const handleAnalyze = async () => {
    if (!requestText.trim()) return;

    setIsLoading(true);
    setError(null);
    setSaveError('');

    try {
      const data = await analyzeClientRequest(requestText);

      const nextSections = data.brief?.sections || [];
      const nextDeliverables = data.deliverables || [];

      setAnalysisResult(data);
      setBriefSections(nextSections);
      setDeliverables(nextDeliverables);
      setEngineStatus(data.engine || engineStatus);
      setIsEditingRequest(false);

      if (user?.id) {
        setSaveState('saving');

        try {
          const savedProject = await saveProjectAnalysis({
            userId: user.id,
            projectId: activeProjectId,
            title: activeProjectTitle || undefined,
            analysisResult: data,
            briefSections: nextSections,
            deliverables: nextDeliverables
          });

          setActiveProjectId(savedProject.id);
          setActiveProjectTitle(savedProject.title);
          setActiveTab('analysis');

          navigate(`/dashboard/projects/${savedProject.id}`);

          setSaveState('saved');
          refreshProjects();
        } catch (dbErr) {
          setSaveState('error');
          setSaveError(
            `Analysis succeeded, but saving to Supabase failed: ${dbErr.message}. Confirm the SQL migration has been executed.`
          );
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to analyse request.');
    } finally {
      setIsLoading(false);
    }
  };

  // PROJECT NAVIGATION

  const handleOpenProject = (id) => {
    setShowProjectsDrawer(false);
    navigate(`/dashboard/projects/${id}`);
  };

  const handleDeleteProject = async (id, e) => {
    e.stopPropagation();

    if (!user?.id) return;

    try {
      await deleteProject({
        projectId: id,
        userId: user.id
      });

      setProjects((prev) => prev.filter((p) => p.id !== id));

      try {
        localStorage.removeItem(getProjectTabKey(id));
      } catch {
        // Ignore unavailable localStorage.
      }

      if (activeProjectId === id) handleReset();
    } catch (err) {
      setSaveError(`Could not delete project: ${err.message}`);
    }
  };

  const handleReset = () => {
    navigate('/dashboard');

    setActiveProjectId(null);
    setActiveProjectTitle('');
    setRequestText('');
    setAnalysisResult(null);
    setBriefSections([]);
    setDeliverables([]);
    setSuggestions([]);
    setActiveTab('analysis');
    setIsEditingRequest(false);
    setError(null);
    setSaveState('idle');
    setSaveError('');
  };

  // BRIEF EDITING

  const handleUpdateBriefSection = (id, content) => {
    const updated = briefSections.map((section) =>
      section.id === id ? { ...section, content } : section
    );

    setBriefSections(updated);

    if (activeProjectId && user?.id) {
      setSaveState('saving');

      if (briefSaveTimerRef.current) {
        clearTimeout(briefSaveTimerRef.current);
      }

      briefSaveTimerRef.current = setTimeout(async () => {
        try {
          await updateBriefSections({
            projectId: activeProjectId,
            userId: user.id,
            sections: updated
          });

          setSaveState('saved');
        } catch (err) {
          setSaveState('error');
          setSaveError(`Could not save brief edits: ${err.message}`);
        }
      }, 600);
    }
  };

  // DELIVERABLES

  const persistDeliverablesChange = async (nextDeliverables) => {
    if (!activeProjectId || !user?.id) return;

    setSaveState('saving');

    try {
      await syncDeliverables({
        projectId: activeProjectId,
        userId: user.id,
        deliverables: nextDeliverables
      });

      const hydrated = await loadProjectDetail(activeProjectId);

      setDeliverables(hydrated.deliverables || []);
      setSaveState('saved');
    } catch (err) {
      setSaveState('error');
      setSaveError(`Could not sync deliverables: ${err.message}`);
    }
  };

  const handleToggleDeliverable = (id) => {
    const next = deliverables.map((item) =>
      item.id === id
        ? { ...item, completed: !item.completed }
        : item
    );

    setDeliverables(next);
    persistDeliverablesChange(next);
  };

  const handleEditDeliverable = (id, text) => {
    const next = deliverables.map((item) =>
      item.id === id ? { ...item, text } : item
    );

    setDeliverables(next);

    if (activeProjectId && user?.id) {
      if (briefSaveTimerRef.current) {
        clearTimeout(briefSaveTimerRef.current);
      }

      briefSaveTimerRef.current = setTimeout(
        () => persistDeliverablesChange(next),
        600
      );
    }
  };

  const handleAddDeliverable = (text) => {
    const next = [
      ...deliverables,
      {
        id: `deliv-custom-${Date.now()}`,
        text,
        completed: false,
        confirmed: true,
        supportingPhrase: null
      }
    ];

    setDeliverables(next);
    persistDeliverablesChange(next);
  };

  const handleRemoveDeliverable = (id) => {
    const next = deliverables.filter((item) => item.id !== id);

    setDeliverables(next);
    persistDeliverablesChange(next);
  };

  // CLIENT ANSWERS

  const handleSaveQuestionAnswer = async (questionId, answer) => {
    if (!activeProjectId || !user?.id) {
      throw new Error(
        'Please save or open a project before recording answers.'
      );
    }

    setSaveState('saving');
    setSaveError('');

    try {
      const savedAnswer = await saveClarificationAnswer({
        projectId: activeProjectId,
        userId: user.id,
        questionId,
        answer
      });

      setAnalysisResult((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          questions: (previous.questions || []).map((question) =>
            question.id === questionId
              ? {
                  ...question,
                  clientAnswer: savedAnswer.clientAnswer,
                  answeredAt: savedAnswer.answeredAt
                }
              : question
          )
        };
      });

      setSaveState('saved');
      refreshProjects();

      return savedAnswer;
    } catch (err) {
      setSaveState('error');
      setSaveError(`Could not save client answer: ${err.message}`);
      throw err;
    }
  };

  // CREATE DELIVERABLE SUGGESTION

  const handleCreateSuggestion = async () => {
    if (!activeProjectId || !user?.id) {
      setSuggestionError('Please open a saved project first.');
      return;
    }

    const question = (analysisResult?.questions || []).find(
      (item) => item.id === selectedQuestionId
    );

    if (!question) {
      setSuggestionError('Please select a client question.');
      return;
    }

    if (!question.clientAnswer?.trim()) {
      setSuggestionError(
        'Save a client answer before creating a suggestion.'
      );
      return;
    }

    if (!suggestedText.trim()) {
      setSuggestionError('Enter the proposed deliverable text.');
      return;
    }

    const selectedDeliverable = deliverables.find(
      (item) => item.dbId === selectedDeliverableId
    );

    setSuggestionLoading(true);
    setSuggestionError('');
    setSuggestionSuccess('');

    try {
      await createDeliverableSuggestion({
        projectId: activeProjectId,
        userId: user.id,
        questionId: question.id,
        deliverableDbId: selectedDeliverable?.dbId || null,
        originalText: selectedDeliverable?.text || null,
        suggestedText: suggestedText.trim(),
        clientAnswer: question.clientAnswer
      });

      await refreshSuggestions(activeProjectId);

      setSelectedQuestionId('');
      setSelectedDeliverableId('');
      setSuggestedText('');

      setSuggestionSuccess('Suggestion created successfully.');
      setActiveTab('deliverables');
    } catch (err) {
      setSuggestionError(
        `Could not create suggestion: ${err.message}`
      );
    } finally {
      setSuggestionLoading(false);
    }
  };

  // EDIT SUGGESTION

  const handleStartEditingSuggestion = (suggestion) => {
    setEditingSuggestionId(suggestion.id);
    setEditingSuggestionText(suggestion.suggestedText);
  };

  const handleCancelEditingSuggestion = () => {
    setEditingSuggestionId(null);
    setEditingSuggestionText('');
  };

  // APPROVE / REJECT SUGGESTION

  const handleReviewSuggestion = async (suggestion, decision) => {
    if (!activeProjectId || !user?.id) return;

    const finalText =
      editingSuggestionId === suggestion.id
        ? editingSuggestionText.trim()
        : suggestion.suggestedText.trim();

    if (decision === 'approved' && !finalText) {
      setSuggestionError('The deliverable text cannot be empty.');
      return;
    }

    setReviewingSuggestionId(suggestion.id);
    setSuggestionError('');
    setSuggestionSuccess('');

    try {
      await reviewDeliverableSuggestion({
        suggestionId: suggestion.id,
        projectId: activeProjectId,
        userId: user.id,
        decision,
        editedText: decision === 'approved' ? finalText : null
      });

      const [hydrated, updatedSuggestions] = await Promise.all([
        loadProjectDetail(activeProjectId),
        listDeliverableSuggestions(activeProjectId)
      ]);

      setDeliverables(hydrated.deliverables || []);
      setSuggestions(updatedSuggestions || []);

      setEditingSuggestionId(null);
      setEditingSuggestionText('');

      setSuggestionSuccess(
        decision === 'approved'
          ? 'Suggestion approved. Deliverables updated.'
          : 'Suggestion rejected.'
      );

      setSaveState('saved');
      refreshProjects();
    } catch (err) {
      setSuggestionError(
        `Could not review suggestion: ${err.message}`
      );
    } finally {
      setReviewingSuggestionId(null);
    }
  };

  // SIGN OUT

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/signin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign out failed.');
    }
  };

  const pendingSuggestions = suggestions.filter(
    (item) => item.status === 'pending'
  );

  const reviewedSuggestions = suggestions.filter(
    (item) => item.status !== 'pending'
  );

  const answeredQuestions = (analysisResult?.questions || []).filter(
    (item) => item.clientAnswer?.trim()
  );

  const completedDeliverables = deliverables.filter(
    (item) => item.completed
  ).length;

  // UI

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070914] text-slate-100">

      {/* AMBIENT AURORA BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 -top-48 h-[550px] w-[550px] rounded-full bg-violet-600/[0.12] blur-[140px]" />
        <div className="absolute right-[-180px] top-[15%] h-[500px] w-[500px] rounded-full bg-indigo-500/[0.10] blur-[150px]" />
        <div className="absolute bottom-[-250px] left-[30%] h-[500px] w-[600px] rounded-full bg-fuchsia-600/[0.07] blur-[150px]" />

        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(167,139,250,0.45) 0.7px, transparent 0.7px)',
            backgroundSize: '30px 30px'
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#070914]/10 to-[#070914]" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">

        <Header
          engineStatus={engineStatus}
          healthError={healthError}
          hasResult={Boolean(analysisResult)}
          onReset={handleReset}
          userEmail={user?.email}
          onSignOut={handleSignOut}
          projectCount={projects.length}
          showProjectsDrawer={showProjectsDrawer}
          onToggleProjectsDrawer={() =>
            setShowProjectsDrawer((prev) => !prev)
          }
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">

          {/* SAVED PROJECTS DRAWER */}

          {showProjectsDrawer && (
            <section className="mb-6 animate-fade-in-up rounded-2xl border border-violet-400/20 bg-[#0B1020]/90 p-4 shadow-2xl shadow-violet-950/20 backdrop-blur-xl sm:p-5">

              <div className="mb-4 flex items-center justify-between">

                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-2">
                    <FolderOpen className="h-4 w-4 text-violet-300" />
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Your Saved Projects
                    </h2>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Access and manage your previous work
                    </p>
                  </div>
                </div>

                {loadingProjects && (
                  <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
                )}
              </div>

              {projects.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700/80 bg-[#070914]/60 p-5 text-xs text-slate-400">
                  No saved projects yet. Analyse a client request below to save it automatically.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((proj) => {
                    const isActive = proj.id === activeProjectId;

                    return (
                      <div
                        key={proj.id}
                        onClick={() => handleOpenProject(proj.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleOpenProject(proj.id);
                          }
                        }}
                        className={`group flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 transition duration-200 ${
                          isActive
                            ? 'border-violet-400/50 bg-violet-500/[0.12] shadow-lg shadow-violet-950/20'
                            : 'border-slate-800/90 bg-[#080C19]/80 hover:border-violet-400/35 hover:bg-violet-500/[0.05]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            {proj.title}
                          </p>

                          <p className="mt-1.5 font-mono text-[10px] text-slate-500">
                            Readiness: {proj.readiness_score}% ·{' '}
                            {new Date(proj.updated_at).toLocaleDateString()}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteProject(proj.id, e)}
                          aria-label={`Delete ${proj.title}`}
                          className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* DATABASE ERRORS */}

          {saveError && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-500/[0.08] px-4 py-3 text-xs text-amber-200">
              <Cloud className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {/* LOADING */}

          {isLoading && projectId && (
            <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4">

              <div className="relative flex h-14 w-14 items-center justify-center">
                <div className="absolute inset-0 animate-ping rounded-2xl bg-violet-500/10" />

                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-500/10">
                  <Loader2 className="h-6 w-6 animate-spin text-violet-300" />
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm font-semibold text-white">
                  Restoring your workspace
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Loading your saved project data...
                </p>
              </div>

            </div>
          )}

          {/* GENERAL ERROR */}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-400/25 bg-rose-500/[0.08] px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          {/* NEW PROJECT SCREEN - CHOICE B DESIGN */}

          {!isLoading && !analysisResult && (
            <div className="mx-auto max-w-5xl space-y-9 pb-12 pt-8 sm:pt-14">

              {/* HERO */}

              <section className="mx-auto max-w-3xl space-y-5 text-center">

                <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/[0.07] px-4 py-2 shadow-lg shadow-violet-950/10">
                  <Sparkles className="h-3.5 w-3.5 text-violet-300" />

                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-200">
                    Intelligent Project Scoping
                  </span>

                  <span className="h-1 w-1 rounded-full bg-violet-400" />

                  <span className="text-[10px] font-medium text-slate-400">
                    BriefReady AI
                  </span>
                </div>

                <div className="space-y-3">

                  <h2 className="text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-6xl">
                    Stop quoting on
                    <span className="mt-1 block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
                      guesswork.
                    </span>
                  </h2>

                  <p className="mx-auto max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                    Turn messy client requests into clear, structured project
                    scopes. Discover what's confirmed, uncover missing details,
                    and create a brief your team can actually work with.
                  </p>

                </div>

                {/* VALUE PROPOSITIONS */}

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">

                  <div className="flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-500/[0.06] px-3 py-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    </span>

                    <span className="text-[11px] font-medium text-slate-300">
                      Evidence-based analysis
                    </span>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-amber-400/15 bg-amber-500/[0.06] px-3 py-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15">
                      <MessageSquareText className="h-3.5 w-3.5 text-amber-400" />
                    </span>

                    <span className="text-[11px] font-medium text-slate-300">
                      Clear client questions
                    </span>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-500/[0.06] px-3 py-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/15">
                      <ListChecks className="h-3.5 w-3.5 text-violet-400" />
                    </span>

                    <span className="text-[11px] font-medium text-slate-300">
                      Structured deliverables
                    </span>
                  </div>

                </div>
              </section>

              {/* REQUEST INPUT CARD */}

              <section className="relative">

                <div className="pointer-events-none absolute -inset-1 rounded-[28px] bg-gradient-to-br from-violet-500/15 via-indigo-500/[0.06] to-fuchsia-500/10 blur-xl" />

                <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#11131E]/95 shadow-2xl shadow-black/30 backdrop-blur-2xl">

                  {/* CARD HEADER */}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-5 sm:px-7">

                    <div className="flex items-center gap-3">

                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10">
                        <FileCheck2 className="h-5 w-5 text-violet-300" />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-white sm:text-base">
                          Original Client Project Request
                        </h3>

                        <p className="mt-1 text-[11px] text-slate-500">
                          Start with the exact message received from your client
                        </p>
                      </div>

                    </div>

                    <span className="rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-[10px] font-medium text-slate-400">
                      STEP 01 · INPUT
                    </span>

                  </div>

                  {/* INPUT AREA */}

                  <div className="p-3 sm:p-6">

                    <div className="rounded-2xl border border-white/[0.05] bg-[#0B0D17] p-2 sm:p-4">

                      <RequestInputPanel
                        requestText={requestText}
                        onChange={setRequestText}
                        onAnalyze={handleAnalyze}
                        isLoading={isLoading}
                        error={error}
                      />

                    </div>

                  </div>

                  {/* CARD FOOTER */}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-4 sm:px-7">

                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <Cloud className="h-3.5 w-3.5 text-slate-400" />
                      Your saved analyses stay available in your workspace
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] font-medium text-violet-300/80">
                      <Sparkles className="h-3 w-3" />
                      Built for clearer project decisions
                    </div>

                  </div>

                </div>
              </section>

              {/* BOTTOM TRUST NOTE */}

              <p className="text-center text-[10px] tracking-wide text-slate-600">
                From unclear requests to actionable project scopes
              </p>

            </div>
          )}

          {/* PROJECT WORKSPACE */}

          {!isLoading && analysisResult && (
            <div className="space-y-6">

              {/* PROJECT HEADER */}

              <div className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-[#11152A] via-[#0B1020] to-[#101027] p-4 shadow-xl shadow-violet-950/10 sm:p-5">

                <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-violet-500/[0.12] blur-[80px]" />
                <div className="pointer-events-none absolute -bottom-32 left-1/3 h-48 w-64 rounded-full bg-indigo-500/[0.08] blur-[80px]" />

                <div className="relative flex flex-wrap items-center justify-between gap-4">

                  <div className="min-w-0">

                    <div className="mb-2 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />

                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                        Project workspace
                      </span>
                    </div>

                    <h2 className="truncate text-lg font-bold text-white sm:text-xl">
                      {activeProjectTitle || 'Current Analysis'}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Review your analysis, refine the brief, and manage deliverables.
                    </p>

                  </div>

                  <div className="flex flex-wrap items-center gap-2">

                    {saveState === 'saving' && (
                      <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-2 text-[11px] font-medium text-violet-200">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Saving...
                      </span>
                    )}

                    {saveState === 'saved' && (
                      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/[0.08] px-3 py-2 text-[11px] font-medium text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Saved to workspace
                      </span>
                    )}

                    {saveState === 'idle' && (
                      <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/50 px-3 py-2 text-[11px] font-medium text-slate-400">
                        <Cloud className="h-3.5 w-3.5" />
                        Local session
                      </span>
                    )}

                    {saveState === 'error' && (
                      <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-[11px] font-medium text-rose-300">
                        <XCircle className="h-3.5 w-3.5" />
                        Save issue
                      </span>
                    )}

                  </div>
                </div>

                <div className="relative mt-5 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-4 sm:grid-cols-4">

                  <div>
                    <p className="text-[10px] text-slate-500">Analysis items</p>
                    <p className="mt-1 text-lg font-semibold text-white">
                      {(analysisResult.analysis?.confirmed?.length || 0) +
                        (analysisResult.analysis?.unclear?.length || 0) +
                        (analysisResult.analysis?.missing?.length || 0)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-500">Client questions</p>
                    <p className="mt-1 text-lg font-semibold text-white">
                      {analysisResult.questions?.length || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-500">Deliverables</p>
                    <p className="mt-1 text-lg font-semibold text-white">
                      {deliverables.length}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-500">Completed</p>
                    <p className="mt-1 text-lg font-semibold text-emerald-300">
                      {completedDeliverables}
                    </p>
                  </div>

                </div>
              </div>

              {/* EDIT REQUEST */}

              {isEditingRequest && (
                <div className="animate-fade-in-up rounded-2xl border border-violet-400/20 bg-[#0B1020]/80 p-3 shadow-xl backdrop-blur-xl sm:p-4">

                  <div className="mb-3 flex items-center gap-2">
                    <Pencil className="h-4 w-4 text-violet-300" />

                    <p className="text-xs font-semibold text-white">
                      Edit original client request
                    </p>
                  </div>

                  <RequestInputPanel
                    requestText={requestText}
                    onChange={setRequestText}
                    onAnalyze={handleAnalyze}
                    isLoading={isLoading}
                    error={error}
                    compact
                  />

                </div>
              )}

              {/* ENGINE WARNING */}

              {analysisResult.engine?.warning && (
                <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.07] px-4 py-3 text-xs text-amber-200">
                  {analysisResult.engine.warning}
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">

                {/* ORIGINAL REQUEST */}

                <div className="lg:sticky lg:top-20 lg:col-span-4">

                  <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0B1020]/80 shadow-xl shadow-black/10 backdrop-blur-xl">

                    <OriginalRequestHighlight
                      originalText={analysisResult.originalText}
                      vagueTerms={analysisResult.vagueTerms}
                      metrics={analysisResult.metrics}
                      isEditing={isEditingRequest}
                      onToggleEdit={() =>
                        setIsEditingRequest((prev) => !prev)
                      }
                    />

                  </div>
                </div>

                {/* WORKSPACE */}

                <div className="min-w-0 space-y-5 lg:col-span-8">

                  {/* TABS */}

                  <nav
                    aria-label="Workspace sections"
                    className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800/90 bg-[#0B1020]/85 p-2 shadow-xl shadow-black/10 backdrop-blur-xl sm:grid-cols-4"
                  >
                    {TABS.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;

                      let badge = null;

                      if (tab.id === 'analysis') {
                        badge =
                          (analysisResult.analysis?.confirmed?.length || 0) +
                          (analysisResult.analysis?.unclear?.length || 0) +
                          (analysisResult.analysis?.missing?.length || 0);
                      } else if (tab.id === 'questions') {
                        badge = analysisResult.questions?.length || 0;
                      } else if (tab.id === 'deliverables') {
                        badge = deliverables.length;
                      }

                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(tab.id);

                            if (activeProjectId) {
                              try {
                                localStorage.setItem(
                                  getProjectTabKey(activeProjectId),
                                  tab.id
                                );
                              } catch {
                                // Ignore unavailable storage.
                              }
                            }
                          }}
                          className={`group flex min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-3 text-[11px] font-semibold transition duration-200 sm:px-3 sm:text-xs ${
                            isActive
                              ? 'border border-violet-400/25 bg-gradient-to-br from-violet-500/20 to-indigo-500/10 text-white shadow-lg shadow-violet-950/20'
                              : 'border border-transparent text-slate-500 hover:border-slate-700/80 hover:bg-slate-800/50 hover:text-slate-200'
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 shrink-0 transition ${
                              isActive
                                ? 'text-violet-300'
                                : 'text-slate-500 group-hover:text-slate-300'
                            }`}
                          />

                          <span className="truncate">{tab.label}</span>

                          {badge !== null && (
                            <span
                              className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                                isActive
                                  ? 'bg-violet-400/15 text-violet-200'
                                  : 'bg-slate-800 text-slate-500'
                              }`}
                            >
                              {badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>

                  {/* TAB CONTENT */}

                  <div className="min-w-0">

                    {/* ANALYSIS TAB */}

                    {activeTab === 'analysis' && (
                      <div className="animate-fade-in-up">
                        <AnalysisDashboard
                          analysis={analysisResult.analysis}
                        />
                      </div>
                    )}

                    {/* BRIEF TAB */}

                    {activeTab === 'brief' && (
                      <div className="animate-fade-in-up">
                        <EditableBrief
                          sections={briefSections}
                          onUpdateSection={handleUpdateBriefSection}
                        />
                      </div>
                    )}

                    {/* QUESTIONS TAB */}

                    {activeTab === 'questions' && (
                      <div className="animate-fade-in-up space-y-5">

                        <ClientQuestions
                          questions={analysisResult.questions || []}
                          onSaveAnswer={handleSaveQuestionAnswer}
                        />

                        {/* CREATE SUGGESTION */}

                        <section className="overflow-hidden rounded-2xl border border-violet-400/20 bg-[#0B1020]/85 p-4 shadow-xl shadow-violet-950/10 backdrop-blur-xl sm:p-5">

                          <div className="mb-5 flex items-start gap-3">

                            <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-2.5">
                              <Sparkles className="h-5 w-5 text-violet-300" />
                            </div>

                            <div>
                              <h3 className="text-sm font-semibold text-white">
                                Client Answer → Deliverable Review
                              </h3>

                              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                Turn a saved client answer into a proposed deliverable update. You decide what gets changed.
                              </p>
                            </div>

                          </div>

                          {answeredQuestions.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-700 bg-[#070914]/70 p-4 text-xs leading-relaxed text-slate-400">
                              Save at least one client answer before creating a deliverable suggestion.
                            </div>
                          ) : (
                            <div className="space-y-4">

                              <div>
                                <label className="mb-2 block text-xs font-medium text-slate-300">
                                  Select answered client question
                                </label>

                                <select
                                  value={selectedQuestionId}
                                  onChange={(e) =>
                                    setSelectedQuestionId(e.target.value)
                                  }
                                  className="w-full rounded-xl border border-slate-700 bg-[#070914] px-3 py-3 text-xs text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/10"
                                >
                                  <option value="">
                                    Choose a client question
                                  </option>

                                  {answeredQuestions.map((question) => (
                                    <option
                                      key={question.id}
                                      value={question.id}
                                    >
                                      {question.question}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="mb-2 block text-xs font-medium text-slate-300">
                                  What should this suggestion affect?
                                </label>

                                <select
                                  value={selectedDeliverableId}
                                  onChange={(e) =>
                                    setSelectedDeliverableId(e.target.value)
                                  }
                                  className="w-full rounded-xl border border-slate-700 bg-[#070914] px-3 py-3 text-xs text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/10"
                                >
                                  <option value="">
                                    Create a new deliverable
                                  </option>

                                  {deliverables
                                    .filter((item) => item.dbId)
                                    .map((item) => (
                                      <option
                                        key={item.dbId}
                                        value={item.dbId}
                                      >
                                        {item.text}
                                      </option>
                                    ))}
                                </select>
                              </div>

                              {selectedDeliverableId && (
                                <div className="rounded-xl border border-slate-700/80 bg-slate-900/50 p-3">
                                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                    Current deliverable
                                  </p>

                                  <p className="text-xs leading-relaxed text-slate-300">
                                    {deliverables.find(
                                      (item) =>
                                        item.dbId === selectedDeliverableId
                                    )?.text}
                                  </p>
                                </div>
                              )}

                              <div>
                                <label className="mb-2 block text-xs font-medium text-slate-300">
                                  Proposed deliverable text
                                </label>

                                <textarea
                                  rows={4}
                                  value={suggestedText}
                                  onChange={(e) =>
                                    setSuggestedText(e.target.value)
                                  }
                                  placeholder="Write the proposed deliverable update based on the client's answer..."
                                  className="w-full resize-y rounded-xl border border-slate-700 bg-[#070914] px-3 py-3 text-xs leading-relaxed text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/10"
                                />
                              </div>

                              <button
                                type="button"
                                disabled={suggestionLoading}
                                onClick={handleCreateSuggestion}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                              >
                                {suggestionLoading ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <PlusCircle className="h-4 w-4" />
                                )}

                                Create Review Suggestion
                              </button>

                            </div>
                          )}

                          {suggestionError && (
                            <p className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/[0.08] p-3 text-xs text-rose-300">
                              {suggestionError}
                            </p>
                          )}

                          {suggestionSuccess && (
                            <p className="mt-3 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08] p-3 text-xs text-emerald-300">
                              {suggestionSuccess}
                            </p>
                          )}

                        </section>
                      </div>
                    )}

                    {/* DELIVERABLES TAB */}

                    {activeTab === 'deliverables' && (
                      <div className="animate-fade-in-up space-y-5">

                        <DeliverablesChecklist
                          deliverables={deliverables}
                          onToggle={handleToggleDeliverable}
                          onEdit={handleEditDeliverable}
                          onAdd={handleAddDeliverable}
                          onRemove={handleRemoveDeliverable}
                        />

                        {/* DELIVERABLE SUGGESTIONS */}

                        <section className="overflow-hidden rounded-2xl border border-violet-400/20 bg-[#0B1020]/85 p-4 shadow-xl shadow-violet-950/10 backdrop-blur-xl sm:p-5">

                          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                            <div className="flex items-center gap-3">

                              <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-2">
                                <Sparkles className="h-5 w-5 text-violet-300" />
                              </div>

                              <div>
                                <h3 className="text-sm font-semibold text-white">
                                  Deliverable Suggestions
                                </h3>

                                <p className="mt-0.5 text-[11px] text-slate-500">
                                  Review proposed changes before applying them
                                </p>
                              </div>

                            </div>

                            <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[10px] font-semibold text-violet-200">
                              {pendingSuggestions.length} pending
                            </span>

                          </div>

                          {pendingSuggestions.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-700 bg-[#070914]/70 p-5 text-xs leading-relaxed text-slate-400">
                              No pending suggestions. Save a client answer and create a suggestion from the Client Questions tab.
                            </div>
                          ) : (
                            <div className="space-y-4">

                              {pendingSuggestions.map((suggestion) => {
                                const isEditing =
                                  editingSuggestionId === suggestion.id;

                                const isReviewing =
                                  reviewingSuggestionId === suggestion.id;

                                return (
                                  <article
                                    key={suggestion.id}
                                    className="rounded-xl border border-slate-700/80 bg-[#080C19]/80 p-4 transition hover:border-violet-400/20"
                                  >

                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

                                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-500/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                                        <Clock className="h-3.5 w-3.5" />
                                        Pending review
                                      </span>

                                      <span className="text-[10px] text-slate-500">
                                        {suggestion.createdAt
                                          ? new Date(
                                              suggestion.createdAt
                                            ).toLocaleString()
                                          : ''}
                                      </span>

                                    </div>

                                    <div className="mb-4 rounded-xl border border-slate-700/70 bg-slate-900/40 p-3">

                                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        Client answer
                                      </p>

                                      <p className="text-xs leading-relaxed text-slate-300">
                                        {suggestion.clientAnswer}
                                      </p>

                                    </div>

                                    {suggestion.originalText && (
                                      <div className="mb-4">

                                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                          Existing deliverable
                                        </p>

                                        <p className="rounded-xl border border-slate-700/70 bg-slate-900/30 p-3 text-xs leading-relaxed text-slate-400">
                                          {suggestion.originalText}
                                        </p>

                                      </div>
                                    )}

                                    <div className="mb-4">

                                      <div className="mb-2 flex items-center justify-between">

                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                                          Proposed change
                                        </p>

                                        {!isEditing && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleStartEditingSuggestion(
                                                suggestion
                                              )
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-violet-300 transition hover:bg-violet-500/10 hover:text-violet-200"
                                          >
                                            <Pencil className="h-3 w-3" />
                                            Edit
                                          </button>
                                        )}

                                      </div>

                                      {isEditing ? (
                                        <textarea
                                          rows={4}
                                          value={editingSuggestionText}
                                          onChange={(e) =>
                                            setEditingSuggestionText(
                                              e.target.value
                                            )
                                          }
                                          className="w-full resize-y rounded-xl border border-violet-400/40 bg-[#070914] px-3 py-3 text-xs leading-relaxed text-white outline-none focus:border-violet-300"
                                        />
                                      ) : (
                                        <p className="rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-3 text-xs leading-relaxed text-slate-200">
                                          {suggestion.suggestedText}
                                        </p>
                                      )}

                                    </div>

                                    <div className="flex flex-wrap gap-2 border-t border-slate-800 pt-4">

                                      <button
                                        type="button"
                                        disabled={isReviewing}
                                        onClick={() =>
                                          handleReviewSuggestion(
                                            suggestion,
                                            'approved'
                                          )
                                        }
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600/90 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                                      >
                                        {isReviewing ? (
                                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        ) : (
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                        )}
                                        Approve
                                      </button>

                                      <button
                                        type="button"
                                        disabled={isReviewing}
                                        onClick={() =>
                                          handleReviewSuggestion(
                                            suggestion,
                                            'rejected'
                                          )
                                        }
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/[0.08] px-4 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/15 disabled:opacity-50"
                                      >
                                        <XCircle className="h-3.5 w-3.5" />
                                        Reject
                                      </button>

                                      {isEditing && (
                                        <button
                                          type="button"
                                          onClick={
                                            handleCancelEditingSuggestion
                                          }
                                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
                                        >
                                          Cancel edit
                                        </button>
                                      )}

                                    </div>

                                  </article>
                                );
                              })}

                            </div>
                          )}

                          {/* REVIEW HISTORY */}

                          {reviewedSuggestions.length > 0 && (
                            <div className="mt-6 border-t border-slate-800 pt-5">

                              <div className="mb-3 flex items-center gap-2">
                                <Clock className="h-4 w-4 text-slate-500" />

                                <h4 className="text-xs font-semibold text-slate-300">
                                  Review History
                                </h4>
                              </div>

                              <div className="space-y-2">

                                {reviewedSuggestions.map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#080C19]/60 p-3"
                                  >

                                    <p className="min-w-0 flex-1 truncate text-xs text-slate-300">
                                      {item.suggestedText}
                                    </p>

                                    <span
                                      className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                                        item.status === 'approved'
                                          ? 'bg-emerald-500/10 text-emerald-300'
                                          : 'bg-rose-500/10 text-rose-300'
                                      }`}
                                    >
                                      {item.status}
                                    </span>

                                  </div>
                                ))}

                              </div>
                            </div>
                          )}

                          {suggestionError && (
                            <p className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/[0.08] p-3 text-xs text-rose-300">
                              {suggestionError}
                            </p>
                          )}

                          {suggestionSuccess && (
                            <p className="mt-3 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08] p-3 text-xs text-emerald-300">
                              {suggestionSuccess}
                            </p>
                          )}

                        </section>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
