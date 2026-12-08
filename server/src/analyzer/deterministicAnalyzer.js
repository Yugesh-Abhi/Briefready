import { detectVagueTerms } from './vagueTerms.js';
import {
  buildClientQuestions,
  buildDeliverablesChecklist,
  buildProjectBrief,
  DIMENSION_LABELS,
  filterGroundedPhrases
} from './briefBuilder.js';

/**
 * Splits text into sentence/line segments while preserving exact character offsets
 * so every supportingPhrase is guaranteed to be a verbatim slice of originalText.
 * Avoids splitting inside dotted tokens such as "Next.js", "Node.js", decimals, or URLs.
 */
function segmentText(originalText) {
  const segments = [];
  const len = originalText.length;
  let segStart = 0;

  const pushSlice = (rawStart, rawEnd) => {
    const raw = originalText.slice(rawStart, rawEnd);
    const trimmed = raw.trim();
    if (!trimmed) return;
    const leadingSpaces = raw.indexOf(trimmed);
    const startIndex = rawStart + leadingSpaces;
    const endIndex = startIndex + trimmed.length;
    segments.push({
      text: originalText.slice(startIndex, endIndex),
      startIndex,
      endIndex
    });
  };

  for (let i = 0; i < len; i++) {
    const ch = originalText[i];
    if (ch === '\n' || ch === '\r') {
      pushSlice(segStart, i);
      segStart = i + 1;
      continue;
    }

    if (ch === '.' || ch === '!' || ch === '?') {
      const next = originalText[i + 1];
      const isEndOrSpace = next === undefined || /\s/.test(next);
      if (!isEndOrSpace) continue;

      const prefix = originalText.slice(Math.max(0, i - 4), i + 1).toLowerCase();
      if (prefix.endsWith('etc.') && next && /\s/.test(next)) {
        const afterSpaces = originalText.slice(i + 1).match(/^\s*([a-z])/);
        if (afterSpaces) continue;
      }

      let endPos = i + 1;
      while (
        endPos < len &&
        (originalText[endPos] === '.' || originalText[endPos] === '!' || originalText[endPos] === '?')
      ) {
        endPos++;
      }
      pushSlice(segStart, endPos);
      segStart = endPos;
      i = endPos - 1;
    }
  }

  if (segStart < len) {
    pushSlice(segStart, len);
  }

  return segments;
}

const KNOWN_PLATFORMS_TECH = [
  'Webflow', 'WordPress', 'Shopify', 'WooCommerce', 'Next.js', 'NextJS', 'React', 'Vue',
  'Angular', 'Svelte', 'Tailwind CSS', 'Tailwind', 'Node.js', 'Express', 'Python', 'Django',
  'FastAPI', 'Flask', 'Ruby on Rails', 'Laravel', 'PHP', 'PostgreSQL', 'MySQL', 'MongoDB',
  'Supabase', 'Firebase', 'AWS', 'Vercel', 'Netlify', 'Cloudflare', 'Stripe', 'PayPal',
  'HubSpot', 'Salesforce', 'Mailchimp', 'Zapier', 'Figma', 'Framer', 'Wix', 'Squarespace',
  'iOS', 'Android', 'React Native', 'Flutter', 'REST API', 'GraphQL', 'OAuth', 'SSO',
  'Google Analytics', 'TypeScript', 'JavaScript', 'HTML', 'CSS'
];

const PROJECT_TYPE_PATTERNS = [
  { regex: /\be-?commerce (?:store|website|site|platform)\b/i, label: 'E-commerce store' },
  { regex: /\bmarketing (?:website|site)\b/i, label: 'Marketing website' },
  { regex: /\bportfolio (?:website|site)\b/i, label: 'Portfolio website' },
  { regex: /\bweb ?app(?:lication)?\b/i, label: 'Web application' },
  { regex: /\bmobile app(?:lication)?\b/i, label: 'Mobile application' },
  { regex: /\blanding page\b/i, label: 'Landing page' },
  { regex: /\bclient portal\b/i, label: 'Client portal' },
  { regex: /\bbooking portal\b/i, label: 'Booking portal' },
  { regex: /\bwebsite\b/i, label: 'Website' },
  { regex: /\bplatform\b/i, label: 'Platform' },
  { regex: /\bportal\b/i, label: 'Portal' },
  { regex: /\bstore\b|\bshop\b/i, label: 'Online store' },
  { regex: /\bSaaS\b/i, label: 'SaaS product' },
  { regex: /\bsite\b/i, label: 'Website' },
  { regex: /\bapp(?:lication)?\b/i, label: 'Application' }
];

const BUSINESS_CONTEXT_PATTERNS = [
  /\bfor\s+(?:my|our|a|an|the)\s+([A-Za-z0-9&' -]{3,50}?)(?=\s+(?:with|that|which|using|built|in|on|asap|to\s+[a-z]+|and\s+(?:a|an|we|it|our|need|want))\b|[.,!?]|$)/i,
  /\b(?:we run|we are|we're|i run|i own|i have|i'm|i am)\s+(?:a|an)\s+([A-Za-z0-9&' -]{3,45}?)(?=\s+(?:and|that|which|looking|needing|wanting|with|based|in)\b|[.,!?]|$)/i,
  /\b(?:my|our)\s+([A-Za-z0-9&' -]{3,40}?)\s+(?:needs|wants|requires|is looking)\b/i
];

const NON_BUSINESS_NOUNS = new Set([
  'website', 'site', 'web app', 'web application', 'mobile app', 'app', 'application',
  'landing page', 'platform', 'portal', 'dashboard', 'freelancer', 'developer', 'designer',
  'team', 'project', 'v1', 'mvp', 'client', 'start', 'launch'
]);

const CONCRETE_DELIVERABLE_PATTERNS = [
  { regex: /\b(\d+[-\s]?pages?)\b/i, label: (m) => `${m[1]} website/layout`, isPageCount: true },
  { regex: /\bproduct pages?\b/i, label: (m) => (/s$/i.test(m[0]) ? 'Product pages' : 'Product page') },
  { regex: /\bmenu page\b/i, label: () => 'Menu page' },
  { regex: /\bservices? page\b/i, label: () => 'Services page' },
  { regex: /\bteam page\b/i, label: () => 'Team page' },
  { regex: /\bcontact section\b/i, label: () => 'Contact section' },
  { regex: /\bcontact page\b/i, label: () => 'Contact page' },
  { regex: /\bcontact form\b/i, label: () => 'Contact form' },
  { regex: /\babout(?: us)? page\b/i, label: () => 'About page' },
  { regex: /\babout(?: us)? section\b/i, label: () => 'About section' },
  { regex: /\bpricing page\b/i, label: () => 'Pricing page' },
  { regex: /\bpricing (?:table|section)\b/i, label: () => 'Pricing section' },
  { regex: /\bhome ?page\b/i, label: () => 'Homepage' },
  { regex: /\bhero section\b/i, label: () => 'Hero section' },
  { regex: /\bfaq (?:page|section)\b/i, label: () => 'FAQ section' },
  { regex: /\btestimonials? section\b/i, label: () => 'Testimonials section' },
  { regex: /\bcase stud(?:y|ies)\b/i, label: () => 'Case studies' },
  { regex: /\bportfolio\b/i, label: () => 'Portfolio section' },
  { regex: /\b(?:media )?gallery\b/i, label: () => 'Media gallery' },
  { regex: /\blanding page\b/i, label: () => 'Landing page', isPageCount: true },
  { regex: /\be-?commerce\b/i, label: () => 'E-commerce functionality' },
  { regex: /\badmin (?:dashboard|panel|portal)\b/i, label: () => 'Admin dashboard' },
  { regex: /\bclient portal\b/i, label: () => 'Client portal' },
  { regex: /\bdashboard\b/i, label: () => 'Dashboard interface' },
  { regex: /\b(?:appointment )?booking (?:system|flow|form|calendar|portal)\b/i, label: () => 'Booking system' },
  { regex: /\bpatient intake forms?\b/i, label: () => 'Patient intake forms' },
  { regex: /\bintake forms?\b/i, label: () => 'Intake forms' },
  { regex: /\bcheckout (?:flow|page|process)\b/i, label: () => 'Checkout flow' },
  { regex: /\bshopping cart\b/i, label: () => 'Shopping cart' },
  { regex: /\b(?:online payments?|payment gateway|payments?|subscription billing)\b/i, label: () => 'Payment integration' },
  {
    regex: /\buser authentication\b|\blogin\s*(?:and|\/|&)\s*signup\b|\bsign[- ]?up flow\b|\buser login\b/i,
    label: () => 'User authentication'
  },
  { regex: /\b(?:user profiles?|customer accounts?|member area)\b/i, label: () => 'User profiles & accounts' },
  { regex: /\b(?:search bar|search functionality)\b/i, label: () => 'Search functionality' },
  { regex: /\b(?:product filters?|filtering)\b/i, label: () => 'Filtering & sorting' },
  { regex: /\banalytics\b/i, label: () => 'Analytics tracking' },
  { regex: /\b(?:email|push) notifications?\b/i, label: () => 'Notifications' },
  { regex: /\blive chat\b/i, label: () => 'Live chat' },
  { regex: /\b(?:multilingual|multi-language)\b/i, label: () => 'Multi-language support' },
  { regex: /\bnewsletter (?:signup|form|integration)\b/i, label: () => 'Newsletter signup' },
  { regex: /\bblog\b/i, label: () => 'Blog section' },
  { regex: /\bCMS\b/i, label: () => 'CMS integration' },
  { regex: /\bdesign system\b/i, label: () => 'Design system' },
  { regex: /\blogo\b/i, label: () => 'Logo design' },
  { regex: /\bwireframes?\b/i, label: () => 'Wireframes' },
  { regex: /\bprototype\b/i, label: () => 'Interactive prototype' },
  { regex: /\bAPI integration\b/i, label: () => 'API integration' }
];

const EXPLICIT_PAGE_LIST_REGEX =
  /\b(?:pages?|screens?|sections?)\s*(?:include|:|-)\s*([A-Za-z][a-zA-Z0-9 ]*(?:\s*,\s*[A-Za-z][a-zA-Z0-9 ]*)*(?:\s*(?:,|and)\s*[A-Za-z][a-zA-Z0-9 ]*)+)/i;

const CURRENCY_BUDGET_RANGE_REGEX =
  /(?:between\s+)?([\$\£\€]\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?[kKmM])?(?:\s?(?:USD|EUR|GBP|CAD|AUD|INR))?)\s*(?:-|to|and)\s*([\$\£\€]\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?[kKmM])?(?:\s?(?:USD|EUR|GBP|CAD|AUD|INR))?)/gi;

const CURRENCY_BUDGET_REGEX =
  /(?:[\$\£\€]\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?[kKmM])?(?:\s?(?:USD|EUR|GBP|CAD|AUD|INR))?|\b\d[\d,]*(?:\.\d{1,2})?\s?(?:USD|EUR|GBP|CAD|AUD|INR)\b)/gi;

const APPROX_BUDGET_WORDS =
  /\b(?:around|roughly|approximately|about|maybe|up to|max|budget-friendly|affordable|cheap|reasonable|negotiable|tbd|depends|tight budget|limited budget|cost-effective|cost effective)\b/i;

const CONCRETE_DATE_REGEX =
  /\b(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}|Q[1-4]\s+\d{4}|\d+\s+(?:days?|weeks?|months?))\b/gi;
const VAGUE_TIMELINE_REGEX =
  /\b(?:asap|soon|soonest|as soon as possible|quickly|urgent|urgently|fast|fast turnaround|tight deadline|right away|immediately|eventually|flexible|no rush|few weeks|couple of weeks|whenever|deadline|timeline|launch|by)\b/i;

const GOAL_KEYWORDS_REGEX =
  /\b(?:goal|objective|purpose|aim(?:ing)? to|in order to|increase|boost|reduce|improve|convert|conversions|generate leads|signups|revenue|retention|automate|streamline|replace)\b/i;
const AUDIENCE_REGEX =
  /\b(?:target audience|target users?|customers?|clients?|visitors?|patients?|students?|founders?|buyers?|managers?|teams?|B2B|B2C|enterprise|small business(?:es)?|startups?|consumers?)\b/i;
const CONTENT_ASSETS_REGEX =
  /\b(?:copy|copywriting|content|images?|photos?|photography|videos?|brand guidelines?|style guide|brand book|assets?|figma|sketch|wireframes?|illustrations?|text is ready|we have|we will provide)\b/i;
const STAKEHOLDER_REGEX =
  /\b(?:stakeholder|decision maker|approve|approval|sign-?off|feedback|maintenance|support|hosting|domain|owner|CEO|founder|marketing team|product manager|CTO)\b/i;
const DESIGN_MENTION_REGEX =
  /\b(?:design|redesign|look|feel|aesthetic|style|theme|dark mode|light mode|branding|brand|typography|palette|colors?|colours?|UI|UX|layout|visual)\b/i;
const BUDGET_MENTION_REGEX =
  /\b(?:budget|cost|price|pricing|quote|estimate|rate|retainer|fixed price|hourly|payment|spend|invest)\b/i;

const NEGATION_CLAUSE_REGEX =
  /\b(?:no|not|don't need|do not need|doesn't need|does not need|without|exclude|excluding|skip|no need for|not looking for|not required)\b/i;
const CONDITIONAL_CLAUSE_REGEX =
  /\b(?:maybe|possibly|might|eventually|later|in phase 2|phase 2|if budget allows|nice to have|nice-to-have|optional|down the road)\b/i;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getSegmentVagueTerms(segment, allVagueTerms) {
  return allVagueTerms.filter(
    (v) => v.startIndex >= segment.startIndex && v.endIndex <= segment.endIndex
  );
}

/**
 * Extracts the immediate local clause surrounding a regex match inside segText
 * so negation ("do not need a blog") or conditionality ("maybe payments later")
 * only affects that clause and not unrelated clauses in the same sentence.
 */
function getLocalClause(segText, matchStart, matchEnd) {
  let clauseStart = 0;
  for (let i = matchStart - 1; i >= 0; i--) {
    const ch = segText[i];
    if (ch === ',' || ch === ';') {
      clauseStart = i + 1;
      break;
    }
  }
  const before = segText.slice(clauseStart, matchStart);
  const andBoundary = before.match(/^.*\b(?:and|but)\b\s+(?=(?:maybe|possibly|might|no|not|without|don't|do not))/i);
  if (andBoundary) {
    clauseStart += andBoundary[0].length;
  }

  let clauseEnd = segText.length;
  for (let i = matchEnd; i < segText.length; i++) {
    const ch = segText[i];
    if (ch === ',' || ch === ';' || ch === '.' || ch === '!' || ch === '?') {
      clauseEnd = i;
      break;
    }
  }

  const clause = segText.slice(clauseStart, clauseEnd).trim();
  const prefixBeforeMatch = segText.slice(clauseStart, matchStart);
  const suffixAfterMatch = segText.slice(matchEnd, clauseEnd);
  return { clause, prefixBeforeMatch, suffixAfterMatch };
}

/**
 * Extracts budget mentions while treating ranges ("$3,000 - $4,500") as a single mention.
 */
function extractBudgetMentions(segments) {
  const mentions = [];
  for (const seg of segments) {
    const rangeSpans = [];
    for (const rm of seg.text.matchAll(CURRENCY_BUDGET_RANGE_REGEX)) {
      rangeSpans.push([rm.index, rm.index + rm[0].length]);
      mentions.push({
        value: rm[0],
        isRange: true,
        segText: seg.text
      });
    }
    for (const m of seg.text.matchAll(CURRENCY_BUDGET_REGEX)) {
      const mStart = m.index;
      const mEnd = m.index + m[0].length;
      const insideRange = rangeSpans.some(([rs, re]) => mStart >= rs && mEnd <= re);
      if (!insideRange) {
        mentions.push({
          value: m[0],
          isRange: false,
          segText: seg.text
        });
      }
    }
  }
  return mentions;
}

/**
 * Detects contradictory statements across the full request text.
 * Avoids false positives on budget ranges and platform migrations.
 */
function detectContradictions(originalText, segments, featureStates) {
  const contradictions = [];

  // 1. Timeline contradictions
  const urgentSeg = segments.find((s) =>
    /\b(?:asap|urgent|urgently|immediately|right away|as soon as possible|this week|tomorrow)\b/i.test(s.text)
  );
  const relaxedSeg = segments.find((s) =>
    /\b(?:no rush|whenever|not urgent|no hurry|next year|flexible timeline|no strict deadline|eventually)\b/i.test(
      s.text
    )
  );
  if (urgentSeg && relaxedSeg) {
    contradictions.push({
      categoryKey: 'timeline',
      summary: 'Contradictory timeline expectations: urgency conflicts with relaxed/flexible timing.',
      detail:
        'The request simultaneously asks for urgent delivery and states there is no rush or strict deadline.',
      supportingPhrases: [...new Set([urgentSeg.text, relaxedSeg.text])],
      suggestedQuestion:
        'Your request mentions both urgent delivery and a flexible/no-rush timeline — what is your actual target launch date?'
    });
  } else {
    const dateOccurrences = [];
    for (const seg of segments) {
      for (const m of seg.text.matchAll(CONCRETE_DATE_REGEX)) {
        dateOccurrences.push({ value: m[0], segText: seg.text });
      }
    }
    const uniqueDates = [...new Set(dateOccurrences.map((d) => d.value.toLowerCase()))];
    if (uniqueDates.length >= 2) {
      contradictions.push({
        categoryKey: 'timeline',
        summary: `Conflicting timeline figures stated (${dateOccurrences.map((d) => `"${d.value}"`).join(' vs. ')}).`,
        detail: 'Multiple different dates or durations appear in the request without clarifying phases.',
        supportingPhrases: [...new Set(dateOccurrences.map((d) => d.segText))],
        suggestedQuestion: `You mentioned ${dateOccurrences.map((d) => `"${d.value}"`).join(' and ')} — which date applies to the initial launch vs. later phases?`
      });
    }
  }

  // 2. Budget contradictions (ignoring explicit ranges like "$3,000 - $4,500")
  const budgetOccurrences = extractBudgetMentions(segments);
  const uniqueBudgets = [
    ...new Set(budgetOccurrences.map((b) => b.value.toLowerCase().replace(/\s+/g, '')))
  ];
  const noBudgetSeg = segments.find((s) =>
    /\b(?:no budget|zero budget|free of charge|for free)\b/i.test(s.text)
  );
  if (budgetOccurrences.length > 0 && noBudgetSeg) {
    contradictions.push({
      categoryKey: 'budget',
      summary: `Contradictory budget statements: "${budgetOccurrences[0].value}" conflicts with zero/no budget phrasing.`,
      detail: 'The request mentions both a monetary budget and zero-cost/free expectations.',
      supportingPhrases: [...new Set([budgetOccurrences[0].segText, noBudgetSeg.text])],
      suggestedQuestion: 'Could you clarify whether there is an approved paid budget for this project?'
    });
  } else if (uniqueBudgets.length >= 2) {
    contradictions.push({
      categoryKey: 'budget',
      summary: `Conflicting budget amounts stated (${budgetOccurrences.map((b) => b.value).join(' vs. ')}).`,
      detail: 'Multiple different budget amounts appear in the request without clarifying scope tiers.',
      supportingPhrases: [...new Set(budgetOccurrences.map((b) => b.segText))],
      suggestedQuestion: `You mentioned both ${budgetOccurrences.map((b) => b.value).join(' and ')} — which figure is the approved budget ceiling?`
    });
  } else {
    const lowCostSeg = segments.find((s) =>
      /\b(?:cheap|low cost|tight budget|limited budget|minimal cost)\b/i.test(s.text)
    );
    const highExpectationSeg = segments.find((s) =>
      /\b(?:enterprise-grade|custom animations|multi-vendor|native iOS and Android|full e-commerce marketplace)\b/i.test(
        s.text
      )
    );
    if (lowCostSeg && highExpectationSeg) {
      contradictions.push({
        categoryKey: 'budget',
        summary: 'Budget-to-scope mismatch: low-cost constraints conflict with high-complexity requirements.',
        detail:
          'Tight/low-cost budget phrasing conflicts with complex enterprise or multi-platform expectations.',
        supportingPhrases: [...new Set([lowCostSeg.text, highExpectationSeg.text])],
        suggestedQuestion:
          'Given the tight budget constraint alongside complex feature goals, which core capabilities should be prioritised for an MVP?'
      });
    }
  }

  // 3. Scope contradictions: static/one-page vs. dynamic auth/e-commerce/dashboard
  const minimalScopeSeg = segments.find((s) =>
    /\b(?:one[- ]?page|single[- ]?page|static (?:site|website)|no backend|without (?:a )?backend|landing page only)\b/i.test(
      s.text
    )
  );
  const complexScopeSeg = segments.find((s) => {
    const m =
      /\b(?:user authentication|login\s*(?:and|\/|&)\s*signup|admin dashboard|admin panel|e-?commerce|checkout|shopping cart|multi-?vendor|client portal|database)\b/i.exec(
        s.text
      );
    if (!m) return false;
    const { prefixBeforeMatch } = getLocalClause(s.text, m.index, m.index + m[0].length);
    return !NEGATION_CLAUSE_REGEX.test(prefixBeforeMatch);
  });
  if (minimalScopeSeg && complexScopeSeg) {
    contradictions.push({
      categoryKey: 'scope',
      summary:
        'Contradictory scope requirements: single-page/static constraints conflict with dynamic application features.',
      detail:
        'Static or single-page constraints conflict with backend/multi-screen features such as authentication, dashboards, or e-commerce.',
      supportingPhrases: [...new Set([minimalScopeSeg.text, complexScopeSeg.text])],
      suggestedQuestion:
        'You mentioned both a static/single-page constraint and dynamic features — which features are required for v1 and do you need a backend?'
    });
  }

  // 3b. Direct inclusion vs. exclusion of the same feature
  for (const [label, state] of featureStates.entries()) {
    if (state.includedPhrase && state.excludedPhrase) {
      contradictions.push({
        categoryKey: 'scope',
        summary: `Conflicting scope for ${label}: feature is both requested and excluded.`,
        detail: `The request includes "${label}" in one place and excludes it in another.`,
        supportingPhrases: [...new Set([state.includedPhrase, state.excludedPhrase])],
        suggestedQuestion: `You mentioned both needing and not needing "${label}" — should it be included in v1 or kept out of scope?`
      });
    }
  }

  // 4. Platform contradictions (skipping explicit migrations like "migrate from Wix to Shopify")
  const isMigration = /\b(?:migrat(?:e|ing|ion)|mov(?:e|ing)|switch(?:ing)?|transition(?:ing)?)\s+from\b/i.test(
    originalText
  );
  if (!isMigration) {
    const exclusiveBuilders = ['Webflow', 'WordPress', 'Wix', 'Squarespace', 'Shopify'];
    const foundBuilders = [];
    for (const builder of exclusiveBuilders) {
      const re = new RegExp(`(?<![A-Za-z0-9_])${escapeRegex(builder)}(?![A-Za-z0-9_])`, 'i');
      const seg = segments.find((s) => re.test(s.text));
      if (seg) {
        foundBuilders.push({ builder, segText: seg.text });
      }
    }
    if (foundBuilders.length >= 2) {
      contradictions.push({
        categoryKey: 'technical',
        summary: `Conflicting platform choices mentioned (${foundBuilders.map((b) => b.builder).join(' vs. ')}).`,
        detail: 'Multiple competing website platforms were mentioned without specifying one primary platform.',
        supportingPhrases: [...new Set(foundBuilders.map((b) => b.segText))],
        suggestedQuestion: `You mentioned both ${foundBuilders.map((b) => b.builder).join(' and ')} — which platform should we build on?`
      });
    }
  }

  return contradictions;
}

/**
 * Computes a meaningful, monotonic readiness score (0-100).
 * - Returns 0 when zero confirmed requirements exist.
 * - Guaranteed > 0 whenever at least one confirmed requirement exists.
 * - Weighs core brief completeness dimensions and applies a bounded ambiguity/contradiction penalty.
 */
export function calculateReadinessScore({
  confirmed,
  confirmedDimensions,
  vagueTerms,
  contradictions
}) {
  if (!confirmed || confirmed.length === 0) {
    return 0;
  }

  const deliverableCount = confirmed.filter((c) => c.categoryKey === 'deliverables').length;
  const overviewCount = confirmed.filter((c) => c.categoryKey === 'overview').length;

  let score = 0;
  if (overviewCount > 0) score += Math.min(14, 8 + (overviewCount - 1) * 4);
  if (deliverableCount > 0) score += Math.min(18, 10 + (deliverableCount - 1) * 4);
  if (confirmedDimensions.has('timeline')) score += 12;
  if (confirmedDimensions.has('budget')) score += 12;
  if (confirmedDimensions.has('technical')) score += 10;
  if (confirmedDimensions.has('goal')) score += 8;
  if (confirmedDimensions.has('audience')) score += 8;
  if (confirmedDimensions.has('design')) score += 8;
  if (confirmedDimensions.has('content')) score += 5;
  if (confirmedDimensions.has('stakeholders')) score += 5;

  const ambiguityPenalty = Math.min(20, (vagueTerms?.length || 0) * 2);
  const contradictionPenalty = Math.min(20, (contradictions?.length || 0) * 10);

  const adjusted = score - ambiguityPenalty - contradictionPenalty;
  const minimumFloor = Math.min(20, confirmed.length * 4);
  return Math.max(minimumFloor, Math.min(100, Math.round(adjusted)));
}

/**
 * Final strict verification pass ensuring all supporting evidence in the output
 * exists verbatim in originalText. Drops any ungrounded phrase or item.
 */
export function verifyAnalysisEvidence(result, originalText) {
  const verifiedConfirmed = result.analysis.confirmed
    .map((item) => ({
      ...item,
      supportingPhrases: filterGroundedPhrases(item.supportingPhrases, originalText)
    }))
    .filter((item) => item.supportingPhrases.length > 0);

  const verifiedUnclear = result.analysis.unclear
    .map((item) => ({
      ...item,
      supportingPhrases: filterGroundedPhrases(item.supportingPhrases, originalText)
    }))
    .filter((item) => item.supportingPhrases.length > 0);

  const verifiedVagueTerms = result.vagueTerms.filter(
    (v) => originalText.slice(v.startIndex, v.endIndex) === v.matchedText
  );

  const verifiedDeliverables = result.deliverables.map((d) => ({
    ...d,
    supportingPhrase:
      d.supportingPhrase && originalText.includes(d.supportingPhrase) ? d.supportingPhrase : null
  }));

  const verifiedQuestions = result.questions.map((q) => ({
    ...q,
    supportingPhrase:
      q.supportingPhrase && originalText.includes(q.supportingPhrase) ? q.supportingPhrase : null
  }));

  return {
    ...result,
    vagueTerms: verifiedVagueTerms,
    analysis: {
      ...result.analysis,
      confirmed: verifiedConfirmed,
      unclear: verifiedUnclear
    },
    deliverables: verifiedDeliverables,
    questions: verifiedQuestions
  };
}

/**
 * Runs deterministic, rule-based NLP analysis on the client request.
 * Guarantees zero hallucinated dates, page counts, features, or responsibilities.
 */
export function analyzeDeterministically(originalText) {
  const text = (originalText || '').trim();
  const vagueTerms = detectVagueTerms(originalText);
  const segments = segmentText(originalText);

  let confirmed = [];
  const unclear = [];
  const mentionedDimensions = new Set();
  const confirmedDimensions = new Set();

  let hasConcreteDate = false;
  let hasNumericBudget = false;
  let hasExplicitPageCount = false;

  const addConfirmed = (item) => {
    const grounded = filterGroundedPhrases(item.supportingPhrases, originalText);
    if (!grounded.length) return;
    confirmedDimensions.add(item.categoryKey);
    mentionedDimensions.add(item.categoryKey);
    confirmed.push({
      id: `conf-${confirmed.length + 1}`,
      categoryKey: item.categoryKey,
      category: DIMENSION_LABELS[item.categoryKey] || item.category,
      summary: item.summary,
      supportingPhrases: grounded,
      deliverableTitle: item.deliverableTitle || null,
      isExclusion: Boolean(item.isExclusion)
    });
  };

  const addUnclear = (item) => {
    const grounded = filterGroundedPhrases(item.supportingPhrases, originalText);
    if (!grounded.length) return;
    mentionedDimensions.add(item.categoryKey);
    unclear.push({
      id: `unc-${unclear.length + 1}`,
      categoryKey: item.categoryKey,
      category: DIMENSION_LABELS[item.categoryKey] || item.category,
      summary: item.summary,
      detail: item.detail,
      vagueTerms: item.vagueTerms || [],
      supportingPhrases: grounded,
      priority: item.priority || 'High',
      suggestedQuestion: item.suggestedQuestion,
      isContradiction: Boolean(item.isContradiction)
    });
  };

  const foundProjectTypes = new Set();
  const foundBusinesses = new Set();
  const foundTech = new Set();
  const foundDeliverables = new Set();
  const featureStates = new Map();

  for (const seg of segments) {
    const segText = seg.text;
    const segVague = getSegmentVagueTerms(seg, vagueTerms);

    // 1a. Individual Project Type / Format
    for (const pt of PROJECT_TYPE_PATTERNS) {
      const m = segText.match(pt.regex);
      if (m && !foundProjectTypes.has(pt.label.toLowerCase())) {
        const { prefixBeforeMatch } = getLocalClause(segText, m.index, m.index + m[0].length);
        if (NEGATION_CLAUSE_REGEX.test(prefixBeforeMatch)) continue;
        if (CONDITIONAL_CLAUSE_REGEX.test(prefixBeforeMatch)) {
          addUnclear({
            categoryKey: 'scope',
            summary: `Conditional / unconfirmed project format: ${pt.label}.`,
            detail: 'Qualified by uncertain phrasing ("maybe", "possibly", or "phase 2").',
            vagueTerms: segVague.map((v) => v.matchedText),
            supportingPhrases: [segText],
            priority: 'High',
            suggestedQuestion: `You mentioned possibly needing a ${pt.label.toLowerCase()} — should this be included in v1 or deferred to a later phase?`
          });
          break;
        }
        foundProjectTypes.add(pt.label.toLowerCase());
        addConfirmed({
          categoryKey: 'overview',
          summary: `Project type: ${pt.label}.`,
          supportingPhrases: [m[0]]
        });
        break;
      }
    }

    // 1b. Individual Business / Industry Context
    for (const bizRegex of BUSINESS_CONTEXT_PATTERNS) {
      const bizMatch = bizRegex.exec(segText);
      if (bizMatch) {
        const rawBiz = bizMatch[1].trim();
        if (
          rawBiz.length >= 3 &&
          !NON_BUSINESS_NOUNS.has(rawBiz.toLowerCase()) &&
          !foundBusinesses.has(rawBiz.toLowerCase())
        ) {
          foundBusinesses.add(rawBiz.toLowerCase());
          addConfirmed({
            categoryKey: 'overview',
            summary: `Client industry / business: ${capitalize(rawBiz)}.`,
            supportingPhrases: [rawBiz]
          });
          break;
        }
      }
    }

    // 2. Technical stack, migrations & integrations (longest-match first)
    const migrationMatch =
      /\b(?:migrat(?:e|ing|ion)|mov(?:e|ing)|switch(?:ing)?)\s+from\s+([A-Za-z0-9.]+)\s+to\s+([A-Za-z0-9.]+)/i.exec(
        segText
      );
    if (migrationMatch) {
      foundTech.add(migrationMatch[1].toLowerCase());
      foundTech.add(migrationMatch[2].toLowerCase());
      addConfirmed({
        categoryKey: 'technical',
        summary: `Platform migration: from ${migrationMatch[1]} to ${migrationMatch[2]}.`,
        supportingPhrases: [migrationMatch[0]],
        deliverableTitle: `Migrate site/data from ${migrationMatch[1]} to ${migrationMatch[2]}`
      });
    }

    const matchedTechInSeg = [];
    const matchedTechSpans = [];
    const sortedTech = [...KNOWN_PLATFORMS_TECH].sort((a, b) => b.length - a.length);
    for (const tech of sortedTech) {
      const re = new RegExp(`(?<![A-Za-z0-9_])${escapeRegex(tech)}(?![A-Za-z0-9_])`, 'i');
      const m = re.exec(segText);
      if (m) {
        const mStart = m.index;
        const mEnd = m.index + m[0].length;
        const overlaps = matchedTechSpans.some(
          ([s, e]) => Math.max(s, mStart) < Math.min(e, mEnd)
        );
        if (!overlaps && !foundTech.has(tech.toLowerCase())) {
          const { prefixBeforeMatch } = getLocalClause(segText, mStart, mEnd);
          if (NEGATION_CLAUSE_REGEX.test(prefixBeforeMatch)) continue;
          foundTech.add(tech.toLowerCase());
          matchedTechSpans.push([mStart, mEnd]);
          matchedTechInSeg.push(m[0]);
        }
      }
    }
    for (const techName of matchedTechInSeg) {
      addConfirmed({
        categoryKey: 'technical',
        summary: `Platform / technology specified: ${techName}.`,
        supportingPhrases: [techName],
        deliverableTitle: `Build / configure using ${techName}`
      });
    }

    // 3. Individual Explicit Deliverables, Exclusions & Conditional Features
    const pageListMatch = segText.match(EXPLICIT_PAGE_LIST_REGEX);
    if (pageListMatch) {
      const pagesLabel = pageListMatch[1].trim();
      hasExplicitPageCount = true;
      if (!foundDeliverables.has(pagesLabel.toLowerCase())) {
        foundDeliverables.add(pagesLabel.toLowerCase());
        addConfirmed({
          categoryKey: 'deliverables',
          summary: `Explicitly named pages/sections: ${pagesLabel}.`,
          supportingPhrases: [pageListMatch[0]],
          deliverableTitle: `Implement specified pages/sections: ${pagesLabel}`
        });
      }
    }

    for (const pat of CONCRETE_DELIVERABLE_PATTERNS) {
      const m = segText.match(pat.regex);
      if (!m) continue;

      const label = pat.label(m);
      const matchStart = m.index;
      const matchEnd = m.index + m[0].length;
      const { clause, prefixBeforeMatch, suffixAfterMatch } = getLocalClause(
        segText,
        matchStart,
        matchEnd
      );

      // Check negation/exclusion first ("we do NOT need a blog or e-commerce")
      const isExcluded = NEGATION_CLAUSE_REGEX.test(prefixBeforeMatch);
      if (isExcluded) {
        const state = featureStates.get(label.toLowerCase()) || {};
        state.excludedPhrase = clause;
        featureStates.set(label.toLowerCase(), state);
        if (!foundDeliverables.has(`excl:${label.toLowerCase()}`)) {
          foundDeliverables.add(`excl:${label.toLowerCase()}`);
          addConfirmed({
            categoryKey: 'scope',
            summary: `Explicitly excluded / out of scope: ${label}.`,
            supportingPhrases: [clause],
            isExclusion: true
          });
        }
        continue;
      }

      // Check conditional / future phase phrasing ("maybe payments later", "possibly a blog")
      const isConditional =
        CONDITIONAL_CLAUSE_REGEX.test(prefixBeforeMatch) ||
        CONDITIONAL_CLAUSE_REGEX.test(suffixAfterMatch);
      if (isConditional) {
        mentionedDimensions.add('scope');
        addUnclear({
          categoryKey: 'scope',
          summary: `Conditional / unconfirmed feature: ${label}.`,
          detail: `Mentioned with uncertain or deferred phrasing in "${clause}".`,
          vagueTerms: segVague.map((v) => v.matchedText),
          supportingPhrases: [clause],
          priority: 'High',
          suggestedQuestion: `You mentioned "${clause}" — is ${label.toLowerCase()} required for v1 or deferred to phase 2?`
        });
        continue;
      }

      if (pat.isPageCount) {
        hasExplicitPageCount = true;
      }

      const state = featureStates.get(label.toLowerCase()) || {};
      state.includedPhrase = clause;
      featureStates.set(label.toLowerCase(), state);

      if (!foundDeliverables.has(label.toLowerCase())) {
        foundDeliverables.add(label.toLowerCase());
        addConfirmed({
          categoryKey: 'deliverables',
          summary: `${label}.`,
          supportingPhrases: [m[0]],
          deliverableTitle: label
        });
      }
    }

    // 4. Timeline: Concrete date/duration vs. vague urgency
    const dateMatches = [...segText.matchAll(CONCRETE_DATE_REGEX)];
    const segTimelineVague = segVague.filter((v) => v.category.includes('Timeline'));
    if (
      dateMatches.length > 0 &&
      segTimelineVague.length === 0 &&
      !/\b(?:around|roughly|approximately|maybe)\b/i.test(segText)
    ) {
      hasConcreteDate = true;
      addConfirmed({
        categoryKey: 'timeline',
        summary: `Explicit timeline / target stated: ${dateMatches[0][0]}.`,
        supportingPhrases: [dateMatches[0][0]]
      });
    } else if (segTimelineVague.length > 0 || (VAGUE_TIMELINE_REGEX.test(segText) && dateMatches.length === 0)) {
      const vagueWords = segTimelineVague.map((v) => v.matchedText);
      const summaryText = vagueWords.length
        ? `Timeline is vague (${vagueWords.map((w) => `"${w}"`).join(', ')}) without a confirmed launch date.`
        : 'Timeline or launch urgency mentioned without an exact calendar date.';
      addUnclear({
        categoryKey: 'timeline',
        summary: summaryText,
        detail:
          segTimelineVague[0]?.reason || 'No specific target launch date or milestone schedule is confirmed.',
        vagueTerms: vagueWords,
        supportingPhrases: [segText],
        priority: 'High',
        suggestedQuestion: `You mentioned "${vagueWords[0] || segText.slice(0, 40)}" — what is your exact target launch date, and are there any fixed external deadlines?`
      });
    } else if (dateMatches.length > 0) {
      addUnclear({
        categoryKey: 'timeline',
        summary: `Timeline target "${dateMatches[0][0]}" is qualified by uncertain phrasing.`,
        detail: 'Approximate or hedging phrasing leaves the deadline unconfirmed.',
        vagueTerms: segVague.map((v) => v.matchedText),
        supportingPhrases: [segText],
        priority: 'High',
        suggestedQuestion: `Can you confirm whether "${dateMatches[0][0]}" is a firm deadline or a flexible estimate?`
      });
    }

    // 5. Budget: Exact confirmed currency / range vs. vague/approximate budget
    const segBudgetMentions = extractBudgetMentions([seg]);
    const segBudgetVague = segVague.filter((v) => v.category.includes('Budget'));
    const hasApproxBudget = APPROX_BUDGET_WORDS.test(segText);
    if (segBudgetMentions.length > 0) {
      hasNumericBudget = true;
    }

    if (segBudgetMentions.length > 0 && !hasApproxBudget && segBudgetVague.length === 0) {
      addConfirmed({
        categoryKey: 'budget',
        summary: segBudgetMentions[0].isRange
          ? `Explicit budget range stated: ${segBudgetMentions[0].value}.`
          : `Explicit budget stated: ${segBudgetMentions[0].value}.`,
        supportingPhrases: [segBudgetMentions[0].value]
      });
    } else if (segBudgetMentions.length > 0 && (hasApproxBudget || segBudgetVague.length > 0)) {
      const qualifiers = segVague.map((v) => v.matchedText);
      addUnclear({
        categoryKey: 'budget',
        summary: `Budget figure (${segBudgetMentions[0].value}) is approximate rather than confirmed.`,
        detail: 'Qualifiers like "around" or "roughly" leave the firm budget ceiling and payment structure unconfirmed.',
        vagueTerms: qualifiers,
        supportingPhrases: [segText],
        priority: 'High',
        suggestedQuestion: `You mentioned a budget around ${segBudgetMentions[0].value} — is that a firm maximum ceiling, and does it need to cover third-party licences or copywriting?`
      });
    } else if (segBudgetVague.length > 0 || BUDGET_MENTION_REGEX.test(segText)) {
      const vagueWords = segBudgetVague.map((v) => v.matchedText);
      addUnclear({
        categoryKey: 'budget',
        summary: `Budget expectation is subjective (${vagueWords.length ? vagueWords.map((w) => `"${w}"`).join(', ') : 'no numeric range'}).`,
        detail: segBudgetVague[0]?.reason || 'Budget was referenced without a concrete numeric range.',
        vagueTerms: vagueWords,
        supportingPhrases: [segText],
        priority: 'High',
        suggestedQuestion:
          'What approved budget amount or numeric range have you allocated for this initial phase so we can align scope accordingly?'
      });
    }

    // 6. Target Audience
    if (AUDIENCE_REGEX.test(segText)) {
      const hasVagueAudience = segVague.some((v) => v.category === 'Scope');
      if (!hasVagueAudience) {
        addConfirmed({
          categoryKey: 'audience',
          summary: `Target audience specified: "${segText}".`,
          supportingPhrases: [segText]
        });
      } else {
        addUnclear({
          categoryKey: 'audience',
          summary: 'Target audience was partially mentioned but lacks clear persona definition.',
          detail: 'Unclear who the primary decision-makers or end users are.',
          vagueTerms: segVague.map((v) => v.matchedText),
          supportingPhrases: [segText],
          priority: 'Medium',
          suggestedQuestion:
            'Who are the primary users/customers visiting or using this product, and what action should they take first?'
        });
      }
    }

    // 7. Business Goal / Objectives
    if (GOAL_KEYWORDS_REGEX.test(segText)) {
      const segGoalVague = segVague.filter((v) => v.category.includes('Scope') || v.category.includes('Design'));
      if (
        segGoalVague.length === 0 &&
        /\b(?:goal|objective|purpose|aim(?:ing)? to|in order to|increase|boost|reduce|improve|convert|generate|automate|streamline|replace)\b/i.test(
          segText
        )
      ) {
        addConfirmed({
          categoryKey: 'goal',
          summary: `Stated objective: "${segText}".`,
          supportingPhrases: [segText]
        });
      } else {
        addUnclear({
          categoryKey: 'goal',
          summary: 'A goal or improvement was mentioned without measurable success criteria.',
          detail: 'No concrete target metrics or KPIs were specified to define project success.',
          vagueTerms: segGoalVague.map((v) => v.matchedText),
          supportingPhrases: [segText],
          priority: 'High',
          suggestedQuestion: 'What measurable outcome or KPI will define whether this project is successful?'
        });
      }
    }

    // 8. Content, Brand Assets & Responsibilities
    if (CONTENT_ASSETS_REGEX.test(segText)) {
      const confirmedReady = /\b(?:already have|have ready|ready|will provide|we provide|supplied|existing)\b/i.test(
        segText
      );
      if (confirmedReady && !/\b(?:maybe|probably|some)\b/i.test(segText)) {
        addConfirmed({
          categoryKey: 'content',
          summary: `Content/assets status confirmed: "${segText}".`,
          supportingPhrases: [segText]
        });
      } else {
        addUnclear({
          categoryKey: 'content',
          summary: 'Content or design assets were mentioned without confirming who creates or supplies them.',
          detail: 'Responsibilities for copywriting, photography, branding, or design files are not explicitly assigned.',
          vagueTerms: segVague.map((v) => v.matchedText),
          supportingPhrases: [segText],
          priority: 'Medium',
          suggestedQuestion:
            'Will your team provide final copy, imagery, and brand assets before build starts, or should content creation be included?'
        });
      }
    }

    // 9. Stakeholders & Approval
    if (STAKEHOLDER_REGEX.test(segText)) {
      const confirmedOwner = /\b(?:will approve|sign-?off by|hosted on|hosting on|our team manages)\b/i.test(segText);
      if (confirmedOwner) {
        addConfirmed({
          categoryKey: 'stakeholders',
          summary: `Stakeholder/ownership note: "${segText}".`,
          supportingPhrases: [segText]
        });
      } else {
        addUnclear({
          categoryKey: 'stakeholders',
          summary: 'Stakeholders or ownership mentioned without clear approval/maintenance responsibilities.',
          detail: 'Decision-making authority and post-launch ownership remain ambiguous.',
          vagueTerms: segVague.map((v) => v.matchedText),
          supportingPhrases: [segText],
          priority: 'Low',
          suggestedQuestion:
            'Who holds final sign-off authority for milestones, and who will manage hosting/maintenance post-launch?'
        });
      }
    }

    // 10. Design & Aesthetic Vagueness
    const segDesignVague = segVague.filter((v) => v.category.startsWith('Design'));
    if (
      segDesignVague.length > 0 ||
      (DESIGN_MENTION_REGEX.test(segText) && /\b(?:something like|similar to)\b/i.test(segText))
    ) {
      const terms = segDesignVague.map((v) => v.matchedText);
      addUnclear({
        categoryKey: 'design',
        summary: terms.length
          ? `Design expectations rely on subjective terms (${terms.map((t) => `"${t}"`).join(', ')}).`
          : 'Design direction references external examples without defining concrete visual guidelines.',
        detail:
          segDesignVague[0]?.reason || 'Subjective style terms need concrete visual benchmarks and brand guidelines.',
        vagueTerms: terms,
        supportingPhrases: [segText],
        priority: 'Medium',
        suggestedQuestion: `You described the look as ${terms.length ? terms.map((t) => `"${t}"`).join(', ') : 'similar to another site'} — can you share 2–3 reference sites and let us know if brand guidelines already exist?`
      });
    }

    // 11. Scope / Feature Vagueness
    const segScopeVague = segVague.filter(
      (v) => v.category.startsWith('Scope') || v.category === 'Quality' || v.category === 'Technical & UX'
    );
    if (segScopeVague.length > 0) {
      const terms = segScopeVague.map((v) => v.matchedText);
      addUnclear({
        categoryKey: 'scope',
        summary: `Scope expectations rely on vague terms (${terms.map((t) => `"${t}"`).join(', ')}).`,
        detail:
          segScopeVague[0]?.reason || 'Unbounded scope phrases prevent accurate estimation and risk scope creep.',
        vagueTerms: terms,
        supportingPhrases: [segText],
        priority: 'High',
        suggestedQuestion: `Regarding "${segText.length > 90 ? segText.slice(0, 87) + '...' : segText}" — what is the exact, complete list of pages, features, and integrations required for v1?`
      });
    }
  }

  // Detect Contradictory Requirements across segments and prevent contradicted dimensions from being Confirmed
  const contradictions = detectContradictions(originalText, segments, featureStates);
  if (contradictions.length > 0) {
    const contradictedKeys = new Set(contradictions.map((c) => c.categoryKey));
    confirmed = confirmed.filter((item) => {
      if (item.categoryKey === 'deliverables' && contradictedKeys.has('scope')) {
        // Keep non-contradicted deliverables, drop only if specifically contradicted
        const titleLower = (item.deliverableTitle || '').toLowerCase();
        const st = featureStates.get(titleLower);
        if (st?.includedPhrase && st?.excludedPhrase) return false;
        return true;
      }
      return !contradictedKeys.has(item.categoryKey);
    });
    confirmedDimensions.clear();
    for (const item of confirmed) {
      confirmedDimensions.add(item.categoryKey);
    }

    for (const c of contradictions) {
      addUnclear({
        categoryKey: c.categoryKey,
        summary: c.summary,
        detail: c.detail,
        vagueTerms: [],
        supportingPhrases: c.supportingPhrases,
        priority: 'High',
        suggestedQuestion: c.suggestedQuestion,
        isContradiction: true
      });
    }
  }

  // Fallback check: if request mentions a project/site/app but never gave concrete deliverables at all, flag scope as Unclear
  if (
    confirmedDimensions.has('overview') &&
    !confirmedDimensions.has('deliverables') &&
    !unclear.some((u) => u.categoryKey === 'scope')
  ) {
    const overviewPhrase = confirmed.find((c) => c.categoryKey === 'overview')?.supportingPhrases[0];
    if (overviewPhrase) {
      addUnclear({
        categoryKey: 'scope',
        summary: 'Project type is mentioned, but specific pages, screens, or features are not defined.',
        detail: 'Knowing it is a website or app does not define deliverable count, user flows, or functional scope.',
        vagueTerms: [],
        supportingPhrases: [overviewPhrase],
        priority: 'High',
        suggestedQuestion: 'Could you list the exact pages, user flows, and core features required for the initial launch?'
      });
    }
  }

  // Missing details & omitted brief dimensions
  const missing = [];
  const addMissing = (item) => {
    missing.push({
      id: `miss-${missing.length + 1}`,
      categoryKey: item.categoryKey,
      category: DIMENSION_LABELS[item.categoryKey] || item.category,
      summary: item.summary,
      detail: item.detail,
      priority: item.priority,
      suggestedQuestion: item.suggestedQuestion
    });
  };

  if (!hasConcreteDate) {
    addMissing({
      categoryKey: 'timeline',
      summary: mentionedDimensions.has('timeline')
        ? 'Exact deadline / target launch date is missing.'
        : 'Timeline, kickoff window, and exact launch deadline are missing.',
      detail: mentionedDimensions.has('timeline')
        ? 'Urgency was mentioned without an actionable calendar date or milestone schedule.'
        : 'The request makes no mention of target dates, urgency, or milestone expectations.',
      priority: 'High',
      suggestedQuestion:
        'What is your exact target launch date, and are there any fixed external deadlines?'
    });
  }

  if (!hasExplicitPageCount && (foundProjectTypes.size > 0 || confirmedDimensions.has('deliverables'))) {
    addMissing({
      categoryKey: 'scope',
      summary: 'Exact page / screen count is missing.',
      detail:
        'Individual page or section types were referenced without specifying the total number of pages or screens required.',
      priority: 'High',
      suggestedQuestion:
        'How many total pages or screens are needed for the initial launch?'
    });
  }

  if (!hasNumericBudget) {
    addMissing({
      categoryKey: 'budget',
      summary: mentionedDimensions.has('budget')
        ? 'Exact budget amount or numeric range is missing.'
        : 'Budget amount or commercial parameters are missing.',
      detail: mentionedDimensions.has('budget')
        ? 'Cost expectations were described subjectively without providing an actual currency figure or range.'
        : 'No budget ceiling, pricing model preference, or funding constraint was included.',
      priority: 'High',
      suggestedQuestion:
        'What is your approved budget amount or numeric range for this project?'
    });
  }

  const omittedDimensionCatalog = [
    {
      categoryKey: 'goal',
      summary: 'Business goals & measurable success criteria are not mentioned.',
      detail:
        'The request does not explain what business outcome or KPI defines success (e.g., lead volume, sales conversions).',
      priority: 'High',
      suggestedQuestion:
        'What is the #1 business goal for this project, and how will you measure whether the launch is successful?'
    },
    {
      categoryKey: 'scope',
      summary: 'Concrete functional scope and feature boundaries are not specified.',
      detail: 'No explicit feature list, pages, or out-of-scope boundaries were provided.',
      priority: 'High',
      suggestedQuestion:
        'What are the must-have features for version 1, and is anything explicitly out of scope?'
    },
    {
      categoryKey: 'audience',
      summary: 'Target audience and user personas are not mentioned.',
      detail: 'The request does not identify who the end users or customers are.',
      priority: 'Medium',
      suggestedQuestion:
        'Who is the primary target audience, and what key action should they take?'
    },
    {
      categoryKey: 'design',
      summary: 'Design direction, brand guidelines, and visual preferences are not mentioned.',
      detail: 'No branding rules, visual references, or UI expectations appear in the request.',
      priority: 'Medium',
      suggestedQuestion:
        'Do you have existing brand guidelines (logo, colours, typography), or is visual design/branding part of the scope?'
    },
    {
      categoryKey: 'technical',
      summary: 'Technical stack, hosting platform, and third-party integrations are not mentioned.',
      detail: 'No preferred CMS, framework, APIs, CRM, or payment providers were specified.',
      priority: 'Medium',
      suggestedQuestion:
        'Do you have a preferred platform, tech stack, or existing tools (e.g., Shopify, Webflow, Stripe) this needs to integrate with?'
    },
    {
      categoryKey: 'content',
      summary: 'Content creation, copywriting, and media asset ownership are not mentioned.',
      detail: 'It is unstated who will write the copy, supply photography/product images, or migrate existing content.',
      priority: 'Medium',
      suggestedQuestion:
        'Who will be responsible for providing copy, images, and product details before development begins?'
    },
    {
      categoryKey: 'stakeholders',
      summary: 'Decision-makers, review process, and post-launch maintenance are not mentioned.',
      detail: 'Approval workflow, feedback SLA, and ongoing support expectations are absent.',
      priority: 'Low',
      suggestedQuestion:
        'Who will be reviewing and approving deliverables, and do you need ongoing maintenance or training after launch?'
    }
  ];

  for (const candidate of omittedDimensionCatalog) {
    if (
      candidate.categoryKey === 'scope' &&
      (confirmedDimensions.has('deliverables') || mentionedDimensions.has('scope'))
    ) {
      continue;
    }
    if (!mentionedDimensions.has(candidate.categoryKey)) {
      addMissing(candidate);
    }
  }

  const brief = buildProjectBrief({ confirmed, unclear, missing });
  const deliverables = buildDeliverablesChecklist({ confirmed, unclear, missing });
  const questions = buildClientQuestions({ unclear, missing });

  const readinessScore = calculateReadinessScore({
    confirmed,
    confirmedDimensions,
    vagueTerms,
    contradictions
  });

  const rawResult = {
    originalText: text,
    engine: {
      mode: 'deterministic',
      provider: null,
      llmConnected: false,
      label: 'Local Rule Engine (No external AI API configured)'
    },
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

  return verifyAnalysisEvidence(rawResult, originalText);
}
