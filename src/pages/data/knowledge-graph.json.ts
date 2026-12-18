import type { APIRoute } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { learningLibrary } from '../../content/learning-library';

const FALLBACK_SITE = 'https://kaggle-bible.vercel.app';

type KnowledgeMetric = {
	id: string;
	name: string;
	direction: 'minimize' | 'maximize';
};

type KnowledgeGuide = {
	id: string;
	slug: string;
	meta_kaggle_id: string | null;
	title: string;
	short_summary: string;
	url: string;
	level: 1 | 2 | 3;
	reviewed_at: string | null;
	end_date: string | null;
	modalities: string[];
	tasks: string[];
	dataset_characteristics: string[];
	metrics: KnowledgeMetric[];
	solution_ids: string[];
	practice_ids: string[];
};

type KnowledgeResource = {
	id: string;
	scope: 'training' | 'inference' | 'full-pipeline';
	hardware_class: 'cpu-only' | 'single-gpu' | 'multi-gpu' | 'tpu' | 'unknown';
	basis: 'source-reported' | 'reproduced' | 'unknown';
};

type KnowledgeUnsuccessfulAttempt = {
	description: string;
	conditions: string;
	claim_id: string;
	evidence_href: string;
};

type KnowledgeSolution = {
	id: string;
	competition_id: string;
	competition_slug: string;
	team: string;
	rank: {
		value: number | null;
		basis: 'unknown' | 'author-report' | 'official-final' | 'official-final-private';
	};
	validation_strategy: string | null;
	techniques: string[];
	resources: KnowledgeResource[];
	reproducibility_status: CollectionEntry<'solutions'>['data']['reproducibility']['status'];
	unsuccessful_attempts: KnowledgeUnsuccessfulAttempt[];
};

type KnowledgePractice = {
	id: string;
	slug: string;
	title: string;
	url: string;
	topic: string;
	evidence_scope: 'single-case' | 'recurring' | 'foundational';
	modalities: string[];
	tasks: string[];
	techniques: string[];
};

type GuideToPracticeEdge = {
	guide_id: string;
	practice_id: string;
};

export type KnowledgeGraph = {
	schema_version: 1;
	site: string;
	generated_from: 'published-library';
	counts: {
		guides: number;
		solutions: number;
		practices: number;
		unsuccessful_attempts: number;
	};
	guides: KnowledgeGuide[];
	solutions: KnowledgeSolution[];
	practices: KnowledgePractice[];
	edges: {
		guide_to_practice: GuideToPracticeEdge[];
	};
};

export const GET: APIRoute = async ({ site }) => {
	// learningLibrary() filters strictly through filterPublicGuides() and filterPublicContent()
	// so no draft or unreviewed records can ever leak into the knowledge graph.
	const library = await learningLibrary();
	const origin = (site ?? new URL(FALLBACK_SITE)).origin;

	const guidesById = new Map<string, CollectionEntry<'competitions'>>(
		library.guides.map((guide) => [guide.id, guide]),
	);
	const publishedPracticeIds = new Set<string>(library.practices.map((practice) => practice.id));
	const publishedSolutionIds = new Set<string>();

	const solutions: KnowledgeSolution[] = [];
	let unsuccessfulAttemptCount = 0;

	for (const solution of [...library.solutions].sort((a, b) => a.id.localeCompare(b.id))) {
		const data = solution.data;
		if (data.status !== 'published') {
			throw new Error(`knowledge-graph.json: linked solution "${data.id}" is not published (status="${data.status}").`);
		}
		const guide = guidesById.get(data.competition_id.id);
		if (!guide) {
			throw new Error(`knowledge-graph.json: solution "${data.id}" references non-public competition "${data.competition_id.id}".`);
		}
		publishedSolutionIds.add(solution.id);

		const claimIds = new Set(data.claims.map((claim) => claim.id));
		const competitionSlug = guide.data.slug;
		const unsuccessfulAttempts: KnowledgeUnsuccessfulAttempt[] = data.unsuccessful_attempts.map((attempt) => {
			if (!claimIds.has(attempt.claim_id)) {
				throw new Error(`knowledge-graph.json: solution "${data.id}" unsuccessful attempt references missing claim "${attempt.claim_id}".`);
			}
			// Matches src/pages/competitions/[slug].astro: evidence-${ownerId}-${claimId}
			const evidenceHref = `/competitions/${encodeURIComponent(competitionSlug)}/#evidence-${data.id}-${attempt.claim_id}`;
			return {
				description: attempt.description,
				conditions: attempt.conditions,
				claim_id: attempt.claim_id,
				evidence_href: evidenceHref,
			};
		});
		unsuccessfulAttemptCount += unsuccessfulAttempts.length;

		solutions.push({
			id: data.id,
			competition_id: data.competition_id.id,
			competition_slug: competitionSlug,
			team: data.team,
			rank: {
				value: data.rank.value ?? null,
				basis: data.rank.basis,
			},
			validation_strategy: data.validation.strategy ?? null,
			techniques: [...data.techniques],
			resources: data.resources.map((resource) => ({
				id: resource.id,
				scope: resource.scope,
				hardware_class: resource.hardware_class,
				basis: resource.basis,
			})),
			reproducibility_status: data.reproducibility.status,
			unsuccessful_attempts: unsuccessfulAttempts,
		});
	}

	const guideToPracticeSet = new Set<string>();
	const guideToPractice: GuideToPracticeEdge[] = [];

	const guides: KnowledgeGuide[] = [...library.guides]
		.sort((a, b) => a.data.slug.localeCompare(b.data.slug))
		.map((guide) => {
			const data = guide.data;
			const solutionIds = data.solution_ids
				.map((ref) => ref.id)
				.filter((id) => publishedSolutionIds.has(id));
			const practiceIds = data.practice_ids
				.map((ref) => ref.id)
				.filter((id) => publishedPracticeIds.has(id));

			for (const practiceId of practiceIds) {
				const edgeKey = `${data.id}\0${practiceId}`;
				if (!guideToPracticeSet.has(edgeKey)) {
					guideToPracticeSet.add(edgeKey);
					guideToPractice.push({ guide_id: data.id, practice_id: practiceId });
				}
			}

			return {
				id: data.id,
				slug: data.slug,
				meta_kaggle_id: data.meta_kaggle_id ?? null,
				title: data.title,
				short_summary: data.short_summary ?? data.summary,
				url: `/competitions/${encodeURIComponent(data.slug)}/`,
				level: data.kaggle_bible_completeness_level,
				reviewed_at: data.reviewed_at ?? null,
				end_date: data.end_date ?? null,
				modalities: [...data.modalities],
				tasks: [...data.tasks],
				dataset_characteristics: [...data.dataset_characteristics],
				metrics: data.metrics.map((metric) => ({
					id: metric.id,
					name: metric.name,
					direction: metric.direction,
				})),
				solution_ids: solutionIds,
				practice_ids: practiceIds,
			};
		});

	guideToPractice.sort((a, b) => a.guide_id.localeCompare(b.guide_id) || a.practice_id.localeCompare(b.practice_id));

	const practices: KnowledgePractice[] = [...library.practices]
		.sort((a, b) => a.data.slug.localeCompare(b.data.slug))
		.map((practice) => {
			const data = practice.data;
			return {
				id: data.id,
				slug: data.slug,
				title: data.title,
				url: `/practices/${encodeURIComponent(data.slug)}/`,
				topic: data.topic,
				evidence_scope: data.evidence_scope,
				modalities: [...data.modalities],
				tasks: [...data.tasks],
				techniques: [...data.techniques],
			};
		});

	const payload: KnowledgeGraph = {
		schema_version: 1,
		site: origin,
		generated_from: 'published-library',
		counts: {
			guides: guides.length,
			solutions: solutions.length,
			practices: practices.length,
			unsuccessful_attempts: unsuccessfulAttemptCount,
		},
		guides,
		solutions,
		practices,
		edges: {
			guide_to_practice: guideToPractice,
		},
	};

	return new Response(JSON.stringify(payload), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
};
