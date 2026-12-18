import type { CollectionEntry } from 'astro:content';
import catalog from '../../../public/data/competition-catalog.json';
import { learningLibrary } from '../../content/learning-library';

type CatalogRow = {
	id?: string;
	slug?: string;
	total_teams?: string | number | null;
	reward_quantity?: string | number | null;
};

type GuideSolutionEntry = {
	id: string;
	scope: string;
	hardware_class: string;
	basis: string;
};

export type GuideIndexEntry = {
	id: string;
	slug: string;
	meta_kaggle_id: string | null;
	kaggle_slug: string;
	title: string;
	short_summary: string;
	level: number;
	reviewed_at: string | null;
	end_year: number | null;
	total_teams: number | null;
	reward_quantity: number | null;
	modalities: string[];
	tasks: string[];
	characteristics: string[];
	metrics: string[];
	validation_strategies: string[];
	techniques: string[];
	solutions: GuideSolutionEntry[];
};

const toNullableNumber = (value: unknown): number | null => {
	if (value === null || value === undefined || value === '') return null;
	if (typeof value === 'string' && !value.trim()) return null;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
};

const toEndYear = (endDate: string | null | undefined): number | null => {
	if (!endDate || typeof endDate !== 'string') return null;
	const match = endDate.match(/^(\d{4})/);
	if (!match) return null;
	const year = Number(match[1]);
	return Number.isInteger(year) ? year : null;
};

const uniqueSorted = (values: (string | null | undefined)[]): string[] =>
	[...new Set(values.filter((value): value is string => typeof value === 'string' && value.length > 0))].sort();

export async function GET() {
	// learningLibrary() filters strictly through filterPublicGuides() so no draft records can leak.
	const library = await learningLibrary();
	const solutionsById = new Map<string, CollectionEntry<'solutions'>>(
		library.solutions.map((entry) => [entry.id, entry]),
	);

	const rows = catalog as CatalogRow[];
	const catalogById = new Map<string, CatalogRow>();
	const catalogBySlug = new Map<string, CatalogRow>();
	for (const row of rows) {
		if (row.id) catalogById.set(String(row.id), row);
		if (row.slug) catalogBySlug.set(String(row.slug), row);
	}

	const entries: GuideIndexEntry[] = library.guides.map((guide) => {
		const data = guide.data;
		const metaKaggleId = data.meta_kaggle_id ?? null;
		const catalogRow =
			(metaKaggleId ? catalogById.get(String(metaKaggleId)) : undefined) ??
			catalogBySlug.get(data.kaggle_slug) ??
			catalogBySlug.get(data.slug);

		const linkedSolutions = data.solution_ids
			.map((ref) => solutionsById.get(ref.id))
			.filter((entry): entry is CollectionEntry<'solutions'> => entry !== undefined);

		const validationStrategies = uniqueSorted(linkedSolutions.map((sol) => sol.data.validation?.strategy));
		const techniques = uniqueSorted(linkedSolutions.flatMap((sol) => sol.data.techniques ?? []));

		// Preserve per-resource records without merging attributes across solutions or resources.
		// Solutions without resource entries stay explicitly represented as unknown compute.
		const solutions: GuideSolutionEntry[] = linkedSolutions.flatMap((sol) => {
			if (!sol.data.resources || sol.data.resources.length === 0) {
				return [{ id: sol.id, scope: 'unknown', hardware_class: 'unknown', basis: 'unknown' }];
			}
			return sol.data.resources.map((resource) => ({
				id: sol.id,
				scope: resource.scope,
				hardware_class: resource.hardware_class,
				basis: resource.basis,
			}));
		});

		return {
			id: data.id,
			slug: data.slug,
			meta_kaggle_id: metaKaggleId,
			kaggle_slug: data.kaggle_slug,
			title: data.title,
			short_summary: data.short_summary ?? data.summary,
			level: data.kaggle_bible_completeness_level,
			reviewed_at: data.reviewed_at ?? null,
			end_year: toEndYear(data.end_date),
			total_teams: toNullableNumber(catalogRow?.total_teams),
			reward_quantity: toNullableNumber(catalogRow?.reward_quantity),
			modalities: [...(data.modalities ?? [])],
			tasks: [...(data.tasks ?? [])],
			characteristics: [...(data.dataset_characteristics ?? [])],
			metrics: (data.metrics ?? []).map((metric) => metric.name),
			validation_strategies: validationStrategies,
			techniques,
			solutions,
		};
	});

	entries.sort((a, b) => {
		const dateCmp = (b.reviewed_at ?? '').localeCompare(a.reviewed_at ?? '');
		if (dateCmp !== 0) return dateCmp;
		return a.title.localeCompare(b.title);
	});

	return new Response(JSON.stringify(entries), {
		headers: { 'Content-Type': 'application/json' },
	});
}
