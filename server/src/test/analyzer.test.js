import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeDeterministically,
  calculateReadinessScore,
  verifyAnalysisEvidence
} from '../analyzer/deterministicAnalyzer.js';

function assertAllPhrasesGrounded(result, originalText) {
  for (const item of result.analysis.confirmed) {
    assert.ok(item.supportingPhrases.length > 0, `Confirmed item "${item.summary}" missing supporting phrase`);
    for (const phrase of item.supportingPhrases) {
      assert.ok(originalText.includes(phrase), `Confirmed phrase not found verbatim: "${phrase}"`);
    }
  }
  for (const item of result.analysis.unclear) {
    assert.ok(item.supportingPhrases.length > 0, `Unclear item "${item.summary}" missing supporting phrase`);
    for (const phrase of item.supportingPhrases) {
      assert.ok(originalText.includes(phrase), `Unclear phrase not found verbatim: "${phrase}"`);
    }
  }
  for (const v of result.vagueTerms) {
    assert.equal(originalText.slice(v.startIndex, v.endIndex), v.matchedText);
  }
  for (const d of result.deliverables) {
    if (d.supportingPhrase) {
      assert.ok(originalText.includes(d.supportingPhrase), `Deliverable phrase not verbatim: "${d.supportingPhrase}"`);
    }
  }
  for (const q of result.questions) {
    if (q.supportingPhrase) {
      assert.ok(originalText.includes(q.supportingPhrase), `Question phrase not verbatim: "${q.supportingPhrase}"`);
    }
  }
}

test('1. Clothing business vague request extracts individual confirmed items, unclear terms, missing specifics, and >0% readiness', () => {
  const input =
    'I need a modern website for my clothing business with product pages and a contact section. Make it simple and affordable. I need it ASAP.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const confirmedSummaries = result.analysis.confirmed.map((c) => c.summary.toLowerCase());
  assert.ok(result.analysis.confirmed.length >= 4);
  assert.ok(confirmedSummaries.some((s) => s.includes('website')));
  assert.ok(confirmedSummaries.some((s) => s.includes('clothing business')));
  assert.ok(confirmedSummaries.some((s) => s.includes('product pages')));
  assert.ok(confirmedSummaries.some((s) => s.includes('contact section')));

  const unclearVagueSet = new Set(
    result.analysis.unclear.flatMap((u) => u.vagueTerms.map((t) => t.toLowerCase()))
  );
  for (const term of ['modern', 'simple', 'affordable', 'asap']) {
    assert.ok(unclearVagueSet.has(term));
  }

  const missingSummariesLower = result.analysis.missing.map((m) => m.summary.toLowerCase());
  for (const explicitFeature of ['website', 'clothing business', 'product pages', 'contact section']) {
    assert.ok(!missingSummariesLower.some((s) => s.includes(explicitFeature)));
  }
  assert.ok(missingSummariesLower.some((s) => s.includes('deadline')));
  assert.ok(missingSummariesLower.some((s) => s.includes('page / screen count')));
  assert.ok(missingSummariesLower.some((s) => s.includes('budget amount')));

  // Redundant timeline/budget questions should be merged into contextual Unclear questions
  const timelineQs = result.questions.filter((q) => q.categoryKey === 'timeline');
  const budgetQs = result.questions.filter((q) => q.categoryKey === 'budget');
  assert.equal(timelineQs.length, 1);
  assert.equal(budgetQs.length, 1);

  assert.ok(result.metrics.readinessScore > 0 && result.metrics.readinessScore < 60);
});

test('2. Completely vague agency inquiry produces 0% readiness and To be confirmed across all brief sections', () => {
  const input = 'Hey, can you build something modern, simple, and professional ASAP? Make it affordable.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  assert.equal(result.analysis.confirmed.length, 0);
  assert.equal(result.metrics.readinessScore, 0);

  for (const section of result.brief.sections) {
    if (section.id !== 'unresolved') {
      assert.equal(section.content, 'To be confirmed');
    }
  }
});

test('3. Well-specified B2B SaaS marketing site confirms stack, pages, audience, assets, deadline, and budget', () => {
  const input =
    'We need a 5-page marketing website built in Next.js and Tailwind CSS for our logistics startup. Pages include Home, Features, Pricing, About, Contact with a contact form. Target audience is supply chain managers. We already have Figma designs and final copy ready. Launch deadline is March 28, 2026. Budget is $6,500 USD.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  assert.equal(result.vagueTerms.length, 0);
  assert.ok(result.metrics.readinessScore >= 60);
  assert.match(result.brief.sections.find((s) => s.id === 'timeline').content, /March 28, 2026/);
  assert.match(result.brief.sections.find((s) => s.id === 'budget').content, /\$6,500 USD/);
  assert.match(result.brief.sections.find((s) => s.id === 'technical').content, /Next\.js/);
  assert.match(result.brief.sections.find((s) => s.id === 'technical').content, /Tailwind CSS/);

  const missingSummaries = result.analysis.missing.map((m) => m.summary.toLowerCase());
  assert.ok(!missingSummaries.some((s) => s.includes('deadline')));
  assert.ok(!missingSummaries.some((s) => s.includes('page / screen count')));
  assert.ok(!missingSummaries.some((s) => s.includes('budget amount')));
});

test('4. Dental clinic web app with missing budget and page count flags both while confirming features and deadline', () => {
  const input =
    'We want a web application for our dental clinic with user authentication, booking system, and contact section. Built with React and PostgreSQL. Launch deadline is April 15, 2026.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const confirmedSummaries = result.analysis.confirmed.map((c) => c.summary.toLowerCase());
  assert.ok(confirmedSummaries.some((s) => s.includes('web application')));
  assert.ok(confirmedSummaries.some((s) => s.includes('dental clinic')));
  assert.ok(confirmedSummaries.some((s) => s.includes('user authentication')));
  assert.ok(confirmedSummaries.some((s) => s.includes('booking system')));
  assert.ok(confirmedSummaries.some((s) => s.includes('contact section')));
  assert.ok(confirmedSummaries.some((s) => s.includes('april 15, 2026')));

  const missingSummaries = result.analysis.missing.map((m) => m.summary.toLowerCase());
  assert.ok(missingSummaries.some((s) => s.includes('budget amount')));
  assert.ok(missingSummaries.some((s) => s.includes('page / screen count')));
  assert.ok(!missingSummaries.some((s) => s.includes('deadline')));
});

test('5. Contradictory requirements surface at top of High priority questions and prevent false Confirmed items', () => {
  const input =
    'We need a static one-page website built in Webflow and WordPress with user authentication and an admin dashboard. We need it ASAP, though there is no rush and no strict deadline. Budget is $4,000, actually we have no budget for this.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const contradictions = result.analysis.unclear.filter((u) => u.isContradiction);
  const contradictionCategories = new Set(contradictions.map((c) => c.categoryKey));
  assert.ok(contradictionCategories.has('timeline'));
  assert.ok(contradictionCategories.has('budget'));
  assert.ok(contradictionCategories.has('scope'));
  assert.ok(contradictionCategories.has('technical'));

  // Contradiction questions must be High priority and sorted before non-contradiction questions
  assert.equal(result.questions[0].priority, 'High');
  assert.equal(result.questions[0].isContradiction, true);

  const confirmedCategories = new Set(result.analysis.confirmed.map((c) => c.categoryKey));
  assert.ok(!confirmedCategories.has('budget'));
  assert.ok(!confirmedCategories.has('timeline'));
  assert.ok(!confirmedCategories.has('technical'));
});

test('6. Platform migration request is treated as a confirmed migration path, not a platform contradiction', () => {
  const input =
    'Our skincare brand wants to migrate from Wix to Shopify with product pages, shopping cart, and checkout flow. We already have product photography ready. Target launch is May 10, 2026 and budget is $4,500.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const contradictions = result.analysis.unclear.filter((u) => u.isContradiction);
  assert.equal(contradictions.length, 0);

  const confirmedSummaries = result.analysis.confirmed.map((c) => c.summary.toLowerCase());
  assert.ok(confirmedSummaries.some((s) => s.includes('migrate') || s.includes('shopify')));
  assert.ok(confirmedSummaries.some((s) => s.includes('product pages')));
  assert.ok(confirmedSummaries.some((s) => s.includes('shopping cart')));
  assert.ok(confirmedSummaries.some((s) => s.includes('checkout flow')));
});

test('7. Negated features are recorded as exclusions rather than deliverables, and budget ranges are not flagged as contradictions', () => {
  const input =
    'Build a 4-page website in Webflow for our law firm. Pages include home, services, about, and contact. We do NOT need a blog or e-commerce. Budget is $3,000 - $4,500. Launch in 4 weeks.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const contradictions = result.analysis.unclear.filter((u) => u.isContradiction);
  assert.equal(contradictions.length, 0);

  const deliverableTexts = result.deliverables.map((d) => d.text.toLowerCase());
  assert.ok(!deliverableTexts.some((t) => t.includes('blog')));
  assert.ok(!deliverableTexts.some((t) => t.includes('e-commerce')));

  const confirmedExclusions = result.analysis.confirmed.filter((c) => c.isExclusion);
  assert.ok(confirmedExclusions.length >= 1);
  assert.match(result.brief.sections.find((s) => s.id === 'budget').content, /\$3,000 - \$4,500/);
});

test('8. Conditional ("maybe later" / "phase 2") features are classified as Unclear, never Confirmed deliverables', () => {
  const input =
    'We need a client portal for our accounting practice with user authentication and intake forms. Maybe payments later, and possibly a mobile app in phase 2. Budget is $8,000.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const confirmedDeliverables = result.deliverables.filter((d) => d.confirmed).map((d) => d.text.toLowerCase());
  assert.ok(confirmedDeliverables.some((t) => t.includes('user authentication')));
  assert.ok(confirmedDeliverables.some((t) => t.includes('intake forms')));
  assert.ok(!confirmedDeliverables.some((t) => t.includes('payment')));
  assert.ok(!confirmedDeliverables.some((t) => t.includes('mobile app')));

  const unclearSummaries = result.analysis.unclear.map((u) => u.summary.toLowerCase());
  assert.ok(unclearSummaries.some((s) => s.includes('payment') || s.includes('mobile app')));
});

test('9. SaaS founder request with vague buzzwords, tight budget, and "etc." flags all ambiguity risks', () => {
  const input =
    'Looking for an intuitive, enterprise-grade SaaS CRM dashboard with analytics, user profiles, etc. We have a tight budget and need a fast turnaround.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const vagueMatches = new Set(result.vagueTerms.map((v) => v.matchedText.toLowerCase()));
  for (const term of ['intuitive', 'enterprise-grade', 'etc.', 'tight budget', 'fast turnaround']) {
    assert.ok(vagueMatches.has(term), `Expected vague term "${term}" to be detected`);
  }

  const confirmedSummaries = result.analysis.confirmed.map((c) => c.summary.toLowerCase());
  assert.ok(confirmedSummaries.some((s) => s.includes('dashboard')));
  assert.ok(confirmedSummaries.some((s) => s.includes('analytics')));
  assert.ok(confirmedSummaries.some((s) => s.includes('user profiles')));
});

test('10. Restaurant redesign captures booking system, menu page, ready assets, and June 1 deadline', () => {
  const input =
    'Our restaurant needs an eye-catching website similar to Dishoom with an online booking system, menu page, and contact page. We will provide all photography and copy. Target launch is June 1, 2026.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const confirmedSummaries = result.analysis.confirmed.map((c) => c.summary.toLowerCase());
  assert.ok(confirmedSummaries.some((s) => s.includes('restaurant')));
  assert.ok(confirmedSummaries.some((s) => s.includes('booking system')));
  assert.ok(confirmedSummaries.some((s) => s.includes('menu page')));
  assert.ok(confirmedSummaries.some((s) => s.includes('contact page')));
  assert.ok(confirmedSummaries.some((s) => s.includes('june 1, 2026')));

  const missingSummaries = result.analysis.missing.map((m) => m.summary.toLowerCase());
  assert.ok(missingSummaries.some((s) => s.includes('budget amount')));
  assert.ok(!missingSummaries.some((s) => s.includes('deadline')));
});

test('11. Photographer portfolio request extracts Vercel hosting, gallery, contact form, and flags approximate Euro budget', () => {
  const input =
    "I'm a wedding photographer looking for a minimalist portfolio website with a media gallery and contact form. Hosting on Vercel. No rush on timeline, budget around €1,800.";

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const confirmedSummaries = result.analysis.confirmed.map((c) => c.summary.toLowerCase());
  assert.ok(confirmedSummaries.some((s) => s.includes('portfolio website')));
  assert.ok(confirmedSummaries.some((s) => s.includes('media gallery')));
  assert.ok(confirmedSummaries.some((s) => s.includes('contact form')));
  assert.ok(confirmedSummaries.some((s) => s.includes('vercel')));

  // Budget is approximate ("around €1,800") so Brief budget must stay To be confirmed
  assert.equal(result.brief.sections.find((s) => s.id === 'budget').content, 'To be confirmed');
  assert.ok(result.analysis.unclear.some((u) => u.categoryKey === 'budget'));
});

test('12. Physiotherapy clinic portal captures measurable business goal, intake forms, and 6-week timeline', () => {
  const input =
    'We run a physiotherapy clinic and need a web application for appointment booking and patient intake forms. Our goal is to reduce phone bookings by 40%. Launch in 6 weeks.';

  const result = analyzeDeterministically(input);
  assertAllPhrasesGrounded(result, input);

  const confirmedSummaries = result.analysis.confirmed.map((c) => c.summary.toLowerCase());
  assert.ok(confirmedSummaries.some((s) => s.includes('physiotherapy clinic')));
  assert.ok(confirmedSummaries.some((s) => s.includes('patient intake forms')));
  assert.ok(confirmedSummaries.some((s) => s.includes('6 weeks')));
  assert.notEqual(result.brief.sections.find((s) => s.id === 'goal').content, 'To be confirmed');
});

test('13. Evidence verification removes any ungrounded or fabricated supporting phrases', () => {
  const source = 'We need a website in Webflow.';
  const fabricated = {
    originalText: source,
    vagueTerms: [{ matchedText: 'modern', startIndex: 0, endIndex: 6 }],
    analysis: {
      confirmed: [
        { id: 'c1', categoryKey: 'overview', summary: 'Website', supportingPhrases: ['website'] },
        { id: 'c2', categoryKey: 'budget', summary: 'Invented $5,000', supportingPhrases: ['$5,000'] }
      ],
      unclear: [
        { id: 'u1', categoryKey: 'design', summary: 'Invented modern', supportingPhrases: ['modern website'] }
      ],
      missing: []
    },
    deliverables: [
      { id: 'd1', text: 'Webflow site', confirmed: true, supportingPhrase: 'Webflow' },
      { id: 'd2', text: 'Fake item', confirmed: true, supportingPhrase: 'not in source text' }
    ],
    questions: [
      { id: 'q1', priority: 'High', question: 'Confirm?', supportingPhrase: 'invented quote' }
    ]
  };

  const verified = verifyAnalysisEvidence(fabricated, source);
  assert.equal(verified.vagueTerms.length, 0);
  assert.equal(verified.analysis.confirmed.length, 1);
  assert.equal(verified.analysis.confirmed[0].id, 'c1');
  assert.equal(verified.analysis.unclear.length, 0);
  assert.equal(verified.deliverables[0].supportingPhrase, 'Webflow');
  assert.equal(verified.deliverables[1].supportingPhrase, null);
  assert.equal(verified.questions[0].supportingPhrase, null);
});

test('14. Readiness score formula is 0 when unconfirmed and increases monotonically with confirmed dimensions', () => {
  assert.equal(
    calculateReadinessScore({
      confirmed: [],
      confirmedDimensions: new Set(),
      vagueTerms: [{ matchedText: 'modern' }],
      contradictions: []
    }),
    0
  );

  const partialScore = calculateReadinessScore({
    confirmed: [
      { categoryKey: 'overview' },
      { categoryKey: 'overview' },
      { categoryKey: 'deliverables' },
      { categoryKey: 'deliverables' }
    ],
    confirmedDimensions: new Set(['overview', 'deliverables']),
    vagueTerms: [{}, {}, {}, {}],
    contradictions: []
  });
  assert.ok(partialScore > 0);

  const strongScore = calculateReadinessScore({
    confirmed: [
      { categoryKey: 'overview' },
      { categoryKey: 'deliverables' },
      { categoryKey: 'deliverables' },
      { categoryKey: 'timeline' },
      { categoryKey: 'budget' },
      { categoryKey: 'technical' }
    ],
    confirmedDimensions: new Set(['overview', 'deliverables', 'timeline', 'budget', 'technical']),
    vagueTerms: [],
    contradictions: []
  });
  assert.ok(strongScore > partialScore);
});
