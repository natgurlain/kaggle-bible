/**
 * Pure filtering, sorting, URL persistence, and archive community-visibility helpers
 * for the competition catalog guide facets (Ticket C / #267).
 *
 * Kept separate from src/content/catalog-policy.js so the 4-key readCatalogFilters
 * contract stays completely unchanged.
 */

export const VALID_GUIDE_SORTS = Object.freeze([
	'recently-reviewed',
	'year-desc',
	'teams-desc',
	'title-asc',
]);

export const DEFAULT_GUIDE_SORT = 'recently-reviewed';

export const VALID_ARCHIVE_SORTS = Object.freeze(['', 'popular', 'newest', 'title']);

export function readGuideFilters(search) {
	const params = new URLSearchParams(search);
	const rawSort = params.get('sort') ?? '';
	return {
		modality: params.get('modality') ?? '',
		task: params.get('task') ?? '',
		char: params.get('char') ?? '',
		val: params.get('val') ?? '',
		hw: params.get('hw') ?? '',
		includeUnknownHw: params.get('hw_unknown') === '1',
		year: params.get('year') ?? '',
		sort: VALID_GUIDE_SORTS.includes(rawSort) ? rawSort : DEFAULT_GUIDE_SORT,
	};
}

export function serializeGuideFilters(filters) {
	const params = new URLSearchParams();
	if (filters?.modality) params.set('modality', filters.modality);
	if (filters?.task) params.set('task', filters.task);
	if (filters?.char) params.set('char', filters.char);
	if (filters?.val) params.set('val', filters.val);
	if (filters?.hw) params.set('hw', filters.hw);
	if (filters?.includeUnknownHw) params.set('hw_unknown', '1');
	if (filters?.year) params.set('year', String(filters.year));
	if (filters?.sort && filters.sort !== DEFAULT_GUIDE_SORT && VALID_GUIDE_SORTS.includes(filters.sort)) {
		params.set('sort', filters.sort);
	}
	return params.toString();
}

export function hasActiveGuideFacets(filters) {
	return Boolean(
		filters?.modality ||
		filters?.task ||
		filters?.char ||
		filters?.val ||
		filters?.hw ||
		filters?.includeUnknownHw ||
		filters?.year ||
		(filters?.sort && filters.sort !== DEFAULT_GUIDE_SORT),
	);
}

/**
 * Hardware invariant (docs/proposal.md:42):
 * A guide matches a hardware-class filter ONLY when at least one individual
 * solution record has hardware_class === filters.hw. Attributes are never
 * combined across separate solutions. When includeUnknownHw is true, guides
 * whose solutions are unknown or include an unknown resource also match.
 */
function matchesHardware(solutions, hw, includeUnknownHw) {
	if (!hw) return true;
	const list = Array.isArray(solutions) ? solutions : [];
	if (list.some((sol) => sol?.hardware_class === hw)) return true;
	if (!includeUnknownHw) return false;
	return list.length === 0 || list.some((sol) => !sol?.hardware_class || sol.hardware_class === 'unknown');
}

export function filterGuides(rows, filters = {}) {
	const {
		modality = '',
		task = '',
		char = '',
		val = '',
		hw = '',
		includeUnknownHw = false,
		year = '',
	} = filters;

	return rows.filter((row) => {
		if (modality && !(row.modalities ?? []).includes(modality)) return false;
		if (task && !(row.tasks ?? []).includes(task)) return false;
		if (char && !(row.characteristics ?? []).includes(char)) return false;
		if (val && !(row.validation_strategies ?? []).includes(val)) return false;
		if (year && String(row.end_year ?? '') !== String(year)) return false;
		if (!matchesHardware(row.solutions, hw, includeUnknownHw)) return false;
		return true;
	});
}

function compareNullableDesc(a, b) {
	const hasA = a !== null && a !== undefined && a !== '';
	const hasB = b !== null && b !== undefined && b !== '';
	if (hasA && hasB) {
		if (typeof a === 'number' && typeof b === 'number') return b - a;
		return String(b).localeCompare(String(a));
	}
	if (hasA) return -1;
	if (hasB) return 1;
	return 0;
}

export function sortGuides(rows, sortKey = DEFAULT_GUIDE_SORT) {
	const copy = [...rows];
	const effectiveKey = VALID_GUIDE_SORTS.includes(sortKey) ? sortKey : DEFAULT_GUIDE_SORT;

	copy.sort((a, b) => {
		if (effectiveKey === 'year-desc') {
			const cmp = compareNullableDesc(a.end_year, b.end_year);
			if (cmp !== 0) return cmp;
		} else if (effectiveKey === 'teams-desc') {
			const cmp = compareNullableDesc(a.total_teams, b.total_teams);
			if (cmp !== 0) return cmp;
		} else if (effectiveKey === 'recently-reviewed') {
			const cmp = compareNullableDesc(a.reviewed_at, b.reviewed_at);
			if (cmp !== 0) return cmp;
		}
		return String(a.title ?? a.slug ?? '').localeCompare(String(b.title ?? b.slug ?? ''), 'en', {
			sensitivity: 'base',
		});
	});

	return copy;
}

/**
 * Filter Community rows out of archive results when hideCommunity is true and
 * the user has not explicitly selected category === 'Community'.
 */
export function filterCommunityRows(rows, { category = '', hideCommunity = true } = {}) {
	if (!hideCommunity || category === 'Community') {
		return { rows: [...rows], hiddenCommunityCount: 0 };
	}
	const kept = [];
	let hiddenCommunityCount = 0;
	for (const row of rows) {
		if (row?.category === 'Community') {
			hiddenCommunityCount += 1;
		} else {
			kept.push(row);
		}
	}
	return { rows: kept, hiddenCommunityCount };
}

function toNumericOrNull(value) {
	if (value === null || value === undefined || value === '') return null;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
}

export function sortArchiveRows(rows, sortKey = '') {
	const copy = [...rows];
	const priority = { 'Getting Started': 0, Featured: 1, Research: 2 };

	copy.sort((a, b) => {
		if (sortKey === 'popular') {
			const cmp = compareNullableDesc(toNumericOrNull(a.total_teams), toNumericOrNull(b.total_teams));
			if (cmp !== 0) return cmp;
		} else if (sortKey === 'newest') {
			const cmp = compareNullableDesc(a.deadline_at || null, b.deadline_at || null);
			if (cmp !== 0) return cmp;
		} else if (sortKey === 'title') {
			const cmp = String(a.title || a.slug || '').localeCompare(String(b.title || b.slug || ''), 'en', {
				sensitivity: 'base',
			});
			if (cmp !== 0) return cmp;
		} else {
			const priorityCmp = (priority[a.category] ?? 3) - (priority[b.category] ?? 3);
			if (priorityCmp !== 0) return priorityCmp;
		}
		return (
			String(b.deadline_at ?? '').localeCompare(String(a.deadline_at ?? '')) ||
			(Number(a.id) || 0) - (Number(b.id) || 0)
		);
	});

	return copy;
}

export function readArchiveExtras(search, category = '') {
	const params = new URLSearchParams(search);
	const rawSort = params.get('asort') ?? '';
	const explicitCommunity = params.get('community') === '1';
	const hideCommunity = category === 'Community' ? false : !explicitCommunity;
	return {
		hideCommunity,
		archiveSort: VALID_ARCHIVE_SORTS.includes(rawSort) ? rawSort : '',
	};
}
