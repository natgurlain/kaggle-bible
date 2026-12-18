/**
 * Pure, zero-dependency filtering, facet-counting, sorting, and URL-state helpers
 * for the "What Didn't Work" failed-experiments explorer (/failed-experiments/).
 */

export const VALID_SORTS = Object.freeze(['competition', 'modality', 'recent', 'solution']);
export const DEFAULT_SORT = 'competition';

/**
 * Normalize a filter state object into canonical keys.
 * @param {Partial<{q: string, modality: string, comp: string, sort: string}>} [state]
 * @returns {{q: string, modality: string, comp: string, sort: string}}
 */
export function normalizeFilterState(state = {}) {
	const rawSort = typeof state?.sort === 'string' ? state.sort.trim() : '';
	return {
		q: typeof state?.q === 'string' ? state.q.trim() : '',
		modality: typeof state?.modality === 'string' ? state.modality.trim() : '',
		comp: typeof state?.comp === 'string' ? state.comp.trim() : '',
		sort: VALID_SORTS.includes(rawSort) ? rawSort : DEFAULT_SORT,
	};
}

/**
 * Parse URL query parameters (`q`, `modality`, `comp`, `sort`) into a normalized filter state.
 * @param {string} [search]
 * @returns {{q: string, modality: string, comp: string, sort: string}}
 */
export function parseFilterState(search = '') {
	const params = new URLSearchParams(search);
	return normalizeFilterState({
		q: params.get('q') ?? '',
		modality: params.get('modality') ?? '',
		comp: params.get('comp') ?? '',
		sort: params.get('sort') ?? DEFAULT_SORT,
	});
}

/**
 * Serialize a filter state into a clean query string (no leading `?`).
 * Empty values and the default sort order are omitted.
 * @param {Partial<{q: string, modality: string, comp: string, sort: string}>} [state]
 * @returns {string}
 */
export function serializeFilterState(state = {}) {
	const normalized = normalizeFilterState(state);
	const params = new URLSearchParams();
	if (normalized.q) params.set('q', normalized.q);
	if (normalized.modality) params.set('modality', normalized.modality);
	if (normalized.comp) params.set('comp', normalized.comp);
	if (normalized.sort !== DEFAULT_SORT) params.set('sort', normalized.sort);
	return params.toString();
}

/**
 * Return true when any filter or non-default sort is active.
 * @param {Partial<{q: string, modality: string, comp: string, sort: string}>} [state]
 * @returns {boolean}
 */
export function hasActiveFilters(state = {}) {
	const normalized = normalizeFilterState(state);
	return Boolean(
		normalized.q ||
		normalized.modality ||
		normalized.comp ||
		normalized.sort !== DEFAULT_SORT,
	);
}

function matchesSearch(item, tokens) {
	if (tokens.length === 0) return true;
	const haystack = [
		item?.competition_title ?? '',
		item?.competition_slug ?? '',
		item?.solution_id ?? '',
		item?.solution_title ?? '',
		item?.team ?? '',
		item?.description ?? '',
		item?.conditions ?? '',
		item?.claim_id ?? '',
		...(Array.isArray(item?.techniques) ? item.techniques : []),
		...(Array.isArray(item?.modalities) ? item.modalities : []),
	]
		.join(' ')
		.toLowerCase();

	return tokens.every((token) => haystack.includes(token));
}

function tokenizeQuery(query) {
	const trimmed = typeof query === 'string' ? query.trim().toLowerCase() : '';
	if (!trimmed) return [];
	return trimmed.split(/\s+/).filter(Boolean);
}

/**
 * Filter failed-experiment entries by text query, modality, and competition slug.
 * Search uses case-insensitive AND matching across competition, solution, team,
 * attempt description, conditions, claim ID, techniques, and modalities.
 * @param {Array<Record<string, any>>} items
 * @param {Partial<{q: string, modality: string, comp: string, sort: string}>} [state]
 * @returns {Array<Record<string, any>>}
 */
export function filterFailedExperiments(items, state = {}) {
	const list = Array.isArray(items) ? items : [];
	const normalized = normalizeFilterState(state);
	const tokens = tokenizeQuery(normalized.q);

	return list.filter((item) => {
		if (normalized.modality) {
			const mods = Array.isArray(item?.modalities) ? item.modalities : [];
			if (!mods.includes(normalized.modality)) return false;
		}
		if (normalized.comp && item?.competition_slug !== normalized.comp) return false;
		if (!matchesSearch(item, tokens)) return false;
		return true;
	});
}

/**
 * Compute live modality facet counts respecting the active search (`q`) and
 * competition (`comp`) filters, while ignoring the currently selected `modality`
 * so readers can preview how many entries each modality pill will return.
 * @param {Array<Record<string, any>>} items
 * @param {Partial<{q: string, modality: string, comp: string}>} [state]
 * @returns {{all: number, modalities: Record<string, number>}}
 */
export function computeFacetCounts(items, state = {}) {
	const scoped = filterFailedExperiments(items, {
		q: state?.q ?? '',
		comp: state?.comp ?? '',
		modality: '',
	});
	const modalities = Object.create(null);
	for (const item of scoped) {
		const mods = Array.isArray(item?.modalities) ? new Set(item.modalities) : [];
		for (const mod of mods) {
			modalities[mod] = (modalities[mod] ?? 0) + 1;
		}
	}
	return {
		all: scoped.length,
		modalities,
	};
}

function compareRankAsc(a, b) {
	const rankA = typeof a?.rank?.value === 'number' ? a.rank.value : Number.MAX_SAFE_INTEGER;
	const rankB = typeof b?.rank?.value === 'number' ? b.rank.value : Number.MAX_SAFE_INTEGER;
	return rankA - rankB;
}

function compareEndDateDesc(a, b) {
	const dateA = typeof a?.end_date === 'string' && a.end_date ? a.end_date : null;
	const dateB = typeof b?.end_date === 'string' && b.end_date ? b.end_date : null;
	if (dateA && dateB) return dateB.localeCompare(dateA);
	if (dateA) return -1;
	if (dateB) return 1;
	return 0;
}

function compareTieBreakers(a, b) {
	return (
		String(a?.competition_slug ?? '').localeCompare(String(b?.competition_slug ?? '')) ||
		compareRankAsc(a, b) ||
		String(a?.solution_id ?? '').localeCompare(String(b?.solution_id ?? '')) ||
		(Number(a?.attempt_index ?? 0) - Number(b?.attempt_index ?? 0))
	);
}

/**
 * Return a new array sorted according to `sort` (`competition`, `modality`, `recent`, `solution`).
 * Unknown sort keys fall back to `DEFAULT_SORT` (`competition`).
 * @param {Array<Record<string, any>>} items
 * @param {string} [sort]
 * @returns {Array<Record<string, any>>}
 */
export function sortFailedExperiments(items, sort = DEFAULT_SORT) {
	const copy = Array.isArray(items) ? [...items] : [];
	const effectiveSort = VALID_SORTS.includes(sort) ? sort : DEFAULT_SORT;

	copy.sort((a, b) => {
		if (effectiveSort === 'modality') {
			const modA = Array.isArray(a?.modalities) && a.modalities[0] ? a.modalities[0] : 'zzz';
			const modB = Array.isArray(b?.modalities) && b.modalities[0] ? b.modalities[0] : 'zzz';
			const modCmp = modA.localeCompare(modB);
			if (modCmp !== 0) return modCmp;
		} else if (effectiveSort === 'recent') {
			const dateCmp = compareEndDateDesc(a, b);
			if (dateCmp !== 0) return dateCmp;
		} else if (effectiveSort === 'solution') {
			const rankCmp = compareRankAsc(a, b);
			if (rankCmp !== 0) return rankCmp;
			const solCmp = String(a?.solution_id ?? '').localeCompare(String(b?.solution_id ?? ''));
			if (solCmp !== 0) return solCmp;
			return Number(a?.attempt_index ?? 0) - Number(b?.attempt_index ?? 0);
		}
		return compareTieBreakers(a, b);
	});

	return copy;
}
