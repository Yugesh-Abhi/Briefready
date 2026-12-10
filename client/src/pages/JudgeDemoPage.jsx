
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Clock3,
  FolderKanban,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  ClipboardList,
  MessageSquareText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X
} from 'lucide-react';

import AnalysisDashboard from '../components/AnalysisDashboard.jsx';
import EditableBrief from '../components/EditableBrief.jsx';
import ClientQuestions from '../components/ClientQuestions.jsx';
import DeliverablesChecklist from '../components/DeliverablesChecklist.jsx';
import OriginalRequestHighlight from '../components/OriginalRequestHighlight.jsx';

const demoProjects = [
  {
    id: 'launch',
    name: 'Website launch campaign',
    client: 'Northstar Coffee',
    status: 'In review',
    updated: 'Updated today',

    request:
      'We need a new website for our coffee brand before the summer launch. It should feel premium but friendly, show our products, and help people find our stores. We also want to start collecting emails. We have some photos and a logo but are not sure what else is needed.',

    overview:
      'Create a responsive marketing website for Northstar Coffee that introduces the brand, showcases its products, helps visitors locate stores, and captures newsletter sign-ups ahead of the summer launch.',

    confirmed: [
      'The website must be responsive across mobile, tablet and desktop.',
      'The visual direction should feel premium, welcoming and approachable.',
      'The site needs product presentation and store-location information.',
      'A newsletter email-capture flow is required.',
      'The client can provide a logo and product photography.'
    ],

    missing: [
      'Final launch date and required delivery milestones.',
      'Product catalogue, prices and product descriptions.',
      'Store addresses and preferred map/location provider.',
      'Newsletter platform and consent requirements.',
      'Website pages, languages and content ownership.'
    ],

    questions: [
      {
        q: 'What is the confirmed launch date?',
        a: 'The first week of June. The team should agree on a review deadline two weeks earlier.'
      },
      {
        q: 'Which pages should the first release include?',
        a: 'Home, Our Story, Products, Find a Store and Contact.'
      },
      {
        q: 'Which email platform should collect newsletter sign-ups?',
        a: 'The client is still deciding. Treat this as an open dependency.'
      }
    ],

    deliverables: [
      { title: 'Responsive website structure and page layouts', status: 'Confirmed' },
      { title: 'Product showcase section', status: 'Confirmed' },
      { title: 'Store locator experience', status: 'Needs clarification' },
      { title: 'Newsletter sign-up integration', status: 'Needs clarification' },
      { title: 'Launch handover and content guide', status: 'Suggested' }
    ],

    revisions: [
      {
        title: 'Initial request analysed',
        detail: 'Created the first structured brief from the client request.',
        time: 'Today · 10:15 AM'
      },
      {
        title: 'Scope clarified',
        detail: 'Added the five agreed first-release pages.',
        time: 'Today · 11:40 AM'
      },
      {
        title: 'Open dependencies highlighted',
        detail: 'Flagged newsletter platform and store data as unresolved.',
        time: 'Today · 12:05 PM'
      }
    ]
  },

  {
    id: 'brand',
    name: 'Brand identity refresh',
    client: 'Morrow Studio',
    status: 'Brief ready',
    updated: 'Updated yesterday',

    request:
      'Our current branding feels outdated. We want a refreshed identity that looks modern and consistent on social media, packaging and our website. We like simple design, but we do not want it to look generic.',

    overview:
      'Develop a cohesive brand identity refresh for Morrow Studio, including a refined visual direction and practical brand assets for consistent use across digital and physical touchpoints.',

    confirmed: [
      'The project is a refresh rather than a complete business repositioning.',
      'The identity must work across social media, packaging and the website.',
      'The desired direction is modern, simple and distinctive.'
    ],

    missing: [
      'Existing brand files and usage constraints.',
      'Primary audience and competitor references.',
      'Required logo variations and final file formats.',
      'Packaging dimensions and print specifications.'
    ],

    questions: [
      {
        q: 'Which parts of the current identity must remain?',
        a: 'The existing brand name must remain. The logo can be redesigned.'
      },
      {
        q: 'Are there visual references the team should consider?',
        a: 'The client will share three reference brands before the concept review.'
      }
    ],

    deliverables: [
      { title: 'Visual direction and moodboard', status: 'Confirmed' },
      { title: 'Logo system and variations', status: 'Confirmed' },
      { title: 'Social media templates', status: 'Suggested' },
      { title: 'Packaging-ready artwork', status: 'Needs clarification' },
      { title: 'Brand usage guide', status: 'Suggested' }
    ],

    revisions: [
      {
        title: 'Initial brief created',
        detail: 'Organised the request into goals, scope and unknowns.',
        time: 'Yesterday · 2:20 PM'
      },
      {
        title: 'Deliverables drafted',
        detail: 'Separated confirmed work from suggested additions.',
        time: 'Yesterday · 3:10 PM'
      }
    ]
  }
];

const guideSteps = [
  {
    title: 'Dashboard overview',
    description:
      'Start here to understand the workspace, project status and the sample projects prepared for this walkthrough.',
    tab: 'overview'
  },
  {
    title: 'Project brief',
    description:
      'Review the original request, AI-organised requirements, missing information and the generated project brief.',
    tab: 'brief'
  },
  {
    title: 'Client questions',
    description:
      'See how vague requests become focused questions that help teams clarify scope before work begins.',
    tab: 'questions'
  },
  {
    title: 'Deliverables',
    description:
      'Review suggested outputs and distinguish confirmed requirements from items that still need approval. Try marking a deliverable complete!',
    tab: 'deliverables'
  },
  {
    title: 'Revision history',
    description:
      'See how decisions and brief updates can be tracked as a project develops.',
    tab: 'history'
  }
];

function StatusPill({ status }) {
  const styles =
    status === 'Confirmed'
      ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
      : status === 'Needs clarification'
        ? 'border-amber-500/25 bg-amber-500/10 text-amber-300'
        : 'border-violet-500/25 bg-violet-500/10 text-violet-300';

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles}`}
    >
      {status}
    </span>
  );
}

function createVagueTerms(project) {
  const terms =
    project.id === 'launch'
      ? [
          {
            term: 'premium',
            category: 'Visual direction',
            reason: 'Premium is subjective and can mean different things to different people.',
            clarification: 'Ask for visual references, preferred colours and examples of brands they consider premium.'
          },
          {
            term: 'friendly',
            category: 'Brand tone',
            reason: 'Friendly does not define a specific communication style.',
            clarification: 'Clarify whether the tone should be casual, welcoming, playful or professional.'
          },
          {
            term: 'not sure',
            category: 'Project scope',
            reason: 'The client has not identified all the assets or requirements needed.',
            clarification: 'Confirm the required content, integrations and materials before finalising the scope.'
          }
        ]
      : [
          {
            term: 'outdated',
            category: 'Brand direction',
            reason: 'The specific problems with the existing identity have not been identified.',
            clarification: 'Ask which elements feel outdated and what should change.'
          },
          {
            term: 'modern',
            category: 'Visual direction',
            reason: 'Modern can describe many different visual styles.',
            clarification: 'Ask for examples of modern brands that match the intended direction.'
          },
          {
            term: 'simple',
            category: 'Design direction',
            reason: 'Simple does not define the desired level of detail or visual style.',
            clarification: 'Clarify preferred layouts, typography and visual references.'
          },
          {
            term: 'generic',
            category: 'Design direction',
            reason: 'The client has not explained what would make the identity distinctive.',
            clarification: 'Ask which competitors or common design patterns they want to avoid.'
          }
        ];

  return terms.flatMap((item, index) => {
    const startIndex = project.request
      .toLowerCase()
      .indexOf(item.term.toLowerCase());

    if (startIndex === -1) return [];

    return [
      {
        id: `${project.id}-vague-${index}`,
        startIndex,
        endIndex: startIndex + item.term.length,
        matchedText: project.request.slice(
          startIndex,
          startIndex + item.term.length
        ),
        category: item.category,
        reason: item.reason,
        clarification: item.clarification
      }
    ];
  });
}

export default function JudgeDemoPage() {
  const [activeProjectId, setActiveProjectId] = useState(demoProjects[0].id);
  const [activeTab, setActiveTab] = useState('overview');
  const [guideOpen, setGuideOpen] = useState(true);
  const [guideIndex, setGuideIndex] = useState(0);

  // Temporary completion state for the judge demo.
  // This state is never sent to Supabase or the real dashboard.
  const [demoCompletion, setDemoCompletion] = useState({});

  const project = useMemo(
    () =>
      demoProjects.find((item) => item.id === activeProjectId) ||
      demoProjects[0],
    [activeProjectId]
  );

  const currentGuide = guideSteps[guideIndex];

  // All demo data is generated locally.
  // No Supabase or backend calls are made by this page.

  const analysis = useMemo(
    () => ({
      confirmed: project.confirmed.map((summary, index) => ({
        id: `${project.id}-confirmed-${index}`,
        category: 'Confirmed requirement',
        summary,
        supportingPhrases: []
      })),

      unclear: project.questions.map((item, index) => ({
        id: `${project.id}-unclear-${index}`,
        category: 'Clarification required',
        vagueTerms: [],
        summary: item.q,
        detail: item.a,
        supportingPhrases: []
      })),

      missing: project.missing.map((summary, index) => ({
        id: `${project.id}-missing-${index}`,
        category: 'Missing information',
        summary,
        detail:
          'This information should be confirmed before the project scope is finalised.'
      }))
    }),
    [project]
  );

  const briefSections = useMemo(
    () => [
      {
        id: 'overview',
        title: 'Project overview',
        content: project.overview
      },
      {
        id: 'confirmed-requirements',
        title: 'Confirmed requirements',
        content: project.confirmed.map((item) => `• ${item}`).join('\n')
      },
      {
        id: 'scope',
        title: 'Project scope and deliverables',
        content: project.deliverables
          .filter((item) => item.status === 'Confirmed')
          .map((item) => `• ${item.title}`)
          .join('\n')
      },
      {
        id: 'unresolved',
        title: 'Missing information and open items',
        content: project.missing.map((item) => `• ${item}`).join('\n'),
        status: 'tbc'
      }
    ],
    [project]
  );

  const demoQuestions = useMemo(
    () =>
      project.questions.map((item, index) => ({
        id: `${project.id}-question-${index}`,
        priority: index === 0 ? 'High' : 'Medium',
        category: 'Project clarification',
        sourceType: 'unclear',
        question: item.q,
        reason:
          'This detail needs clarification to help the team finalise the project scope.',
        supportingPhrase: project.request,
        clientAnswer: item.a,
        answeredAt: null
      })),
    [project]
  );

  // Build deliverables from the selected sample project.
  // Completion values are stored only in temporary React state.
  const demoDeliverables = useMemo(
    () =>
      project.deliverables.map((item, index) => {
        const id = `${project.id}-deliverable-${index}`;

        return {
          id,
          text: item.title,
          confirmed: item.status === 'Confirmed',
          completed: demoCompletion[id] ?? false,
          supportingPhrase: ''
        };
      }),
    [project, demoCompletion]
  );

  // Toggle a sample deliverable without changing real project data.
  const handleToggleDemoDeliverable = (id) => {
    setDemoCompletion((previous) => ({
      ...previous,
      [id]: !(previous[id] ?? false)
    }));
  };

  const vagueTerms = useMemo(
    () => createVagueTerms(project),
    [project]
  );

  const selectGuideStep = (index) => {
    const safeIndex = Math.max(0, Math.min(index, guideSteps.length - 1));

    setGuideIndex(safeIndex);
    setActiveTab(guideSteps[safeIndex].tab);
    setGuideOpen(true);
  };

  const selectProject = (id) => {
    setActiveProjectId(id);
    setActiveTab('overview');
    setGuideIndex(0);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'brief', label: 'Project brief', icon: ClipboardList },
    { id: 'questions', label: 'Client questions', icon: MessageSquareText },
    { id: 'deliverables', label: 'Deliverables', icon: ListChecks },
    { id: 'history', label: 'Revision history', icon: Clock3 }
  ];

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#080D1A]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2 text-sm font-bold tracking-tight text-white"
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600">
                <Sparkles className="h-4 w-4 text-white" />
              </span>
              BriefReady
            </Link>

            <span className="hidden h-5 w-px bg-slate-700 sm:block" />

            <span className="hidden rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-violet-300 sm:inline-flex">
              Judge demo
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-500 sm:inline">
              Sample workspace · Interactive demo
            </span>

            <Link
              to="/signin"
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-violet-500/50 hover:text-white"
            >
              Exit demo
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:py-7">
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Demo workspace
              </p>

              <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[9px] font-semibold text-emerald-300">
                Live preview
              </span>
            </div>

            <div className="space-y-1">
              {demoProjects.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectProject(item.id)}
                  className={`w-full rounded-xl p-3 text-left transition ${
                    activeProjectId === item.id
                      ? 'border border-violet-500/30 bg-violet-500/10'
                      : 'border border-transparent hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <FolderKanban
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        activeProjectId === item.id
                          ? 'text-violet-300'
                          : 'text-slate-500'
                      }`}
                    />

                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-slate-200">
                        {item.name}
                      </span>
                      <span className="mt-1 block text-[10px] text-slate-500">
                        {item.client}
                      </span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-3">
            <p className="px-2 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Explore the product
            </p>

            <nav className="space-y-1">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveTab(id);
                    const stepIndex = guideSteps.findIndex(
                      (step) => step.tab === id
                    );
                    if (stepIndex >= 0) setGuideIndex(stepIndex);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                    activeTab === id
                      ? 'bg-violet-500/15 text-violet-200'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}

                  {activeTab === id && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400" />
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-indigo-500/5 p-4">
            <div className="mb-2 flex items-center gap-2 text-violet-300">
              <ShieldCheck className="h-4 w-4" />
              <span className="text-xs font-semibold">
                Safe demo environment
              </span>
            </div>

            <p className="text-[11px] leading-5 text-slate-400">
              This workspace uses sample data only. No account is created and
              no real project data is changed. Checklist interactions are
              temporary and reset when the page is refreshed.
            </p>
          </div>
        </aside>

        <main className="min-w-0 space-y-5">
          <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[radial-gradient(ellipse_at_top_left,rgba(124,58,237,0.18),transparent_55%),linear-gradient(135deg,#0B1120,#0A1020)] p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-violet-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Guided product tour
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Welcome to the BriefReady demo
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                  Explore how an unclear client request becomes a structured
                  project brief, useful questions and an actionable
                  deliverables list.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setGuideIndex(0);
                  setActiveTab('overview');
                  setGuideOpen(true);
                }}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500"
              >
                <RotateCcw className="h-4 w-4" />
                Restart walkthrough
              </button>
            </div>
          </section>

          {guideOpen && (
            <section className="rounded-2xl border border-violet-500/25 bg-violet-500/[0.07] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
                  <Lightbulb className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-violet-200">
                      Step {guideIndex + 1} of {guideSteps.length}:{' '}
                      {currentGuide.title}
                    </p>

                    <button
                      type="button"
                      onClick={() => setGuideOpen(false)}
                      aria-label="Close walkthrough tip"
                      className="rounded-md p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {currentGuide.description}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex gap-1.5">
                      {guideSteps.map((step, index) => (
                        <button
                          key={step.tab}
                          type="button"
                          onClick={() => selectGuideStep(index)}
                          aria-label={`Go to walkthrough step ${index + 1}`}
                          className={`h-1.5 rounded-full transition-all ${
                            index === guideIndex
                              ? 'w-7 bg-violet-400'
                              : 'w-3 bg-slate-700 hover:bg-slate-500'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={guideIndex === 0}
                        onClick={() => selectGuideStep(guideIndex - 1)}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-[11px] font-semibold text-slate-300 disabled:opacity-40"
                      >
                        Back
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          guideIndex === guideSteps.length - 1
                            ? setGuideOpen(false)
                            : selectGuideStep(guideIndex + 1)
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-violet-500"
                      >
                        {guideIndex === guideSteps.length - 1
                          ? 'Finish'
                          : 'Next step'}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    label: 'Sample projects',
                    value: '02',
                    icon: FolderKanban,
                    color: 'text-violet-300'
                  },
                  {
                    label: 'Requirements organised',
                    value: String(
                      demoProjects.reduce(
                        (sum, item) => sum + item.confirmed.length,
                        0
                      )
                    ).padStart(2, '0'),
                    icon: CheckCircle2,
                    color: 'text-emerald-300'
                  },
                  {
                    label: 'Items to clarify',
                    value: String(
                      demoProjects.reduce(
                        (sum, item) => sum + item.missing.length,
                        0
                      )
                    ).padStart(2, '0'),
                    icon: CircleHelp,
                    color: 'text-amber-300'
                  }
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        {stat.label}
                      </span>
                      <stat.icon className={`h-4 w-4 ${stat.color}`} />
                    </div>

                    <p className="mt-3 text-2xl font-bold text-white">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <section className="rounded-2xl border border-slate-800 bg-[#0B1120] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Your demo projects
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Choose a project to explore its brief and workflow.
                    </p>
                  </div>

                  <span className="text-[10px] text-slate-500">
                    Sample workspace
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {demoProjects.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        selectProject(item.id);
                        setActiveTab('brief');
                        setGuideIndex(1);
                      }}
                      className="rounded-xl border border-slate-800 bg-[#080D19] p-4 text-left transition hover:border-violet-500/40 hover:bg-violet-500/[0.04]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-100">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {item.client}
                          </p>
                        </div>

                        <StatusPill
                          status={
                            item.status === 'Brief ready'
                              ? 'Confirmed'
                              : 'Suggested'
                          }
                        />
                      </div>

                      <p className="mt-4 line-clamp-2 text-xs leading-5 text-slate-400">
                        {item.overview}
                      </p>

                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-300">
                        Explore project
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab !== 'overview' && (
            <section className="min-w-0 space-y-5">
              <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-300">
                      {project.client}
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-white">
                      {project.name}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      {project.updated} · Sample project
                    </p>
                  </div>

                  <StatusPill
                    status={
                      project.status === 'Brief ready'
                        ? 'Confirmed'
                        : 'Suggested'
                    }
                  />
                </div>

                {activeTab === 'brief' && (
                  <div className="mt-5 space-y-5">
                    <OriginalRequestHighlight
                      key={`${project.id}-original-request`}
                      originalText={project.request}
                      vagueTerms={vagueTerms}
                      readOnly={true}
                      isEditing={false}
                    />

                    <AnalysisDashboard
                      key={`${project.id}-analysis`}
                      analysis={analysis}
                    />

                    <EditableBrief
                      key={`${project.id}-brief`}
                      sections={briefSections}
                      readOnly={true}
                    />
                  </div>
                )}

                {activeTab === 'questions' && (
                  <div className="mt-5 space-y-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Client clarification questions
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        Review the questions generated from unclear or missing
                        project information, along with illustrative client
                        responses.
                      </p>
                    </div>

                    <ClientQuestions
                      key={`${project.id}-questions`}
                      questions={demoQuestions}
                      onSaveAnswer={() => {}}
                      readOnly={true}
                    />
                  </div>
                )}

                {activeTab === 'deliverables' && (
                  <div className="mt-5 space-y-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Project deliverables checklist
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        Try marking deliverables as complete or incomplete.
                        Your changes are temporary and will not affect real
                        project data.
                      </p>
                    </div>

                    <DeliverablesChecklist
                      key={`${project.id}-deliverables`}
                      deliverables={demoDeliverables}
                      onToggle={handleToggleDemoDeliverable}
                      onEdit={() => {}}
                      onAdd={() => {}}
                      onRemove={() => {}}
                      readOnly={true}
                      allowToggleWhenReadOnly={true}
                    />
                  </div>
                )}

                {activeTab === 'history' && (
                  <div className="mt-5 space-y-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Revision history
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        A chronological record helps teams understand how the
                        project brief has evolved.
                      </p>
                    </div>

                    {project.revisions.map((item, index) => (
                      <div key={item.title} className="relative flex gap-3">
                        <div className="flex flex-col items-center">
                          <span className="grid h-7 w-7 place-items-center rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300">
                            <Clock3 className="h-3.5 w-3.5" />
                          </span>

                          {index !== project.revisions.length - 1 && (
                            <span className="mt-1 h-full min-h-8 w-px bg-slate-800" />
                          )}
                        </div>

                        <div className="pb-4">
                          <p className="text-xs font-semibold text-slate-200">
                            {item.title}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-slate-400">
                            {item.detail}
                          </p>

                          <p className="mt-2 text-[10px] text-slate-600">
                            {item.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          <footer className="flex flex-col items-center justify-between gap-2 pb-3 text-center text-[10px] text-slate-600 sm:flex-row sm:text-left">
            <span>BriefReady · Hackathon judge preview</span>
            <span>
              All projects and responses shown here are illustrative sample
              data.
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
