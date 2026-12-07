import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { satteri } from '@astrojs/markdown-satteri';
import { checkContent, findCatalogDeepLinkQueries, findDeadAnchors, findDeadInternalLinks, findInternalLinkHrefs, findSourceAccessWarnings, validateBuildOutput, validateClaimMarkers, validateOverlayRecordConsistency, validatePracticeEvidenceScope } from './check-content.mjs';
import {
	filterPublicContent,
	filterPublicGuides,
	isPubliclyPublishable,
	validateLevel2Readiness,
	validateLevel3Readiness,
} from '../src/content/publication-policy.js';
import { normalizeCatalogTitles } from './normalize-built-catalog.mjs';
import claimReferenceLinks from '../src/markdown/claim-reference-links.js';
import { removeMatchingLeadingTitle } from '../src/markdown/guide-body.js';
import { isHttpUrl } from '../src/content/url-validation.js';

function level2Fixture() {
	const sources = new Map([
		['source-official', { data: { id: 'source-official', kind: 'official-competition', content_reviewed: true, access_status: 'accessible', authors: ['Kaggle'] } }],
		['source-author-a', { data: { id: 'source-author-a', kind: 'author-writeup', content_reviewed: true, access_status: 'accessible', authors: ['Author A'] } }],
		['source-author-b', { data: { id: 'source-author-b', kind: 'author-writeup', content_reviewed: true, access_status: 'accessible', authors: ['Author B'] } }],
	]);
	const solutions = new Map([
		['solution-example', {
			data: {
			id: 'solution-example',
			status: 'published',
			source_ids: ['source-author-a'],
				validation: { strategy: 'grouped-cross-validation', details: null },
				techniques: ['groupby-aggregation'],
				rank: { value: 4, basis: 'author-report', source_id: 'source-author-a' },
			},
		}],
	]);
	const record = {
		data: {
			id: 'competition-example',
			status: 'in-review',
			reviewed_by: 'GPT-6 Luna Max',
			reviewed_at: '2026-09-23',
			coverage: 'reviewed',
			editorial_status: 'in-review',
			kaggle_bible_completeness_level: 2,
			source_ids: ['source-official', 'source-author-a', 'source-author-b'],
			solution_ids: ['solution-example'],
			claims: [{ id: 'task', kind: 'source-reported', evidence: [{ source_id: 'source-official' }] }],
		},
		body: [
			'## Approaches',
			'Document the main approaches supported by reviewed primary sources.',
			'## Gaps',
			'Explain what the sources do not establish and which details remain unknown.',
			'## Bounded lesson',
			'State one lesson with the conditions and limits under which it may transfer.',
			'## Unresolved questions',
			'Which validation details would change the comparison?',
		].join('\n\n'),
	};
	return { record, sources, solutions };
}

function level3Fixture() {
	const fixture = level2Fixture();
	fixture.record.data.kaggle_bible_completeness_level = 3;
	fixture.record.data.solution_ids = ['solution-example', 'solution-comparison'];
	fixture.record.data.practice_ids = ['practice-example'];
	fixture.record.body += '\n\n' + [
		'## Top-solution comparison',
		'Compare source-backed validation, reported results, and methods across the reviewed solutions.',
		'## Validation and results',
		'Describe the validation setup and retain the source-reported result provenance.',
		'## Compute and reproduction',
		'Record the available compute scope and whether any component was reproduced.',
		'## Transfer limits',
		'State which conditions limit transfer of each lesson to a new experiment.',
		'## Next experiment',
		'Propose a bounded experiment that can be completed with explicitly stated resources.',
		'## Techniques',
		'Distinguish decisive techniques from methods that are merely present in a solution.',
	].join('\n\n');
	const firstSolution = fixture.solutions.get('solution-example');
	Object.assign(firstSolution.data, {
		reviewed_by: 'GPT-6 Luna Max',
		reviewed_at: '2026-09-23',
		transfer_limits: ['The source used a different validation split.'],
	});
	fixture.solutions.set('solution-comparison', {
		data: {
			...firstSolution.data,
			id: 'solution-comparison',
			source_ids: ['source-author-b'],
			transfer_limits: ['The reported result uses a different compute budget.'],
		},
	});
	const practices = new Map([
		['practice-example', {
			data: {
				id: 'practice-example',
				slug: 'validation-method',
				status: 'published',
				reviewed_by: 'GPT-6 Luna Max',
				reviewed_at: '2026-09-23',
				editorial_status: 'published',
			},
		}],
	]);
	return { ...fixture, practices };
}

function validCatalogRow() {
	return {
		id: '123',
		slug: 'example-competition',
		title: 'Example Competition',
		subtitle: '',
		competition_url: 'https://www.kaggle.com/competitions/example-competition',
		category: 'Community',
		enabled_at: '',
		deadline_at: '',
		record_state: 'undated',
		metric_abbreviation: '',
		metric_name: '',
		metric_direction: '',
		completeness_level: '1',
		completeness_label: 'catalog',
		editorial_status: 'unstarted',
		priority: '',
		work_order: '',
		learning_path_stage: '',
		guide_slug: '',
	};
}

async function writeCatalog(dist, rows = [validCatalogRow()]) {
	await writeFile(path.join(dist, 'data/competition-catalog.json'), JSON.stringify(rows));
}

test('complete Level 2 evidence map passes readiness checks', () => {
	const fixture = level2Fixture();
	assert.deepEqual(validateLevel2Readiness(fixture.record, fixture), []);
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	assert.equal(isPubliclyPublishable(fixture.record, fixture), true);
});

test('Level 3 requires a linked practice that is publicly publishable', () => {
	const fixture = level3Fixture();
	assert.deepEqual(validateLevel3Readiness(fixture.record, fixture), []);
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	assert.equal(isPubliclyPublishable(fixture.record, fixture), true);

	fixture.practices.get('practice-example').data.status = 'in-review';
	assert.ok(validateLevel3Readiness(fixture.record, fixture)
		.some((error) => error.includes('publicly publishable practice')));
	assert.equal(isPubliclyPublishable(fixture.record, fixture), false);
});

test('only reviewed Level 2+ content receives public guide routes', () => {
	const fixture = level2Fixture();
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	const catalogOnly = {
		...fixture.record,
		data: {
			...fixture.record.data,
			id: 'competition-catalog-only',
			kaggle_bible_completeness_level: 1,
		},
	};
	assert.deepEqual(
		filterPublicGuides([catalogOnly, fixture.record], fixture).map((entry) => entry.data.id),
		['competition-example'],
	);
});

test('a published guide is withheld until every linked solution is published', () => {
	const fixture = level2Fixture();
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	fixture.solutions.get('solution-example').data.status = 'in-review';
	assert.equal(isPubliclyPublishable(fixture.record, fixture), false);
	assert.deepEqual(filterPublicGuides([fixture.record], fixture), []);
});

test('claim markers become evidence links without rewriting code or existing links', () => {
	const paragraph = {
		type: 'paragraph',
		children: [
			{ type: 'text', value: 'Supported claim [claim:gain-01]. ' },
			{ type: 'inlineCode', value: '[claim:code-example]' },
			{ type: 'link', url: '/existing', children: [{ type: 'text', value: '[claim:nested-link]' }] },
			{ type: 'emphasis', children: [{ type: 'text', value: '[claim:lesson-02]' }] },
		],
	};
	const transformed = claimReferenceLinks.paragraph(paragraph);
	assert.equal(transformed.children[1].type, 'link');
	assert.equal(transformed.children[1].url, '#evidence-gain-01');
	assert.equal(transformed.children[1].data.hProperties['aria-label'], 'View evidence for gain-01');
	assert.equal(transformed.children[3].value, '[claim:code-example]');
	assert.equal(transformed.children[4].url, '/existing');
	assert.equal(transformed.children[5].children[0].url, '#evidence-lesson-02');
});

test('a claim marker inside an emphasized-only paragraph becomes an evidence link', () => {
	const paragraph = {
		type: 'paragraph',
		children: [{ type: 'strong', children: [{ type: 'text', value: '[claim:gain-01]' }] }],
	};
	const transformed = claimReferenceLinks.paragraph(paragraph);
	assert.equal(transformed.children[0].type, 'strong');
	assert.equal(transformed.children[0].children[0].type, 'link');
	assert.equal(transformed.children[0].children[0].url, '#evidence-gain-01');
});

test('the Markdown renderer links a claim marker when the whole phrase is bold', async () => {
	const renderer = await satteri({ mdastPlugins: [claimReferenceLinks] }).createRenderer({});
	const { code } = await renderer.render('**[claim:gain-01]**', { frontmatter: {} });
	assert.match(code, /<strong><a[^>]*href="#evidence-gain-01"/);
});

test('guide body omits a matching leading title but retains other content headings', () => {
	const body = '\n# Home Credit Default Risk\n\n## At a glance\nA concise orientation.';
	assert.equal(
		removeMatchingLeadingTitle(body, 'Home Credit Default Risk'),
		'\n\n## At a glance\nA concise orientation.',
	);
	assert.equal(
		removeMatchingLeadingTitle('# Different heading\n\n## At a glance', 'Home Credit Default Risk'),
		'# Different heading\n\n## At a glance',
	);
	assert.equal(removeMatchingLeadingTitle('# C#\n\n## Overview', 'C#'), '\n## Overview');
});

test('external content URLs accept only HTTP and HTTPS schemes', () => {
	assert.equal(isHttpUrl('https://www.kaggle.com/competitions/example'), true);
	assert.equal(isHttpUrl('http://example.com/source'), true);
	for (const value of ['javascript:alert(1)', 'data:text/html,hello', 'file:///etc/passwd', 'mailto:editor@example.com', '/relative/path']) {
		assert.equal(isHttpUrl(value), false, `${value} must not be accepted`);
	}
});

test('claim marker validation ignores code and already-linked markers', async () => {
	const errors = [];
	await validateClaimMarkers(errors, {
		competitions: [{
			file: 'competition-sample.md',
			data: { id: 'competition-sample', claims: [{ id: 'supported-claim' }] },
			body: [
				'A supported statement [claim:supported-claim].',
				'',
				'`[claim:inline-code]` and [claim:linked](https://example.com).',
				'',
				'```md',
				'[claim:fenced-code]',
				'```',
			].join(String.fromCharCode(10)),
		}],
		practices: [],
	});
	assert.deepEqual(errors, []);
});

test('claim marker validation still rejects unresolved markers in prose', async () => {
	const errors = [];
	await validateClaimMarkers(errors, {
		competitions: [{
			file: 'competition-sample.md',
			data: { id: 'competition-sample', claims: [] },
			body: 'Plain prose [claim:missing-claim] and `[claim:literal]`.',
		}],
		practices: [],
	});
	assert.deepEqual(errors, [
		'competition-sample.md (competition-sample): unresolved claim marker "[claim:missing-claim]"',
	]);
});

test('guide evidence references must target claims rendered on that guide', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-guide-claim-target-'));
	try {
		const competitions = path.join(root, 'src/content/competitions');
		const solutions = path.join(root, 'src/content/solutions');
		const sources = path.join(root, 'src/content/sources');
		await mkdir(competitions, { recursive: true });
		await mkdir(solutions, { recursive: true });
		await mkdir(sources, { recursive: true });
		await writeFile(path.join(competitions, 'competition-sample.md'), [
			'---',
			'id: competition-sample',
			'status: draft',
			'slug: sample',
			'kaggle_bible_completeness_level: 2',
			'solution_ids:',
			'  - solution-linked',
			'claims:',
			'  - id: guide-claim',
			'    kind: editorial-inference',
			'    evidence: []',
			'    supports_claim_refs:',
			'      - competition-other#other-claim',
			'---',
			'',
			'# Sample guide',
		].join('\n'));
		await writeFile(path.join(competitions, 'competition-other.md'), [
			'---',
			'id: competition-other',
			'status: draft',
			'slug: other',
			'source_ids:',
			'  - source-claim',
			'claims:',
			'  - id: other-claim',
			'    kind: source-reported',
			'    evidence:',
			'      - source_id: source-claim',
			'        locator: Results section',
			'        support_summary: The source reports this result.',
			'    supports_claim_refs: []',
			'---',
			'',
			'# Other guide',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-linked.yaml'), [
			'id: solution-linked',
			'competition_id: competition-sample',
			'claims: []',
		].join('\n'));
		await writeFile(path.join(sources, 'source-claim.yaml'), 'id: source-claim\n');

		const result = await checkContent(root, { report: false });
		assert.ok(result.errors.some((error) => error.includes('target "competition-other#other-claim" is not rendered in the competition-sample guide')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built catalog guide links require an eligible Level 2+ record and an emitted route', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-built-guide-route-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');

		const levelOne = level2Fixture();
		levelOne.record.data.slug = 'catalog-only';
		levelOne.record.data.kaggle_bible_completeness_level = 1;
		levelOne.record.data.status = 'published';
		levelOne.record.data.editorial_status = 'published';
		await mkdir(path.join(dist, 'competitions/catalog-only'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/catalog-only/index.html'), '<main>not a guide</main>');
		await writeCatalog(dist, [{
			...validCatalogRow(),
			completeness_level: '1',
			completeness_label: 'catalog',
			guide_slug: 'catalog-only',
		}]);
		const levelOneEntries = {
			competitions: [levelOne.record],
			solutions: [...levelOne.solutions.values()],
			sources: [...levelOne.sources.values()],
			practices: [],
			reproductions: [],
		};
		const levelOneErrors = [];
		await validateBuildOutput(root, levelOneEntries, levelOne, Object.values(levelOneEntries).flat(), levelOneErrors);
		assert.ok(levelOneErrors.some((error) => error.includes('does not point to a published, reviewed Level 2+ guide')));
		assert.ok(levelOneErrors.some((error) => error.includes('non-public competition has a guide route')));

		const eligible = level2Fixture();
		eligible.record.data.slug = 'evidence-map';
		eligible.record.data.kaggle_slug = 'example-competition';
		eligible.record.data.meta_kaggle_id = '123';
		eligible.record.data.status = 'published';
		eligible.record.data.editorial_status = 'published';
		const eligibleEntries = {
			competitions: [eligible.record],
			solutions: [...eligible.solutions.values()],
			sources: [...eligible.sources.values()],
			practices: [],
			reproductions: [],
		};
		const eligibleCatalogRow = {
			...validCatalogRow(),
			completeness_level: '2',
			completeness_label: 'evidence-map',
			editorial_status: 'published',
			guide_slug: 'evidence-map',
			reviewed_by: 'GPT-6 Luna Max',
			reviewed_at: '2026-09-23',
		};
		await writeCatalog(dist, [eligibleCatalogRow]);
		const missingRouteErrors = [];
		await validateBuildOutput(root, eligibleEntries, eligible, Object.values(eligibleEntries).flat(), missingRouteErrors);
		assert.ok(missingRouteErrors.some((error) => error.includes('has no generated page at dist/competitions/evidence-map/index.html')));

		await mkdir(path.join(dist, 'competitions/evidence-map'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/evidence-map/index.html'), '<main>published evidence map</main>');
		const emittedRouteErrors = [];
		await validateBuildOutput(root, eligibleEntries, eligible, Object.values(eligibleEntries).flat(), emittedRouteErrors);
		assert.deepEqual(emittedRouteErrors, []);

		await writeCatalog(dist, [{ ...eligibleCatalogRow, id: '456' }]);
		const mismatchedGuideErrors = [];
		await validateBuildOutput(root, eligibleEntries, eligible, Object.values(eligibleEntries).flat(), mismatchedGuideErrors);
		assert.ok(mismatchedGuideErrors.some((error) => error.includes('does not match catalog competition "456" / "example-competition"')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built catalog rejects published evidence guides without evidence review metadata', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-catalog-review-receipt-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist, [{
			...validCatalogRow(),
			completeness_level: '2',
			completeness_label: 'evidence-map',
			editorial_status: 'published',
			guide_slug: 'home-credit-default-risk',
		}]);
		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));
		const errors = [];
		await validateBuildOutput(root, entries, collections, [], errors);
		assert.ok(errors.some((error) => error.includes('requires a reviewer receipt for a published evidence guide')));
		assert.ok(errors.some((error) => error.includes('requires a valid review date for a published evidence guide')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('Level 1 catalog rows do not require guide review metadata', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-legacy-catalog-receipt-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		const row = { ...validCatalogRow() };
		await writeCatalog(dist, [row]);
		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));
		const errors = [];
		await validateBuildOutput(root, entries, collections, [], errors);
		assert.deepEqual(errors, []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built practice pages exist only for publicly publishable practice records', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-built-practice-route-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);

		const practice = {
			file: 'src/content/practices/practice-validation-checks.md',
			data: {
				id: 'practice-example',
				slug: 'validation-method',
				status: 'published',
				reviewed_by: 'GPT-6 Luna Max',
				reviewed_at: '2026-09-23',
				editorial_status: 'published',
			},
		};
		const entries = { competitions: [], solutions: [], sources: [], practices: [practice], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [
			name,
			new Map(entries[name].map((entry) => [entry.data.id, entry])),
		]));
		const missingRouteErrors = [];
		await validateBuildOutput(root, entries, collections, [practice], missingRouteErrors);
		assert.ok(missingRouteErrors.some((error) => error.includes('published practice has no generated page at dist/practices/validation-method/index.html')));

		await mkdir(path.join(dist, 'practices/validation-method'), { recursive: true });
		await writeFile(path.join(dist, 'practices/validation-method/index.html'), '<main>reviewed practice</main>');
		const emittedRouteErrors = [];
		await validateBuildOutput(root, entries, collections, [practice], emittedRouteErrors);
		assert.equal(emittedRouteErrors.some((error) => error.includes('practice has no generated page')), false);

		practice.data.status = 'in-review';
		const hiddenRouteErrors = [];
		await validateBuildOutput(root, entries, collections, [practice], hiddenRouteErrors);
		assert.ok(hiddenRouteErrors.some((error) => error.includes('non-public practice has a detail route')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built pages fail the dead-anchor gate when a nav link points at a missing id', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-dead-anchor-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// Direct scan behavior: a fragment link without a matching id is dead, a
		// matching id is fine, and a bare href="#" is a top-of-page link, not an anchor.
		assert.deepEqual(findDeadAnchors('<nav><a href="#practices-heading">Related practices</a><a href="#">top</a></nav><h2 id="evidence-heading">Evidence</h2>'), ['practices-heading']);
		assert.deepEqual(findDeadAnchors('<nav><a href="#evidence-heading">Evidence</a><a href="#">top</a></nav><h2 id="evidence-heading">Evidence</h2>'), []);

		// A fixture guide page whose nav advertises #practices-heading without the
		// section (the pilot's dead-anchor shape) must fail the gate.
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/example-guide/index.html'),
			'<nav class="section-nav"><a href="#solutions-heading">Detailed solution records</a><a href="#practices-heading">Related practices</a></nav><main id="main-content"><h2 id="solutions-heading">Solution comparison</h2></main>');
		const deadErrors = [];
		await validateBuildOutput(root, entries, collections, [], deadErrors);
		assert.ok(deadErrors.some((error) => error.includes('dist/competitions/example-guide/index.html') && error.includes('#practices-heading')));

		// The same page with the heading present (plus a bare "#" link) must pass.
		await writeFile(path.join(dist, 'competitions/example-guide/index.html'),
			'<nav class="section-nav"><a href="#solutions-heading">Detailed solution records</a><a href="#practices-heading">Related practices</a><a href="#">top of page</a></nav><main id="main-content"><h2 id="solutions-heading">Solution comparison</h2><h2 id="practices-heading">Related reviewed practices</h2></main>');
		const cleanErrors = [];
		await validateBuildOutput(root, entries, collections, [], cleanErrors);
		assert.deepEqual(cleanErrors, []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

// Issue #166: cross-route internal link gate fixtures. The acceptance review
// at b27e480 found 2 dead internal links on the published llm-detect guide
// (../solutions/... — no such route); PR #167 de-linked them. Record
// references are validated by ID (validateDirectReferences) and same-page
// fragments by findDeadAnchors, so this gate is the only check over built
// hrefs that cross routes.
test('built pages fail the cross-route link gate when an internal href has no built route', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-cross-route-link-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// Direct scan behavior: same-page fragments, bare "#", external hosts,
		// mailto, and protocol-relative URLs are not internal link candidates;
		// relative and root-absolute hrefs are, deduplicated per page, and
		// attribute names such as data-href do not match.
		assert.deepEqual(findInternalLinkHrefs(
			'<a href="#section">fragment</a><a href="#">top</a><a href="https://example.com/x">external</a>'
			+ '<a href="mailto:editor@example.com">mail</a><a href="//cdn.example.com/x">protocol-relative</a>'
			+ '<span data-href="/not-an-attribute">guard</span>'
		), []);
		assert.deepEqual(findInternalLinkHrefs(
			'<a href="../solutions/example-solution/">a</a><a href="/competitions/example-guide/">b</a>'
			+ '<a href="../../practices/example-practice/">c</a><a href="../solutions/example-solution/">a again</a>'
		), ['../solutions/example-solution/', '/competitions/example-guide/', '../../practices/example-practice/']);

		// The llm-detect dead-link shape: a relative ../solutions/... href on a
		// guide page with no such emitted route fails, naming the page, the
		// href, and the expected route.
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		const guidePage = path.join(dist, 'competitions/example-guide/index.html');
		await writeFile(guidePage, '<a href="../solutions/example-solution/">Solution record</a>');
		const deadLinks = await findDeadInternalLinks(root, guidePage, await readFile(guidePage, 'utf8'));
		assert.deepEqual(deadLinks, [{
			href: '../solutions/example-solution/',
			expected: 'dist/competitions/solutions/example-solution/index.html',
		}]);
		const deadErrors = [];
		await validateBuildOutput(root, entries, collections, [], deadErrors);
		assert.ok(deadErrors.some((error) => error.includes('dist/competitions/example-guide/index.html')
			&& error.includes('"../solutions/example-solution/"')
			&& error.includes('dist/competitions/solutions/example-solution/index.html')), JSON.stringify(deadErrors));

		// A root-absolute dead route fails too.
		await writeFile(guidePage, '<a href="/solutions/example-solution/">Missing route</a>');
		const absoluteErrors = [];
		await validateBuildOutput(root, entries, collections, [], absoluteErrors);
		assert.ok(absoluteErrors.some((error) => error.includes('dist/competitions/example-guide/index.html')
			&& error.includes('"/solutions/example-solution/"')
			&& error.includes('dist/solutions/example-solution/index.html')), JSON.stringify(absoluteErrors));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built pages with live cross-route links, assets, fragments, and external links pass', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-live-cross-route-link-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/index.html'), '<main>catalog</main>');
		await mkdir(path.join(dist, 'practices/example-practice'), { recursive: true });
		await writeFile(path.join(dist, 'practices/example-practice/index.html'), '<main>practice</main>');
		await writeFile(path.join(dist, '404.html'), '<main>404</main>');

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// Live routes (relative and root-absolute, with and without trailing
		// slash), query strings, static assets, an extensionless .html page, a
		// cross-route fragment link, a same-page fragment with a matching id,
		// and external links all resolve or stay untouched.
		await writeFile(path.join(dist, 'competitions/example-guide/index.html'), [
			'<a href="../../practices/example-practice/">Practice</a>',
			'<a href="/competitions/">Catalog</a>',
			'<a href="/competitions/?view=all">Archive</a>',
			'<a href="/data/competition-catalog.json">Catalog JSON</a>',
			'<a href="/404">Not found page</a>',
			'<a href="/practices/example-practice/#section">Practice section</a>',
			'<a href="#section">Section</a><h2 id="section">Section</h2>',
			'<a href="https://example.com/x">External</a>',
			'<a href="mailto:editor@example.com">Mail</a>',
			'<a href="//cdn.example.com/x">Protocol-relative</a>',
		].join(''));
		const errors = [];
		await validateBuildOutput(root, entries, collections, [], errors);
		assert.deepEqual(errors, []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('same-page fragments stay owned by the dead-anchor gate and are not double-reported', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-fragment-ownership-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// A dead same-page fragment is reported once by the anchor gate; the
		// cross-route link gate never names a "#..." href.
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/example-guide/index.html'),
			'<a href="#missing-section">Missing section</a><a href="#">top</a>');
		const fragmentErrors = [];
		await validateBuildOutput(root, entries, collections, [], fragmentErrors);
		assert.ok(fragmentErrors.some((error) => error.includes('dist/competitions/example-guide/index.html')
			&& error.includes('dead same-page anchor') && error.includes('#missing-section')), JSON.stringify(fragmentErrors));
		assert.equal(fragmentErrors.some((error) => error.includes('dead internal link')), false, JSON.stringify(fragmentErrors));

		// A query-only href targets the current page and is not a cross-route
		// candidate; fragments and bare "#" stay out of the link scan entirely.
		assert.deepEqual(await findDeadInternalLinks(root, path.join(dist, 'competitions/example-guide/index.html'),
			'<a href="?view=all">query</a><a href="#top">fragment</a><a href="#">top</a>'), []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('incomplete Level 2 evidence map fails readiness and cannot be published', () => {
	const fixture = level2Fixture();
	fixture.record.data.coverage = 'partial';
	fixture.record.data.reviewed_by = null;
	fixture.record.data.reviewed_at = null;
	fixture.record.data.source_ids = [];
	fixture.record.data.solution_ids = [];
	fixture.record.data.claims = [];
	fixture.record.body = '';
	const errors = validateLevel2Readiness(fixture.record, fixture);
	assert.ok(errors.some((error) => error.includes('coverage: reviewed')));
	assert.ok(errors.some((error) => error.includes('structured solution')));
	assert.ok(errors.some((error) => error.includes('bounded lesson or suggested experiment')));
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	assert.equal(isPubliclyPublishable(fixture.record, fixture), false);
});

test('draft and in-review entries stay out of public content selections', () => {
	const published = {
		status: 'published',
		reviewed_by: 'GPT-6 Luna Max',
		reviewed_at: '2026-09-23',
	};
	const draft = { ...published, id: 'draft', status: 'draft' };
	const inReview = { ...published, id: 'review', status: 'in-review' };
	const ready = { ...published, id: 'ready' };
	assert.deepEqual(filterPublicContent([draft, inReview, ready]).map((entry) => entry.id), ['ready']);
	assert.equal(isPubliclyPublishable({ ...ready, reviewed_at: null }), false);
});

test('broken references report the source record and field', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-content-'));
	try {
		const directory = path.join(root, 'src/content/competitions');
		await mkdir(directory, { recursive: true });
		await writeFile(path.join(directory, 'competition-orphan.md'), [
			'---',
			'id: competition-orphan',
			'status: draft',
			'source_ids:',
			'  - source-missing',
			'---',
			'',
			'# Draft',
			'',
			'Unresolved marker [claim:missing-claim].',
		].join('\n'));
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('competition-orphan.md (competition-orphan): source_ids references missing sources "source-missing"')));
		assert.ok(result.errors.some((error) => error.includes('unresolved claim marker "[claim:missing-claim]"')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('published records without evidence review fail with their file and ID', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-review-'));
	try {
		const directory = path.join(root, 'src/content/competitions');
		await mkdir(directory, { recursive: true });
		await writeFile(path.join(directory, 'competition-unreviewed.md'), [
			'---',
			'id: competition-unreviewed',
			'status: published',
			'reviewed_by: null',
			'reviewed_at: null',
			'---',
			'',
			'# Not reviewed',
		].join('\n'));
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('competition-unreviewed.md (competition-unreviewed): published content needs valid evidence review and published editorial state')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('known resource records require a supporting claim', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-resource-'));
	try {
		const competitions = path.join(root, 'src/content/competitions');
		const solutions = path.join(root, 'src/content/solutions');
		await mkdir(competitions, { recursive: true });
		await mkdir(solutions, { recursive: true });
		await writeFile(path.join(competitions, 'competition-resource-test.md'), [
			'---',
			'id: competition-resource-test',
			'status: draft',
			'solution_ids:',
			'  - solution-resource-test',
			'---',
			'',
			'# Resource test',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-resource-test.yaml'), [
			'id: solution-resource-test',
			'status: draft',
			'competition_id: competition-resource-test',
			'resources:',
			'  - id: training-run',
			'    basis: source-reported',
			'    claim_id: null',
		].join('\n'));
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('resources.training-run.claim_id is required when resource basis is known')));

		await writeFile(path.join(solutions, 'solution-resource-test.yaml'), [
			'id: solution-resource-test',
			'status: draft',
			'competition_id: competition-resource-test',
			'resources:',
			'  - id: training-run',
			'    basis: unknown',
			'    claim_id: null',
		].join('\n'));
		const unknownResource = await checkContent(root, { report: false });
		assert.equal(unknownResource.ok, true, unknownResource.errors.join('\n'));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('completed reproductions require a run receipt and matching solution claim', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-reproduction-'));
	try {
		const competitions = path.join(root, 'src/content/competitions');
		const solutions = path.join(root, 'src/content/solutions');
		const reproductions = path.join(root, 'src/content/reproductions');
		await mkdir(competitions, { recursive: true });
		await mkdir(solutions, { recursive: true });
		await mkdir(reproductions, { recursive: true });
		await writeFile(path.join(competitions, 'competition-reproduction-test.md'), [
			'---',
			'id: competition-reproduction-test',
			'status: draft',
			'solution_ids:',
			'  - solution-a',
			'  - solution-b',
			'---',
			'',
			'# Reproduction test',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-a.yaml'), [
			'id: solution-a',
			'status: draft',
			'competition_id: competition-reproduction-test',
			'claims:',
			'  - id: observed-result',
			'    kind: reproduced',
			'    evidence: []',
			'    supports_claim_refs: []',
			'    reproduction_ids:',
			'      - reproduction-a',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-b.yaml'), [
			'id: solution-b',
			'status: draft',
			'competition_id: competition-reproduction-test',
			'claims: []',
		].join('\n'));
		await writeFile(path.join(reproductions, 'reproduction-a.yaml'), [
			'id: reproduction-a',
			'solution_id: solution-b',
			'status: completed',
			'claim_ids: []',
			'artifacts:',
			'  - ""',
		].join('\n'));

		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('non-empty artifact references')));
		assert.ok(result.errors.some((error) => error.includes('completed reproduction requires code.revision')));
		assert.ok(result.errors.some((error) => error.includes('must match the supporting solution and claim IDs')));

		await writeFile(path.join(reproductions, 'reproduction-a.yaml'), [
			'id: reproduction-a',
			'solution_id: solution-a',
			'status: completed',
			'code:',
			'  url: null',
			'  revision: abc123',
			'  local_changes: null',
			'  snapshot_ref: artifacts/source-code-snapshot.tar.gz',
			'data:',
			'  source_url: null',
			'  version_or_fingerprint: sha256:dataset123',
			'  split_definition: fixed validation holdout',
			'  access_requirements: null',
			'environment:',
			'  dependency_lock_or_image: lockfile hash abc123',
			'  operating_system: Linux x86_64',
			'  hardware: CPU-only',
			'  seeds: [42]',
			'command: node reproduce.mjs',
			'expected:',
			'  metric_id: auc',
			'  split: local-cv',
			'  value: 0.8',
			'  tolerance: 0.001',
			'  tolerance_rationale: rounded source-reported value',
			'observed:',
			'  value: 0.801',
			'  fold_results: [0.801]',
			'  wall_hours: null',
			'  peak_memory_gb: null',
			'claim_ids:',
			'  - observed-result',
			'artifacts:',
			'  - artifacts/source-code-snapshot.tar.gz',
			'  - artifacts/observed-result.json',
			'executed_by: test runner',
			'executed_at: 2026-09-23',
			'limitations: []',
		].join('\n'));
		const matched = await checkContent(root, { report: false });
		assert.equal(matched.ok, true, matched.errors.join('\n'));

		const completeReceipt = await readFile(path.join(reproductions, 'reproduction-a.yaml'), 'utf8');
		await writeFile(path.join(reproductions, 'reproduction-a.yaml'), completeReceipt
			.replace('  snapshot_ref: artifacts/source-code-snapshot.tar.gz\n', '')
			.replace('  - artifacts/source-code-snapshot.tar.gz\n', ''));
		const untraceableCode = await checkContent(root, { report: false });
		assert.ok(untraceableCode.errors.some((error) => error.includes('requires an HTTP(S) code.url or a code.snapshot_ref included in artifacts')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output rejects a draft record ID', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-build-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-hidden.md'), [
			'---',
			'id: competition-hidden',
			'status: draft',
			'slug: hidden-guide',
			'kaggle_slug: hidden-guide',
			'---',
			'',
			'# Hidden draft',
		].join('\n'));
		await writeFile(path.join(dist, 'index.html'), '<p>competition-hidden</p>');
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('non-published record ID appears in the built public output')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output rejects draft titles and body text without record IDs', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-build-text-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-private-guide.md'), [
			'---',
			'id: competition-private-guide',
			'status: draft',
			'title: Unpublished Pilot Evidence Guide',
			'summary: A unique unpublished summary about applicant history and validation boundaries.',
			'slug: private-guide',
			'kaggle_slug: private-guide',
			'---',
			'',
			'# Private draft',
			'',
			'This distinctive paragraph describes a private validation procedure that must not appear in the public website output.',
		].join('\n'));
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';

		await writeFile(path.join(dist, 'index.html'), '<h2>Unpublished Pilot Evidence Guide</h2>');
		const titleResult = await checkContent(root, { report: false });
		assert.ok(titleResult.errors.some((error) => error.includes('non-published title appears')));

		await writeFile(path.join(dist, 'index.html'), '<p>This distinctive paragraph describes a private validation procedure that must not appear in the public website output.</p>');
		const bodyResult = await checkContent(root, { report: false });
		assert.ok(bodyResult.errors.some((error) => error.includes('non-published body paragraph')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output rejects short draft titles, claims, and fenced code text', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-build-short-text-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-hidden-short.md'), [
			'---',
			'id: competition-hidden-short',
			'status: draft',
			'title: CatBoost',
			'summary: Secret summary',
			'claims:',
			'  - id: private-claim',
			'    kind: editorial-inference',
			'    statement: LightGBM',
			'slug: hidden-short',
			'kaggle_slug: hidden-short',
			'---',
			'',
			'```text',
			'XGBoost',
			'```',
		].join('\n'));
		await writeFile(path.join(dist, 'index.html'), [
			'<meta name="description" content="Secret summary">',
			'<h1>CatBoost</h1>',
			'<p>LightGBM</p>',
			'<pre><code>XGBoost</code></pre>',
		].join('\n'));
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';

		const result = await checkContent(root, { report: false });
		assert.ok(result.errors.some((error) => error.includes('non-published title appears')));
		assert.ok(result.errors.some((error) => error.includes('non-published summary appears')));
		assert.ok(result.errors.some((error) => error.includes('non-published claim private-claim appears')));
		assert.ok(result.errors.some((error) => error.includes('non-published body paragraph')));

		await writeFile(path.join(dist, 'index.html'), [
			'<meta name="description" content="Secret summary was included in this public snippet">',
			'<p>LightGBM was used to select the model.</p>',
			'<pre><code>Diagnostics: XGBoost was selected.</code></pre>',
		].join('\n'));
		const embeddedResult = await checkContent(root, { report: false });
		assert.ok(embeddedResult.errors.some((error) => error.includes('non-published summary appears')));
		assert.ok(embeddedResult.errors.some((error) => error.includes('non-published claim private-claim appears')));
		assert.ok(embeddedResult.errors.some((error) => error.includes('non-published body paragraph')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output does not reject heading-only boilerplate shared with published guides', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-heading-boilerplate-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-heading-boilerplate.md'), [
			'---',
			'id: competition-heading-boilerplate',
			'status: draft',
			'title: Unpublished Heading Boilerplate Guide',
			'summary: A unique unpublished summary about heading handling in the built output check.',
			'slug: heading-boilerplate',
			'kaggle_slug: heading-boilerplate',
			'---',
			'',
			'## At a glance',
			'',
			'A unique draft orientation paragraph that appears nowhere in the public build.',
		].join('\n'));
		await writeFile(path.join(dist, 'index.html'), '<main><article><h2>At a glance</h2><p>Published guide orientation text for a different competition.</p></article></main>');
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';

		const result = await checkContent(root, { report: false });
		assert.ok(
			!result.errors.some((error) => error.includes('appears in the built public output')),
			`heading-only template boilerplate must not trigger the leak check: ${JSON.stringify(result.errors)}`,
		);
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output still rejects duplicated body text and substantive heading text', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-heading-duplicates-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-heading-duplicates.md'), [
			'---',
			'id: competition-heading-duplicates',
			'status: draft',
			'title: Unpublished Heading Duplicate Guide',
			'summary: A unique unpublished summary about duplicate body text in the built output check.',
			'slug: heading-duplicates',
			'kaggle_slug: heading-duplicates',
			'---',
			'',
			'Use rank averaging.',
			'',
			'## A substantive heading duplicated from public output here',
			'',
			'Another unique draft paragraph with no public counterpart whatsoever.',
		].join('\n'));
		await writeFile(path.join(dist, 'index.html'), [
			'<main><article>',
			'<p>Use rank averaging.</p>',
			'<h2>A substantive heading duplicated from public output here</h2>',
			'</article></main>',
		].join('\n'));
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';

		const result = await checkContent(root, { report: false });
		const bodyParagraphErrors = result.errors.filter((error) => error.includes('non-published body paragraph'));
		// The duplicated short body paragraph (fuzzy branch) and the duplicated substantive
		// heading (exact branch) must both still trigger; the unique paragraph must not.
		assert.ok(bodyParagraphErrors.some((error) => error.includes('body paragraph 1 appears')), JSON.stringify(result.errors));
		assert.ok(bodyParagraphErrors.some((error) => error.includes('body paragraph 2 appears')), JSON.stringify(result.errors));
		assert.equal(bodyParagraphErrors.length, 2, JSON.stringify(result.errors));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built catalog validation rejects rows missing the required schema', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-catalog-schema-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeFile(path.join(dist, 'data/competition-catalog.json'), '[{}]');
		process.env.CHECK_BUILT_CONTENT = '1';

		const result = await checkContent(root, { report: false });
		assert.ok(result.errors.some((error) => error.includes('row 1 is missing required string "id"')));
		assert.ok(result.errors.some((error) => error.includes('row 1 is missing required string "record_state"')));

		await writeCatalog(dist, [{ ...validCatalogRow(), title: '' }]);
		const blankTitle = await checkContent(root, { report: false });
		assert.ok(blankTitle.errors.some((error) => error.includes('row 1 requires a non-empty "title"')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built catalog fills missing source titles from stable competition slugs', () => {
	const rows = normalizeCatalogTitles([
		{ id: '1', slug: 'untitled-competition', title: '' },
		{ id: '2', slug: 'named-competition', title: 'Named Competition' },
	]);
	assert.equal(rows[0].title, 'untitled-competition');
	assert.equal(rows[1].title, 'Named Competition');
});

test('built-output validation fails when the build or catalog asset is missing', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-build-missing-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		process.env.CHECK_BUILT_CONTENT = '1';
		const noBuild = await checkContent(root, { report: false });
		assert.ok(noBuild.errors.some((error) => error.includes('build output is missing')));

		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		const noCatalog = await checkContent(root, { report: false });
		assert.ok(noCatalog.errors.some((error) => error.includes('required catalog asset is missing or invalid')));

		await writeCatalog(dist, []);
		const emptyCatalog = await checkContent(root, { report: false });
		assert.ok(emptyCatalog.errors.some((error) => error.includes('catalog must contain at least one competition row')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('stale deep-link scanner reads archive-view queries only', () => {
	assert.deepEqual(findCatalogDeepLinkQueries('[x](/competitions/?view=all&q=titanic)'), ['titanic']);
	assert.deepEqual(findCatalogDeepLinkQueries('[x](/competitions/?q=humpback-whale-identification&view=all)'), ['humpback-whale-identification']);
	// Percent-encoding is decoded before the catalog lookup.
	assert.deepEqual(findCatalogDeepLinkQueries('[x](/competitions/?view=all&q=siim%2Dacr-pneumothorax)'), ['siim-acr-pneumothorax']);
	assert.deepEqual(findCatalogDeepLinkQueries('<a href="/competitions/?view=all&amp;q=birdsong-recognition">x</a>'), ['birdsong-recognition']);
	// Archive view without a query, a non-archive view, and an empty query stay allowed.
	assert.deepEqual(findCatalogDeepLinkQueries('[x](/competitions/?view=all) [](/competitions/?view=grid&q=titanic) [x](/competitions/?view=all&q=)'), []);
});

test('docs deep-links to published guides fail the stale archive-link gate', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-stale-deep-link-'));
	try {
		const publicData = path.join(root, 'public/data');
		await mkdir(publicData, { recursive: true });
		await writeFile(path.join(publicData, 'competition-catalog.json'), JSON.stringify([
			{
				...validCatalogRow(),
				completeness_level: '2',
				completeness_label: 'evidence-map',
				editorial_status: 'published',
				guide_slug: 'example-competition',
				reviewed_by: 'GPT-6 Luna Max',
				reviewed_at: '2026-09-23',
			},
			{ ...validCatalogRow(), id: '999', slug: 'future-competition', editorial_status: 'queued', guide_slug: '' },
		]));
		const docs = path.join(root, 'docs');
		await mkdir(docs, { recursive: true });

		// A fixture docs page carrying the stale archive deep-link must fail.
		await writeFile(path.join(docs, 'stale-link.md'), [
			'# Stale path page',
			'',
			'[Example](/competitions/?view=all&q=example-competition): imbalanced classification.',
		].join('\n'));
		const stale = await checkContent(root, { report: false });
		assert.equal(stale.ok, false);
		assert.ok(stale.errors.some((error) => error.includes('docs/stale-link.md')
			&& error.includes('published guide "example-competition"')
			&& error.includes('/competitions/example-competition/')), JSON.stringify(stale.errors));

		// The corrected page linking the guide route must pass.
		await writeFile(path.join(docs, 'stale-link.md'), [
			'# Corrected path page',
			'',
			'[Example](/competitions/example-competition/): Level 2 evidence map for imbalanced classification.',
		].join('\n'));
		const corrected = await checkContent(root, { report: false });
		assert.equal(corrected.ok, true, corrected.errors.join('\n'));

		// The site docs collection is scanned too, in both parameter order.
		const siteDocs = path.join(root, 'src/content/docs');
		await mkdir(siteDocs, { recursive: true });
		await writeFile(path.join(siteDocs, 'path.mdx'), [
			'---',
			'title: Path',
			'---',
			'',
			'[Example](/competitions/?q=example-competition&view=all): imbalanced classification.',
		].join('\n'));
		const siteStale = await checkContent(root, { report: false });
		assert.ok(siteStale.errors.some((error) => error.includes('src/content/docs/path.mdx')
			&& error.includes('/competitions/example-competition/')), JSON.stringify(siteStale.errors));

		// A deep-link for a competition without a published guide stays allowed.
		await rm(path.join(siteDocs, 'path.mdx'), { force: true });
		await writeFile(path.join(docs, 'stale-link.md'), [
			'# Pending path page',
			'',
			'[Future](/competitions/?view=all&q=future-competition): guide pending.',
		].join('\n'));
		const pending = await checkContent(root, { report: false });
		assert.equal(pending.ok, true, pending.errors.join('\n'));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});


function publishedGuideFixture() {
	const eligible = level2Fixture();
	eligible.record.data.slug = 'evidence-map';
	eligible.record.data.kaggle_slug = 'example-competition';
	eligible.record.data.meta_kaggle_id = '123';
	eligible.record.data.status = 'published';
	eligible.record.data.editorial_status = 'published';
	const entries = {
		competitions: [eligible.record],
		solutions: [...eligible.solutions.values()],
		sources: [...eligible.sources.values()],
		practices: [],
		reproductions: [],
	};
	return { entries, collections: eligible };
}

test('reverse catalog gate fails when a published guide has no matching catalog row', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-reverse-catalog-missing-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		const { entries, collections } = publishedGuideFixture();

		// Catalog sync is manual: a row for an unrelated competition leaves the
		// published guide unlinked, which must fail with the guide identity named.
		await writeCatalog(dist, [{ ...validCatalogRow(), id: '9999', slug: 'unrelated-competition' }]);
		const errors = [];
		await validateBuildOutput(root, entries, collections, Object.values(entries).flat(), errors);
		assert.ok(
			errors.some((error) => error.includes('published guide "evidence-map" (competition-example, Meta Kaggle id 123) has no catalog row matching its Meta Kaggle identity')),
			JSON.stringify(errors),
		);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('reverse catalog gate fails when the catalog row mismatches the guide identity', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-reverse-catalog-mismatch-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		const { entries, collections } = publishedGuideFixture();

		// The row carries the guide's competition slug but a different Meta Kaggle
		// id and no guide link, so catalogGuideMatchesRecord fails and the reverse
		// gate must name the guide slug and record identity.
		await writeCatalog(dist, [{ ...validCatalogRow(), id: '456' }]);
		const errors = [];
		await validateBuildOutput(root, entries, collections, Object.values(entries).flat(), errors);
		assert.ok(
			errors.some((error) => error.includes('published guide "evidence-map" (competition-example, Meta Kaggle id 123) has no catalog row matching its Meta Kaggle identity')),
			JSON.stringify(errors),
		);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('overlay/record consistency gate fails the published-vs-pending-review contradiction', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-overlay-mismatch-'));
	try {
		const directory = path.join(root, 'src/content/competitions');
		const data = path.join(root, 'data');
		await mkdir(directory, { recursive: true });
		await mkdir(data, { recursive: true });
		await writeFile(path.join(directory, 'competition-overlay-mismatch.md'), [
			'---',
			'id: competition-overlay-mismatch',
			'status: draft',
			'editorial_status: in-review',
			'kaggle_bible_completeness_level: 2',
			'meta_kaggle_id: "424242"',
			'slug: overlay-mismatch',
			'kaggle_slug: overlay-mismatch',
			'---',
			'',
			'# Pending review guide',
		].join('\n'));
		await writeFile(path.join(data, 'competition-editorial.csv'), [
			'id,completeness_level,editorial_status,priority,work_order,learning_path_stage,guide_slug,reviewed_by,reviewed_at,notes',
			'424242,2,published,,1,,overlay-mismatch,Reviewer A,2026-12-06,published while the record awaits review',
			'424243,1,queued,,,beginner,,,2026-12-06,queued without a guide record',
		].join('\n'));

		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('data/competition-editorial.csv: row 2 (competition "424242") editorial_status "published" disagrees with guide record "competition-overlay-mismatch" editorial_status "in-review"')), JSON.stringify(result.errors));
		assert.ok(result.errors.some((error) => error.includes('data/competition-editorial.csv: row 2 (competition "424242") editorial_status "published" disagrees with guide record "competition-overlay-mismatch" status "draft"')), JSON.stringify(result.errors));
		assert.ok(result.errors.some((error) => error.includes('reviewed_by "Reviewer A" disagrees with guide record "competition-overlay-mismatch" reviewed_by "unset"')), JSON.stringify(result.errors));
		// A queued work-queue row without a guide record is legitimate and must not fail.
		assert.equal(result.errors.some((error) => error.includes('424243')), false, JSON.stringify(result.errors));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('overlay/record consistency gate compares overlay rows with the guide records they name', () => {
	const header = 'id,completeness_level,editorial_status,priority,work_order,learning_path_stage,guide_slug,reviewed_by,reviewed_at,notes';
	const entry = {
		file: 'src/content/competitions/competition-titanic.md',
		data: {
			id: 'competition-titanic',
			status: 'published',
			editorial_status: 'published',
			kaggle_bible_completeness_level: 3,
			meta_kaggle_id: '3136',
			slug: 'titanic',
			reviewed_by: 'Reviewer A',
		},
	};

	const agreeing = [header, '3136,3,published,path,1,beginner,titanic,Reviewer A,2026-12-05,matching row'].join('\n');
	const agreeingErrors = [];
	validateOverlayRecordConsistency(agreeingErrors, agreeing, [entry]);
	assert.deepEqual(agreeingErrors, []);

	// Work-queue overlay rows may precede a guide record; published rows may not.
	const queuedWithoutRecord = [];
	validateOverlayRecordConsistency(queuedWithoutRecord, [header, '3136,2,queued,,,beginner,,,'].join('\n'), []);
	assert.deepEqual(queuedWithoutRecord, []);
	const publishedWithoutRecord = [];
	validateOverlayRecordConsistency(publishedWithoutRecord, [header, '3136,2,published,,,beginner,,,'].join('\n'), []);
	assert.ok(publishedWithoutRecord.some((error) => error.includes('is published but no guide record exists')), JSON.stringify(publishedWithoutRecord));

	// Field-level disagreements are named with the overlay row and the guide record.
	const reviewerMismatch = [];
	validateOverlayRecordConsistency(reviewerMismatch, [header, '3136,3,published,path,1,beginner,titanic,Reviewer B,2026-12-05,x'].join('\n'), [entry]);
	assert.ok(reviewerMismatch.some((error) => error.includes('reviewed_by "Reviewer B" disagrees with guide record "competition-titanic" reviewed_by "Reviewer A"')), JSON.stringify(reviewerMismatch));

	const levelMismatch = [];
	validateOverlayRecordConsistency(levelMismatch, [header, '3136,2,published,path,1,beginner,titanic,Reviewer A,2026-12-05,x'].join('\n'), [entry]);
	assert.ok(levelMismatch.some((error) => error.includes('completeness_level "2" disagrees with guide record "competition-titanic" kaggle_bible_completeness_level "3"')), JSON.stringify(levelMismatch));

	// A review-state overlay row accepts a draft or in-review record, but a
	// published record under a non-published overlay state still fails.
	const draftRecord = { ...entry, data: { ...entry.data, status: 'draft', editorial_status: 'in-review', reviewed_by: '' } };
	const draftReviewErrors = [];
	validateOverlayRecordConsistency(draftReviewErrors, [header, '3136,3,in-review,,,beginner,titanic,,'].join('\n'), [draftRecord]);
	assert.deepEqual(draftReviewErrors, []);
	const publishedUnderQueued = [];
	validateOverlayRecordConsistency(publishedUnderQueued, [header, '3136,3,queued,,,beginner,titanic,Reviewer A,'].join('\n'), [entry]);
	assert.ok(publishedUnderQueued.some((error) => error.includes('editorial_status "queued" disagrees with guide record "competition-titanic" status "published"')), JSON.stringify(publishedUnderQueued));
});

test('content checks pass on current main with the overlay and reverse catalog gates', async () => {
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		delete process.env.CHECK_BUILT_CONTENT;
		const result = await checkContent(undefined, { report: false });
		assert.equal(result.ok, true, result.errors.join('\n'));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
	}
});

// Issue #147: evidence_scope reconciliation fixtures. Claim references count
// toward a competition when their owner is that competition (or one of its
// solutions); only published competitions span. A multi-competition
// single-case practice must therefore declare recurring or carry a
// single_case_rationale naming every spanning competition.
async function evidenceScopeFixture() {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-evidence-scope-'));
	const sources = path.join(root, 'src/content/sources');
	const competitions = path.join(root, 'src/content/competitions');
	const practices = path.join(root, 'src/content/practices');
	await mkdir(sources, { recursive: true });
	await mkdir(competitions, { recursive: true });
	await mkdir(practices, { recursive: true });
	await writeFile(path.join(sources, 'source-fixture.yaml'), [
		'id: source-fixture',
		'title: Fixture source',
		'kind: author-writeup',
		'content_reviewed: true',
		'access_status: accessible',
	].join('\n'));
	const competition = (id, slug, status) => [
		'---',
		`id: ${id}`,
		`status: ${status}`,
		`slug: ${slug}`,
		'reviewed_by: fixture-reviewer',
		"reviewed_at: '2026-12-07'",
		'source_ids:',
		'  - source-fixture',
		'claims:',
		'  - id: claim-01',
		`    statement: ${slug} boundary fact.`,
		'    kind: source-reported',
		'    evidence:',
		'      - source_id: source-fixture',
		'        locator: Fixture locator',
		'        support_summary: Fixture support summary.',
		'---',
		'',
		`# ${slug}`,
	].join('\n');
	await writeFile(path.join(competitions, 'competition-alpha.md'), competition('competition-alpha', 'alpha-competition', 'published'));
	await writeFile(path.join(competitions, 'competition-beta.md'), competition('competition-beta', 'beta-competition', 'published'));
	await writeFile(path.join(competitions, 'competition-gamma.md'), [
		'---',
		'id: competition-gamma',
		'status: draft',
		'slug: gamma-competition',
		'kaggle_bible_completeness_level: 1',
		'claims:',
		'  - id: claim-01',
		'    statement: Gamma draft fact.',
		'    kind: editorial-inference',
		'    evidence: []',
		'    supports_claim_refs:',
		'      - "competition-alpha#claim-01"',
		'---',
		'',
		'# gamma-competition',
	].join('\n'));
	const writePractice = async (frontmatterLines, status = 'published') => {
		await writeFile(path.join(practices, 'practice-scope-test.md'), [
			'---',
			'id: practice-scope-test',
			'slug: scope-test',
			`status: ${status}`,
			'reviewed_by: fixture-reviewer',
			"reviewed_at: '2026-12-07'",
			...frontmatterLines,
			'---',
			'',
			'# Scope test',
		].join('\n'));
	};
	return { root, writePractice };
}

test('multi-competition single-case evidence fails without a named rationale', async () => {
	const fixture = await evidenceScopeFixture();
	try {
		await fixture.writePractice([
			'evidence_scope: single-case',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const missing = await checkContent(fixture.root, { report: false });
		assert.equal(missing.ok, false);
		assert.ok(missing.errors.some((error) => error.includes('evidence_claim_refs span 2 published competitions (competition-alpha, competition-beta) but evidence_scope is single-case without a single_case_rationale of at least 40 characters')), JSON.stringify(missing.errors));

		await fixture.writePractice([
			'evidence_scope: single-case',
			'single_case_rationale: >-',
			'  Neither recommendation draws load-bearing evidence from both',
			'  competitions: the competition-beta reference is a repeated',
			'  observation and only competition-alpha grounds the checklist.',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const named = await checkContent(fixture.root, { report: false });
		assert.equal(named.ok, true, named.errors.join('\n'));

		await fixture.writePractice([
			'evidence_scope: single-case',
			'single_case_rationale: Only competition-alpha grounds the recommendation; the beta reference is repeated context and carries no load-bearing evidence.',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const unnamed = await checkContent(fixture.root, { report: false });
		assert.equal(unnamed.ok, false);
		assert.ok(unnamed.errors.some((error) => error.includes('single_case_rationale must name every spanning competition; "competition-beta" (slug "beta-competition") is not named')), JSON.stringify(unnamed.errors));
	} finally {
		await rm(fixture.root, { recursive: true, force: true });
	}
});

test('recurring evidence_scope fails with fewer than two published competitions', async () => {
	const fixture = await evidenceScopeFixture();
	try {
		await fixture.writePractice([
			'evidence_scope: recurring',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
		]);
		const oneCompetition = await checkContent(fixture.root, { report: false });
		assert.equal(oneCompetition.ok, false);
		assert.ok(oneCompetition.errors.some((error) => error.includes('evidence_scope: recurring requires evidence from at least two independent competitions') && error.includes('only one published competition ("competition-alpha")')), JSON.stringify(oneCompetition.errors));

		await fixture.writePractice([
			'evidence_scope: recurring',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const twoCompetitions = await checkContent(fixture.root, { report: false });
		assert.equal(twoCompetitions.ok, true, twoCompetitions.errors.join('\n'));

		await fixture.writePractice([
			'evidence_scope: recurring',
			'single_case_rationale: The competition-beta reference is only a repeated observation.',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const contradictory = await checkContent(fixture.root, { report: false });
		assert.equal(contradictory.ok, false);
		assert.ok(contradictory.errors.some((error) => error.includes('single_case_rationale is not meaningful for evidence_scope: recurring')), JSON.stringify(contradictory.errors));
	} finally {
		await rm(fixture.root, { recursive: true, force: true });
	}
});

test('draft competitions do not inflate the span and foundational scope is exempt', async () => {
	const fixture = await evidenceScopeFixture();
	try {
		await fixture.writePractice([
			'evidence_scope: single-case',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-gamma#claim-01"',
		], 'draft');
		const draftSpan = await checkContent(fixture.root, { report: false });
		assert.equal(draftSpan.ok, true, draftSpan.errors.join('\n'));

		await fixture.writePractice([
			'evidence_scope: foundational',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const foundational = await checkContent(fixture.root, { report: false });
		assert.equal(foundational.ok, true, foundational.errors.join('\n'));
	} finally {
		await rm(fixture.root, { recursive: true, force: true });
	}
});

// Issue #148 (wave 2, audio pair): gate case for the recurring branch of the
// evidence-scope reconciliation. The shipped practice-sparse-label-metric-alignment
// record declares evidence_scope: recurring and its evidence_claim_refs span the
// two published audio guides (Cornell Birdsong Recognition and RFCx Species Audio
// Detection); validatePracticeEvidenceScope must accept it against the real
// records, and the refs must resolve to exactly those two competitions.
test('wave-2 audio-pair practice passes recurring scope against the real audio guides', async () => {
	const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
	const parseFrontmatter = async (file, collection) => {
		const source = await readFile(path.join(repoRoot, file), 'utf8');
		const match = source.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
		assert.ok(match, `${file}: missing YAML frontmatter`);
		return { collection, file, data: parse(match[1]), body: '' };
	};
	const practice = await parseFrontmatter('src/content/practices/practice-sparse-label-metric-alignment.md', 'practices');
	const birdsong = await parseFrontmatter('src/content/competitions/competition-birdsong-recognition.md', 'competitions');
	const rfcx = await parseFrontmatter('src/content/competitions/competition-rfcx-species-audio-detection.md', 'competitions');

	assert.equal(practice.data.evidence_scope, 'recurring');
	assert.equal(practice.data.single_case_rationale, undefined);
	assert.equal(birdsong.data.status, 'published');
	assert.equal(rfcx.data.status, 'published');

	const owners = new Set(practice.data.evidence_claim_refs.map((reference) => reference.split('#')[0]));
	assert.deepEqual([...owners].sort(), ['competition-birdsong-recognition', 'competition-rfcx-species-audio-detection']);

	const collections = {
		competitions: new Map([[birdsong.data.id, birdsong], [rfcx.data.id, rfcx]]),
		solutions: new Map(),
	};
	const errors = [];
	validatePracticeEvidenceScope(errors, { practices: [practice] }, collections);
	assert.deepEqual(errors, [], `recurring-scope gate errors: ${errors.join('\n')}`);
});

test('a solution evidence reference spans its own competition for recurring scope', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-evidence-scope-solution-'));
	try {
		const sources = path.join(root, 'src/content/sources');
		const competitions = path.join(root, 'src/content/competitions');
		const solutions = path.join(root, 'src/content/solutions');
		const practices = path.join(root, 'src/content/practices');
		for (const directory of [sources, competitions, solutions, practices]) await mkdir(directory, { recursive: true });
		await writeFile(path.join(sources, 'source-official.yaml'), [
			'id: source-official',
			'title: Official source',
			'kind: official-competition',
			'content_reviewed: true',
			'access_status: accessible',
		].join('\n'));
		await writeFile(path.join(sources, 'source-author-a.yaml'), [
			'id: source-author-a',
			'title: Author A write-up',
			'kind: author-writeup',
			'authors: ["Author A"]',
			'content_reviewed: true',
			'access_status: accessible',
		].join('\n'));
		await writeFile(path.join(sources, 'source-author-b.yaml'), [
			'id: source-author-b',
			'title: Author B write-up',
			'kind: author-writeup',
			'authors: ["Author B"]',
			'content_reviewed: true',
			'access_status: accessible',
		].join('\n'));
		await writeFile(path.join(competitions, 'competition-example.md'), [
			'---',
			'id: competition-example',
			'status: published',
			'slug: example-competition',
			'reviewed_by: fixture-reviewer',
			"reviewed_at: '2026-12-07'",
			'coverage: reviewed',
			'editorial_status: published',
			'kaggle_bible_completeness_level: 2',
			'kaggle_bible_completeness_label: evidence-map',
			'source_ids:',
			'  - source-official',
			'  - source-author-a',
			'  - source-author-b',
			'solution_ids:',
			'  - solution-example',
			'claims:',
			'  - id: task-01',
			'    statement: Example competition task.',
			'    kind: source-reported',
			'    evidence:',
			'      - source_id: source-official',
			'        locator: Fixture locator',
			'        support_summary: Fixture support summary.',
			'---',
			'',
			'# example-competition',
			'',
			'## Approaches',
			'Document the main approaches supported by reviewed primary sources.',
			'',
			'## Gaps',
			'Explain what the sources do not establish and which details remain unknown.',
			'',
			'## Bounded lesson',
			'State one lesson with the conditions and limits under which it may transfer.',
			'',
			'## Unresolved questions',
			'Which validation details would change the comparison?',
		].join('\n'));
		await writeFile(path.join(competitions, 'competition-beta.md'), [
			'---',
			'id: competition-beta',
			'status: published',
			'slug: beta-competition',
			'reviewed_by: fixture-reviewer',
			"reviewed_at: '2026-12-07'",
			'editorial_status: published',
			'kaggle_bible_completeness_level: 1',
			'kaggle_bible_completeness_label: catalog',
			'source_ids:',
			'  - source-official',
			'claims:',
			'  - id: claim-01',
			'    statement: Beta competition fact.',
			'    kind: source-reported',
			'    evidence:',
			'      - source_id: source-official',
			'        locator: Fixture locator',
			'        support_summary: Fixture support summary.',
			'---',
			'',
			'# beta-competition',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-example.yaml'), [
			'id: solution-example',
			'status: published',
			'reviewed_by: fixture-reviewer',
			"reviewed_at: '2026-12-07'",
			'competition_id: competition-example',
			'source_ids:',
			'  - source-author-a',
			'validation:',
			'  strategy: null',
			'  details: Grouped cross-validation on applicant rows.',
			'techniques:',
			'  - groupby-aggregation',
			'rank:',
			'  value: 4',
			'  basis: author-report',
			'  source_id: source-author-a',
			'claims:',
			'  - id: example-01',
			'    statement: Example solution fact.',
			'    kind: source-reported',
			'    evidence:',
			'      - source_id: source-author-a',
			'        locator: Fixture locator',
			'        support_summary: Fixture support summary.',
		].join('\n'));
		const writePractice = async (refs) => {
			await writeFile(path.join(practices, 'practice-scope-test.md'), [
				'---',
				'id: practice-scope-test',
				'slug: scope-test',
				'status: published',
				'reviewed_by: fixture-reviewer',
				"reviewed_at: '2026-12-07'",
				'evidence_scope: recurring',
				'evidence_claim_refs:',
				...refs.map((ref) => `  - "${ref}"`),
				'---',
				'',
				'# Scope test',
			].join('\n'));
		};

		await writePractice(['solution-example#example-01']);
		const oneCompetition = await checkContent(root, { report: false });
		assert.equal(oneCompetition.ok, false);
		assert.ok(oneCompetition.errors.some((error) => error.includes('only one published competition ("competition-example")')), JSON.stringify(oneCompetition.errors));

		await writePractice(['solution-example#example-01', 'competition-beta#claim-01']);
		const twoCompetitions = await checkContent(root, { report: false });
		assert.equal(twoCompetitions.ok, true, twoCompetitions.errors.join('\n'));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

// Issue #185: a source whose notes record an access gate without a fallback or
// mirror is a printed warning, never an error. The fixture covers the warning
// firing on a dead source with no mirror, the negated-fallback case ("no
// Wayback Machine snapshot was found" is not a fallback), and the two shapes
// that must stay quiet: a dual-path source with a working rendering proxy
// (#168 convention) and a clean reachable source.
test('source access notes record gates without fallbacks as warnings, not errors', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-source-access-warning-'));
	try {
		const sources = path.join(root, 'src/content/sources');
		await mkdir(sources, { recursive: true });
		await writeFile(path.join(sources, 'source-gated-no-mirror.yaml'), [
			'id: source-gated-no-mirror',
			'access_status: unavailable',
			'access_note: "2026-12-07 sweep: the page returns HTTP 404 and no Wayback Machine snapshot was found."',
		].join('\n'));
		await writeFile(path.join(sources, 'source-gated-dual-path.yaml'), [
			'id: source-gated-dual-path',
			'access_status: accessible',
			'access_note: "2026-12-07 sweep: direct fetch returns HTTP 403; the r.jina.ai rendering proxy returns the full content."',
		].join('\n'));
		await writeFile(path.join(sources, 'source-replaced.yaml'), [
			'id: source-replaced',
			'access_status: accessible',
			'notes: "The brief named a path that returns 404 on GitHub; the canonical repository is the author-provided replacement."',
		].join('\n'));
		await writeFile(path.join(sources, 'source-clean.yaml'), [
			'id: source-clean',
			'access_status: accessible',
			'notes: "Inspected directly; HTTP 200 with full content."',
		].join('\n'));

		const result = await checkContent(root, { report: false });
		assert.deepEqual(result.errors, [], 'gate warnings must never become errors');
		assert.ok(result.warnings.some((warning) => warning.includes('source-gated-no-mirror')), JSON.stringify(result.warnings));
		assert.ok(!result.warnings.some((warning) => warning.includes('source-gated-dual-path')));
		assert.ok(!result.warnings.some((warning) => warning.includes('source-replaced')));
		assert.ok(!result.warnings.some((warning) => warning.includes('source-clean')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('findSourceAccessWarnings distinguishes negated fallbacks from recorded ones', () => {
	const warnings = findSourceAccessWarnings([
		{ file: 'dead-no-mirror.yaml', data: { id: 'dead-no-mirror', access_note: 'HTTP 404; no Wayback Machine snapshot was found.' } },
		{ file: 'dead-with-mirror.yaml', data: { id: 'dead-with-mirror', access_note: 'HTTP 404; a Wayback snapshot at web.archive.org/web/2020 is registered.' } },
		{ file: 'gated-proxy.yaml', data: { id: 'gated-proxy', access_note: 'HTTP 403 Cloudflare challenge; the r.jina.ai rendering proxy returns full content.' } },
		{ file: 'gated-replacement.yaml', data: { id: 'gated-replacement', notes: 'The named path returns 404; the canonical repository is the replacement.' } },
		{ file: 'clean.yaml', data: { id: 'clean', notes: 'Direct fetch returned HTTP 200 with the full page.' } },
	]);
	assert.equal(warnings.length, 1, JSON.stringify(warnings));
	assert.ok(warnings[0].includes('dead-no-mirror'));
});

import { checkContent, findCatalogDeepLinkQueries, findDeadAnchors, findDeadInternalLinks, findInternalLinkHrefs, validateBuildOutput, validateClaimMarkers, validateOverlayRecordConsistency, validatePracticeEvidenceScope, resolveSnapshotMaxAgeDays, snapshotAgeInDays, snapshotFreshnessWarning, DEFAULT_SNAPSHOT_MAX_AGE_DAYS, findDeadFragmentLinks, reviewReceiptIsWellFormed, validateReviewReceipts } from './check-content.mjs';
import {
	filterPublicContent,
	filterPublicGuides,
	isPubliclyPublishable,
	validateLevel2Readiness,
	validateLevel3Readiness,
} from '../src/content/publication-policy.js';
import { normalizeCatalogTitles } from './normalize-built-catalog.mjs';
import claimReferenceLinks from '../src/markdown/claim-reference-links.js';
import { removeMatchingLeadingTitle } from '../src/markdown/guide-body.js';
import { isHttpUrl } from '../src/content/url-validation.js';

function level2Fixture() {
	const sources = new Map([
		['source-official', { data: { id: 'source-official', kind: 'official-competition', content_reviewed: true, access_status: 'accessible', authors: ['Kaggle'] } }],
		['source-author-a', { data: { id: 'source-author-a', kind: 'author-writeup', content_reviewed: true, access_status: 'accessible', authors: ['Author A'] } }],
		['source-author-b', { data: { id: 'source-author-b', kind: 'author-writeup', content_reviewed: true, access_status: 'accessible', authors: ['Author B'] } }],
	]);
	const solutions = new Map([
		['solution-example', {
			data: {
			id: 'solution-example',
			status: 'published',
			source_ids: ['source-author-a'],
				validation: { strategy: 'grouped-cross-validation', details: null },
				techniques: ['groupby-aggregation'],
				rank: { value: 4, basis: 'author-report', source_id: 'source-author-a' },
			},
		}],
	]);
	const record = {
		data: {
			id: 'competition-example',
			status: 'in-review',
			reviewed_by: 'GPT-6 Luna Max',
			reviewed_at: '2026-09-23',
			coverage: 'reviewed',
			editorial_status: 'in-review',
			kaggle_bible_completeness_level: 2,
			source_ids: ['source-official', 'source-author-a', 'source-author-b'],
			solution_ids: ['solution-example'],
			claims: [{ id: 'task', kind: 'source-reported', evidence: [{ source_id: 'source-official' }] }],
		},
		body: [
			'## Approaches',
			'Document the main approaches supported by reviewed primary sources.',
			'## Gaps',
			'Explain what the sources do not establish and which details remain unknown.',
			'## Bounded lesson',
			'State one lesson with the conditions and limits under which it may transfer.',
			'## Unresolved questions',
			'Which validation details would change the comparison?',
		].join('\n\n'),
	};
	return { record, sources, solutions };
}

function level3Fixture() {
	const fixture = level2Fixture();
	fixture.record.data.kaggle_bible_completeness_level = 3;
	fixture.record.data.solution_ids = ['solution-example', 'solution-comparison'];
	fixture.record.data.practice_ids = ['practice-example'];
	fixture.record.body += '\n\n' + [
		'## Top-solution comparison',
		'Compare source-backed validation, reported results, and methods across the reviewed solutions.',
		'## Validation and results',
		'Describe the validation setup and retain the source-reported result provenance.',
		'## Compute and reproduction',
		'Record the available compute scope and whether any component was reproduced.',
		'## Transfer limits',
		'State which conditions limit transfer of each lesson to a new experiment.',
		'## Next experiment',
		'Propose a bounded experiment that can be completed with explicitly stated resources.',
		'## Techniques',
		'Distinguish decisive techniques from methods that are merely present in a solution.',
	].join('\n\n');
	const firstSolution = fixture.solutions.get('solution-example');
	Object.assign(firstSolution.data, {
		reviewed_by: 'GPT-6 Luna Max',
		reviewed_at: '2026-09-23',
		transfer_limits: ['The source used a different validation split.'],
	});
	fixture.solutions.set('solution-comparison', {
		data: {
			...firstSolution.data,
			id: 'solution-comparison',
			source_ids: ['source-author-b'],
			transfer_limits: ['The reported result uses a different compute budget.'],
		},
	});
	const practices = new Map([
		['practice-example', {
			data: {
				id: 'practice-example',
				slug: 'validation-method',
				status: 'published',
				reviewed_by: 'GPT-6 Luna Max',
				reviewed_at: '2026-09-23',
				editorial_status: 'published',
			},
		}],
	]);
	return { ...fixture, practices };
}

function validCatalogRow() {
	return {
		id: '123',
		slug: 'example-competition',
		title: 'Example Competition',
		subtitle: '',
		competition_url: 'https://www.kaggle.com/competitions/example-competition',
		category: 'Community',
		enabled_at: '',
		deadline_at: '',
		record_state: 'undated',
		metric_abbreviation: '',
		metric_name: '',
		metric_direction: '',
		completeness_level: '1',
		completeness_label: 'catalog',
		editorial_status: 'unstarted',
		priority: '',
		work_order: '',
		learning_path_stage: '',
		guide_slug: '',
	};
}

async function writeCatalog(dist, rows = [validCatalogRow()]) {
	await writeFile(path.join(dist, 'data/competition-catalog.json'), JSON.stringify(rows));
}

test('complete Level 2 evidence map passes readiness checks', () => {
	const fixture = level2Fixture();
	assert.deepEqual(validateLevel2Readiness(fixture.record, fixture), []);
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	assert.equal(isPubliclyPublishable(fixture.record, fixture), true);
});

test('Level 3 requires a linked practice that is publicly publishable', () => {
	const fixture = level3Fixture();
	assert.deepEqual(validateLevel3Readiness(fixture.record, fixture), []);
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	assert.equal(isPubliclyPublishable(fixture.record, fixture), true);

	fixture.practices.get('practice-example').data.status = 'in-review';
	assert.ok(validateLevel3Readiness(fixture.record, fixture)
		.some((error) => error.includes('publicly publishable practice')));
	assert.equal(isPubliclyPublishable(fixture.record, fixture), false);
});

test('only reviewed Level 2+ content receives public guide routes', () => {
	const fixture = level2Fixture();
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	const catalogOnly = {
		...fixture.record,
		data: {
			...fixture.record.data,
			id: 'competition-catalog-only',
			kaggle_bible_completeness_level: 1,
		},
	};
	assert.deepEqual(
		filterPublicGuides([catalogOnly, fixture.record], fixture).map((entry) => entry.data.id),
		['competition-example'],
	);
});

test('a published guide is withheld until every linked solution is published', () => {
	const fixture = level2Fixture();
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	fixture.solutions.get('solution-example').data.status = 'in-review';
	assert.equal(isPubliclyPublishable(fixture.record, fixture), false);
	assert.deepEqual(filterPublicGuides([fixture.record], fixture), []);
});

test('claim markers become evidence links without rewriting code or existing links', () => {
	const paragraph = {
		type: 'paragraph',
		children: [
			{ type: 'text', value: 'Supported claim [claim:gain-01]. ' },
			{ type: 'inlineCode', value: '[claim:code-example]' },
			{ type: 'link', url: '/existing', children: [{ type: 'text', value: '[claim:nested-link]' }] },
			{ type: 'emphasis', children: [{ type: 'text', value: '[claim:lesson-02]' }] },
		],
	};
	const transformed = claimReferenceLinks.paragraph(paragraph);
	assert.equal(transformed.children[1].type, 'link');
	assert.equal(transformed.children[1].url, '#evidence-gain-01');
	assert.equal(transformed.children[1].data.hProperties['aria-label'], 'View evidence for gain-01');
	assert.equal(transformed.children[3].value, '[claim:code-example]');
	assert.equal(transformed.children[4].url, '/existing');
	assert.equal(transformed.children[5].children[0].url, '#evidence-lesson-02');
});

test('a claim marker inside an emphasized-only paragraph becomes an evidence link', () => {
	const paragraph = {
		type: 'paragraph',
		children: [{ type: 'strong', children: [{ type: 'text', value: '[claim:gain-01]' }] }],
	};
	const transformed = claimReferenceLinks.paragraph(paragraph);
	assert.equal(transformed.children[0].type, 'strong');
	assert.equal(transformed.children[0].children[0].type, 'link');
	assert.equal(transformed.children[0].children[0].url, '#evidence-gain-01');
});

test('the Markdown renderer links a claim marker when the whole phrase is bold', async () => {
	const renderer = await satteri({ mdastPlugins: [claimReferenceLinks] }).createRenderer({});
	const { code } = await renderer.render('**[claim:gain-01]**', { frontmatter: {} });
	assert.match(code, /<strong><a[^>]*href="#evidence-gain-01"/);
});

test('guide body omits a matching leading title but retains other content headings', () => {
	const body = '\n# Home Credit Default Risk\n\n## At a glance\nA concise orientation.';
	assert.equal(
		removeMatchingLeadingTitle(body, 'Home Credit Default Risk'),
		'\n\n## At a glance\nA concise orientation.',
	);
	assert.equal(
		removeMatchingLeadingTitle('# Different heading\n\n## At a glance', 'Home Credit Default Risk'),
		'# Different heading\n\n## At a glance',
	);
	assert.equal(removeMatchingLeadingTitle('# C#\n\n## Overview', 'C#'), '\n## Overview');
});

test('external content URLs accept only HTTP and HTTPS schemes', () => {
	assert.equal(isHttpUrl('https://www.kaggle.com/competitions/example'), true);
	assert.equal(isHttpUrl('http://example.com/source'), true);
	for (const value of ['javascript:alert(1)', 'data:text/html,hello', 'file:///etc/passwd', 'mailto:editor@example.com', '/relative/path']) {
		assert.equal(isHttpUrl(value), false, `${value} must not be accepted`);
	}
});

test('claim marker validation ignores code and already-linked markers', async () => {
	const errors = [];
	await validateClaimMarkers(errors, {
		competitions: [{
			file: 'competition-sample.md',
			data: { id: 'competition-sample', claims: [{ id: 'supported-claim' }] },
			body: [
				'A supported statement [claim:supported-claim].',
				'',
				'`[claim:inline-code]` and [claim:linked](https://example.com).',
				'',
				'```md',
				'[claim:fenced-code]',
				'```',
			].join(String.fromCharCode(10)),
		}],
		practices: [],
	});
	assert.deepEqual(errors, []);
});

test('claim marker validation still rejects unresolved markers in prose', async () => {
	const errors = [];
	await validateClaimMarkers(errors, {
		competitions: [{
			file: 'competition-sample.md',
			data: { id: 'competition-sample', claims: [] },
			body: 'Plain prose [claim:missing-claim] and `[claim:literal]`.',
		}],
		practices: [],
	});
	assert.deepEqual(errors, [
		'competition-sample.md (competition-sample): unresolved claim marker "[claim:missing-claim]"',
	]);
});

test('guide evidence references must target claims rendered on that guide', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-guide-claim-target-'));
	try {
		const competitions = path.join(root, 'src/content/competitions');
		const solutions = path.join(root, 'src/content/solutions');
		const sources = path.join(root, 'src/content/sources');
		await mkdir(competitions, { recursive: true });
		await mkdir(solutions, { recursive: true });
		await mkdir(sources, { recursive: true });
		await writeFile(path.join(competitions, 'competition-sample.md'), [
			'---',
			'id: competition-sample',
			'status: draft',
			'slug: sample',
			'kaggle_bible_completeness_level: 2',
			'solution_ids:',
			'  - solution-linked',
			'claims:',
			'  - id: guide-claim',
			'    kind: editorial-inference',
			'    evidence: []',
			'    supports_claim_refs:',
			'      - competition-other#other-claim',
			'---',
			'',
			'# Sample guide',
		].join('\n'));
		await writeFile(path.join(competitions, 'competition-other.md'), [
			'---',
			'id: competition-other',
			'status: draft',
			'slug: other',
			'source_ids:',
			'  - source-claim',
			'claims:',
			'  - id: other-claim',
			'    kind: source-reported',
			'    evidence:',
			'      - source_id: source-claim',
			'        locator: Results section',
			'        support_summary: The source reports this result.',
			'    supports_claim_refs: []',
			'---',
			'',
			'# Other guide',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-linked.yaml'), [
			'id: solution-linked',
			'competition_id: competition-sample',
			'claims: []',
		].join('\n'));
		await writeFile(path.join(sources, 'source-claim.yaml'), 'id: source-claim\n');

		const result = await checkContent(root, { report: false });
		assert.ok(result.errors.some((error) => error.includes('target "competition-other#other-claim" is not rendered in the competition-sample guide')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built catalog guide links require an eligible Level 2+ record and an emitted route', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-built-guide-route-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');

		const levelOne = level2Fixture();
		levelOne.record.data.slug = 'catalog-only';
		levelOne.record.data.kaggle_bible_completeness_level = 1;
		levelOne.record.data.status = 'published';
		levelOne.record.data.editorial_status = 'published';
		await mkdir(path.join(dist, 'competitions/catalog-only'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/catalog-only/index.html'), '<main>not a guide</main>');
		await writeCatalog(dist, [{
			...validCatalogRow(),
			completeness_level: '1',
			completeness_label: 'catalog',
			guide_slug: 'catalog-only',
		}]);
		const levelOneEntries = {
			competitions: [levelOne.record],
			solutions: [...levelOne.solutions.values()],
			sources: [...levelOne.sources.values()],
			practices: [],
			reproductions: [],
		};
		const levelOneErrors = [];
		await validateBuildOutput(root, levelOneEntries, levelOne, Object.values(levelOneEntries).flat(), levelOneErrors);
		assert.ok(levelOneErrors.some((error) => error.includes('does not point to a published, reviewed Level 2+ guide')));
		assert.ok(levelOneErrors.some((error) => error.includes('non-public competition has a guide route')));

		const eligible = level2Fixture();
		eligible.record.data.slug = 'evidence-map';
		eligible.record.data.kaggle_slug = 'example-competition';
		eligible.record.data.meta_kaggle_id = '123';
		eligible.record.data.status = 'published';
		eligible.record.data.editorial_status = 'published';
		const eligibleEntries = {
			competitions: [eligible.record],
			solutions: [...eligible.solutions.values()],
			sources: [...eligible.sources.values()],
			practices: [],
			reproductions: [],
		};
		const eligibleCatalogRow = {
			...validCatalogRow(),
			completeness_level: '2',
			completeness_label: 'evidence-map',
			editorial_status: 'published',
			guide_slug: 'evidence-map',
			reviewed_by: 'GPT-6 Luna Max',
			reviewed_at: '2026-09-23',
		};
		await writeCatalog(dist, [eligibleCatalogRow]);
		const missingRouteErrors = [];
		await validateBuildOutput(root, eligibleEntries, eligible, Object.values(eligibleEntries).flat(), missingRouteErrors);
		assert.ok(missingRouteErrors.some((error) => error.includes('has no generated page at dist/competitions/evidence-map/index.html')));

		await mkdir(path.join(dist, 'competitions/evidence-map'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/evidence-map/index.html'), '<main>published evidence map</main>');
		const emittedRouteErrors = [];
		await validateBuildOutput(root, eligibleEntries, eligible, Object.values(eligibleEntries).flat(), emittedRouteErrors);
		assert.deepEqual(emittedRouteErrors, []);

		await writeCatalog(dist, [{ ...eligibleCatalogRow, id: '456' }]);
		const mismatchedGuideErrors = [];
		await validateBuildOutput(root, eligibleEntries, eligible, Object.values(eligibleEntries).flat(), mismatchedGuideErrors);
		assert.ok(mismatchedGuideErrors.some((error) => error.includes('does not match catalog competition "456" / "example-competition"')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built catalog rejects published evidence guides without evidence review metadata', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-catalog-review-receipt-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist, [{
			...validCatalogRow(),
			completeness_level: '2',
			completeness_label: 'evidence-map',
			editorial_status: 'published',
			guide_slug: 'home-credit-default-risk',
		}]);
		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));
		const errors = [];
		await validateBuildOutput(root, entries, collections, [], errors);
		assert.ok(errors.some((error) => error.includes('requires a reviewer receipt for a published evidence guide')));
		assert.ok(errors.some((error) => error.includes('requires a valid review date for a published evidence guide')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('Level 1 catalog rows do not require guide review metadata', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-legacy-catalog-receipt-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		const row = { ...validCatalogRow() };
		await writeCatalog(dist, [row]);
		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));
		const errors = [];
		await validateBuildOutput(root, entries, collections, [], errors);
		assert.deepEqual(errors, []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built practice pages exist only for publicly publishable practice records', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-built-practice-route-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);

		const practice = {
			file: 'src/content/practices/practice-validation-checks.md',
			data: {
				id: 'practice-example',
				slug: 'validation-method',
				status: 'published',
				reviewed_by: 'GPT-6 Luna Max',
				reviewed_at: '2026-09-23',
				editorial_status: 'published',
			},
		};
		const entries = { competitions: [], solutions: [], sources: [], practices: [practice], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [
			name,
			new Map(entries[name].map((entry) => [entry.data.id, entry])),
		]));
		const missingRouteErrors = [];
		await validateBuildOutput(root, entries, collections, [practice], missingRouteErrors);
		assert.ok(missingRouteErrors.some((error) => error.includes('published practice has no generated page at dist/practices/validation-method/index.html')));

		await mkdir(path.join(dist, 'practices/validation-method'), { recursive: true });
		await writeFile(path.join(dist, 'practices/validation-method/index.html'), '<main>reviewed practice</main>');
		const emittedRouteErrors = [];
		await validateBuildOutput(root, entries, collections, [practice], emittedRouteErrors);
		assert.equal(emittedRouteErrors.some((error) => error.includes('practice has no generated page')), false);

		practice.data.status = 'in-review';
		const hiddenRouteErrors = [];
		await validateBuildOutput(root, entries, collections, [practice], hiddenRouteErrors);
		assert.ok(hiddenRouteErrors.some((error) => error.includes('non-public practice has a detail route')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built pages fail the dead-anchor gate when a nav link points at a missing id', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-dead-anchor-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// Direct scan behavior: a fragment link without a matching id is dead, a
		// matching id is fine, and a bare href="#" is a top-of-page link, not an anchor.
		assert.deepEqual(findDeadAnchors('<nav><a href="#practices-heading">Related practices</a><a href="#">top</a></nav><h2 id="evidence-heading">Evidence</h2>'), ['practices-heading']);
		assert.deepEqual(findDeadAnchors('<nav><a href="#evidence-heading">Evidence</a><a href="#">top</a></nav><h2 id="evidence-heading">Evidence</h2>'), []);

		// A fixture guide page whose nav advertises #practices-heading without the
		// section (the pilot's dead-anchor shape) must fail the gate.
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/example-guide/index.html'),
			'<nav class="section-nav"><a href="#solutions-heading">Detailed solution records</a><a href="#practices-heading">Related practices</a></nav><main id="main-content"><h2 id="solutions-heading">Solution comparison</h2></main>');
		const deadErrors = [];
		await validateBuildOutput(root, entries, collections, [], deadErrors);
		assert.ok(deadErrors.some((error) => error.includes('dist/competitions/example-guide/index.html') && error.includes('#practices-heading')));

		// The same page with the heading present (plus a bare "#" link) must pass.
		await writeFile(path.join(dist, 'competitions/example-guide/index.html'),
			'<nav class="section-nav"><a href="#solutions-heading">Detailed solution records</a><a href="#practices-heading">Related practices</a><a href="#">top of page</a></nav><main id="main-content"><h2 id="solutions-heading">Solution comparison</h2><h2 id="practices-heading">Related reviewed practices</h2></main>');
		const cleanErrors = [];
		await validateBuildOutput(root, entries, collections, [], cleanErrors);
		assert.deepEqual(cleanErrors, []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

// Issue #166: cross-route internal link gate fixtures. The acceptance review
// at b27e480 found 2 dead internal links on the published llm-detect guide
// (../solutions/... — no such route); PR #167 de-linked them. Record
// references are validated by ID (validateDirectReferences) and same-page
// fragments by findDeadAnchors, so this gate is the only check over built
// hrefs that cross routes.
test('built pages fail the cross-route link gate when an internal href has no built route', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-cross-route-link-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// Direct scan behavior: same-page fragments, bare "#", external hosts,
		// mailto, and protocol-relative URLs are not internal link candidates;
		// relative and root-absolute hrefs are, deduplicated per page, and
		// attribute names such as data-href do not match.
		assert.deepEqual(findInternalLinkHrefs(
			'<a href="#section">fragment</a><a href="#">top</a><a href="https://example.com/x">external</a>'
			+ '<a href="mailto:editor@example.com">mail</a><a href="//cdn.example.com/x">protocol-relative</a>'
			+ '<span data-href="/not-an-attribute">guard</span>'
		), []);
		assert.deepEqual(findInternalLinkHrefs(
			'<a href="../solutions/example-solution/">a</a><a href="/competitions/example-guide/">b</a>'
			+ '<a href="../../practices/example-practice/">c</a><a href="../solutions/example-solution/">a again</a>'
		), ['../solutions/example-solution/', '/competitions/example-guide/', '../../practices/example-practice/']);

		// The llm-detect dead-link shape: a relative ../solutions/... href on a
		// guide page with no such emitted route fails, naming the page, the
		// href, and the expected route.
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		const guidePage = path.join(dist, 'competitions/example-guide/index.html');
		await writeFile(guidePage, '<a href="../solutions/example-solution/">Solution record</a>');
		const deadLinks = await findDeadInternalLinks(root, guidePage, await readFile(guidePage, 'utf8'));
		assert.deepEqual(deadLinks, [{
			href: '../solutions/example-solution/',
			expected: 'dist/competitions/solutions/example-solution/index.html',
		}]);
		const deadErrors = [];
		await validateBuildOutput(root, entries, collections, [], deadErrors);
		assert.ok(deadErrors.some((error) => error.includes('dist/competitions/example-guide/index.html')
			&& error.includes('"../solutions/example-solution/"')
			&& error.includes('dist/competitions/solutions/example-solution/index.html')), JSON.stringify(deadErrors));

		// A root-absolute dead route fails too.
		await writeFile(guidePage, '<a href="/solutions/example-solution/">Missing route</a>');
		const absoluteErrors = [];
		await validateBuildOutput(root, entries, collections, [], absoluteErrors);
		assert.ok(absoluteErrors.some((error) => error.includes('dist/competitions/example-guide/index.html')
			&& error.includes('"/solutions/example-solution/"')
			&& error.includes('dist/solutions/example-solution/index.html')), JSON.stringify(absoluteErrors));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built pages with live cross-route links, assets, fragments, and external links pass', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-live-cross-route-link-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/index.html'), '<main>catalog</main>');
		await mkdir(path.join(dist, 'practices/example-practice'), { recursive: true });
		// The guide page below links /practices/example-practice/#section, so the
		// target page must carry the id (issue #179 anchor-aware gate).
		await writeFile(path.join(dist, 'practices/example-practice/index.html'), '<main>practice</main><h2 id="section">Section</h2>');
		await writeFile(path.join(dist, '404.html'), '<main>404</main>');

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// Live routes (relative and root-absolute, with and without trailing
		// slash), query strings, static assets, an extensionless .html page, a
		// cross-route fragment link, a same-page fragment with a matching id,
		// and external links all resolve or stay untouched.
		await writeFile(path.join(dist, 'competitions/example-guide/index.html'), [
			'<a href="../../practices/example-practice/">Practice</a>',
			'<a href="/competitions/">Catalog</a>',
			'<a href="/competitions/?view=all">Archive</a>',
			'<a href="/data/competition-catalog.json">Catalog JSON</a>',
			'<a href="/404">Not found page</a>',
			'<a href="/practices/example-practice/#section">Practice section</a>',
			'<a href="#section">Section</a><h2 id="section">Section</h2>',
			'<a href="https://example.com/x">External</a>',
			'<a href="mailto:editor@example.com">Mail</a>',
			'<a href="//cdn.example.com/x">Protocol-relative</a>',
		].join(''));
		const errors = [];
		await validateBuildOutput(root, entries, collections, [], errors);
		assert.deepEqual(errors, []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('same-page fragments stay owned by the dead-anchor gate and are not double-reported', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-fragment-ownership-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// A dead same-page fragment is reported once by the anchor gate; the
		// cross-route link gate never names a "#..." href.
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		await writeFile(path.join(dist, 'competitions/example-guide/index.html'),
			'<a href="#missing-section">Missing section</a><a href="#">top</a>');
		const fragmentErrors = [];
		await validateBuildOutput(root, entries, collections, [], fragmentErrors);
		assert.ok(fragmentErrors.some((error) => error.includes('dist/competitions/example-guide/index.html')
			&& error.includes('dead same-page anchor') && error.includes('#missing-section')), JSON.stringify(fragmentErrors));
		assert.equal(fragmentErrors.some((error) => error.includes('dead internal link')), false, JSON.stringify(fragmentErrors));

		// A query-only href targets the current page and is not a cross-route
		// candidate; fragments and bare "#" stay out of the link scan entirely.
		assert.deepEqual(await findDeadInternalLinks(root, path.join(dist, 'competitions/example-guide/index.html'),
			'<a href="?view=all">query</a><a href="#top">fragment</a><a href="#">top</a>'), []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

// Issue #179(d): anchor-aware cross-route link gate fixtures. An internal
// href carrying a fragment (/path/#lesson-titanic shape) must resolve to an
// id actually present on the target built page, not only to an existing
// route; the start.md lesson deep-links fail when a path section is renamed
// or removed.
test('built pages fail the anchor-aware cross-route gate when a fragment target id is missing', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-fragment-link-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist);
		await mkdir(path.join(dist, 'competitions/example-guide'), { recursive: true });
		await mkdir(path.join(dist, 'practices/example-practice'), { recursive: true });
		const guidePage = path.join(dist, 'competitions/example-guide/index.html');
		const practicePage = path.join(dist, 'practices/example-practice/index.html');

		const entries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const collections = Object.fromEntries(Object.keys(entries).map((name) => [name, new Map()]));

		// The target route exists but does not carry the linked ids: the
		// root-absolute and relative fragment links must fail, naming the
		// source page, the href, the fragment, and the target route.
		await writeFile(practicePage, '<main>practice</main><h2 id="section">Section</h2>');
		await writeFile(guidePage, '<a href="/practices/example-practice/#missing-section">Missing</a><a href="../../practices/example-practice/#also-missing">Relative missing</a>');
		const deadFragments = await findDeadFragmentLinks(root, guidePage, await readFile(guidePage, 'utf8'));
		assert.deepEqual(deadFragments, [
			{ href: '/practices/example-practice/#missing-section', fragment: 'missing-section', target: 'dist/practices/example-practice/index.html' },
			{ href: '../../practices/example-practice/#also-missing', fragment: 'also-missing', target: 'dist/practices/example-practice/index.html' },
		]);
		const fragmentErrors = [];
		await validateBuildOutput(root, entries, collections, [], fragmentErrors);
		assert.ok(fragmentErrors.some((error) => error.includes('dist/competitions/example-guide/index.html')
			&& error.includes('"/practices/example-practice/#missing-section"')
			&& error.includes('#missing-section')
			&& error.includes('dist/practices/example-practice/index.html')), JSON.stringify(fragmentErrors));

		// With the ids present — including one reached through a percent-encoded
		// fragment — every fragment link passes and no error is reported.
		await writeFile(practicePage, '<main>practice</main><h2 id="section">Section</h2><h2 id="also-missing">Also present</h2>');
		await writeFile(guidePage, '<a href="/practices/example-practice/#section">Section</a><a href="../../practices/example-practice/#also-missing">Relative</a><a href="/practices/example-practice/#sec%74ion">Encoded</a>');
		const cleanErrors = [];
		await validateBuildOutput(root, entries, collections, [], cleanErrors);
		assert.deepEqual(cleanErrors, []);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('incomplete Level 2 evidence map fails readiness and cannot be published', () => {
	const fixture = level2Fixture();
	fixture.record.data.coverage = 'partial';
	fixture.record.data.reviewed_by = null;
	fixture.record.data.reviewed_at = null;
	fixture.record.data.source_ids = [];
	fixture.record.data.solution_ids = [];
	fixture.record.data.claims = [];
	fixture.record.body = '';
	const errors = validateLevel2Readiness(fixture.record, fixture);
	assert.ok(errors.some((error) => error.includes('coverage: reviewed')));
	assert.ok(errors.some((error) => error.includes('structured solution')));
	assert.ok(errors.some((error) => error.includes('bounded lesson or suggested experiment')));
	fixture.record.data.status = 'published';
	fixture.record.data.editorial_status = 'published';
	assert.equal(isPubliclyPublishable(fixture.record, fixture), false);
});

test('draft and in-review entries stay out of public content selections', () => {
	const published = {
		status: 'published',
		reviewed_by: 'GPT-6 Luna Max',
		reviewed_at: '2026-09-23',
	};
	const draft = { ...published, id: 'draft', status: 'draft' };
	const inReview = { ...published, id: 'review', status: 'in-review' };
	const ready = { ...published, id: 'ready' };
	assert.deepEqual(filterPublicContent([draft, inReview, ready]).map((entry) => entry.id), ['ready']);
	assert.equal(isPubliclyPublishable({ ...ready, reviewed_at: null }), false);
});

test('broken references report the source record and field', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-content-'));
	try {
		const directory = path.join(root, 'src/content/competitions');
		await mkdir(directory, { recursive: true });
		await writeFile(path.join(directory, 'competition-orphan.md'), [
			'---',
			'id: competition-orphan',
			'status: draft',
			'source_ids:',
			'  - source-missing',
			'---',
			'',
			'# Draft',
			'',
			'Unresolved marker [claim:missing-claim].',
		].join('\n'));
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('competition-orphan.md (competition-orphan): source_ids references missing sources "source-missing"')));
		assert.ok(result.errors.some((error) => error.includes('unresolved claim marker "[claim:missing-claim]"')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('published records without evidence review fail with their file and ID', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-review-'));
	try {
		const directory = path.join(root, 'src/content/competitions');
		await mkdir(directory, { recursive: true });
		await writeFile(path.join(directory, 'competition-unreviewed.md'), [
			'---',
			'id: competition-unreviewed',
			'status: published',
			'reviewed_by: null',
			'reviewed_at: null',
			'---',
			'',
			'# Not reviewed',
		].join('\n'));
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('competition-unreviewed.md (competition-unreviewed): published content needs valid evidence review and published editorial state')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('known resource records require a supporting claim', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-resource-'));
	try {
		const competitions = path.join(root, 'src/content/competitions');
		const solutions = path.join(root, 'src/content/solutions');
		await mkdir(competitions, { recursive: true });
		await mkdir(solutions, { recursive: true });
		await writeFile(path.join(competitions, 'competition-resource-test.md'), [
			'---',
			'id: competition-resource-test',
			'status: draft',
			'solution_ids:',
			'  - solution-resource-test',
			'---',
			'',
			'# Resource test',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-resource-test.yaml'), [
			'id: solution-resource-test',
			'status: draft',
			'competition_id: competition-resource-test',
			'resources:',
			'  - id: training-run',
			'    basis: source-reported',
			'    claim_id: null',
		].join('\n'));
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('resources.training-run.claim_id is required when resource basis is known')));

		await writeFile(path.join(solutions, 'solution-resource-test.yaml'), [
			'id: solution-resource-test',
			'status: draft',
			'competition_id: competition-resource-test',
			'resources:',
			'  - id: training-run',
			'    basis: unknown',
			'    claim_id: null',
		].join('\n'));
		const unknownResource = await checkContent(root, { report: false });
		assert.equal(unknownResource.ok, true, unknownResource.errors.join('\n'));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('completed reproductions require a run receipt and matching solution claim', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-reproduction-'));
	try {
		const competitions = path.join(root, 'src/content/competitions');
		const solutions = path.join(root, 'src/content/solutions');
		const reproductions = path.join(root, 'src/content/reproductions');
		await mkdir(competitions, { recursive: true });
		await mkdir(solutions, { recursive: true });
		await mkdir(reproductions, { recursive: true });
		await writeFile(path.join(competitions, 'competition-reproduction-test.md'), [
			'---',
			'id: competition-reproduction-test',
			'status: draft',
			'solution_ids:',
			'  - solution-a',
			'  - solution-b',
			'---',
			'',
			'# Reproduction test',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-a.yaml'), [
			'id: solution-a',
			'status: draft',
			'competition_id: competition-reproduction-test',
			'claims:',
			'  - id: observed-result',
			'    kind: reproduced',
			'    evidence: []',
			'    supports_claim_refs: []',
			'    reproduction_ids:',
			'      - reproduction-a',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-b.yaml'), [
			'id: solution-b',
			'status: draft',
			'competition_id: competition-reproduction-test',
			'claims: []',
		].join('\n'));
		await writeFile(path.join(reproductions, 'reproduction-a.yaml'), [
			'id: reproduction-a',
			'solution_id: solution-b',
			'status: completed',
			'claim_ids: []',
			'artifacts:',
			'  - ""',
		].join('\n'));

		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('non-empty artifact references')));
		assert.ok(result.errors.some((error) => error.includes('completed reproduction requires code.revision')));
		assert.ok(result.errors.some((error) => error.includes('must match the supporting solution and claim IDs')));

		await writeFile(path.join(reproductions, 'reproduction-a.yaml'), [
			'id: reproduction-a',
			'solution_id: solution-a',
			'status: completed',
			'code:',
			'  url: null',
			'  revision: abc123',
			'  local_changes: null',
			'  snapshot_ref: artifacts/source-code-snapshot.tar.gz',
			'data:',
			'  source_url: null',
			'  version_or_fingerprint: sha256:dataset123',
			'  split_definition: fixed validation holdout',
			'  access_requirements: null',
			'environment:',
			'  dependency_lock_or_image: lockfile hash abc123',
			'  operating_system: Linux x86_64',
			'  hardware: CPU-only',
			'  seeds: [42]',
			'command: node reproduce.mjs',
			'expected:',
			'  metric_id: auc',
			'  split: local-cv',
			'  value: 0.8',
			'  tolerance: 0.001',
			'  tolerance_rationale: rounded source-reported value',
			'observed:',
			'  value: 0.801',
			'  fold_results: [0.801]',
			'  wall_hours: null',
			'  peak_memory_gb: null',
			'claim_ids:',
			'  - observed-result',
			'artifacts:',
			'  - artifacts/source-code-snapshot.tar.gz',
			'  - artifacts/observed-result.json',
			'executed_by: test runner',
			'executed_at: 2026-09-23',
			'limitations: []',
		].join('\n'));
		const matched = await checkContent(root, { report: false });
		assert.equal(matched.ok, true, matched.errors.join('\n'));

		const completeReceipt = await readFile(path.join(reproductions, 'reproduction-a.yaml'), 'utf8');
		await writeFile(path.join(reproductions, 'reproduction-a.yaml'), completeReceipt
			.replace('  snapshot_ref: artifacts/source-code-snapshot.tar.gz\n', '')
			.replace('  - artifacts/source-code-snapshot.tar.gz\n', ''));
		const untraceableCode = await checkContent(root, { report: false });
		assert.ok(untraceableCode.errors.some((error) => error.includes('requires an HTTP(S) code.url or a code.snapshot_ref included in artifacts')));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output rejects a draft record ID', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-build-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-hidden.md'), [
			'---',
			'id: competition-hidden',
			'status: draft',
			'slug: hidden-guide',
			'kaggle_slug: hidden-guide',
			'---',
			'',
			'# Hidden draft',
		].join('\n'));
		await writeFile(path.join(dist, 'index.html'), '<p>competition-hidden</p>');
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('non-published record ID appears in the built public output')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output rejects draft titles and body text without record IDs', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-build-text-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-private-guide.md'), [
			'---',
			'id: competition-private-guide',
			'status: draft',
			'title: Unpublished Pilot Evidence Guide',
			'summary: A unique unpublished summary about applicant history and validation boundaries.',
			'slug: private-guide',
			'kaggle_slug: private-guide',
			'---',
			'',
			'# Private draft',
			'',
			'This distinctive paragraph describes a private validation procedure that must not appear in the public website output.',
		].join('\n'));
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';

		await writeFile(path.join(dist, 'index.html'), '<h2>Unpublished Pilot Evidence Guide</h2>');
		const titleResult = await checkContent(root, { report: false });
		assert.ok(titleResult.errors.some((error) => error.includes('non-published title appears')));

		await writeFile(path.join(dist, 'index.html'), '<p>This distinctive paragraph describes a private validation procedure that must not appear in the public website output.</p>');
		const bodyResult = await checkContent(root, { report: false });
		assert.ok(bodyResult.errors.some((error) => error.includes('non-published body paragraph')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output rejects short draft titles, claims, and fenced code text', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-build-short-text-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-hidden-short.md'), [
			'---',
			'id: competition-hidden-short',
			'status: draft',
			'title: CatBoost',
			'summary: Secret summary',
			'claims:',
			'  - id: private-claim',
			'    kind: editorial-inference',
			'    statement: LightGBM',
			'slug: hidden-short',
			'kaggle_slug: hidden-short',
			'---',
			'',
			'```text',
			'XGBoost',
			'```',
		].join('\n'));
		await writeFile(path.join(dist, 'index.html'), [
			'<meta name="description" content="Secret summary">',
			'<h1>CatBoost</h1>',
			'<p>LightGBM</p>',
			'<pre><code>XGBoost</code></pre>',
		].join('\n'));
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';

		const result = await checkContent(root, { report: false });
		assert.ok(result.errors.some((error) => error.includes('non-published title appears')));
		assert.ok(result.errors.some((error) => error.includes('non-published summary appears')));
		assert.ok(result.errors.some((error) => error.includes('non-published claim private-claim appears')));
		assert.ok(result.errors.some((error) => error.includes('non-published body paragraph')));

		await writeFile(path.join(dist, 'index.html'), [
			'<meta name="description" content="Secret summary was included in this public snippet">',
			'<p>LightGBM was used to select the model.</p>',
			'<pre><code>Diagnostics: XGBoost was selected.</code></pre>',
		].join('\n'));
		const embeddedResult = await checkContent(root, { report: false });
		assert.ok(embeddedResult.errors.some((error) => error.includes('non-published summary appears')));
		assert.ok(embeddedResult.errors.some((error) => error.includes('non-published claim private-claim appears')));
		assert.ok(embeddedResult.errors.some((error) => error.includes('non-published body paragraph')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output does not reject heading-only boilerplate shared with published guides', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-heading-boilerplate-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-heading-boilerplate.md'), [
			'---',
			'id: competition-heading-boilerplate',
			'status: draft',
			'title: Unpublished Heading Boilerplate Guide',
			'summary: A unique unpublished summary about heading handling in the built output check.',
			'slug: heading-boilerplate',
			'kaggle_slug: heading-boilerplate',
			'---',
			'',
			'## At a glance',
			'',
			'A unique draft orientation paragraph that appears nowhere in the public build.',
		].join('\n'));
		await writeFile(path.join(dist, 'index.html'), '<main><article><h2>At a glance</h2><p>Published guide orientation text for a different competition.</p></article></main>');
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';

		const result = await checkContent(root, { report: false });
		assert.ok(
			!result.errors.some((error) => error.includes('appears in the built public output')),
			`heading-only template boilerplate must not trigger the leak check: ${JSON.stringify(result.errors)}`,
		);
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built public output still rejects duplicated body text and substantive heading text', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-heading-duplicates-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const records = path.join(root, 'src/content/competitions');
		const dist = path.join(root, 'dist');
		await mkdir(records, { recursive: true });
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(records, 'competition-heading-duplicates.md'), [
			'---',
			'id: competition-heading-duplicates',
			'status: draft',
			'title: Unpublished Heading Duplicate Guide',
			'summary: A unique unpublished summary about duplicate body text in the built output check.',
			'slug: heading-duplicates',
			'kaggle_slug: heading-duplicates',
			'---',
			'',
			'Use rank averaging.',
			'',
			'## A substantive heading duplicated from public output here',
			'',
			'Another unique draft paragraph with no public counterpart whatsoever.',
		].join('\n'));
		await writeFile(path.join(dist, 'index.html'), [
			'<main><article>',
			'<p>Use rank averaging.</p>',
			'<h2>A substantive heading duplicated from public output here</h2>',
			'</article></main>',
		].join('\n'));
		await writeCatalog(dist);
		process.env.CHECK_BUILT_CONTENT = '1';

		const result = await checkContent(root, { report: false });
		const bodyParagraphErrors = result.errors.filter((error) => error.includes('non-published body paragraph'));
		// The duplicated short body paragraph (fuzzy branch) and the duplicated substantive
		// heading (exact branch) must both still trigger; the unique paragraph must not.
		assert.ok(bodyParagraphErrors.some((error) => error.includes('body paragraph 1 appears')), JSON.stringify(result.errors));
		assert.ok(bodyParagraphErrors.some((error) => error.includes('body paragraph 2 appears')), JSON.stringify(result.errors));
		assert.equal(bodyParagraphErrors.length, 2, JSON.stringify(result.errors));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built catalog validation rejects rows missing the required schema', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-catalog-schema-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeFile(path.join(dist, 'data/competition-catalog.json'), '[{}]');
		process.env.CHECK_BUILT_CONTENT = '1';

		const result = await checkContent(root, { report: false });
		assert.ok(result.errors.some((error) => error.includes('row 1 is missing required string "id"')));
		assert.ok(result.errors.some((error) => error.includes('row 1 is missing required string "record_state"')));

		await writeCatalog(dist, [{ ...validCatalogRow(), title: '' }]);
		const blankTitle = await checkContent(root, { report: false });
		assert.ok(blankTitle.errors.some((error) => error.includes('row 1 requires a non-empty "title"')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('built catalog fills missing source titles from stable competition slugs', () => {
	const rows = normalizeCatalogTitles([
		{ id: '1', slug: 'untitled-competition', title: '' },
		{ id: '2', slug: 'named-competition', title: 'Named Competition' },
	]);
	assert.equal(rows[0].title, 'untitled-competition');
	assert.equal(rows[1].title, 'Named Competition');
});

test('built-output validation fails when the build or catalog asset is missing', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-build-missing-'));
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		process.env.CHECK_BUILT_CONTENT = '1';
		const noBuild = await checkContent(root, { report: false });
		assert.ok(noBuild.errors.some((error) => error.includes('build output is missing')));

		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		const noCatalog = await checkContent(root, { report: false });
		assert.ok(noCatalog.errors.some((error) => error.includes('required catalog asset is missing or invalid')));

		await writeCatalog(dist, []);
		const emptyCatalog = await checkContent(root, { report: false });
		assert.ok(emptyCatalog.errors.some((error) => error.includes('catalog must contain at least one competition row')));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
		await rm(root, { recursive: true, force: true });
	}
});

test('stale deep-link scanner reads archive-view queries only', () => {
	assert.deepEqual(findCatalogDeepLinkQueries('[x](/competitions/?view=all&q=titanic)'), ['titanic']);
	assert.deepEqual(findCatalogDeepLinkQueries('[x](/competitions/?q=humpback-whale-identification&view=all)'), ['humpback-whale-identification']);
	// Percent-encoding is decoded before the catalog lookup.
	assert.deepEqual(findCatalogDeepLinkQueries('[x](/competitions/?view=all&q=siim%2Dacr-pneumothorax)'), ['siim-acr-pneumothorax']);
	assert.deepEqual(findCatalogDeepLinkQueries('<a href="/competitions/?view=all&amp;q=birdsong-recognition">x</a>'), ['birdsong-recognition']);
	// Archive view without a query, a non-archive view, and an empty query stay allowed.
	assert.deepEqual(findCatalogDeepLinkQueries('[x](/competitions/?view=all) [](/competitions/?view=grid&q=titanic) [x](/competitions/?view=all&q=)'), []);
});

test('docs deep-links to published guides fail the stale archive-link gate', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-stale-deep-link-'));
	try {
		const publicData = path.join(root, 'public/data');
		await mkdir(publicData, { recursive: true });
		await writeFile(path.join(publicData, 'competition-catalog.json'), JSON.stringify([
			{
				...validCatalogRow(),
				completeness_level: '2',
				completeness_label: 'evidence-map',
				editorial_status: 'published',
				guide_slug: 'example-competition',
				reviewed_by: 'GPT-6 Luna Max',
				reviewed_at: '2026-09-23',
			},
			{ ...validCatalogRow(), id: '999', slug: 'future-competition', editorial_status: 'queued', guide_slug: '' },
		]));
		const docs = path.join(root, 'docs');
		await mkdir(docs, { recursive: true });

		// A fixture docs page carrying the stale archive deep-link must fail.
		await writeFile(path.join(docs, 'stale-link.md'), [
			'# Stale path page',
			'',
			'[Example](/competitions/?view=all&q=example-competition): imbalanced classification.',
		].join('\n'));
		const stale = await checkContent(root, { report: false });
		assert.equal(stale.ok, false);
		assert.ok(stale.errors.some((error) => error.includes('docs/stale-link.md')
			&& error.includes('published guide "example-competition"')
			&& error.includes('/competitions/example-competition/')), JSON.stringify(stale.errors));

		// The corrected page linking the guide route must pass.
		await writeFile(path.join(docs, 'stale-link.md'), [
			'# Corrected path page',
			'',
			'[Example](/competitions/example-competition/): Level 2 evidence map for imbalanced classification.',
		].join('\n'));
		const corrected = await checkContent(root, { report: false });
		assert.equal(corrected.ok, true, corrected.errors.join('\n'));

		// The site docs collection is scanned too, in both parameter order.
		const siteDocs = path.join(root, 'src/content/docs');
		await mkdir(siteDocs, { recursive: true });
		await writeFile(path.join(siteDocs, 'path.mdx'), [
			'---',
			'title: Path',
			'---',
			'',
			'[Example](/competitions/?q=example-competition&view=all): imbalanced classification.',
		].join('\n'));
		const siteStale = await checkContent(root, { report: false });
		assert.ok(siteStale.errors.some((error) => error.includes('src/content/docs/path.mdx')
			&& error.includes('/competitions/example-competition/')), JSON.stringify(siteStale.errors));

		// A deep-link for a competition without a published guide stays allowed.
		await rm(path.join(siteDocs, 'path.mdx'), { force: true });
		await writeFile(path.join(docs, 'stale-link.md'), [
			'# Pending path page',
			'',
			'[Future](/competitions/?view=all&q=future-competition): guide pending.',
		].join('\n'));
		const pending = await checkContent(root, { report: false });
		assert.equal(pending.ok, true, pending.errors.join('\n'));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});


function publishedGuideFixture() {
	const eligible = level2Fixture();
	eligible.record.data.slug = 'evidence-map';
	eligible.record.data.kaggle_slug = 'example-competition';
	eligible.record.data.meta_kaggle_id = '123';
	eligible.record.data.status = 'published';
	eligible.record.data.editorial_status = 'published';
	const entries = {
		competitions: [eligible.record],
		solutions: [...eligible.solutions.values()],
		sources: [...eligible.sources.values()],
		practices: [],
		reproductions: [],
	};
	return { entries, collections: eligible };
}

test('reverse catalog gate fails when a published guide has no matching catalog row', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-reverse-catalog-missing-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		const { entries, collections } = publishedGuideFixture();

		// Catalog sync is manual: a row for an unrelated competition leaves the
		// published guide unlinked, which must fail with the guide identity named.
		await writeCatalog(dist, [{ ...validCatalogRow(), id: '9999', slug: 'unrelated-competition' }]);
		const errors = [];
		await validateBuildOutput(root, entries, collections, Object.values(entries).flat(), errors);
		assert.ok(
			errors.some((error) => error.includes('published guide "evidence-map" (competition-example, Meta Kaggle id 123) has no catalog row matching its Meta Kaggle identity')),
			JSON.stringify(errors),
		);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('reverse catalog gate fails when the catalog row mismatches the guide identity', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-reverse-catalog-mismatch-'));
	try {
		const dist = path.join(root, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		const { entries, collections } = publishedGuideFixture();

		// The row carries the guide's competition slug but a different Meta Kaggle
		// id and no guide link, so catalogGuideMatchesRecord fails and the reverse
		// gate must name the guide slug and record identity.
		await writeCatalog(dist, [{ ...validCatalogRow(), id: '456' }]);
		const errors = [];
		await validateBuildOutput(root, entries, collections, Object.values(entries).flat(), errors);
		assert.ok(
			errors.some((error) => error.includes('published guide "evidence-map" (competition-example, Meta Kaggle id 123) has no catalog row matching its Meta Kaggle identity')),
			JSON.stringify(errors),
		);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('overlay/record consistency gate fails the published-vs-pending-review contradiction', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-overlay-mismatch-'));
	try {
		const directory = path.join(root, 'src/content/competitions');
		const data = path.join(root, 'data');
		await mkdir(directory, { recursive: true });
		await mkdir(data, { recursive: true });
		await writeFile(path.join(directory, 'competition-overlay-mismatch.md'), [
			'---',
			'id: competition-overlay-mismatch',
			'status: draft',
			'editorial_status: in-review',
			'kaggle_bible_completeness_level: 2',
			'meta_kaggle_id: "424242"',
			'slug: overlay-mismatch',
			'kaggle_slug: overlay-mismatch',
			'---',
			'',
			'# Pending review guide',
		].join('\n'));
		await writeFile(path.join(data, 'competition-editorial.csv'), [
			'id,completeness_level,editorial_status,priority,work_order,learning_path_stage,guide_slug,reviewed_by,reviewed_at,notes',
			'424242,2,published,,1,,overlay-mismatch,Claude Sonnet high-effort,2026-12-06,published while the record awaits review',
			'424243,1,queued,,,beginner,,,2026-12-06,queued without a guide record',
		].join('\n'));

		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('data/competition-editorial.csv: row 2 (competition "424242") editorial_status "published" disagrees with guide record "competition-overlay-mismatch" editorial_status "in-review"')), JSON.stringify(result.errors));
		assert.ok(result.errors.some((error) => error.includes('data/competition-editorial.csv: row 2 (competition "424242") editorial_status "published" disagrees with guide record "competition-overlay-mismatch" status "draft"')), JSON.stringify(result.errors));
		assert.ok(result.errors.some((error) => error.includes('reviewed_by "Claude Sonnet high-effort" disagrees with guide record "competition-overlay-mismatch" reviewed_by "unset"')), JSON.stringify(result.errors));
		// A queued work-queue row without a guide record is legitimate and must not fail.
		assert.equal(result.errors.some((error) => error.includes('424243')), false, JSON.stringify(result.errors));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test('overlay/record consistency gate compares overlay rows with the guide records they name', () => {
	const header = 'id,completeness_level,editorial_status,priority,work_order,learning_path_stage,guide_slug,reviewed_by,reviewed_at,notes';
	const entry = {
		file: 'src/content/competitions/competition-titanic.md',
		data: {
			id: 'competition-titanic',
			status: 'published',
			editorial_status: 'published',
			kaggle_bible_completeness_level: 3,
			meta_kaggle_id: '3136',
			slug: 'titanic',
			reviewed_by: 'Claude Sonnet high-effort',
		},
	};

	const agreeing = [header, '3136,3,published,path,1,beginner,titanic,Claude Sonnet high-effort,2026-12-05,matching row'].join('\n');
	const agreeingErrors = [];
	validateOverlayRecordConsistency(agreeingErrors, agreeing, [entry]);
	assert.deepEqual(agreeingErrors, []);

	// Work-queue overlay rows may precede a guide record; published rows may not.
	const queuedWithoutRecord = [];
	validateOverlayRecordConsistency(queuedWithoutRecord, [header, '3136,2,queued,,,beginner,,,'].join('\n'), []);
	assert.deepEqual(queuedWithoutRecord, []);
	const publishedWithoutRecord = [];
	validateOverlayRecordConsistency(publishedWithoutRecord, [header, '3136,2,published,,,beginner,,,'].join('\n'), []);
	assert.ok(publishedWithoutRecord.some((error) => error.includes('is published but no guide record exists')), JSON.stringify(publishedWithoutRecord));

	// Field-level disagreements are named with the overlay row and the guide record.
	const reviewerMismatch = [];
	validateOverlayRecordConsistency(reviewerMismatch, [header, '3136,3,published,path,1,beginner,titanic,GPT-6 Luna Max,2026-12-05,x'].join('\n'), [entry]);
	assert.ok(reviewerMismatch.some((error) => error.includes('reviewed_by "GPT-6 Luna Max" disagrees with guide record "competition-titanic" reviewed_by "Claude Sonnet high-effort"')), JSON.stringify(reviewerMismatch));

	const levelMismatch = [];
	validateOverlayRecordConsistency(levelMismatch, [header, '3136,2,published,path,1,beginner,titanic,Claude Sonnet high-effort,2026-12-05,x'].join('\n'), [entry]);
	assert.ok(levelMismatch.some((error) => error.includes('completeness_level "2" disagrees with guide record "competition-titanic" kaggle_bible_completeness_level "3"')), JSON.stringify(levelMismatch));

	// A review-state overlay row accepts a draft or in-review record, but a
	// published record under a non-published overlay state still fails.
	const draftRecord = { ...entry, data: { ...entry.data, status: 'draft', editorial_status: 'in-review', reviewed_by: '' } };
	const draftReviewErrors = [];
	validateOverlayRecordConsistency(draftReviewErrors, [header, '3136,3,in-review,,,beginner,titanic,,'].join('\n'), [draftRecord]);
	assert.deepEqual(draftReviewErrors, []);
	const publishedUnderQueued = [];
	validateOverlayRecordConsistency(publishedUnderQueued, [header, '3136,3,queued,,,beginner,titanic,Claude Sonnet high-effort,'].join('\n'), [entry]);
	assert.ok(publishedUnderQueued.some((error) => error.includes('editorial_status "queued" disagrees with guide record "competition-titanic" status "published"')), JSON.stringify(publishedUnderQueued));
});

// Issue #179(a): receipt grammar gate fixtures. A non-empty reviewed_by must
// be the current grammar — review-<name> subagent <route> (policy-named
// <model> unavailable) — or an allow-listed historical route preserved from
// earlier receipts (docs keep historical deviation strings as history).
test('review receipts must match the current grammar or the allow-listed historical routes', () => {
	assert.equal(reviewReceiptIsWellFormed('review-titanic subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)'), true);
	assert.equal(reviewReceiptIsWellFormed('review-practice-porto subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)'), true);
	assert.equal(reviewReceiptIsWellFormed('Claude Sonnet high-effort'), true);
	assert.equal(reviewReceiptIsWellFormed('GPT-6 Luna Max'), true);
	// An empty receipt means "not reviewed yet"; publication checks own it.
	assert.equal(reviewReceiptIsWellFormed(''), true);
	assert.equal(reviewReceiptIsWellFormed('Reviewer A'), false);
	assert.equal(reviewReceiptIsWellFormed('GPT-6 Luna Max high-effort'), false);
	assert.equal(reviewReceiptIsWellFormed('qwen4-35b-a3b high-effort'), false);
	assert.equal(reviewReceiptIsWellFormed('review-titanic'), false);
	// Post-#164: a bare receipt on the policy-named route is well-formed.
	assert.equal(reviewReceiptIsWellFormed('review-titanic subagent qwen4-35b-a3b'), true);
	assert.equal(reviewReceiptIsWellFormed('review-titanic subagent some-other-route'), false);
	assert.equal(reviewReceiptIsWellFormed('review-titanic subagent qwen4-35b-a3b (policy-named Claude Sonnet)'), false);
});

test('malformed review receipts fail records, overlay rows, and catalog rows by name', async () => {
	// Records: the record file and ID name the failure; well-formed receipts
	// (current grammar and allow-listed historical routes) pass.
	const entries = {
		competitions: [{
			file: 'src/content/competitions/competition-bad.md',
			data: { id: 'competition-bad', reviewed_by: 'Reviewer A' },
		}],
		solutions: [{
			file: 'src/content/solutions/solution-good.yaml',
			data: { id: 'solution-good', reviewed_by: 'review-good subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)' },
		}],
		practices: [{
			file: 'src/content/practices/practice-historical.md',
			data: { id: 'practice-historical', reviewed_by: 'GPT-6 Luna Max' },
		}],
	};
	const receiptErrors = [];
	validateReviewReceipts(receiptErrors, entries);
	assert.equal(receiptErrors.length, 1, JSON.stringify(receiptErrors));
	assert.ok(receiptErrors[0].includes('src/content/competitions/competition-bad.md (competition-bad)'), receiptErrors[0]);
	assert.ok(receiptErrors[0].includes('reviewed_by "Reviewer A"'), receiptErrors[0]);

	// End-to-end wiring: a record frontmatter with a malformed receipt fails
	// checkContent itself, naming the record.
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-receipt-grammar-'));
	try {
		const competitions = path.join(root, 'src/content/competitions');
		await mkdir(competitions, { recursive: true });
		await writeFile(path.join(competitions, 'competition-bad.md'), [
			'---',
			'id: competition-bad',
			'status: draft',
			'reviewed_by: Reviewer A',
			'---',
			'',
			'# competition-bad',
		].join('\n'));
		const result = await checkContent(root, { report: false });
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((error) => error.includes('competition-bad.md (competition-bad)') && error.includes('reviewed_by "Reviewer A"')), JSON.stringify(result.errors));
	} finally {
		await rm(root, { recursive: true, force: true });
	}

	// Overlay rows: the row label names the failure.
	const header = 'id,completeness_level,editorial_status,priority,work_order,learning_path_stage,guide_slug,reviewed_by,reviewed_at,notes';
	const overlayErrors = [];
	validateOverlayRecordConsistency(overlayErrors, [header, '3136,2,queued,,,beginner,,Reviewer A,2026-12-05,x'].join('\n'), []);
	assert.ok(overlayErrors.some((error) => error.includes('data/competition-editorial.csv: row 2 (competition "3136")') && error.includes('reviewed_by "Reviewer A"')), JSON.stringify(overlayErrors));

	// Catalog rows: the dist row label names the failure.
	const catalogRoot = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-catalog-receipt-grammar-'));
	try {
		const dist = path.join(catalogRoot, 'dist');
		await mkdir(path.join(dist, 'data'), { recursive: true });
		await writeFile(path.join(dist, 'index.html'), '<main>built</main>');
		await writeCatalog(dist, [{ ...validCatalogRow(), reviewed_by: 'Reviewer A' }]);
		const emptyEntries = { competitions: [], solutions: [], sources: [], practices: [], reproductions: [] };
		const emptyCollections = Object.fromEntries(Object.keys(emptyEntries).map((name) => [name, new Map()]));
		const catalogErrors = [];
		await validateBuildOutput(catalogRoot, emptyEntries, emptyCollections, [], catalogErrors);
		assert.ok(catalogErrors.some((error) => error.includes('dist/data/competition-catalog.json: row 1') && error.includes('reviewed_by "Reviewer A"')), JSON.stringify(catalogErrors));
	} finally {
		await rm(catalogRoot, { recursive: true, force: true });
	}
});

// Issue #179(b): overlay notes gate fixtures. Notes carry plain prose; stray
// double-quote characters and unbalanced row quoting fail, and notes beyond
// the surveyed cap (1200 characters; the longest of the 20 rows was 960) fail.
test('overlay rows fail on malformed quoting or oversized notes, named by row', () => {
	const header = 'id,completeness_level,editorial_status,priority,work_order,learning_path_stage,guide_slug,reviewed_by,reviewed_at,notes';

	// A stray double-quote character inside the notes text (the 20270
	// stray-quote class) fails even when the CSV quoting itself is balanced.
	const stray = [];
	validateOverlayRecordConsistency(stray, [header, '3136,2,queued,,,beginner,,,2026-12-05,"notes with a ""stray"" quote"'].join('\n'), []);
	assert.ok(stray.some((error) => error.includes('data/competition-editorial.csv: row 2 (competition "3136")') && error.includes('malformed quoting')), JSON.stringify(stray));

	// Unclosed quoting on the row (odd quote count) fails as unbalanced.
	const unbalanced = [];
	validateOverlayRecordConsistency(unbalanced, [header, '3136,2,queued,,,beginner,,,2026-12-05,"unclosed notes'].join('\n'), []);
	assert.ok(unbalanced.some((error) => error.includes('unbalanced CSV quoting')), JSON.stringify(unbalanced));

	// Notes beyond the cap fail, naming the row and the cap; notes exactly at
	// the cap pass.
	const oversized = [];
	validateOverlayRecordConsistency(oversized, [header, '3136,2,queued,,,beginner,,,2026-12-05,' + 'x'.repeat(1201)].join('\n'), []);
	assert.ok(oversized.some((error) => error.includes('exceeding the 1200-character overlay notes cap')), JSON.stringify(oversized));
	const atCap = [];
	validateOverlayRecordConsistency(atCap, [header, '3136,2,queued,,,beginner,,,2026-12-05,' + 'x'.repeat(1200)].join('\n'), []);
	assert.deepEqual(atCap, []);

	// Well-formed plain notes pass the notes gate.
	const clean = [];
	validateOverlayRecordConsistency(clean, [header, '3136,2,queued,,,beginner,,,2026-12-05,plain prose notes'].join('\n'), []);
	assert.deepEqual(clean, []);
});

test('content checks pass on current main with the overlay and reverse catalog gates', async () => {
	const previous = process.env.CHECK_BUILT_CONTENT;
	try {
		delete process.env.CHECK_BUILT_CONTENT;
		const result = await checkContent(undefined, { report: false });
		assert.equal(result.ok, true, result.errors.join('\n'));
	} finally {
		if (previous === undefined) delete process.env.CHECK_BUILT_CONTENT;
		else process.env.CHECK_BUILT_CONTENT = previous;
	}
});

// Issue #147: evidence_scope reconciliation fixtures. Claim references count
// toward a competition when their owner is that competition (or one of its
// solutions); only published competitions span. A multi-competition
// single-case practice must therefore declare recurring or carry a
// single_case_rationale naming every spanning competition.
async function evidenceScopeFixture() {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-evidence-scope-'));
	const sources = path.join(root, 'src/content/sources');
	const competitions = path.join(root, 'src/content/competitions');
	const practices = path.join(root, 'src/content/practices');
	await mkdir(sources, { recursive: true });
	await mkdir(competitions, { recursive: true });
	await mkdir(practices, { recursive: true });
	await writeFile(path.join(sources, 'source-fixture.yaml'), [
		'id: source-fixture',
		'title: Fixture source',
		'kind: author-writeup',
		'content_reviewed: true',
		'access_status: accessible',
	].join('\n'));
	const competition = (id, slug, status) => [
		'---',
		`id: ${id}`,
		`status: ${status}`,
		`slug: ${slug}`,
		'reviewed_by: Claude Sonnet high-effort',
		"reviewed_at: '2026-12-07'",
		'source_ids:',
		'  - source-fixture',
		'claims:',
		'  - id: claim-01',
		`    statement: ${slug} boundary fact.`,
		'    kind: source-reported',
		'    evidence:',
		'      - source_id: source-fixture',
		'        locator: Fixture locator',
		'        support_summary: Fixture support summary.',
		'---',
		'',
		`# ${slug}`,
	].join('\n');
	await writeFile(path.join(competitions, 'competition-alpha.md'), competition('competition-alpha', 'alpha-competition', 'published'));
	await writeFile(path.join(competitions, 'competition-beta.md'), competition('competition-beta', 'beta-competition', 'published'));
	await writeFile(path.join(competitions, 'competition-gamma.md'), [
		'---',
		'id: competition-gamma',
		'status: draft',
		'slug: gamma-competition',
		'kaggle_bible_completeness_level: 1',
		'claims:',
		'  - id: claim-01',
		'    statement: Gamma draft fact.',
		'    kind: editorial-inference',
		'    evidence: []',
		'    supports_claim_refs:',
		'      - "competition-alpha#claim-01"',
		'---',
		'',
		'# gamma-competition',
	].join('\n'));
	const writePractice = async (frontmatterLines, status = 'published') => {
		await writeFile(path.join(practices, 'practice-scope-test.md'), [
			'---',
			'id: practice-scope-test',
			'slug: scope-test',
			`status: ${status}`,
			'reviewed_by: Claude Sonnet high-effort',
			"reviewed_at: '2026-12-07'",
			...frontmatterLines,
			'---',
			'',
			'# Scope test',
		].join('\n'));
	};
	return { root, writePractice };
}

test('multi-competition single-case evidence fails without a named rationale', async () => {
	const fixture = await evidenceScopeFixture();
	try {
		await fixture.writePractice([
			'evidence_scope: single-case',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const missing = await checkContent(fixture.root, { report: false });
		assert.equal(missing.ok, false);
		assert.ok(missing.errors.some((error) => error.includes('evidence_claim_refs span 2 published competitions (competition-alpha, competition-beta) but evidence_scope is single-case without a single_case_rationale of at least 40 characters')), JSON.stringify(missing.errors));

		await fixture.writePractice([
			'evidence_scope: single-case',
			'single_case_rationale: >-',
			'  Neither recommendation draws load-bearing evidence from both',
			'  competitions: the competition-beta reference is a repeated',
			'  observation and only competition-alpha grounds the checklist.',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const named = await checkContent(fixture.root, { report: false });
		assert.equal(named.ok, true, named.errors.join('\n'));

		await fixture.writePractice([
			'evidence_scope: single-case',
			'single_case_rationale: Only competition-alpha grounds the recommendation; the beta reference is repeated context and carries no load-bearing evidence.',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const unnamed = await checkContent(fixture.root, { report: false });
		assert.equal(unnamed.ok, false);
		assert.ok(unnamed.errors.some((error) => error.includes('single_case_rationale must name every spanning competition; "competition-beta" (slug "beta-competition") is not named')), JSON.stringify(unnamed.errors));
	} finally {
		await rm(fixture.root, { recursive: true, force: true });
	}
});

test('recurring evidence_scope fails with fewer than two published competitions', async () => {
	const fixture = await evidenceScopeFixture();
	try {
		await fixture.writePractice([
			'evidence_scope: recurring',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
		]);
		const oneCompetition = await checkContent(fixture.root, { report: false });
		assert.equal(oneCompetition.ok, false);
		assert.ok(oneCompetition.errors.some((error) => error.includes('evidence_scope: recurring requires evidence from at least two independent competitions') && error.includes('only one published competition ("competition-alpha")')), JSON.stringify(oneCompetition.errors));

		await fixture.writePractice([
			'evidence_scope: recurring',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const twoCompetitions = await checkContent(fixture.root, { report: false });
		assert.equal(twoCompetitions.ok, true, twoCompetitions.errors.join('\n'));

		await fixture.writePractice([
			'evidence_scope: recurring',
			'single_case_rationale: The competition-beta reference is only a repeated observation.',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const contradictory = await checkContent(fixture.root, { report: false });
		assert.equal(contradictory.ok, false);
		assert.ok(contradictory.errors.some((error) => error.includes('single_case_rationale is not meaningful for evidence_scope: recurring')), JSON.stringify(contradictory.errors));
	} finally {
		await rm(fixture.root, { recursive: true, force: true });
	}
});

test('draft competitions do not inflate the span and foundational scope is exempt', async () => {
	const fixture = await evidenceScopeFixture();
	try {
		await fixture.writePractice([
			'evidence_scope: single-case',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-gamma#claim-01"',
		], 'draft');
		const draftSpan = await checkContent(fixture.root, { report: false });
		assert.equal(draftSpan.ok, true, draftSpan.errors.join('\n'));

		await fixture.writePractice([
			'evidence_scope: foundational',
			'evidence_claim_refs:',
			'  - "competition-alpha#claim-01"',
			'  - "competition-beta#claim-01"',
		]);
		const foundational = await checkContent(fixture.root, { report: false });
		assert.equal(foundational.ok, true, foundational.errors.join('\n'));
	} finally {
		await rm(fixture.root, { recursive: true, force: true });
	}
});

// Issue #148 (wave 2, audio pair): gate case for the recurring branch of the
// evidence-scope reconciliation. The shipped practice-sparse-label-metric-alignment
// record declares evidence_scope: recurring and its evidence_claim_refs span the
// two published audio guides (Cornell Birdsong Recognition and RFCx Species Audio
// Detection); validatePracticeEvidenceScope must accept it against the real
// records, and the refs must resolve to exactly those two competitions.
test('wave-2 audio-pair practice passes recurring scope against the real audio guides', async () => {
	const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
	const parseFrontmatter = async (file, collection) => {
		const source = await readFile(path.join(repoRoot, file), 'utf8');
		const match = source.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
		assert.ok(match, `${file}: missing YAML frontmatter`);
		return { collection, file, data: parse(match[1]), body: '' };
	};
	const practice = await parseFrontmatter('src/content/practices/practice-sparse-label-metric-alignment.md', 'practices');
	const birdsong = await parseFrontmatter('src/content/competitions/competition-birdsong-recognition.md', 'competitions');
	const rfcx = await parseFrontmatter('src/content/competitions/competition-rfcx-species-audio-detection.md', 'competitions');

	assert.equal(practice.data.evidence_scope, 'recurring');
	assert.equal(practice.data.single_case_rationale, undefined);
	assert.equal(birdsong.data.status, 'published');
	assert.equal(rfcx.data.status, 'published');

	const owners = new Set(practice.data.evidence_claim_refs.map((reference) => reference.split('#')[0]));
	assert.deepEqual([...owners].sort(), ['competition-birdsong-recognition', 'competition-rfcx-species-audio-detection']);

	const collections = {
		competitions: new Map([[birdsong.data.id, birdsong], [rfcx.data.id, rfcx]]),
		solutions: new Map(),
	};
	const errors = [];
	validatePracticeEvidenceScope(errors, { practices: [practice] }, collections);
	assert.deepEqual(errors, [], `recurring-scope gate errors: ${errors.join('\n')}`);
});

test('a solution evidence reference spans its own competition for recurring scope', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'kaggle-bible-evidence-scope-solution-'));
	try {
		const sources = path.join(root, 'src/content/sources');
		const competitions = path.join(root, 'src/content/competitions');
		const solutions = path.join(root, 'src/content/solutions');
		const practices = path.join(root, 'src/content/practices');
		for (const directory of [sources, competitions, solutions, practices]) await mkdir(directory, { recursive: true });
		await writeFile(path.join(sources, 'source-official.yaml'), [
			'id: source-official',
			'title: Official source',
			'kind: official-competition',
			'content_reviewed: true',
			'access_status: accessible',
		].join('\n'));
		await writeFile(path.join(sources, 'source-author-a.yaml'), [
			'id: source-author-a',
			'title: Author A write-up',
			'kind: author-writeup',
			'authors: ["Author A"]',
			'content_reviewed: true',
			'access_status: accessible',
		].join('\n'));
		await writeFile(path.join(sources, 'source-author-b.yaml'), [
			'id: source-author-b',
			'title: Author B write-up',
			'kind: author-writeup',
			'authors: ["Author B"]',
			'content_reviewed: true',
			'access_status: accessible',
		].join('\n'));
		await writeFile(path.join(competitions, 'competition-example.md'), [
			'---',
			'id: competition-example',
			'status: published',
			'slug: example-competition',
			'reviewed_by: Claude Sonnet high-effort',
			"reviewed_at: '2026-12-07'",
			'coverage: reviewed',
			'editorial_status: published',
			'kaggle_bible_completeness_level: 2',
			'kaggle_bible_completeness_label: evidence-map',
			'source_ids:',
			'  - source-official',
			'  - source-author-a',
			'  - source-author-b',
			'solution_ids:',
			'  - solution-example',
			'claims:',
			'  - id: task-01',
			'    statement: Example competition task.',
			'    kind: source-reported',
			'    evidence:',
			'      - source_id: source-official',
			'        locator: Fixture locator',
			'        support_summary: Fixture support summary.',
			'---',
			'',
			'# example-competition',
			'',
			'## Approaches',
			'Document the main approaches supported by reviewed primary sources.',
			'',
			'## Gaps',
			'Explain what the sources do not establish and which details remain unknown.',
			'',
			'## Bounded lesson',
			'State one lesson with the conditions and limits under which it may transfer.',
			'',
			'## Unresolved questions',
			'Which validation details would change the comparison?',
		].join('\n'));
		await writeFile(path.join(competitions, 'competition-beta.md'), [
			'---',
			'id: competition-beta',
			'status: published',
			'slug: beta-competition',
			'reviewed_by: Claude Sonnet high-effort',
			"reviewed_at: '2026-12-07'",
			'editorial_status: published',
			'kaggle_bible_completeness_level: 1',
			'kaggle_bible_completeness_label: catalog',
			'source_ids:',
			'  - source-official',
			'claims:',
			'  - id: claim-01',
			'    statement: Beta competition fact.',
			'    kind: source-reported',
			'    evidence:',
			'      - source_id: source-official',
			'        locator: Fixture locator',
			'        support_summary: Fixture support summary.',
			'---',
			'',
			'# beta-competition',
		].join('\n'));
		await writeFile(path.join(solutions, 'solution-example.yaml'), [
			'id: solution-example',
			'status: published',
			'reviewed_by: Claude Sonnet high-effort',
			"reviewed_at: '2026-12-07'",
			'competition_id: competition-example',
			'source_ids:',
			'  - source-author-a',
			'validation:',
			'  strategy: null',
			'  details: Grouped cross-validation on applicant rows.',
			'techniques:',
			'  - groupby-aggregation',
			'rank:',
			'  value: 4',
			'  basis: author-report',
			'  source_id: source-author-a',
			'claims:',
			'  - id: example-01',
			'    statement: Example solution fact.',
			'    kind: source-reported',
			'    evidence:',
			'      - source_id: source-author-a',
			'        locator: Fixture locator',
			'        support_summary: Fixture support summary.',
		].join('\n'));
		const writePractice = async (refs) => {
			await writeFile(path.join(practices, 'practice-scope-test.md'), [
				'---',
				'id: practice-scope-test',
				'slug: scope-test',
				'status: published',
				'reviewed_by: Claude Sonnet high-effort',
				"reviewed_at: '2026-12-07'",
				'evidence_scope: recurring',
				'evidence_claim_refs:',
				...refs.map((ref) => `  - "${ref}"`),
				'---',
				'',
				'# Scope test',
			].join('\n'));
		};

		await writePractice(['solution-example#example-01']);
		const oneCompetition = await checkContent(root, { report: false });
		assert.equal(oneCompetition.ok, false);
		assert.ok(oneCompetition.errors.some((error) => error.includes('only one published competition ("competition-example")')), JSON.stringify(oneCompetition.errors));

		await writePractice(['solution-example#example-01', 'competition-beta#claim-01']);
		const twoCompetitions = await checkContent(root, { report: false });
		assert.equal(twoCompetitions.ok, true, twoCompetitions.errors.join('\n'));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

// Issue #187: catalog snapshot freshness. The age computation is pure; the
// freshness signal is a printed warning that never fails the gate (freshness
// is a data-PR event, not a defect).
test('snapshotAgeInDays counts whole days between the snapshot date and now', () => {
	assert.equal(snapshotAgeInDays('2026-09-22', new Date('2026-12-07T13:26:07Z')), 76);
	assert.equal(snapshotAgeInDays('2026-09-23', new Date('2026-12-07T13:26:07Z')), 75);
	assert.equal(snapshotAgeInDays('2026-12-07', new Date('2026-12-07T00:00:00Z')), 0);
	// A future snapshot date yields a negative age, which never exceeds a
	// non-negative threshold, so it cannot warn.
	assert.equal(snapshotAgeInDays('2026-12-08', new Date('2026-12-07T23:59:59Z')), -1);
});

test('snapshotAgeInDays returns null for missing or malformed dates', () => {
	assert.equal(snapshotAgeInDays(undefined), null);
	assert.equal(snapshotAgeInDays(null), null);
	assert.equal(snapshotAgeInDays(''), null);
	assert.equal(snapshotAgeInDays('22-09-2026'), null);
	assert.equal(snapshotAgeInDays('2026-9-22'), null);
	// 2026-02-30 does not exist: the round-trip check rejects it.
	assert.equal(snapshotAgeInDays('2026-02-30', new Date('2026-12-07T00:00:00Z')), null);
});

test('snapshotFreshnessWarning warns only past the threshold and names the age', () => {
	const now = new Date('2026-12-07T13:26:07Z');
	// 76 days old at the default 120-day threshold: fresh, no warning.
	assert.equal(snapshotFreshnessWarning('2026-09-22', { now }), null);
	// An age equal to the threshold is still fresh (strictly older warns).
	assert.equal(snapshotFreshnessWarning('2026-09-22', { maxAgeDays: 76, now }), null);
	const warning = snapshotFreshnessWarning('2026-09-22', { maxAgeDays: 75, now });
	assert.ok(warning, 'an aged snapshot must warn');
	assert.ok(warning.includes('76 days old'), warning);
	assert.ok(warning.includes('2026-09-22'), warning);
	assert.ok(warning.includes('75-day'), warning);
	// Malformed dates skip the check instead of inventing an age.
	assert.equal(snapshotFreshnessWarning('not-a-date', { now }), null);
});

test('resolveSnapshotMaxAgeDays honours the env override and falls back when invalid', () => {
	assert.equal(resolveSnapshotMaxAgeDays({}), DEFAULT_SNAPSHOT_MAX_AGE_DAYS);
	assert.equal(resolveSnapshotMaxAgeDays({ CATALOG_SNAPSHOT_MAX_AGE_DAYS: '' }), DEFAULT_SNAPSHOT_MAX_AGE_DAYS);
	assert.equal(resolveSnapshotMaxAgeDays({ CATALOG_SNAPSHOT_MAX_AGE_DAYS: '30' }), 30);
	assert.equal(resolveSnapshotMaxAgeDays({ CATALOG_SNAPSHOT_MAX_AGE_DAYS: '0' }), 0);
	assert.equal(resolveSnapshotMaxAgeDays({ CATALOG_SNAPSHOT_MAX_AGE_DAYS: 'nope' }), DEFAULT_SNAPSHOT_MAX_AGE_DAYS);
	assert.equal(resolveSnapshotMaxAgeDays({ CATALOG_SNAPSHOT_MAX_AGE_DAYS: '-5' }), DEFAULT_SNAPSHOT_MAX_AGE_DAYS);
	assert.equal(resolveSnapshotMaxAgeDays({ CATALOG_SNAPSHOT_MAX_AGE_DAYS: '12.5' }), DEFAULT_SNAPSHOT_MAX_AGE_DAYS);
});
