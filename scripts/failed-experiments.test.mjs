import assert from 'node:assert/strict';
import { constants } from 'node:fs';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import {
	DEFAULT_SORT,
	computeFacetCounts,
	filterFailedExperiments,
	hasActiveFilters,
	parseFilterState,
	serializeFilterState,
	sortFailedExperiments,
} from '../src/content/failed-experiments.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const distSentinel = path.join(distDir, 'index.html');
const endpointPath = path.join(distDir, 'data', 'failed-experiments.json');
const pagePath = path.join(distDir, 'failed-experiments', 'index.html');

const exists = (target) =>
	access(target, constants.R_OK).then(() => true, () => false);

const sampleItems = [
	{
		id: 'sol-a-01',
		attempt_index: 0,
		competition_slug: 'comp-beta',
		competition_title: 'Beta Tabular Challenge',
		modalities: ['tabular'],
		end_date: '2024-05-01',
		solution_id: 'sol-a',
		solution_title: 'First place Beta',
		team: 'Team Alpha',
		rank: { value: 1, basis: 'official-final-private' },
		description: 'Prediction smoothing hurt public LB after ensembling.',
		conditions: 'Author-reported qualitative observation.',
		claim_id: 'fail-01',
		techniques: ['gradient-boosting', 'blending'],
	},
	{
		id: 'sol-b-01',
		attempt_index: 0,
		competition_slug: 'comp-alpha',
		competition_title: 'Alpha Vision Detection',
		modalities: ['image'],
		end_date: '2022-08-15',
		solution_id: 'sol-b',
		solution_title: 'Third place Alpha',
		team: 'Vision Crew',
		rank: { value: 3, basis: 'official-final-private' },
		description: 'Heavy mosaic augmentation degraded validation mAP.',
		conditions: 'Tested on fold 0 only.',
		claim_id: 'fail-01',
		techniques: ['convolutional-network', 'training-augmentation'],
	},
	{
		id: 'sol-c-01',
		attempt_index: 0,
		competition_slug: 'comp-gamma',
		competition_title: 'Gamma Multimodal Recs',
		modalities: ['tabular', 'image'],
		end_date: null,
		solution_id: 'sol-c',
		solution_title: 'Second place Gamma',
		team: 'MultiLab',
		rank: { value: 2, basis: 'author-report' },
		description: 'LightGBM target encoding leaked across user groups.',
		conditions: 'Observed on local CV.',
		claim_id: 'fail-02',
		techniques: ['gradient-boosting', 'target-encoding'],
	},
];

async function loadRecordMeta(relativeDir, extension) {
	const dir = path.join(root, relativeDir);
	const files = (await readdir(dir)).filter((file) => file.endsWith(extension)).sort();
	const records = [];
	for (const file of files) {
		const raw = await readFile(path.join(dir, file), 'utf8');
		let data;
		if (extension === '.yaml') {
			data = parse(raw);
		} else {
			const match = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
			assert.ok(match, `${relativeDir}/${file}: missing frontmatter`);
			data = parse(match[1]);
		}
		records.push({ id: data.id, slug: data.slug ?? null, status: data.status });
	}
	return records;
}

const htmlIdsCache = new Map();
async function getHtmlIds(routePath) {
	const normalized = routePath.replace(/^\/+/, '');
	const htmlFile = path.join(distDir, normalized, 'index.html');
	if (!htmlIdsCache.has(htmlFile)) {
		const html = await readFile(htmlFile, 'utf8');
		htmlIdsCache.set(
			htmlFile,
			new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])),
		);
	}
	return htmlIdsCache.get(htmlFile);
}

test('filterFailedExperiments filters by search tokens, modality, competition, and handles empty results', () => {
	assert.equal(filterFailedExperiments(sampleItems, {}).length, 3);
	assert.deepEqual(
		filterFailedExperiments(sampleItems, { q: 'smoothing' }).map((i) => i.id),
		['sol-a-01'],
	);
	assert.deepEqual(
		filterFailedExperiments(sampleItems, { q: 'lightgbm groups' }).map((i) => i.id),
		['sol-c-01'],
	);
	assert.deepEqual(
		filterFailedExperiments(sampleItems, { q: 'vision crew' }).map((i) => i.id),
		['sol-b-01'],
	);
	assert.deepEqual(
		filterFailedExperiments(sampleItems, { modality: 'tabular' }).map((i) => i.id),
		['sol-a-01', 'sol-c-01'],
	);
	assert.deepEqual(
		filterFailedExperiments(sampleItems, { modality: 'image' }).map((i) => i.id),
		['sol-b-01', 'sol-c-01'],
	);
	assert.deepEqual(
		filterFailedExperiments(sampleItems, { comp: 'comp-alpha' }).map((i) => i.id),
		['sol-b-01'],
	);
	assert.deepEqual(
		filterFailedExperiments(sampleItems, { modality: 'audio' }),
		[],
	);
	assert.deepEqual(
		filterFailedExperiments(sampleItems, { q: 'nonexistent-term-xyz' }),
		[],
	);
});

test('computeFacetCounts respects search and competition filters while ignoring active modality', () => {
	const allCounts = computeFacetCounts(sampleItems, {});
	assert.equal(allCounts.all, 3);
	assert.equal(allCounts.modalities.tabular, 2);
	assert.equal(allCounts.modalities.image, 2);

	const scopedByQuery = computeFacetCounts(sampleItems, {
		q: 'gradient-boosting',
		modality: 'image',
	});
	assert.equal(scopedByQuery.all, 2);
	assert.equal(scopedByQuery.modalities.tabular, 2);
	assert.equal(scopedByQuery.modalities.image, 1);

	const scopedByComp = computeFacetCounts(sampleItems, { comp: 'comp-alpha' });
	assert.equal(scopedByComp.all, 1);
	assert.equal(scopedByComp.modalities.image, 1);
	assert.equal(scopedByComp.modalities.tabular, undefined);
});

test('parseFilterState and serializeFilterState round-trip cleanly and omit defaults', () => {
	assert.deepEqual(parseFilterState(''), {
		q: '',
		modality: '',
		comp: '',
		sort: DEFAULT_SORT,
	});
	assert.equal(hasActiveFilters(parseFilterState('')), false);
	assert.equal(serializeFilterState({ q: '', modality: '', comp: '', sort: DEFAULT_SORT }), '');

	const state = {
		q: 'target encoding',
		modality: 'tabular',
		comp: 'comp-gamma',
		sort: 'recent',
	};
	const qs = serializeFilterState(state);
	assert.equal(hasActiveFilters(state), true);
	assert.deepEqual(parseFilterState(`?${qs}`), state);

	assert.equal(parseFilterState('?sort=bogus').sort, DEFAULT_SORT);
	assert.equal(serializeFilterState({ sort: 'bogus' }), '');
});

test('sortFailedExperiments supports competition, modality, recent, and solution orders without mutating input', () => {
	const originalIds = sampleItems.map((i) => i.id);

	assert.deepEqual(
		sortFailedExperiments(sampleItems, 'competition').map((i) => i.id),
		['sol-b-01', 'sol-a-01', 'sol-c-01'],
	);
	assert.deepEqual(
		sortFailedExperiments(sampleItems, 'modality').map((i) => i.id),
		['sol-b-01', 'sol-a-01', 'sol-c-01'],
	);
	assert.deepEqual(
		sortFailedExperiments(sampleItems, 'recent').map((i) => i.id),
		['sol-a-01', 'sol-b-01', 'sol-c-01'],
	);
	assert.deepEqual(
		sortFailedExperiments(sampleItems, 'solution').map((i) => i.id),
		['sol-a-01', 'sol-c-01', 'sol-b-01'],
	);
	assert.deepEqual(sampleItems.map((i) => i.id), originalIds);
});

test('built failed-experiments.json exposes exact published-only counts and all 148 evidence anchors exist', async (t) => {
	if (!(await exists(distSentinel))) {
		t.skip('dist/index.html not built yet');
		return;
	}
	assert.ok(await exists(endpointPath), 'dist/data/failed-experiments.json must exist when dist/ is built');

	const [raw, compRecords, solRecords] = await Promise.all([
		readFile(endpointPath, 'utf8'),
		loadRecordMeta('src/content/competitions', '.md'),
		loadRecordMeta('src/content/solutions', '.yaml'),
	]);
	const payload = JSON.parse(raw);

	assert.equal(payload.schema_version, 1);
	assert.equal(payload.generated_from, 'published-library');
	assert.equal(payload.counts.total_attempts, 148);
	assert.equal(payload.counts.total_solutions, 66);
	assert.equal(payload.counts.total_competitions, payload.competitions.length);
	assert.equal(payload.attempts.length, 148);

	const uniqueIds = new Set(payload.attempts.map((a) => a.id));
	assert.equal(uniqueIds.size, 148, 'every attempt entry must have a unique id');

	const uniqueSolutions = new Set(payload.attempts.map((a) => a.solution_id));
	assert.equal(uniqueSolutions.size, 66);

	const uniqueComps = new Set(payload.attempts.map((a) => a.competition_slug));
	assert.equal(uniqueComps.size, payload.counts.total_competitions);

	const compStatuses = new Map(compRecords.map((r) => [r.id, r.status]));
	const solStatuses = new Map(solRecords.map((r) => [r.id, r.status]));

	// Zero draft / unpublished records
	for (const record of compRecords) {
		if (record.status === 'published') continue;
		assert.ok(
			!payload.attempts.some((a) => a.competition_id === record.id || a.competition_slug === record.slug),
			`failed-experiments.json leaked unpublished competition ${record.id}`,
		);
	}
	for (const record of solRecords) {
		if (record.status === 'published') continue;
		assert.ok(
			!payload.attempts.some((a) => a.solution_id === record.id),
			`failed-experiments.json leaked unpublished solution ${record.id}`,
		);
	}

	let verifiedAnchors = 0;
	for (const attempt of payload.attempts) {
		assert.equal(compStatuses.get(attempt.competition_id), 'published');
		assert.equal(solStatuses.get(attempt.solution_id), 'published');
		assert.ok(attempt.description.length > 0);
		assert.ok(attempt.claim_id.length > 0);
		assert.ok(Array.isArray(attempt.modalities) && attempt.modalities.length > 0);
		assert.ok(Array.isArray(attempt.source_ids) && attempt.source_ids.length > 0);

		const [routePath, fragment] = attempt.evidence_href.split('#');
		assert.equal(routePath, `/competitions/${attempt.competition_slug}/`);
		assert.equal(fragment, `evidence-${attempt.solution_id}-${attempt.claim_id}`);

		const ids = await getHtmlIds(routePath);
		assert.ok(ids.has(fragment), `built page ${routePath} missing anchor id="${fragment}"`);
		verifiedAnchors += 1;
	}
	assert.equal(verifiedAnchors, 148);
});

test('built /failed-experiments/index.html renders all 148 SSR cards, required controls, and safe markup', async (t) => {
	if (!(await exists(distSentinel))) {
		t.skip('dist/index.html not built yet');
		return;
	}
	assert.ok(await exists(pagePath), 'dist/failed-experiments/index.html must exist when dist/ is built');

	const html = await readFile(pagePath, 'utf8');
	const cardCount = (html.match(/class="fe-card"/g) ?? []).length;
	assert.equal(cardCount, 148, 'expected 148 SSR failed-experiment cards');

	assert.match(html, /id="fe-query"[^>]*type="search"/);
	assert.match(html, /id="fe-comp"/);
	assert.match(html, /id="fe-sort"/);
	assert.match(html, /id="failed-summary"[^>]*aria-live="polite"/);
	assert.match(html, /href="\/data\/failed-experiments\.json"/);
	assert.ok(!html.includes('innerHTML'), 'built page must not use innerHTML');
	assert.ok(!/color-mix\([^)]*--kb-accent-ink/.test(html), 'must not use low-contrast color-mix badge in inline styles');

	const scriptAssets = [...new Set(
		[...html.matchAll(/<script\b[^>]*\bsrc="(\/_astro\/[^"]+\.js)"/g)].map((match) => match[1]),
	)];
	assert.ok(scriptAssets.length > 0, 'expected at least one built /_astro/*.js bundle referenced by /failed-experiments/');
	for (const assetUrl of scriptAssets) {
		const assetPath = path.join(distDir, assetUrl.replace(/^\/+/, ''));
		const js = await readFile(assetPath, 'utf8');
		assert.ok(!js.includes('innerHTML'), `built script bundle ${assetUrl} must not use innerHTML`);
	}

	const styleAssets = [...new Set(
		[...html.matchAll(/<link\b[^>]*\bhref="(\/_astro\/[^"]+\.css)"[^>]*>/g)]
			.filter((match) => /\brel="stylesheet"/.test(match[0]))
			.map((match) => match[1]),
	)];
	assert.ok(styleAssets.length > 0, 'expected at least one built /_astro/*.css bundle referenced by /failed-experiments/');
	for (const assetUrl of styleAssets) {
		const assetPath = path.join(distDir, assetUrl.replace(/^\/+/, ''));
		const css = await readFile(assetPath, 'utf8');
		assert.ok(
			!/color-mix\([^)]*--kb-accent-ink/.test(css),
			`built stylesheet ${assetUrl} must not use low-contrast color-mix with --kb-accent-ink`,
		);
	}

	for (const toolkitRoute of ['/advisor/', '/failed-experiments/', '/metrics/', '/techniques/', '/playgrounds/']) {
		assert.ok(html.includes(`href="${toolkitRoute}"`), `expected unified Toolkit nav link to ${toolkitRoute}`);
	}
	assert.match(html, /<noscript>/);
});
