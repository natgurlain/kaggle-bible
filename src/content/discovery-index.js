/** Compact positional payload; canonical full records remain available separately. */
import { getCatalogCardPresentation } from './catalog-policy.js';
export const discoveryColumns = ['id','slug','title','subtitle','competition_url','category','record_state','metric_abbreviation','metric_name','completeness_level','completeness_label','editorial_status','guide_slug','reviewed_by','reviewed_at','deadline_at','total_teams','reward_type','reward_quantity','num_prizes'];
export const legacyDiscoveryColumns = discoveryColumns.slice(0, 16);
export const bootstrapCatalogAsset = '/data/competition-discovery.json';
export const fullCatalogAsset = '/data/competition-discovery-full.json';
export function compactCatalog(rows, snapshotDate) {
	return {schema_version:1,snapshot_date:snapshotDate,columns:discoveryColumns,rows:rows.map(row=>discoveryColumns.map(key=>row[key] ?? ''))};
}
export function expandCatalog(payload) {
	// Schema 1 is the full snapshot; schema 2 is the trimmed bootstrap. Both
	// carry the same positional row shape, so expansion is shared. Accept both
	// the current 20-column header and the legacy 16-column header so cached
	// client payloads stay readable across the deploy window.
	if (![1,2].includes(payload.schema_version) || !Array.isArray(payload.rows) || !Array.isArray(payload.columns)) throw new Error('Unsupported discovery index');
	const header = payload.columns.join('|');
	if (header !== discoveryColumns.join('|') && header !== legacyDiscoveryColumns.join('|')) throw new Error('Unsupported discovery index');
	const colCount = payload.columns.length;
	return payload.rows.map(row=>Object.fromEntries(discoveryColumns.map((key,index)=>[key,index < colCount ? (row[index] ?? '') : ''])));
}
export function paginateCatalog(rows, requestedPage, size = 100) {
	const pages = Math.max(1, Math.ceil(rows.length / size));
	const page = Math.min(pages, Math.max(1, Math.floor(Number(requestedPage)) || 1));
	const start = (page - 1) * size;
	return {page,pages,start,visible:rows.slice(start,start+size)};
}

/**
 * Issue #184: the bootstrap keeps every row a reader can act on without the
 * full snapshot — rows still open at the snapshot plus every row carrying a
 * published guide (guides outlive their competitions). Closed catalog-only
 * rows are the bulk of the archive and are served by the full asset instead.
 */
export function bootstrapSelection(rows) {
	return rows.filter(row => row.record_state !== 'closed' || getCatalogCardPresentation(row).guideHref !== null);
}

function facetCounts(rows, pick) {
	const counts = new Map();
	for (const row of rows) {
		const key = pick(row);
		if (!key) continue;
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}
	return counts;
}

/** Facet counts over the full snapshot: the trim never hides a filter option. */
export function catalogCounts(rows) {
	return {
		states:Object.fromEntries(facetCounts(rows, row => row.record_state)),
		categories:Object.fromEntries(facetCounts(rows, row => row.category)),
		levels:Object.fromEntries(facetCounts(rows, row => getCatalogCardPresentation(row).completenessLevel)),
		total:rows.length,
	};
}

/**
 * Facets a filter can be answered from without the full snapshot: a state or
 * presentation level whose every row survives the bootstrap trim. Level 2/3
 * rows are exactly the guide rows, so they stay complete; Level 1 rows are
 * guide-less and the closed ones are trimmed.
 */
export function completeFacets(rows, bootstrapRows) {
	const complete = pick => {
		const all = facetCounts(rows, pick);
		const kept = facetCounts(bootstrapRows, pick);
		return [...all.keys()].filter(key => all.get(key) === (kept.get(key) ?? 0));
	};
	return {complete_states:complete(row => row.record_state),complete_levels:complete(row => getCatalogCardPresentation(row).completenessLevel)};
}

export function bootstrapCatalog(rows, snapshotDate, fullAsset) {
	const bootstrapRows = bootstrapSelection(rows);
	const facets = completeFacets(rows, bootstrapRows);
	return {
		schema_version:2,
		snapshot_date:snapshotDate,
		columns:discoveryColumns,
		rows:bootstrapRows.map(row => discoveryColumns.map(key => row[key] ?? '')),
		trimmed:{total:rows.length,rows:bootstrapRows.length},
		counts:catalogCounts(rows),
		complete_states:facets.complete_states,
		complete_levels:facets.complete_levels,
		full_asset:fullAsset,
	};
}

/**
 * Whether the current filters are fully answerable from bootstrap facets
 * (`complete_states`/`complete_levels`) without loading the full snapshot.
 * A level filter is covered when every row of that presentation level is in
 * the bootstrap; a state filter is covered when every row of that state is.
 * Query and category never widen a covered state or level, so they need no
 * separate check. Facets missing or invalid mean "not covered" — the page
 * then loads the full snapshot, which is always complete.
 */
export function bootstrapCovers(filters, facets) {
	if (!facets || !Array.isArray(facets.complete_levels) || !Array.isArray(facets.complete_states)) return false;
	if (filters.level && facets.complete_levels.includes(filters.level)) return true;
	return Boolean(filters.state) && facets.complete_states.includes(filters.state);
}
