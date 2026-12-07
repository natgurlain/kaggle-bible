const completenessLabels = Object.freeze({
	'1': 'Catalog',
	'2': 'Evidence map',
	'3': 'Full guide',
});

function hasCatalogEvidenceReview(competition) {
	const reviewer = typeof competition?.reviewed_by === 'string' ? competition.reviewed_by.trim() : '';
	const reviewedAt = typeof competition?.reviewed_at === 'string' ? competition.reviewed_at : '';
	if (!reviewer || !/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt)) return false;
	const date = new Date(reviewedAt + 'T00:00:00Z');
	return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === reviewedAt;
}

export function catalogGuideMatchesRecord(row, guide) {
	const catalogId = String(row?.id ?? '').trim();
	const guideId = String(guide?.meta_kaggle_id ?? '').trim();
	const catalogSlug = typeof row?.slug === 'string' ? row.slug.trim() : '';
	const guideKaggleSlug = typeof guide?.kaggle_slug === 'string' ? guide.kaggle_slug.trim() : '';
	const guideSlug = typeof row?.guide_slug === 'string' ? row.guide_slug.trim() : '';
	const recordSlug = typeof guide?.slug === 'string' ? guide.slug.trim() : '';
	return Boolean(catalogId && guideId && catalogSlug && guideKaggleSlug && guideSlug && recordSlug)
		&& catalogId === guideId
		&& catalogSlug === guideKaggleSlug
		&& guideSlug === recordSlug;
}

export function getCatalogCardPresentation(competition) {
	const level = String(competition?.completeness_level ?? '');
	const guideSlug = typeof competition?.guide_slug === 'string'
		? competition.guide_slug.trim()
		: '';

	if (competition?.editorial_status !== 'published'
		|| !['2', '3'].includes(level)
		|| !guideSlug
		|| !hasCatalogEvidenceReview(competition)) {
		return {
			completenessLevel: '1',
			completenessLabel: completenessLabels['1'],
			guideHref: null,
		};
	}

	return {
		completenessLevel: level,
		completenessLabel: completenessLabels[level],
		guideHref: `/competitions/${encodeURIComponent(guideSlug)}/`,
	};
}

export function readCatalogFilters(search) {
	const params = new URLSearchParams(search);
	return {
		query: params.get('q') ?? '',
		category: params.get('category') ?? '',
		state: params.get('state') ?? '',
		level: params.get('level') ?? '',
	};
}
export function usesArchiveView(search) {
	const params = new URLSearchParams(search);
	return params.get('view') === 'all';
}

export function serializeCatalogFilters(filters) {
	const params = new URLSearchParams();
	if (filters.query?.trim()) params.set('q', filters.query.trim());
	if (filters.category) params.set('category', filters.category);
	if (filters.state) params.set('state', filters.state);
	if (filters.level) params.set('level', filters.level);
	return params.toString();
}

/** View is an explicit choice, independent of query and filter values. */
export function serializeCatalogState(filters, archiveView, page = 1) {
 const params = new URLSearchParams(serializeCatalogFilters(filters));
 if (archiveView) params.set('view', 'all');
 if (archiveView && page > 1) params.set('page', String(page));
 return params.toString();
}

/**
 * Level 1 records carry no guide, so every row the guide view filters carries
 * a Level 2/3 presentation: a Level 1 selection in the guide view can never
 * match a row. It is only satisfiable in the archive view.
 */
export function levelFilterRequiresArchiveView(level, archiveView = false) {
	return level === '1' && !archiveView;
}

/**
 * Resolve the effective view for persisted state. A Level 1 filter outside the
 * archive view would render an empty guide list, so it resolves to the archive
 * view where those rows live instead of failing silently.
 */
export function resolveCatalogView(filters, archiveView = false) {
	return archiveView || levelFilterRequiresArchiveView(filters?.level, archiveView);
}

export function filterCatalog(rows, filters, archiveView = false) {
 const needle = filters.query.trim().toLowerCase();
 return rows.filter(competition => {
  const presentation = getCatalogCardPresentation(competition);
  const searchable = [competition.title, competition.slug, competition.subtitle,
   competition.metric_abbreviation, competition.metric_name].join(' ').toLowerCase();
  return (archiveView || presentation.guideHref !== null)
   && (!needle || searchable.includes(needle))
   && (!filters.category || competition.category === filters.category)
   && (!filters.state || competition.record_state === filters.state)
   && (!filters.level || presentation.completenessLevel === filters.level);
 });
}
