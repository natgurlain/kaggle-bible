import assert from 'node:assert/strict';
import test from 'node:test';
import {
	DEFAULT_GUIDE_SORT,
	filterCommunityRows,
	filterGuides,
	hasActiveGuideFacets,
	readArchiveExtras,
	readGuideFilters,
	serializeGuideFilters,
	sortArchiveRows,
	sortGuides,
} from '../src/content/guide-facets.js';

const sampleGuides = [
	{
		id: 'competition-alpha',
		slug: 'alpha',
		title: 'Alpha Tabular',
		reviewed_at: '2026-12-01',
		end_year: 2020,
		total_teams: 1200,
		reward_quantity: 50000,
		modalities: ['tabular'],
		tasks: ['binary-classification'],
		characteristics: ['imbalanced'],
		validation_strategies: ['stratified-kfold'],
		techniques: ['gradient-boosting'],
		solutions: [
			{ id: 'sol-a1', hardware_class: 'cpu-only', basis: 'source-reported' },
			{ id: 'sol-a2', hardware_class: 'single-gpu', basis: 'source-reported' },
		],
	},
	{
		id: 'competition-beta',
		slug: 'beta',
		title: 'Beta Vision',
		reviewed_at: '2026-12-10',
		end_year: 2024,
		total_teams: 3500,
		reward_quantity: 100000,
		modalities: ['image'],
		tasks: ['segmentation'],
		characteristics: ['small-labeled-set'],
		validation_strategies: ['group-kfold'],
		techniques: ['convolutional-network'],
		solutions: [
			{ id: 'sol-b1', hardware_class: 'multi-gpu', basis: 'source-reported' },
			{ id: 'sol-b2', hardware_class: 'unknown', basis: 'unknown' },
		],
	},
	{
		id: 'competition-gamma',
		slug: 'gamma',
		title: 'Gamma Text',
		reviewed_at: '2026-11-15',
		end_year: 2022,
		total_teams: null,
		reward_quantity: null,
		modalities: ['text'],
		tasks: ['regression'],
		characteristics: ['distribution-shift'],
		validation_strategies: ['temporal-holdout'],
		techniques: ['transformer'],
		solutions: [
			{ id: 'sol-c1', hardware_class: 'unknown', basis: 'unknown' },
		],
	},
	{
		id: 'competition-delta',
		slug: 'delta',
		title: 'Delta Audio',
		reviewed_at: '2026-12-05',
		end_year: null,
		total_teams: 800,
		reward_quantity: 25000,
		modalities: ['audio', 'image'],
		tasks: ['multilabel-classification'],
		characteristics: ['imbalanced'],
		validation_strategies: ['group-kfold'],
		techniques: ['sound-event-detection'],
		solutions: [],
	},
];

test('readGuideFilters and serializeGuideFilters round-trip all facets and defaults', () => {
	const search = '?modality=tabular&task=forecasting&char=temporal&val=rolling-origin&hw=single-gpu&hw_unknown=1&year=2024&sort=teams-desc';
	const filters = readGuideFilters(search);
	assert.deepEqual(filters, {
		modality: 'tabular',
		task: 'forecasting',
		char: 'temporal',
		val: 'rolling-origin',
		hw: 'single-gpu',
		includeUnknownHw: true,
		year: '2024',
		sort: 'teams-desc',
	});
	assert.equal(serializeGuideFilters(filters), search.slice(1));
	assert.equal(hasActiveGuideFacets(filters), true);

	const empty = readGuideFilters('?sort=not-a-real-sort');
	assert.equal(empty.sort, DEFAULT_GUIDE_SORT);
	assert.equal(empty.includeUnknownHw, false);
	assert.equal(serializeGuideFilters(empty), '');
	assert.equal(hasActiveGuideFacets(empty), false);
	assert.equal(hasActiveGuideFacets({ includeUnknownHw: true }), false);
	assert.equal(hasActiveGuideFacets({ hw: 'single-gpu', includeUnknownHw: true }), true);
	assert.equal(serializeGuideFilters({ sort: 'recently-reviewed' }), 'sort=recently-reviewed');
	assert.equal(readGuideFilters('?sort=recently-reviewed').sort, 'recently-reviewed');
});

test('filterGuides matches modality, task, characteristic, validation, and year facets', () => {
	assert.deepEqual(filterGuides(sampleGuides, { modality: 'tabular' }).map((r) => r.slug), ['alpha']);
	assert.deepEqual(filterGuides(sampleGuides, { modality: 'image' }).map((r) => r.slug), ['beta', 'delta']);
	assert.deepEqual(filterGuides(sampleGuides, { task: 'segmentation' }).map((r) => r.slug), ['beta']);
	assert.deepEqual(filterGuides(sampleGuides, { char: 'imbalanced' }).map((r) => r.slug), ['alpha', 'delta']);
	assert.deepEqual(filterGuides(sampleGuides, { val: 'group-kfold' }).map((r) => r.slug), ['beta', 'delta']);
	assert.deepEqual(filterGuides(sampleGuides, { year: '2022' }).map((r) => r.slug), ['gamma']);
	assert.deepEqual(filterGuides(sampleGuides, { modality: 'text', year: '2024' }), []);
});

test('hardware invariant matches per individual solution and respects includeUnknownHw', () => {
	// Strict hardware query: only guides with at least one documented matching solution.
	assert.deepEqual(
		filterGuides(sampleGuides, { hw: 'cpu-only', includeUnknownHw: false }).map((r) => r.slug),
		['alpha'],
	);
	assert.deepEqual(
		filterGuides(sampleGuides, { hw: 'multi-gpu', includeUnknownHw: false }).map((r) => r.slug),
		['beta'],
	);
	assert.deepEqual(
		filterGuides(sampleGuides, { hw: 'tpu', includeUnknownHw: false }),
		[],
	);

	// With includeUnknownHw enabled, guides with unknown solutions or empty resource arrays also match.
	assert.deepEqual(
		filterGuides(sampleGuides, { hw: 'tpu', includeUnknownHw: true }).map((r) => r.slug),
		['beta', 'gamma', 'delta'],
	);
	assert.deepEqual(
		filterGuides(sampleGuides, { hw: 'single-gpu', includeUnknownHw: true }).map((r) => r.slug),
		['alpha', 'beta', 'gamma', 'delta'],
	);

	// Combining facets stays strict across attributes: text + cpu-only is empty unless unknowns are included.
	assert.deepEqual(
		filterGuides(sampleGuides, { modality: 'text', hw: 'cpu-only', includeUnknownHw: false }),
		[],
	);
	assert.deepEqual(
		filterGuides(sampleGuides, { modality: 'text', hw: 'cpu-only', includeUnknownHw: true }).map((r) => r.slug),
		['gamma'],
	);
});

test('sortGuides sorts deterministically without mutating input', () => {
	const snapshot = sampleGuides.map((g) => g.slug);
	assert.deepEqual(
		sortGuides(sampleGuides, 'recently-reviewed').map((g) => g.slug),
		['beta', 'delta', 'alpha', 'gamma'],
	);
	assert.deepEqual(
		sortGuides(sampleGuides, 'year-desc').map((g) => g.slug),
		['beta', 'gamma', 'alpha', 'delta'],
	);
	assert.deepEqual(
		sortGuides(sampleGuides, 'teams-desc').map((g) => g.slug),
		['beta', 'alpha', 'delta', 'gamma'],
	);
	assert.deepEqual(
		sortGuides(sampleGuides, 'title-asc').map((g) => g.slug),
		['alpha', 'beta', 'delta', 'gamma'],
	);
	assert.deepEqual(
		sortGuides(sampleGuides, '').map((g) => g.slug),
		snapshot,
	);
	assert.deepEqual(sampleGuides.map((g) => g.slug), snapshot);
});

test('filterCommunityRows hides Community rows unless explicitly requested', () => {
	const archive = [
		{ id: '1', category: 'Featured', title: 'Feat' },
		{ id: '2', category: 'Community', title: 'Comm A' },
		{ id: '3', category: 'Research', title: 'Res' },
		{ id: '4', category: 'Community', title: 'Comm B' },
	];

	const hidden = filterCommunityRows(archive, { category: '', hideCommunity: true });
	assert.deepEqual(hidden.rows.map((r) => r.id), ['1', '3']);
	assert.equal(hidden.hiddenCommunityCount, 2);

	const shown = filterCommunityRows(archive, { category: '', hideCommunity: false });
	assert.deepEqual(shown.rows.map((r) => r.id), ['1', '2', '3', '4']);
	assert.equal(shown.hiddenCommunityCount, 0);

	// Explicitly selecting category=Community overrides hideCommunity.
	const explicitCat = filterCommunityRows(archive, { category: 'Community', hideCommunity: true });
	assert.deepEqual(explicitCat.rows.map((r) => r.id), ['1', '2', '3', '4']);
	assert.equal(explicitCat.hiddenCommunityCount, 0);
});

test('readArchiveExtras and sortArchiveRows handle defaults and tie-breaks', () => {
	assert.deepEqual(readArchiveExtras('?view=all', ''), { hideCommunity: true, archiveSort: '' });
	assert.deepEqual(readArchiveExtras('?view=all&community=1', ''), { hideCommunity: false, archiveSort: '' });
	assert.deepEqual(readArchiveExtras('?view=all', 'Community'), { hideCommunity: false, archiveSort: '' });
	assert.deepEqual(readArchiveExtras('?view=all&asort=popular', ''), { hideCommunity: true, archiveSort: 'popular' });
	assert.deepEqual(readArchiveExtras('?view=all&asort=invalid', ''), { hideCommunity: true, archiveSort: '' });

	const rows = [
		{ id: '10', category: 'Research', title: 'Zeta', total_teams: '50', deadline_at: '2025-01-01T00:00:00Z' },
		{ id: '20', category: 'Getting Started', title: 'Alpha', total_teams: '', deadline_at: '2023-01-01T00:00:00Z' },
		{ id: '30', category: 'Featured', title: 'Beta', total_teams: '500', deadline_at: '2026-01-01T00:00:00Z' },
	];
	assert.deepEqual(sortArchiveRows(rows, 'popular').map((r) => r.id), ['30', '10', '20']);
	assert.deepEqual(sortArchiveRows(rows, 'newest').map((r) => r.id), ['30', '10', '20']);
	assert.deepEqual(sortArchiveRows(rows, 'title').map((r) => r.id), ['20', '30', '10']);
	assert.deepEqual(sortArchiveRows(rows, '').map((r) => r.id), ['20', '30', '10']);
});
