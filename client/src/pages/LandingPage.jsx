
import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  FileCheck2,
  FileText,
  HelpCircle,
  Layers3,
  Lock,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Zap
} from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  {
    icon: AlertTriangle,
    title: 'Vague Term Highlighting',
    description:
      'Flags subjective words like "modern", "simple", "affordable", and "ASAP" directly inside the original client message.'
  },
  {
    icon: ShieldCheck,
    title: 'Confirmed vs. Unclear vs. Missing',
    description:
      'Separates explicit facts with exact quotes from ambiguous statements and completely omitted project dimensions.'
  },
  {
    icon: FileCheck2,
    title: 'Zero-Assumption Project Briefs',
    description:
      'Generates an editable brief strictly from confirmed statements, marking unresolved details as "To be confirmed".'
  },
  {
    icon: MessageSquareText,
    title: 'Prioritised Client Questions',
    description:
      'Ranks clarification questions from High to Low priority, surfacing contradictions and scope blockers first.'
  },
  {
    icon: CheckSquare,
    title: 'Editable Deliverables Checklist',
    description:
      'Builds an actionable checklist derived only from confirmed deliverables, without inventing requirements.'
  },
  {
    icon: Lock,
    title: 'Saved Workspace Per Client',
    description:
      'Save requests, briefs, questions, and checklist progress securely in your private Supabase workspace.'
  }
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Paste the Messy Client Request',
    detail:
      'Drop in any email, Slack DM, or discovery call note. BriefReady keeps the original message visible alongside every output.',
    icon: MessageSquareText
  },
  {
    step: '02',
    title: 'Inspect the Missing Details',
    detail:
      'Review supporting quotes, highlighted buzzwords, contradictions, and an honest Brief Readiness score.',
    icon: Layers3
  },
  {
    step: '03',
    title: 'Send Questions & Export',
    detail:
      'Copy prioritised clarification questions, refine your editable brief, and track deliverables in one place.',
    icon: FileCheck2
  }
];

const BENEFITS = [
  {
    icon: Clock,
    title: 'Cut Discovery Overhead',
    detail:
      'Turn a vague client email into structured scoping questions in seconds.'
  },
  {
    icon: Zap,
    title: 'Prevent Scope Creep Early',
    detail:
      'Catch open-ended phrases like "etc.", "a few pages", and "maybe later" before agreeing to project scope.'
  },
  {
    icon: HelpCircle,
    title: 'Quote With Confidence',
    detail:
      'Never mistake assumptions for facts. Unresolved items stay visibly marked "To be confirmed".'
  }
];

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-violet-400">
        {eyebrow}
      </p>

      <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}

function StatusHeader({ color, title, count }) {
  const styles = {
    green: 'bg-emerald-400',
    amber: 'bg-amber-400',
    rose: 'bg-rose-400'
  };

  return (
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${styles[color]}`} />
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>

      <span className="text-[10px] font-medium text-slate-500">
        {count}
      </span>
    </div>
  );
}

/* -------------------------------------------------------
   ANIMATED AURORA BACKGROUND
------------------------------------------------------- */

function AuroraBackground() {
  return (
    <div
      className="aurora-background pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="aurora-base" />

      <div className="aurora-glow aurora-glow-one" />
      <div className="aurora-glow aurora-glow-two" />
      <div className="aurora-glow aurora-glow-three" />

      <div className="aurora-wave aurora-wave-one" />
      <div className="aurora-wave aurora-wave-two" />
      <div className="aurora-wave aurora-wave-three" />

      {/* Network connections */}
      <svg
        className="aurora-network absolute inset-0 h-full w-full"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="networkGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        <g
          fill="none"
          stroke="url(#networkGradient)"
          strokeWidth="0.9"
        >
          <path d="M90 150 L220 240 L360 170 L490 280 L650 190 L790 280" />
          <path d="M220 240 L270 420 L430 480 L490 280" />
          <path d="M790 280 L900 160 L1080 240 L1150 130" />
          <path d="M650 190 L720 420 L890 500 L1080 240" />
          <path d="M270 420 L150 600 L340 690 L430 480" />
          <path d="M720 420 L680 620 L890 500 L1030 670" />
          <path d="M360 170 L400 60 L600 90 L650 190" />
          <path d="M890 500 L970 590 L1030 670" />
        </g>

        <g fill="#A78BFA">
          <circle cx="90" cy="150" r="2" />
          <circle cx="220" cy="240" r="2.5" />
          <circle cx="360" cy="170" r="2" />
          <circle cx="490" cy="280" r="2.5" />
          <circle cx="650" cy="190" r="2" />
          <circle cx="790" cy="280" r="2.5" />
          <circle cx="900" cy="160" r="2" />
          <circle cx="1080" cy="240" r="2.5" />
          <circle cx="270" cy="420" r="2" />
          <circle cx="430" cy="480" r="2.5" />
          <circle cx="720" cy="420" r="2" />
          <circle cx="890" cy="500" r="2.5" />
        </g>
      </svg>

      {/* Original particles */}
      <span className="aurora-particle particle-one" />
      <span className="aurora-particle particle-two" />
      <span className="aurora-particle particle-three" />
      <span className="aurora-particle particle-four" />
      <span className="aurora-particle particle-five" />
      <span className="aurora-particle particle-six" />
      <span className="aurora-particle particle-seven" />
      <span className="aurora-particle particle-eight" />

      {/* Additional glowing particles */}
      <span className="aurora-particle particle-nine" />
      <span className="aurora-particle particle-ten" />
      <span className="aurora-particle particle-eleven" />
      <span className="aurora-particle particle-twelve" />
      <span className="aurora-particle particle-thirteen" />
      <span className="aurora-particle particle-fourteen" />
      <span className="aurora-particle particle-fifteen" />
      <span className="aurora-particle particle-sixteen" />

      {/* Fine sparkle layers */}
      <div className="aurora-sparkles" />
      <div className="aurora-sparkles-secondary" />

      {/* Larger twinkling stars */}
      <span className="aurora-star star-one">✦</span>
      <span className="aurora-star star-two">✧</span>
      <span className="aurora-star star-three">✦</span>
      <span className="aurora-star star-four">✧</span>
      <span className="aurora-star star-five">✦</span>
      <span className="aurora-star star-six">✧</span>
      <span className="aurora-star star-seven">✦</span>
      <span className="aurora-star star-eight">✧</span>

      <div className="aurora-orb" />
      <div className="aurora-noise" />
    </div>
  );
}

/* -------------------------------------------------------
   PRODUCT PREVIEW
------------------------------------------------------- */

function LandingPreview() {
  return (
    <div className="hero-preview-enter relative mx-auto flex w-full max-w-[620px] flex-col">
      <div className="absolute -inset-12 -z-10 rounded-full bg-violet-600/15 blur-[100px]" />

      <div className="preview-glass overflow-hidden rounded-2xl border border-white/[0.12] p-4 shadow-2xl shadow-black/50 sm:p-6">

        {/* Preview header */}
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/15 text-violet-300">
              <FileText size={19} />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-[11px] font-bold tracking-[0.12em] text-white sm:text-xs">
                EXAMPLE BRIEF BREAKDOWN
              </h2>

              <p className="mt-1 text-[10px] text-slate-400">
                Client request analysis
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full border border-violet-400/25 bg-violet-500/15 px-2.5 py-1.5 text-[9px] font-bold tracking-wider text-violet-200 sm:text-[10px]">
            NO ASSUMPTIONS
          </span>
        </div>

        {/* Original client message */}
        <div className="mb-5">
          <div className="mb-2 flex items-center gap-2">
            <MessageSquareText size={13} className="text-slate-400" />

            <span className="text-[10px] font-bold tracking-[0.16em] text-slate-400">
              ORIGINAL CLIENT MESSAGE
            </span>
          </div>

          <div className="rounded-xl border border-white/[0.09] bg-[#0C0E16]/85 p-4 text-xs leading-7 text-slate-300 sm:p-5 sm:text-[13px]">
            "I need a{' '}
            <span className="rounded-md border border-amber-400/20 bg-amber-400/10 px-1.5 py-1 font-medium text-amber-200">
              modern
            </span>{' '}
            website for my clothing business with product pages and a contact
            section. Make it{' '}
            <span className="rounded-md border border-amber-400/20 bg-amber-400/10 px-1.5 py-1 font-medium text-amber-200">
              simple
            </span>{' '}
            and{' '}
            <span className="rounded-md border border-amber-400/20 bg-amber-400/10 px-1.5 py-1 font-medium text-amber-200">
              affordable
            </span>
            . I need it{' '}
            <span className="rounded-md border border-amber-400/20 bg-amber-400/10 px-1.5 py-1 font-medium text-amber-200">
              ASAP
            </span>
            ."
          </div>
        </div>

        {/* Three status columns */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

          {/* Confirmed */}
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3.5 backdrop-blur-sm">
            <StatusHeader color="green" title="Confirmed" count="04 ITEMS" />

            <ul className="space-y-3">
              {[
                'Website',
                'Clothing business',
                'Product pages',
                'Contact section'
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-emerald-400/15 text-emerald-300">
                    <Check size={11} strokeWidth={3} />
                  </span>

                  <span className="text-[11px] leading-5 text-slate-300">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Unclear */}
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3.5 backdrop-blur-sm">
            <StatusHeader color="amber" title="Unclear" count="04 ITEMS" />

            <ul className="space-y-3">
              {[
                ['"modern"', 'Design'],
                ['"simple"', 'Scope'],
                ['"affordable"', 'Budget'],
                ['"ASAP"', 'Timeline']
              ].map(([term, category]) => (
                <li key={term}>
                  <p className="text-[11px] font-medium text-slate-200">
                    {term}
                  </p>

                  <p className="mt-0.5 text-[10px] text-amber-400/80">
                    {category}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Missing */}
          <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-3.5 backdrop-blur-sm">
            <StatusHeader color="rose" title="Missing" count="04 ITEMS" />

            <ul className="space-y-3">
              {[
                'Exact deadline',
                'Page count',
                'Budget amount',
                'Target audience'
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />

                  <span className="text-[11px] leading-5 text-slate-300">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Preview footer */}
        <div className="mt-5 flex items-center gap-2 border-t border-white/[0.09] pt-4">
          <ShieldCheck size={15} className="shrink-0 text-emerald-400" />

          <p className="text-[10px] leading-5 text-slate-400">
            Only confirmed statements are used to build the project brief.
          </p>
        </div>
      </div>

      {/* Evidence badge: now outside the preview card */}
      <div className="evidence-float relative z-10 mt-5 ml-3 flex w-fit items-center gap-3 rounded-xl border border-emerald-400/20 bg-[#151C27]/95 px-4 py-3 shadow-2xl shadow-emerald-950/30 backdrop-blur-2xl sm:ml-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-400/25 bg-emerald-400/10 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <CheckCircle2 size={19} />
        </div>

        <div>
          <p className="text-xs font-bold text-white">
            Evidence-based
          </p>

          <p className="mt-0.5 text-[10px] text-slate-400">
            No invented requirements
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   MAIN LANDING PAGE
------------------------------------------------------- */

export default function LandingPage() {
  const { user, isVerified } = useAuth();

  const isAuthenticated = Boolean(user && isVerified);
  const primaryCtaTo = isAuthenticated ? '/dashboard' : '/signup';
  const primaryCtaLabel = isAuthenticated ? 'Open Dashboard' : 'Get Started Free';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080912] text-white">

      <style>{`
        /* Background */
        .aurora-background {
          background: #080912;
          isolation: isolate;
        }

        .aurora-base {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(66, 48, 160, 0.24), transparent 55%),
            radial-gradient(ellipse at 90% 60%, rgba(26, 50, 145, 0.19), transparent 45%),
            linear-gradient(145deg, #080912 0%, #0b0c19 48%, #090a13 100%);
        }

        /* Aurora glows */
        .aurora-glow {
          position: absolute;
          border-radius: 9999px;
          filter: blur(100px);
          will-change: transform;
        }

        .aurora-glow-one {
          width: 540px;
          height: 360px;
          top: 5%;
          left: 12%;
          background: rgba(103, 58, 220, 0.27);
          animation: glow-drift-one 18s ease-in-out infinite alternate;
        }

        .aurora-glow-two {
          width: 520px;
          height: 420px;
          top: 24%;
          right: -12%;
          background: rgba(34, 91, 220, 0.22);
          animation: glow-drift-two 22s ease-in-out infinite alternate;
        }

        .aurora-glow-three {
          width: 480px;
          height: 300px;
          bottom: -12%;
          left: 30%;
          background: rgba(126, 47, 220, 0.21);
          animation: glow-drift-one 24s ease-in-out infinite alternate-reverse;
        }

        /* Flowing aurora waves */
        .aurora-wave {
          position: absolute;
          width: 75%;
          height: 260px;
          left: 10%;
          border-radius: 50%;
          filter: blur(55px);
          opacity: 0.29;
          transform: rotate(-18deg);
          mix-blend-mode: screen;
          will-change: transform;
        }

        .aurora-wave-one {
          top: 18%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(112, 67, 255, 0.75),
            rgba(37, 99, 235, 0.58),
            transparent
          );
          animation: wave-flow-one 19s ease-in-out infinite alternate;
        }

        .aurora-wave-two {
          top: 46%;
          left: -15%;
          height: 190px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(91, 55, 220, 0.65),
            rgba(29, 78, 216, 0.55),
            transparent
          );
          animation: wave-flow-two 23s ease-in-out infinite alternate;
        }

        .aurora-wave-three {
          bottom: 0;
          left: 35%;
          height: 180px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(124, 58, 237, 0.58),
            rgba(59, 130, 246, 0.48),
            transparent
          );
          animation: wave-flow-one 25s ease-in-out infinite alternate-reverse;
        }

        .aurora-network {
          opacity: 0.52;
          animation: network-glow 8s ease-in-out infinite alternate;
        }

        /* Original particles */
        .aurora-particle {
          position: absolute;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #c4b5fd;
          box-shadow: 0 0 12px 3px rgba(139, 92, 246, 0.85);
          animation: particle-pulse 4s ease-in-out infinite;
        }

        .particle-one { top: 14%; left: 17%; }
        .particle-two { top: 25%; left: 42%; animation-delay: 1s; }
        .particle-three { top: 19%; right: 19%; animation-delay: 2s; }
        .particle-four { top: 51%; left: 8%; animation-delay: 0.5s; }
        .particle-five { top: 65%; right: 15%; animation-delay: 1.5s; }
        .particle-six { bottom: 19%; left: 35%; animation-delay: 2.5s; }
        .particle-seven { bottom: 12%; right: 31%; animation-delay: 1.2s; }
        .particle-eight { top: 42%; right: 42%; animation-delay: 3s; }

        /* Additional particles */
        .particle-nine {
          width: 4px;
          height: 4px;
          top: 32%;
          left: 28%;
          animation-delay: 0.8s;
        }

        .particle-ten {
          width: 2px;
          height: 2px;
          top: 9%;
          right: 35%;
          animation-delay: 1.4s;
        }

        .particle-eleven {
          width: 4px;
          height: 4px;
          top: 76%;
          left: 17%;
          animation-delay: 2.1s;
        }

        .particle-twelve {
          top: 58%;
          right: 37%;
          animation-delay: 2.8s;
        }

        .particle-thirteen {
          width: 2px;
          height: 2px;
          bottom: 9%;
          left: 56%;
          animation-delay: 1.7s;
        }

        .particle-fourteen {
          width: 4px;
          height: 4px;
          top: 37%;
          right: 8%;
          animation-delay: 0.4s;
        }

        .particle-fifteen {
          top: 83%;
          right: 11%;
          animation-delay: 2.3s;
        }

        .particle-sixteen {
          width: 2px;
          height: 2px;
          top: 8%;
          left: 65%;
          animation-delay: 3s;
        }

        /* Fine sparkle layer */
        .aurora-sparkles,
        .aurora-sparkles-secondary {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .aurora-sparkles {
          opacity: 0.8;
          background-image:
            radial-gradient(2px 2px at 8% 18%, rgba(196,181,253,0.95), transparent),
            radial-gradient(2px 2px at 19% 38%, rgba(147,197,253,0.9), transparent),
            radial-gradient(3px 3px at 28% 12%, rgba(167,139,250,0.95), transparent),
            radial-gradient(2px 2px at 39% 29%, rgba(255,255,255,0.8), transparent),
            radial-gradient(2px 2px at 52% 15%, rgba(196,181,253,0.9), transparent),
            radial-gradient(3px 3px at 67% 24%, rgba(129,140,248,0.9), transparent),
            radial-gradient(2px 2px at 79% 13%, rgba(255,255,255,0.85), transparent),
            radial-gradient(2px 2px at 91% 35%, rgba(167,139,250,0.95), transparent),
            radial-gradient(2px 2px at 12% 68%, rgba(129,140,248,0.9), transparent),
            radial-gradient(3px 3px at 31% 78%, rgba(196,181,253,0.9), transparent),
            radial-gradient(2px 2px at 48% 65%, rgba(255,255,255,0.8), transparent),
            radial-gradient(2px 2px at 62% 85%, rgba(167,139,250,0.9), transparent),
            radial-gradient(3px 3px at 76% 72%, rgba(129,140,248,0.9), transparent),
            radial-gradient(2px 2px at 89% 89%, rgba(196,181,253,0.9), transparent);
          animation: sparkle-drift 12s ease-in-out infinite alternate;
        }

        .aurora-sparkles-secondary {
          opacity: 0.45;
          background-image:
            radial-gradient(1px 1px at 15% 25%, white, transparent),
            radial-gradient(1px 1px at 35% 55%, white, transparent),
            radial-gradient(1px 1px at 58% 38%, white, transparent),
            radial-gradient(1px 1px at 73% 18%, white, transparent),
            radial-gradient(1px 1px at 94% 58%, white, transparent),
            radial-gradient(1px 1px at 24% 88%, white, transparent),
            radial-gradient(1px 1px at 83% 81%, white, transparent);
          animation: sparkle-twinkle 5s ease-in-out infinite alternate;
        }

        /* Star particles */
        .aurora-star {
          position: absolute;
          z-index: 1;
          color: #c4b5fd;
          font-size: 13px;
          text-shadow: 0 0 12px rgba(167,139,250,0.95);
          animation: star-twinkle 4s ease-in-out infinite;
        }

        .star-one { top: 13%; left: 30%; }
        .star-two { top: 31%; left: 75%; animation-delay: 1s; }
        .star-three { top: 58%; left: 13%; animation-delay: 2s; }
        .star-four { top: 73%; left: 48%; animation-delay: 0.7s; }
        .star-five { top: 21%; right: 8%; animation-delay: 1.5s; }
        .star-six { bottom: 16%; right: 18%; animation-delay: 2.5s; }
        .star-seven { top: 44%; left: 55%; animation-delay: 1.8s; }
        .star-eight { bottom: 28%; left: 8%; animation-delay: 0.4s; }

        /* Orb */
        .aurora-orb {
          position: absolute;
          width: 90px;
          height: 90px;
          right: 8%;
          bottom: 7%;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #8b5cf6, #342078 65%, #11152e);
          box-shadow: 0 0 55px rgba(124, 92, 255, 0.3);
          opacity: 0.55;
          animation: orb-float 12s ease-in-out infinite;
        }

        /* Noise texture */
        .aurora-noise {
          position: absolute;
          inset: 0;
          opacity: 0.12;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.22'/%3E%3C/svg%3E");
          pointer-events: none;
        }

        /* Glass effects */
        .preview-glass {
          background: linear-gradient(
            145deg,
            rgba(21, 23, 42, 0.88),
            rgba(12, 14, 26, 0.82)
          );
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          box-shadow:
            0 25px 80px rgba(0, 0, 0, 0.38),
            inset 0 1px 0 rgba(255, 255, 255, 0.05);
        }

        .nav-glass {
          background: rgba(9, 10, 20, 0.58);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
        }

        .section-glass-card {
          background: linear-gradient(
            145deg,
            rgba(21, 23, 42, 0.78),
            rgba(14, 16, 29, 0.72)
          );
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
        }

        /* Entrance animations */
        .hero-copy-enter {
          animation: hero-enter 0.9s ease-out both;
        }

        .hero-preview-enter {
          animation: preview-enter 1.1s 0.15s ease-out both;
        }

        .evidence-float {
          animation: badge-float 6s ease-in-out infinite;
        }

        /* Keyframes */
        @keyframes glow-drift-one {
          from { transform: translate3d(-25px, -15px, 0) scale(1); }
          to { transform: translate3d(70px, 45px, 0) scale(1.2); }
        }

        @keyframes glow-drift-two {
          from { transform: translate3d(25px, 20px, 0) scale(1); }
          to { transform: translate3d(-65px, -35px, 0) scale(1.18); }
        }

        @keyframes wave-flow-one {
          from { transform: translate3d(-5%, 0, 0) rotate(-18deg) scaleY(0.9); }
          to { transform: translate3d(9%, 25px, 0) rotate(-12deg) scaleY(1.2); }
        }

        @keyframes wave-flow-two {
          from { transform: translate3d(5%, 10px, 0) rotate(-14deg) scaleY(1); }
          to { transform: translate3d(-8%, -20px, 0) rotate(-22deg) scaleY(1.25); }
        }

        @keyframes particle-pulse {
          0%, 100% {
            opacity: 0.3;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.8);
          }
        }

        @keyframes sparkle-drift {
          from {
            transform: translateY(0);
            opacity: 0.45;
          }
          to {
            transform: translateY(-12px);
            opacity: 0.95;
          }
        }

        @keyframes sparkle-twinkle {
          from { opacity: 0.2; }
          to { opacity: 0.75; }
        }

        @keyframes star-twinkle {
          0%, 100% {
            opacity: 0.3;
            transform: scale(0.8) rotate(0deg);
          }
          50% {
            opacity: 1;
            transform: scale(1.35) rotate(25deg);
          }
        }

        @keyframes network-glow {
          from { opacity: 0.3; }
          to { opacity: 0.65; }
        }

        @keyframes orb-float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-22px) rotate(12deg);
          }
        }

        @keyframes hero-enter {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes preview-enter {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes badge-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }

        /* Mobile adjustments */
        @media (max-width: 640px) {
          .aurora-wave {
            width: 120%;
            filter: blur(65px);
          }

          .aurora-network {
            opacity: 0.25;
          }

          .aurora-star {
            font-size: 10px;
          }

          .aurora-orb {
            width: 60px;
            height: 60px;
          }
        }

        /* Accessibility */
        @media (prefers-reduced-motion: reduce) {
          .aurora-glow,
          .aurora-wave,
          .aurora-particle,
          .aurora-orb,
          .aurora-sparkles,
          .aurora-sparkles-secondary,
          .aurora-star,
          .aurora-network,
          .hero-copy-enter,
          .hero-preview-enter,
          .evidence-float {
            animation: none !important;
          }
        }
      `}</style>

      {/* Animated background */}
      <AuroraBackground />

      {/* Navigation */}
      <header className="nav-glass relative z-20 border-b border-white/[0.08]">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">

          <Link to="/" className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-violet-500/90 to-indigo-600/90 text-white shadow-lg shadow-violet-600/30">
              <Sparkles size={20} />
            </div>

            <div className="min-w-0">
              <p className="text-base font-extrabold tracking-tight text-white">
                BriefReady
              </p>

              <p className="hidden text-[10px] text-slate-400 sm:block">
                Zero-assumption client project scoping
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-9 md:flex">
            {[
              ['Features', '#features'],
              ['Workflow', '#workflow'],
              ['Benefits', '#benefits']
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="text-xs font-medium text-slate-400 transition hover:text-white"
              >
                {label}
              </a>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!isAuthenticated && (
              <Link
                to="/signin"
                className="rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 backdrop-blur-xl transition hover:border-violet-400/50 hover:bg-white/[0.08] hover:text-white sm:px-5"
              >
                Sign In
              </Link>
            )}

            <Link
              to={primaryCtaTo}
              className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-gradient-to-r from-[#7C5CFF] to-[#6246DB] px-3.5 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-600/30 transition hover:-translate-y-0.5 hover:shadow-violet-500/40 sm:px-5"
            >
              <span className="hidden sm:inline">
                {primaryCtaLabel}
              </span>

              <span className="sm:hidden">
                {isAuthenticated ? 'Dashboard' : 'Get Started'}
              </span>

              <ArrowRight size={14} />
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10">

        {/* Hero */}
        <section className="relative mx-auto flex min-h-[calc(100svh-73px)] max-w-[1440px] items-center px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-16">

          <div className="pointer-events-none absolute left-[10%] top-[15%] -z-10 h-72 w-72 rounded-full bg-violet-600/10 blur-[100px]" />

          <div className="pointer-events-none absolute bottom-[5%] right-[12%] -z-10 h-72 w-72 rounded-full bg-blue-600/10 blur-[100px]" />

          <div className="grid w-full grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-10">

            {/* Hero copy */}
            <div className="hero-copy-enter lg:col-span-6">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/[0.12] px-4 py-2 shadow-lg shadow-violet-900/10 backdrop-blur-xl">
                <Sparkles size={14} className="text-violet-300" />

                <span className="text-[10px] font-semibold tracking-wide text-violet-100 sm:text-xs">
                  Built for Freelancers &amp; Small Product Teams
                </span>
              </div>

              <h1 className="max-w-2xl text-[2.65rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-white sm:text-6xl lg:text-[4.1rem]">
                Turn vague client
                <br />
                requests into
                <br />

                <span className="bg-gradient-to-r from-[#C4B5FD] via-[#9A87FF] to-[#60A5FA] bg-clip-text text-transparent">
                  confirmed project
                  <br />
                  briefs.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">
                Stop guessing what your clients mean. BriefReady breaks down
                messy requests into confirmed requirements, unclear details,
                and missing information — without inventing a single
                requirement.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to={primaryCtaTo}
                  className="inline-flex items-center gap-2 rounded-xl border border-violet-300/20 bg-gradient-to-r from-[#7C5CFF] to-[#6850E8] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-violet-600/30 transition duration-300 hover:-translate-y-1 hover:shadow-violet-500/40"
                >
                  {primaryCtaLabel}
                  <ArrowRight size={16} />
                </Link>

                {!isAuthenticated && (
                  <Link
                    to="/signin"
                    className="rounded-xl border border-white/15 bg-white/[0.045] px-6 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-white/[0.08] hover:text-white"
                  >
                    Sign In
                  </Link>
                )}
              </div>

              {/* Trust indicators */}
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6">
                {[
                  'Exact evidence quotes',
                  'Deterministic rule engine',
                  'Isolated workspace storage'
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <Check
                      size={14}
                      strokeWidth={3}
                      className="shrink-0 text-emerald-400"
                    />

                    <span className="text-[11px] font-medium text-slate-300">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Product preview */}
            <div className="lg:col-span-6">
              <LandingPreview />
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="relative scroll-mt-20 border-t border-white/[0.08] bg-[#0D0E17]/65 py-20 backdrop-blur-sm sm:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <SectionHeading
              eyebrow="Core Capabilities"
              title="Every vague email becomes an auditable scope."
              description="A structured workspace built around clarity, evidence, and strict scoping discipline."
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="section-glass-card group rounded-2xl border border-white/[0.09] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/35 hover:shadow-xl hover:shadow-violet-950/20"
                  >
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/15 text-violet-300 transition group-hover:bg-violet-500/25">
                      <Icon size={19} />
                    </div>

                    <h3 className="text-sm font-bold text-white">
                      {feature.title}
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section
          id="workflow"
          className="relative scroll-mt-20 border-t border-white/[0.08] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <SectionHeading
              eyebrow="How It Works"
              title="Three steps from inquiry to kickoff clarity."
              description="From the first client message to an organised project brief, every step stays connected."
            />

            <div className="grid gap-5 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.step}
                    className="section-glass-card relative overflow-hidden rounded-2xl border border-white/[0.09] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/30 sm:p-7"
                  >
                    <div className="relative z-10 mb-8 flex items-center justify-between">
                      <span className="font-mono text-xs font-bold tracking-widest text-violet-300">
                        STEP {item.step}
                      </span>

                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/15 text-violet-300">
                        <Icon size={18} />
                      </div>
                    </div>

                    <div className="relative z-10">
                      <h3 className="text-base font-bold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-xs leading-6 text-slate-400">
                        {item.detail}
                      </p>
                    </div>

                    <div className="absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-violet-500/[0.10] blur-3xl" />
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section
          id="benefits"
          className="relative scroll-mt-20 border-t border-white/[0.08] bg-[#0D0E17]/65 py-20 backdrop-blur-sm sm:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <SectionHeading
              eyebrow="Why BriefReady"
              title="Clarity before commitment."
              description="Make better project decisions by knowing exactly what your client has and has not confirmed."
            />

            <div className="grid gap-5 md:grid-cols-3">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <div
                    key={benefit.title}
                    className="section-glass-card rounded-2xl border border-white/[0.09] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/30"
                  >
                    <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/15 text-violet-300">
                      <Icon size={19} />
                    </div>

                    <h3 className="text-sm font-bold text-white">
                      {benefit.title}
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-slate-400">
                      {benefit.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Final CTA */}
            <div className="relative mt-16 overflow-hidden rounded-2xl border border-violet-400/25 bg-gradient-to-br from-[#211943]/90 via-[#11131E]/90 to-[#142044]/90 p-8 shadow-2xl shadow-violet-950/20 backdrop-blur-2xl sm:p-10">
              <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-violet-600/20 blur-[90px]" />

              <div className="absolute -bottom-28 left-1/3 h-60 w-60 rounded-full bg-blue-600/15 blur-[90px]" />

              <div className="relative flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <div className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-violet-300">
                    <Sparkles size={13} />
                    Start with clarity
                  </div>

                  <h3 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Ready to stop scoping projects on guesswork?
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    Analyse client requests, clarify missing details, and keep
                    every project brief organised in one workspace.
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-3">
                  {!isAuthenticated && (
                    <Link
                      to="/signin"
                      className="rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-xs font-bold text-slate-200 backdrop-blur-xl transition hover:border-violet-400/40 hover:text-white"
                    >
                      Sign In
                    </Link>
                  )}

                  <Link
                    to={primaryCtaTo}
                    className="inline-flex items-center gap-2 rounded-xl border border-violet-300/20 bg-gradient-to-r from-[#7C5CFF] to-[#6246DB] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-violet-600/25 transition hover:-translate-y-0.5 hover:shadow-violet-500/40"
                  >
                    {primaryCtaLabel}
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#080912]/85 py-7 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-5 text-center sm:flex-row sm:px-8 sm:text-left lg:px-12">
          <Link to="/" className="flex items-center gap-2">
            <Sparkles size={15} className="text-violet-400" />
            <span className="text-xs font-bold text-white">
              BriefReady
            </span>
          </Link>

          <p className="text-[10px] text-slate-500">
            Built for transparent, evidence-based client scoping.
          </p>

          <p className="text-[10px] text-slate-500">
            © {new Date().getFullYear()} BriefReady
          </p>
        </div>
      </footer>
    </div>
  );
}
