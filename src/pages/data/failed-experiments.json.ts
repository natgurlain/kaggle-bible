import type { APIRoute } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { learningLibrary } from '../../content/learning-library';
import { taxonomy } from '../../content/taxonomy';

const FALLBACK_SITE = 'https://kaggle-bible.vercel.app';

export type FailedExperimentEntry = {
	id: string;
	attempt_index: number;
	competition_id: string;
	competition_slug: string;
	competition_title: string;
	competition_url: string;
	modalities: string[];
	year: number | null;
	end_date: string | null;
	solution_id: string;
	solution_title: string;
	team: string;
	rank: {
		value: number | null;
		basis: 'unknown' | 'author-report' | 'official-final' | 'official-final-private';
	};
	rank_label: string | null;
	description: string;
	conditions: string;
	claim_id: string;
	claim_kind: 'source-reported' | 'reproduced' | 'editorial-inference';
	source_ids: string[];
	techniques: string[];
	evidence_href: string;
};

export type FailedExperimentsModalitySummary = {
	id: string;
	label: string;
	count: number;
};

export type FailedExperimentsCompetitionSummary = {
	slug: string;
	title: string;
	count: number;
};

export type FailedExperimentsPayload = {
	schema_version: 1;
	site: string;
	generated_from: 'published-library';
	counts: {
		total_attempts: number;
		total_solutions: number;
		total_competitions: number;
	};
	modalities: FailedExperimentsModalitySummary[];
	competitions: FailedExperimentsCompetitionSummary[];
	attempts: FailedExperimentEntry[];
};

const toYear = (endDate: string | null | undefined): number | null => {
	if (!endDate || typeof endDate !== 'string') return null;
	const match = endDate.match(/^(\d{4})/);
	if (!match) return null;
	const year = Number(match[1]);
	return Number.isInteger(year) ? year : null;
};

const modalityLabelMap = new Map<string, string>(
	taxonomy.modalities.map((item) => [item.id, item.label]),
);

const modalityOrder = new Map<string, number>(
	taxonomy.modalities.map((item, index) => [item.id, index]),
);

export async function buildFailedExperimentsPayload(site?: URL): Promise<FailedExperimentsPayload> {
	// learningLibrary() filters strictly through filterPublicGuides() and filterPublicContent()
	// so no draft or unreviewed records can ever leak into this endpoint or page.
	const library = await learningLibrary();
	const origin = (site ?? new URL(FALLBACK_SITE)).origin;

	const guidesById = new Map<string, CollectionEntry<'competitions'>>(
		library.guides.map((guide) => [guide.id, guide]),
	);

	const attempts: FailedExperimentEntry[] = [];
	const solutionIdsWithAttempts = new Set<string>();
	const compCounts = new Map<string, { slug: string; title: string; count: number }>();
	const modalityCounts = new Map<string, number>();

	for (const solution of [...library.solutions].sort((a, b) => a.id.localeCompare(b.id))) {
		const data = solution.data;
		if (data.status !== 'published') {
			throw new Error(`failed-experiments.json: linked solution "${data.id}" is not published (status="${data.status}").`);
		}
		const guide = guidesById.get(data.competition_id.id);
		if (!guide) {
			throw new Error(`failed-experiments.json: solution "${data.id}" references non-public competition "${data.competition_id.id}".`);
		}
		if (data.unsuccessful_attempts.length === 0) continue;

		const claimsById = new Map(data.claims.map((claim) => [claim.id, claim]));
		const competitionSlug = guide.data.slug;
		const competitionUrl = `/competitions/${encodeURIComponent(competitionSlug)}/`;
		const year = toYear(guide.data.end_date);
		const modalities = [...guide.data.modalities];
		const techniques = [...data.techniques];
		const rankValue = data.rank.value ?? null;
		const rankLabel = rankValue !== null ? `#${rankValue}` : null;

		solutionIdsWithAttempts.add(data.id);

		data.unsuccessful_attempts.forEach((attempt, attemptIndex) => {
			const claim = claimsById.get(attempt.claim_id);
			if (!claim) {
				throw new Error(
					`failed-experiments.json: solution "${data.id}" unsuccessful attempt references missing claim "${attempt.claim_id}".`,
				);
			}
			// Matches src/pages/competitions/[slug].astro: evidence-${ownerId}-${claimId}
			const evidenceHref = `${competitionUrl}#evidence-${data.id}-${attempt.claim_id}`;
			const sourceIds = [...new Set(claim.evidence.map((ev) => ev.source_id.id))];

			attempts.push({
				id: `${data.id}-${String(attemptIndex + 1).padStart(2, '0')}`,
				attempt_index: attemptIndex,
				competition_id: guide.data.id,
				competition_slug: competitionSlug,
				competition_title: guide.data.title,
				competition_url: competitionUrl,
				modalities,
				year,
				end_date: guide.data.end_date ?? null,
				solution_id: data.id,
				solution_title: data.title,
				team: data.team,
				rank: {
					value: rankValue,
					basis: data.rank.basis,
				},
				rank_label: rankLabel,
				description: attempt.description,
				conditions: attempt.conditions,
				claim_id: attempt.claim_id,
				claim_kind: claim.kind,
				source_ids: sourceIds,
				techniques,
				evidence_href: evidenceHref,
			});

			const existingComp = compCounts.get(competitionSlug);
			if (existingComp) {
				existingComp.count += 1;
			} else {
				compCounts.set(competitionSlug, {
					slug: competitionSlug,
					title: guide.data.title,
					count: 1,
				});
			}

			for (const mod of new Set(modalities)) {
				modalityCounts.set(mod, (modalityCounts.get(mod) ?? 0) + 1);
			}
		});
	}

	attempts.sort(
		(a, b) =>
			a.competition_slug.localeCompare(b.competition_slug) ||
			(a.rank.value ?? Number.MAX_SAFE_INTEGER) - (b.rank.value ?? Number.MAX_SAFE_INTEGER) ||
			a.solution_id.localeCompare(b.solution_id) ||
			a.attempt_index - b.attempt_index,
	);

	const modalities: FailedExperimentsModalitySummary[] = [...modalityCounts.entries()]
		.sort(
			([a], [b]) =>
				(modalityOrder.get(a) ?? Number.MAX_SAFE_INTEGER) -
					(modalityOrder.get(b) ?? Number.MAX_SAFE_INTEGER) || a.localeCompare(b),
		)
		.map(([id, count]) => ({
			id,
			label: modalityLabelMap.get(id) ?? id,
			count,
		}));

	const competitions: FailedExperimentsCompetitionSummary[] = [...compCounts.values()].sort(
		(a, b) => a.slug.localeCompare(b.slug),
	);

	return {
		schema_version: 1,
		site: origin,
		generated_from: 'published-library',
		counts: {
			total_attempts: attempts.length,
			total_solutions: solutionIdsWithAttempts.size,
			total_competitions: competitions.length,
		},
		modalities,
		competitions,
		attempts,
	};
}

export const GET: APIRoute = async ({ site }) => {
	const payload = await buildFailedExperimentsPayload(site);
	return new Response(JSON.stringify(payload), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
};
