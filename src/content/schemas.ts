import { reference } from 'astro:content';
import { z } from 'astro/zod';
import { isHttpUrl } from './url-validation.js';
import {
	datasetCharacteristicSchema,
	modalitySchema,
	taskSchema,
	techniqueSchema,
	topicSchema,
	validationStrategySchema,
} from './taxonomy';

const dateString = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/)
	.refine((value) => {
		const date = new Date(`${value}T00:00:00Z`);
		return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
	}, 'Expected a real calendar date in YYYY-MM-DD format');

const idString = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Expected a lowercase kebab-case ID');
const webUrl = z.url().refine(isHttpUrl, 'Expected an HTTP(S) URL');
const nullableUrl = webUrl.nullable();
const nonNegativeNumber = z.number().nonnegative();

const contentSchema = z.object({
	schema_version: z.literal(1),
	id: idString,
	status: z.enum(['draft', 'in-review', 'published']),
	title: z.string().min(1),
	summary: z.string().min(1),
	reviewed_by: z.string().nullable(),
	reviewed_at: dateString.nullable(),
});

const evidenceSchema = z.object({
	source_id: reference('sources'),
	locator: z.string().min(1),
	support_summary: z.string().min(1),
});

const claimSchema = z.object({
	id: idString,
	statement: z.string().min(1),
	kind: z.enum(['source-reported', 'reproduced', 'editorial-inference']),
	evidence: z.array(evidenceSchema),
	supports_claim_refs: z.array(z.string()),
	reproduction_ids: z.array(reference('reproductions')),
	conditions: z.string(),
	limitations: z.string(),
});

const metricSchema = z.object({
	id: idString,
	name: z.string().min(1),
	direction: z.enum(['minimize', 'maximize']),
	aggregation: z.string().min(1),
	source_id: reference('sources'),
});

const resourceSchema = z.object({
	id: idString,
	scope: z.enum(['training', 'inference', 'full-pipeline']),
	hardware_class: z.enum(['cpu-only', 'single-gpu', 'multi-gpu', 'tpu', 'unknown']),
	accelerator_model: z.string().nullable(),
	accelerator_count: z.number().int().nonnegative().nullable(),
	vram_gb_per_device: nonNegativeNumber.nullable(),
	ram_gb: nonNegativeNumber.nullable(),
	wall_hours: nonNegativeNumber.nullable(),
	accelerator_hours: nonNegativeNumber.nullable(),
	basis: z.enum(['source-reported', 'reproduced', 'unknown']),
	claim_id: idString.nullable(),
});

const reproducibilitySchema = z.object({
	code_url: nullableUrl,
	code_revision: z.string().nullable(),
	status: z.enum(['not-assessed', 'code-available', 'attempted', 'partial', 'reproduced', 'blocked']),
	reproduction_ids: z.array(reference('reproductions')),
	notes: z.string(),
});

const validationSchema = z.object({
	strategy: validationStrategySchema.nullable(),
	details: z.string().nullable(),
	source_ids: z.array(reference('sources')),
});

const solutionScoreSchema = z.object({
	metric_id: idString,
	value: z.number(),
	split: z.enum(['local-cv', 'public-lb', 'private-lb', 'final-leaderboard']),
	configuration: z.string().min(1),
	fold_summary: z.string().nullable(),
	claim_id: idString,
});

export const competitionSchema = contentSchema.extend({
	id: z.string().regex(/^competition-[a-z0-9]+(?:-[a-z0-9]+)*$/),
	slug: idString,
	short_summary: z.string().trim().min(1).max(165).optional(),
	learning_card: z.object({ outcome: z.string().trim().min(1), prerequisites: z.array(z.string().trim().min(1)).min(1), actual_data_access: z.object({ instructions: z.string().trim().min(1), url: webUrl }) }).optional(),
	learning_goals: z.array(z.string().min(1)).max(5).default([]),
	meta_kaggle_id: z.string().regex(/^\d+$/).optional(),
	kaggle_slug: idString,
	competition_url: webUrl,
	end_date: dateString.nullable(),
	coverage: z.enum(['partial', 'reviewed']),
	modalities: z.array(modalitySchema),
	tasks: z.array(taskSchema),
	dataset_characteristics: z.array(datasetCharacteristicSchema),
	metrics: z.array(metricSchema),
	solution_ids: z.array(reference('solutions')),
	practice_ids: z.array(reference('practices')),
	source_ids: z.array(reference('sources')),
	claims: z.array(claimSchema),
	kaggle_bible_completeness_level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
	kaggle_bible_completeness_label: z.enum(['catalog', 'evidence-map', 'full-guide']),
	editorial_status: z.enum(['unstarted', 'queued', 'in-progress', 'blocked', 'in-review', 'published']),
});

export const solutionSchema = contentSchema.extend({
	id: z.string().regex(/^solution-[a-z0-9]+(?:-[a-z0-9]+)*$/),
	competition_id: reference('competitions'),
	team: z.string().min(1),
	authors: z.array(z.string()),
	source_ids: z.array(reference('sources')),
	rank: z.object({
		value: z.number().int().positive().nullable(),
		basis: z.enum(['unknown', 'author-report', 'official-final', 'official-final-private']),
		source_id: reference('sources').nullable(),
	}),
	scores: z.array(solutionScoreSchema),
	validation: validationSchema,
	techniques: z.array(techniqueSchema),
	resources: z.array(resourceSchema),
	reproducibility: reproducibilitySchema,
	claims: z.array(claimSchema),
	unsuccessful_attempts: z.array(z.object({
		description: z.string().min(1),
		claim_id: idString,
		conditions: z.string(),
	})),
	transfer_limits: z.array(z.string()),
});

export const practiceSchema = contentSchema.extend({
	id: z.string().regex(/^practice-[a-z0-9]+(?:-[a-z0-9]+)*$/),
	slug: idString,
	topic: topicSchema,
	evidence_scope: z.enum(['single-case', 'recurring', 'foundational']),
	// Issue #147: required by check-content when evidence_claim_refs span at
	// least two distinct published competitions but evidence_scope stays
	// single-case; must name every spanning competition. Meaningless for
	// recurring and foundational scopes.
	single_case_rationale: z.string().trim().min(1).optional(),
	modalities: z.array(modalitySchema),
	tasks: z.array(taskSchema),
	dataset_characteristics: z.array(datasetCharacteristicSchema),
	techniques: z.array(techniqueSchema),
	evidence_claim_refs: z.array(z.string()),
	source_ids: z.array(reference('sources')),
	claims: z.array(claimSchema),
});

export const sourceSchema = z.object({
	schema_version: z.literal(1),
	id: z.string().regex(/^source-[a-z0-9]+(?:-[a-z0-9]+)*$/),
	title: z.string().min(1),
	url: webUrl,
	kind: z.enum(['official-competition', 'author-writeup', 'code', 'paper', 'documentation', 'discovery-index']),
	authors: z.array(z.string()),
	published_at: dateString.nullable(),
	accessed_at: dateString,
	revision: z.string().nullable(),
	locator_notes: z.string().nullable(),
	access_status: z.enum(['accessible', 'login-required', 'unavailable', 'unchecked']),
	// Issue #185: dated note recording an access gate (bot block/CAPTCHA/dead)
	// and the fallback or mirror used for it. Optional: only gated or dead
	// sources carry one. It never replaces locator_notes or access_status.
	access_note: z.string().nullable().optional(),
	content_reviewed: z.boolean(),
	license: z.string().nullable(),
	notes: z.string(),
});

export const reproductionSchema = z.object({
	schema_version: z.literal(1),
	id: z.string().regex(/^reproduction-[a-z0-9]+(?:-[a-z0-9]+)*$/),
	solution_id: reference('solutions'),
	claim_ids: z.array(idString),
	status: z.enum(['planned', 'running', 'completed', 'failed', 'blocked']),
	scope: z.string().min(1),
	code: z.object({
		url: nullableUrl,
		revision: z.string().nullable(),
		local_changes: z.string().nullable(),
		snapshot_ref: z.string().trim().min(1).nullable().default(null),
	}),
	data: z.object({
		source_url: nullableUrl,
		version_or_fingerprint: z.string().nullable(),
		split_definition: z.string().nullable(),
		access_requirements: z.string().nullable(),
	}),
	environment: z.object({
		dependency_lock_or_image: z.string().nullable(),
		operating_system: z.string().nullable(),
		hardware: z.string().nullable(),
		seeds: z.array(z.union([z.string(), z.number().int()])),
	}),
	command: z.string().nullable(),
	expected: z.object({
		metric_id: idString.nullable(),
		split: z.enum(['local-cv', 'public-lb', 'private-lb']).nullable(),
		value: z.number().nullable(),
		tolerance: nonNegativeNumber.nullable(),
		tolerance_rationale: z.string().nullable(),
	}),
	observed: z.object({
		value: z.number().nullable(),
		fold_results: z.array(z.number()),
		wall_hours: nonNegativeNumber.nullable(),
		peak_memory_gb: nonNegativeNumber.nullable(),
	}),
	artifacts: z.array(z.string().trim().min(1)),
	executed_by: z.string().nullable(),
	executed_at: dateString.nullable(),
	limitations: z.array(z.string()),
});

const projectText = z.string().trim().min(1);
const projectAsset = z.string().regex(/^\/exercises\/[a-z0-9-]+\.(?:py|ipynb|txt|json)$/);
const fingerprint = z.string().regex(/^[a-f0-9]{64}$/);
const readiness = z.enum(['planned', 'runnable', 'actual-data-verified', 'blocked']);
export const projectSchema = z.object({
 readiness,
 readiness_history: z.array(readiness).min(1),
 outcome: projectText,
 prerequisites: z.array(projectText).min(1),
 access: z.object({ instructions: projectText, provenance_url: z.url(), authorization: projectText, redistribution: z.enum(['public-input', 'private-input']) }),
 package: z.object({ notebook_path: projectAsset, notebook_sha256: fingerprint, environment_path: projectAsset, environment_sha256: fingerprint, script_sha256: fingerprint, helper_path: projectAsset.optional(), helper_sha256: fingerprint.optional() }).refine(pkg=>(pkg.helper_path===undefined)===(pkg.helper_sha256===undefined), 'Helper path and fingerprint must be declared together').optional(),
 baseline: projectText,
 controlled_change: projectText,
 diagnostics: z.array(projectText).min(1),
 troubleshooting: z.array(z.object({ symptom: projectText, recovery: projectText })).min(1),
 next_lesson: z.object({ title: projectText, url: z.string().regex(/^\/(?!\/)[a-z0-9/#-]+$/), experiment: projectText }),
 blocker: z.object({ reason: projectText, owner: projectText, next_action: projectText }).optional(),
});

// Learning exercises are independent of historical solution reproductions.
export const exerciseSchema = z.object({
	schema_version: z.literal(1),
	id: z.string().regex(/^exercise-[a-z0-9]+(?:-[a-z0-9]+)*$/),
	status: z.enum(['draft', 'published']),
	slug: idString,
	title: z.string().min(1),
	competition_id: reference('competitions'),
	summary: z.string().min(1),
	data_scope: z.enum(['generated-teaching-fixture', 'open-teaching-data', 'competition-data']),
	project: projectSchema.optional(),
	script_path: z.string().regex(/^\/exercises\/[a-z0-9-]+\.py$/),
	receipt_path: z.string().regex(/^\/exercises\/[a-z0-9-]+-receipt\.json$/).optional(),
	data_path: z.string().regex(/^\/exercises\/[a-z0-9-]+-data\.json$/).optional(),
	platform: z.string().min(1),
	expected_splits: z.array(z.string().min(1)).min(1).refine(values => new Set(values).size === values.length, 'Expected unique split identifiers'),
	python_version: z.string().regex(/^\d+\.\d+\.\d+$/),
	dependencies: z.string().min(1),
	seed: z.number().int(),
	split_definition: z.string().min(1),
	metric: z.string().min(1),
	direction: z.enum(['minimize', 'maximize']),
	memory_scope: z.enum(['traced-python-allocations', 'process-peak-rss']),
	command: z.string().min(1),
	environment: z.string().min(1),
	steps: z.array(z.string().min(1)).min(2),
	limitations: z.array(z.string().min(1)).min(1),
});
