/**
 * Issue #153: guide-to-guide related navigation ("More guides in this area").
 *
 * Siblings are derived purely from guide frontmatter overlap: category (only
 * when both guides carry one — no published guide has the field today), task
 * IDs, and metric IDs. Candidates must come from the publicly publishable
 * guide set so every sibling link resolves to a generated /competitions/<slug>/
 * route. A guide with no derivable sibling gets an empty list, and the page
 * omits the block entirely instead of rendering an empty section or dead links.
 */

const referenceKey = (value) => {
	if (typeof value === 'string') return value.trim().toLowerCase();
	if (value && typeof value === 'object' && !Array.isArray(value) && 'id' in value && typeof value.id === 'string') return value.id.trim().toLowerCase();
	return null;
};

const keySet = (values) => new Set((values ?? []).map(referenceKey).filter((key) => key !== null));

const sharedKeys = (sourceValues, candidateValues) => {
	const candidateKeys = keySet(candidateValues);
	return [...keySet(sourceValues)].filter((key) => candidateKeys.has(key));
};

const categoryOf = (data) => typeof data?.category === 'string' ? data.category.trim().toLowerCase() : '';

/**
 * Overlap between two guides' frontmatter: shared category (only counted when
 * both guides carry one), shared task IDs, and shared metric IDs. `count` is
 * the overlap value pages rank by; `tasks`/`metrics` name the shared values
 * for display.
 */
export function siblingOverlap(sourceData, candidateData) {
	const tasks = sharedKeys(sourceData?.tasks, candidateData?.tasks);
	const metrics = sharedKeys(sourceData?.metrics, candidateData?.metrics);
	const category = categoryOf(sourceData) && categoryOf(sourceData) === categoryOf(candidateData) ? 1 : 0;
	return { count: tasks.length + metrics.length + category, tasks, metrics };
}

/**
 * Rank candidate guides against `entry` by frontmatter overlap and return at
 * most `limit` siblings. Ordering is deterministic: overlap count descending,
 * shared modality count descending, slug ascending. Candidates with zero
 * overlap are dropped, so callers never render an empty block.
 */
export function deriveSiblingGuides(candidates, entry, limit = 3) {
	const entryData = entry?.data ?? entry;
	const sourceId = entryData?.id;
	const sourceSlug = entryData?.slug;
	const ranked = [];
	for (const candidate of candidates) {
		const candidateData = candidate?.data ?? candidate;
		if (sourceId !== undefined && candidateData?.id === sourceId) continue;
		if (sourceSlug !== undefined && candidateData?.slug === sourceSlug) continue;
		const overlap = siblingOverlap(entryData, candidateData);
		if (overlap.count < 1) continue;
		const modalities = sharedKeys(entryData?.modalities, candidateData?.modalities).length;
		ranked.push({ entry: candidate, sharedTasks: overlap.tasks, sharedMetrics: overlap.metrics, count: overlap.count, modalities });
	}
	ranked.sort((a, b) => b.count - a.count || b.modalities - a.modalities
		|| String(a.entry?.data?.slug ?? '').localeCompare(String(b.entry?.data?.slug ?? '')));
	return ranked.slice(0, limit);
}