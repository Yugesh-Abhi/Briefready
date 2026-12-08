/**
 * Curated lexicon of vague, subjective, or unbounded terms commonly found in client requests.
 * Each entry provides a category, why it creates delivery risk, and what needs clarification.
 */
export const VAGUE_TERM_DEFINITIONS = [
  // Timeline & urgency
  {
    term: 'asap',
    category: 'Timeline',
    reason: '"ASAP" is subjective and does not specify an actionable launch date or milestone.',
    clarification: 'Ask for an exact target launch date and any hard external deadlines.'
  },
  {
    term: 'soonest',
    category: 'Timeline',
    reason: '"Soonest" gives no concrete date or turnaround expectation.',
    clarification: 'Confirm the earliest acceptable delivery date and review turnaround times.'
  },
  {
    term: 'as soon as possible',
    category: 'Timeline',
    reason: 'Does not define a calendar date, phase schedule, or urgency driver.',
    clarification: 'Request a concrete target date and milestone schedule.'
  },
  {
    term: 'soon',
    category: 'Timeline',
    reason: '"Soon" can mean days to one person and months to another.',
    clarification: 'Establish a specific target week or calendar date.'
  },
  {
    term: 'urgent',
    category: 'Timeline',
    reason: '"Urgent" signals priority without specifying the actual deadline or scope trade-offs.',
    clarification: 'Clarify the exact deadline and whether phased delivery is acceptable.'
  },
  {
    term: 'urgently',
    category: 'Timeline',
    reason: 'Indicates rush without defining a concrete due date.',
    clarification: 'Ask for the exact required delivery date.'
  },
  {
    term: 'quickly',
    category: 'Timeline',
    reason: '"Quickly" is relative and cannot be used for sprint or milestone planning.',
    clarification: 'Confirm the expected timeline in weeks or exact dates.'
  },
  {
    term: 'in a few weeks',
    category: 'Timeline',
    reason: '"A few weeks" is an imprecise range rather than a confirmed schedule.',
    clarification: 'Confirm the exact number of weeks and start date.'
  },
  {
    term: 'in a couple of weeks',
    category: 'Timeline',
    reason: 'Ambiguous timeframe depending on when kickoff and asset handoff occur.',
    clarification: 'Pin down a kickoff date and target launch date.'
  },
  {
    term: 'flexible',
    category: 'Timeline',
    reason: '"Flexible" avoids committing to start/end dates or review SLAs.',
    clarification: 'Define an estimated target window and expected feedback turnaround.'
  },
  {
    term: 'no rush',
    category: 'Timeline',
    reason: 'Without a target window, projects often stall or lose priority.',
    clarification: 'Agree on a target completion window and check-in cadence.'
  },
  {
    term: 'fast turnaround',
    category: 'Timeline',
    reason: '"Fast turnaround" does not define a concrete due date or review SLA.',
    clarification: 'Confirm the exact target launch date and feedback turnaround time.'
  },
  {
    term: 'tight deadline',
    category: 'Timeline',
    reason: '"Tight deadline" indicates urgency without stating the exact cutoff date.',
    clarification: 'Request the exact required launch date and MVP priorities.'
  },
  {
    term: 'right away',
    category: 'Timeline',
    reason: '"Right away" signals immediate start expectations without defining delivery milestones.',
    clarification: 'Confirm kickoff date and target completion date.'
  },
  {
    term: 'immediately',
    category: 'Timeline',
    reason: '"Immediately" indicates urgency without an actionable milestone or launch date.',
    clarification: 'Confirm exact start date and required delivery date.'
  },
  {
    term: 'eventually',
    category: 'Timeline',
    reason: '"Eventually" leaves feature or launch timing completely open-ended.',
    clarification: 'Confirm whether this belongs in v1 or a future phase.'
  },

  // Aesthetic & Design subjectivity
  {
    term: 'modern',
    category: 'Design',
    reason: '"Modern" is subjective and could mean minimalist SaaS, editorial, bold typography, or motion-heavy.',
    clarification: 'Request 2–3 reference websites/apps and clarify what they like about each.'
  },
  {
    term: 'clean',
    category: 'Design',
    reason: '"Clean" does not specify layout density, whitespace, typography, or brand palette.',
    clarification: 'Gather visual benchmarks and existing brand guidelines.'
  },
  {
    term: 'sleek',
    category: 'Design',
    reason: '"Sleek" is an aesthetic adjective without measurable design criteria.',
    clarification: 'Ask for visual examples and whether custom illustrations/animations are expected.'
  },
  {
    term: 'minimalist',
    category: 'Design',
    reason: '"Minimalist" can conflict with content-heavy requirements unless defined.',
    clarification: 'Confirm content volume and reference layouts.'
  },
  {
    term: 'minimal',
    category: 'Design',
    reason: '"Minimal" may refer to visual style or minimal feature scope.',
    clarification: 'Clarify whether "minimal" refers to UI aesthetics, feature count, or both.'
  },
  {
    term: 'professional',
    category: 'Design',
    reason: '"Professional" varies widely across industries (e.g., fintech vs. creative studio).',
    clarification: 'Ask for competitor or inspiration examples in their industry.'
  },
  {
    term: 'nice',
    category: 'Design',
    reason: '"Nice" provides zero actionable visual or functional direction.',
    clarification: 'Ask for specific aesthetic preferences, brand assets, and examples.'
  },
  {
    term: 'fresh',
    category: 'Design',
    reason: '"Fresh" is subjective and does not specify what must change vs. stay.',
    clarification: 'Ask what feels outdated in the current experience, if one exists.'
  },
  {
    term: 'polished',
    category: 'Design',
    reason: '"Polished" leaves micro-interactions, custom graphics, and QA standards undefined.',
    clarification: 'Define expected level of custom design, animations, and browser QA.'
  },
  {
    term: 'premium',
    category: 'Design',
    reason: '"Premium" often implies custom photography, motion, or bespoke UI not reflected in basic budgets.',
    clarification: 'Clarify expectations for custom visuals, copywriting, and motion design.'
  },
  {
    term: 'eye-catching',
    category: 'Design',
    reason: 'Subjective visual goal with no defined brand constraints.',
    clarification: 'Ask for brand colours, fonts, and reference sites.'
  },
  {
    term: 'eye catching',
    category: 'Design',
    reason: 'Subjective visual goal with no defined brand constraints.',
    clarification: 'Ask for brand colours, fonts, and reference sites.'
  },
  {
    term: 'cutting-edge',
    category: 'Design',
    reason: '"Cutting-edge" is subjective and may imply heavy custom motion, 3D, or bespoke UI.',
    clarification: 'Ask for visual benchmarks and clarify budget for custom motion/graphics.'
  },
  {
    term: 'cutting edge',
    category: 'Design',
    reason: '"Cutting edge" does not specify concrete visual or technical expectations.',
    clarification: 'Request 2–3 reference sites showing the desired aesthetic.'
  },
  {
    term: 'visually appealing',
    category: 'Design',
    reason: '"Visually appealing" provides no concrete brand, layout, or typography direction.',
    clarification: 'Gather existing brand assets and reference websites.'
  },
  {
    term: 'wow factor',
    category: 'Design',
    reason: '"Wow factor" often signals unbudgeted animations or bespoke visual effects.',
    clarification: 'Clarify what specific visual interactions or examples create that impression.'
  },
  {
    term: 'user-friendly',
    category: 'Design & UX',
    reason: '"User-friendly" does not specify target user workflows, accessibility level, or UX pain points.',
    clarification: 'Identify the primary user journeys and accessibility requirements.'
  },
  {
    term: 'user friendly',
    category: 'Design & UX',
    reason: '"User friendly" does not specify user flows or usability benchmarks.',
    clarification: 'Confirm key user tasks and pain points to solve.'
  },
  {
    term: 'intuitive',
    category: 'Design & UX',
    reason: '"Intuitive" depends on who the user is and what domain knowledge they already have.',
    clarification: 'Define the target user persona and onboarding expectations.'
  },
  {
    term: 'engaging',
    category: 'Design & UX',
    reason: '"Engaging" could mean interactive tools, video, copywriting, or animations.',
    clarification: 'Ask how engagement will be measured and what interactive elements are wanted.'
  },
  {
    term: 'seamless',
    category: 'Technical & UX',
    reason: '"Seamless" hides integration complexity and edge-case handling.',
    clarification: 'List exact systems/APIs that must connect and expected data flows.'
  },

  // Scope & Feature ambiguity
  {
    term: 'simple',
    category: 'Scope',
    reason: '"Simple" often masks hidden complexity (auth, payments, CMS, edge cases) and underestimates effort.',
    clarification: 'Break down the exact screens, user actions, and integrations needed.'
  },
  {
    term: 'basic',
    category: 'Scope',
    reason: '"Basic" does not define which features are included vs. out of scope.',
    clarification: 'List must-have features for v1 versus future phases.'
  },
  {
    term: 'standard',
    category: 'Scope',
    reason: 'There is no universal "standard" feature set across clients.',
    clarification: 'Enumerate every expected page, feature, and administrative capability.'
  },
  {
    term: 'lightweight',
    category: 'Scope & Technical',
    reason: 'Unclear whether "lightweight" means low feature count, fast page load, or minimal backend.',
    clarification: 'Clarify functional scope and performance targets.'
  },
  {
    term: 'robust',
    category: 'Technical',
    reason: '"Robust" implies reliability, testing, or scale requirements that need explicit thresholds.',
    clarification: 'Confirm expected traffic, uptime, and error-handling requirements.'
  },
  {
    term: 'scalable',
    category: 'Technical',
    reason: '"Scalable" can range from 100 users to millions and impacts architecture decisions.',
    clarification: 'Ask for projected user/traffic volume over the next 12–24 months.'
  },
  {
    term: 'fast',
    category: 'Technical / Timeline',
    reason: '"Fast" can mean quick delivery or high runtime performance without concrete metrics.',
    clarification: 'Confirm whether this refers to delivery timeline or Core Web Vitals/latency targets.'
  },
  {
    term: 'a few',
    category: 'Scope',
    reason: '"A few" leaves exact page, screen, or item counts undefined.',
    clarification: 'Get an exact count and list of pages/screens/items.'
  },
  {
    term: 'a couple',
    category: 'Scope',
    reason: '"A couple" is an imprecise quantity when scoping pages or features.',
    clarification: 'Confirm the exact count and names of pages or items.'
  },
  {
    term: 'all the usual',
    category: 'Scope',
    reason: '"All the usual" assumes shared expectations about unstated features.',
    clarification: 'List every single expected page and feature explicitly.'
  },
  {
    term: 'nice to have',
    category: 'Scope',
    reason: '"Nice to have" leaves priority and v1 inclusion ambiguous.',
    clarification: 'Confirm whether this item is required for v1 or deferred to phase 2.'
  },
  {
    term: 'nice-to-have',
    category: 'Scope',
    reason: '"Nice-to-have" leaves priority and v1 inclusion ambiguous.',
    clarification: 'Confirm whether this item is required for v1 or deferred to phase 2.'
  },
  {
    term: 'several',
    category: 'Scope',
    reason: '"Several" is an unbounded quantity that directly impacts effort and pricing.',
    clarification: 'Confirm the exact list and count of items.'
  },
  {
    term: 'some',
    category: 'Scope',
    reason: '"Some" leaves scope boundaries open to expansion (scope creep).',
    clarification: 'Replace "some" with an explicit itemised list.'
  },
  {
    term: 'various',
    category: 'Scope',
    reason: '"Various" is uncountable and prevents accurate estimation.',
    clarification: 'Ask for every item to be listed explicitly.'
  },
  {
    term: 'etc.',
    category: 'Scope',
    reason: '"etc." implies unstated requirements that could substantially expand scope.',
    clarification: 'Ask the client to spell out every remaining requirement covered by "etc.".'
  },
  {
    term: 'and so on',
    category: 'Scope',
    reason: '"and so on" leaves additional deliverables or features unspecified.',
    clarification: 'Request a complete, bounded list of items.'
  },
  {
    term: 'and more',
    category: 'Scope',
    reason: '"and more" signals open-ended scope without boundaries.',
    clarification: 'Confirm every feature required for the initial release.'
  },
  {
    term: 'something like',
    category: 'Scope',
    reason: 'Referencing another product without specifying which features to replicate creates huge ambiguity.',
    clarification: 'Ask which exact capabilities from that reference are needed and which are not.'
  },
  {
    term: 'similar to',
    category: 'Scope',
    reason: 'Comparisons leave feature parity, branding, and technical complexity undefined.',
    clarification: 'Specify what aspects of the reference should be adopted vs. excluded.'
  },
  {
    term: 'kind of',
    category: 'Scope',
    reason: 'Hedging language indicates the requirement is not yet decided.',
    clarification: 'Confirm whether this requirement is mandatory or optional.'
  },
  {
    term: 'sort of',
    category: 'Scope',
    reason: 'Hedging phrasing shows the feature or direction is still unconfirmed.',
    clarification: 'Clarify exact functional expectations.'
  },
  {
    term: 'maybe',
    category: 'Scope',
    reason: '"Maybe" indicates an unconfirmed requirement that cannot be priced or scheduled yet.',
    clarification: 'Confirm if this is in-scope for v1 or deferred to phase 2.'
  },
  {
    term: 'probably',
    category: 'Scope',
    reason: 'Uncertain phrasing signals an unconfirmed assumption.',
    clarification: 'Verify whether this is a firm requirement.'
  },
  {
    term: 'possibly',
    category: 'Scope',
    reason: 'Conditional requirement that needs a yes/no decision before quoting.',
    clarification: 'Confirm if it should be included in the initial scope or quoted as an add-on.'
  },
  {
    term: 'around',
    category: 'Scope & Budget',
    reason: '"Around" introduces variance in budget, timeline, or quantity.',
    clarification: 'Establish an exact cap, range, or concrete figure.'
  },
  {
    term: 'roughly',
    category: 'Scope & Budget',
    reason: '"Roughly" indicates an estimate rather than a confirmed figure.',
    clarification: 'Confirm the firm constraint or acceptable tolerance.'
  },
  {
    term: 'approximately',
    category: 'Scope & Budget',
    reason: 'Approximate figures need confirmation before fixed-scope commitments.',
    clarification: 'Confirm exact numbers for scoping.'
  },

  // Budget & Commercials
  {
    term: 'affordable',
    category: 'Budget',
    reason: '"Affordable" has no numeric value and differs dramatically between clients.',
    clarification: 'Ask for a target budget range so scope can be aligned realistically.'
  },
  {
    term: 'budget-friendly',
    category: 'Budget',
    reason: 'Signals price sensitivity without stating an actual budget figure.',
    clarification: 'Request a specific budget range or ceiling.'
  },
  {
    term: 'budget friendly',
    category: 'Budget',
    reason: 'Signals cost constraints without specifying numbers.',
    clarification: 'Request a target budget range.'
  },
  {
    term: 'reasonable',
    category: 'Budget',
    reason: '"Reasonable" is subjective and gives no anchor for pricing or scope sizing.',
    clarification: 'Confirm an approved budget range.'
  },
  {
    term: 'low cost',
    category: 'Budget',
    reason: 'Does not specify a numeric cap or acceptable scope trade-offs.',
    clarification: 'Ask for the maximum budget available for phase 1.'
  },
  {
    term: 'cheap',
    category: 'Budget',
    reason: 'Indicates tight budget without defining a numeric limit or MVP compromises.',
    clarification: 'Clarify exact budget limit and minimum viable features.'
  },
  {
    term: 'tight budget',
    category: 'Budget',
    reason: '"Tight budget" signals strong cost constraints without providing an exact ceiling.',
    clarification: 'Ask for the maximum budget available so scope can be prioritised.'
  },
  {
    term: 'limited budget',
    category: 'Budget',
    reason: '"Limited budget" does not state a numeric cap for estimating viable scope.',
    clarification: 'Confirm an explicit budget range or phase 1 ceiling.'
  },
  {
    term: 'cost-effective',
    category: 'Budget',
    reason: '"Cost-effective" is relative and gives no concrete pricing boundary.',
    clarification: 'Ask for an approved budget range.'
  },
  {
    term: 'cost effective',
    category: 'Budget',
    reason: '"Cost effective" is relative and gives no concrete pricing boundary.',
    clarification: 'Ask for an approved budget range.'
  },
  {
    term: 'enterprise-grade',
    category: 'Technical',
    reason: '"Enterprise-grade" implies security, compliance, SLA, and scale requirements that are unspecified.',
    clarification: 'Clarify exact security, SSO, compliance, uptime, and concurrency requirements.'
  },
  {
    term: 'future-proof',
    category: 'Technical',
    reason: '"Future-proof" is abstract and can drive unnecessary architectural complexity.',
    clarification: 'Identify anticipated next-phase features and scale needs over the next 12 months.'
  },
  {
    term: 'future proof',
    category: 'Technical',
    reason: '"Future proof" is abstract without concrete roadmap milestones.',
    clarification: 'Identify anticipated phase 2 integrations or growth needs.'
  },

  // Quality & Technical catch-alls
  {
    term: 'high quality',
    category: 'Quality',
    reason: '"High quality" is an unmeasurable expectation unless tied to acceptance criteria.',
    clarification: 'Define concrete acceptance criteria (performance, accessibility, responsiveness, QA).'
  },
  {
    term: 'high-quality',
    category: 'Quality',
    reason: '"High-quality" lacks specific acceptance criteria.',
    clarification: 'Clarify measurable quality expectations.'
  },
  {
    term: 'seo-friendly',
    category: 'Technical',
    reason: '"SEO-friendly" could mean basic meta tags/sitemap or full technical SEO, schema, and copy optimization.',
    clarification: 'Clarify whether technical SEO setup only or ongoing SEO/content strategy is expected.'
  },
  {
    term: 'seo friendly',
    category: 'Technical',
    reason: 'Scope of SEO work (meta tags vs. keyword research/copy) is unspecified.',
    clarification: 'Define exact SEO deliverables included.'
  },
  {
    term: 'mobile-friendly',
    category: 'Technical',
    reason: 'Unspecified breakpoints, mobile-specific UX differences, or native app expectations.',
    clarification: 'Confirm responsive web breakpoints and devices to support.'
  },
  {
    term: 'mobile friendly',
    category: 'Technical',
    reason: 'Does not clarify responsive web support vs. dedicated mobile experiences.',
    clarification: 'Confirm target mobile browsers and responsive requirements.'
  },
  {
    term: 'optimized',
    category: 'Technical',
    reason: '"Optimized" could mean speed, SEO, conversion rate, or images.',
    clarification: 'Specify what is being optimised and target metrics.'
  }
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Finds all vague term occurrences in originalText with exact verbatim slices and character indices.
 * Longer terms take precedence if overlapping.
 */
export function detectVagueTerms(originalText) {
  if (!originalText || typeof originalText !== 'string') return [];

  // Sort longest first so multi-word phrases (e.g. "as soon as possible") match before "soon"
  const sortedDefs = [...VAGUE_TERM_DEFINITIONS].sort((a, b) => b.term.length - a.term.length);
  const rawMatches = [];

  for (const def of sortedDefs) {
    const escaped = escapeRegex(def.term);
    // Use lookaround boundaries so terms ending in "." like "etc." still match accurately
    const pattern = new RegExp(`(?<![A-Za-z0-9_])${escaped}(?![A-Za-z0-9_])`, 'gi');
    let match;
    while ((match = pattern.exec(originalText)) !== null) {
      rawMatches.push({
        term: def.term,
        matchedText: originalText.slice(match.index, match.index + match[0].length),
        startIndex: match.index,
        endIndex: match.index + match[0].length,
        category: def.category,
        reason: def.reason,
        clarification: def.clarification
      });
    }
  }

  // Filter out overlapping matches (prefer longer span, then earlier startIndex)
  rawMatches.sort((a, b) => {
    if (a.startIndex !== b.startIndex) return a.startIndex - b.startIndex;
    return (b.endIndex - b.startIndex) - (a.endIndex - a.startIndex);
  });

  const nonOverlapping = [];
  let lastEnd = -1;
  for (const m of rawMatches) {
    if (m.startIndex >= lastEnd) {
      nonOverlapping.push(m);
      lastEnd = m.endIndex;
    }
  }

  return nonOverlapping;
}
