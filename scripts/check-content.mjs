import { access, readFile, readdir, stat } from 'node:fs/promises';
import { constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { catalogGuideMatchesRecord } from '../src/content/catalog-policy.js';
import { satteri } from '@astrojs/markdown-satteri';
import { createClaimMarkerCollector } from '../src/markdown/claim-reference-links.js';
import {
	filterPublicContent,
	filterPublicGuides,
	isPubliclyPublishable,
	validateLevel2Readiness,
	validateLevel3Readiness,
} from '../src/content/publication-policy.js';

const scriptPath = fileURLToPath(import.meta.url);
const defaultRoot = path.resolve(path.dirname(scriptPath), '..');
const definitions = [
	['competitions', 'src/content/competitions', '.md'],
	['solutions', 'src/content/solutions', '.yaml'],
	['sources', 'src/content/sources', '.yaml'],
	['practices', 'src/content/practices', '.md'],
	['reproductions', 'src/content/reproductions', '.yaml'],
];

async function walk(directory) {
	try {
		const children = await readdir(directory, { withFileTypes: true });
		const nested = await Promise.all(children.map(async (child) => {
			const target = path.join(directory, child.name);
			return child.isDirectory() ? walk(target) : [target];
		}));
		return nested.flat();
	} catch (error) {
		if (error.code === 'ENOENT') return [];
		throw error;
	}
}

function parseRecord(source, extension) {
	if (extension !== '.md') return { data: parse(source), body: '' };
	const frontmatter = source.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
	if (!frontmatter) throw new Error('missing YAML frontmatter');
	return { data: parse(frontmatter[1]), body: source.slice(frontmatter[0].length).trim() };
}

function referenceId(value) {
	if (typeof value === 'string' && value.trim()) return value.trim();
	if (value && typeof value === 'object' && !Array.isArray(value)) {
		if (typeof value.id === 'string') return value.id;
		if (typeof value.slug === 'string') return value.slug;
	}
	return null;
}

function requireTopLevelSource(errors, entry, field, value) {
	const id = referenceId(value);
	if (id && !(entry.data.source_ids ?? []).some((source) => referenceId(source) === id)) {
		errors.push(`${entry.file} (${entry.data.id ?? 'unknown'}): ${field} source "${id}" is absent from source_ids`);
	}
}

function addReferenceError(errors, entry, field, targetCollection, value, collections) {
	const id = referenceId(value);
	if (!id) {
		errors.push(`${entry.file} (${entry.data?.id ?? 'unknown'}): ${field} must contain a ${targetCollection} ID`);
		return;
	}
	if (value && typeof value === 'object' && value.collection && value.collection !== targetCollection) {
		errors.push(`${entry.file} (${entry.data?.id}): ${field} points to ${value.collection}, expected ${targetCollection}`);
	}
	if (!collections[targetCollection].has(id)) {
		errors.push(`${entry.file} (${entry.data?.id ?? 'unknown'}): ${field} references missing ${targetCollection} "${id}"`);
	}
}

function addClaimReferenceError(errors, entry, field, value, allById) {
	if (typeof value !== 'string' || !value.trim()) {
		errors.push(`${entry.file} (${entry.data?.id ?? 'unknown'}): ${field} must identify a claim`);
		return;
	}
	const separator = value.indexOf('#');
	const targetRecordId = separator < 0 ? entry.data.id : value.slice(0, separator);
	const claimId = separator < 0 ? value : value.slice(separator + 1);
	const target = allById.get(targetRecordId);
	if (!target?.data?.claims?.some((claim) => claim.id === claimId)) {
		errors.push(`${entry.file} (${entry.data?.id ?? 'unknown'}): ${field} references missing claim "${value}"`);
	}
}

function reproducedClaimMatches(entry, claim, reproduction, allById) {
	const reproductionSolutionId = referenceId(reproduction.data.solution_id);
	const supportedClaims = entry.collection === 'solutions'
		? [{ ownerId: entry.data.id, claimId: claim.id }]
		: (claim.supports_claim_refs ?? []).map((reference) => {
			if (typeof reference !== 'string' || !reference.trim()) return null;
			const separator = reference.indexOf('#');
			return {
				ownerId: separator < 0 ? entry.data.id : reference.slice(0, separator),
				claimId: separator < 0 ? reference : reference.slice(separator + 1),
			};
		}).filter(Boolean);

	return supportedClaims.some(({ ownerId, claimId }) => {
		const owner = allById.get(ownerId);
		return owner?.collection === 'solutions'
			&& ownerId === reproductionSolutionId
			&& (reproduction.data.claim_ids ?? []).includes(claimId);
	});
}

function validateCompletedReproduction(errors, entry) {
	const { data } = entry;
	const artifacts = data.artifacts;
	if (!Array.isArray(artifacts) || !artifacts.length || artifacts.some((artifact) => typeof artifact !== 'string' || !artifact.trim())) {
		errors.push(`${entry.file} (${data.id}): completed reproduction requires non-empty artifact references`);
	}
	const requiredValues = [
		['code.revision', data.code?.revision],
		['data.version_or_fingerprint', data.data?.version_or_fingerprint],
		['data.split_definition', data.data?.split_definition],
		['environment.dependency_lock_or_image', data.environment?.dependency_lock_or_image],
		['environment.operating_system', data.environment?.operating_system],
		['environment.hardware', data.environment?.hardware],
		['command', data.command],
		['expected.metric_id', data.expected?.metric_id],
		['expected.split', data.expected?.split],
		['expected.tolerance_rationale', data.expected?.tolerance_rationale],
		['executed_by', data.executed_by],
		['executed_at', data.executed_at],
	];
	for (const [field, value] of requiredValues) {
		if (typeof value !== 'string' || !value.trim()) {
			errors.push(`${entry.file} (${data.id}): completed reproduction requires ${field}`);
		}
	}
	const codeUrl = data.code?.url;
	const hasCodeUrl = typeof codeUrl === 'string' && /^https?:\/\//i.test(codeUrl.trim());
	const snapshotRef = data.code?.snapshot_ref;
	if (!hasCodeUrl && (typeof snapshotRef !== 'string' || !snapshotRef.trim() || !artifacts.includes(snapshotRef))) {
		errors.push(`${entry.file} (${data.id}): completed reproduction requires an HTTP(S) code.url or a code.snapshot_ref included in artifacts`);
	}
	for (const field of ['expected.value', 'expected.tolerance', 'observed.value']) {
		const [section, key] = field.split('.');
		const value = data[section]?.[key];
		if (typeof value !== 'number' || !Number.isFinite(value)) {
			errors.push(`${entry.file} (${data.id}): completed reproduction requires numeric ${field}`);
		}
	}
}

function validateClaims(errors, entry, collections, allById) {
	const claims = entry.data.claims ?? [];
	for (const [index, claim] of claims.entries()) {
		const field = `claims[${index}]`;
		const evidence = claim.evidence ?? [];
		if (claim.kind === 'source-reported' && evidence.length === 0) {
			errors.push(`${entry.file} (${entry.data.id}): ${field} is source-reported but has no evidence`);
		}
		if (claim.kind === 'reproduced' && !(claim.reproduction_ids ?? []).length) {
			errors.push(`${entry.file} (${entry.data.id}): ${field} is marked reproduced but has no reproduction record`);
		}
		if (claim.kind === 'editorial-inference' && evidence.length === 0 && !(claim.supports_claim_refs ?? []).length) {
			errors.push(`${entry.file} (${entry.data.id}): ${field} is an editorial inference without evidence or a supporting claim`);
		}
		for (const [evidenceIndex, item] of evidence.entries()) {
			addReferenceError(errors, entry, `${field}.evidence[${evidenceIndex}].source_id`, 'sources', item.source_id, collections);
			const sourceId = referenceId(item.source_id);
			requireTopLevelSource(errors, entry, `${field}.evidence[${evidenceIndex}]`, item.source_id);
			const source = collections.sources.get(sourceId);
			if (entry.data.status !== 'draft' && claim.kind === 'source-reported'
				&& source && (!source.data.content_reviewed || source.data.access_status === 'unchecked' || source.data.kind === 'discovery-index')) {
				errors.push(`${entry.file} (${entry.data.id}): ${field} relies on source "${sourceId}" that is not a reviewed primary source`);
			}
		}
		for (const id of claim.reproduction_ids ?? []) {
			addReferenceError(errors, entry, `${field}.reproduction_ids`, 'reproductions', id, collections);
			const reproduction = collections.reproductions.get(referenceId(id));
			if (claim.kind === 'reproduced' && reproduction) {
				if (reproduction.data.status !== 'completed') {
					errors.push(`${entry.file} (${entry.data.id}): ${field} needs a completed reproduction`);
				}
				if (!reproducedClaimMatches(entry, claim, reproduction, allById)) {
					errors.push(`${entry.file} (${entry.data.id}): ${field} reproduction "${referenceId(id)}" must match the supporting solution and claim IDs`);
				}
			}
		}
		for (const claimRef of claim.supports_claim_refs ?? []) {
			addClaimReferenceError(errors, entry, `${field}.supports_claim_refs`, claimRef, allById);
		}
	}
}

export async function validateClaimMarkers(errors, entries) {
	for (const collectionName of ['competitions', 'practices']) {
		for (const entry of entries[collectionName]) {
			const claims = new Set((entry.data.claims ?? []).map((claim) => claim.id));
			const markers = [];
			const markerCollector = createClaimMarkerCollector((text, id) => markers.push({ text, id }));
			const renderer = await satteri({ mdastPlugins: [markerCollector] }).createRenderer({});
			await renderer.render(entry.body, { frontmatter: entry.data });
			for (const { text, id } of markers) {
				if (!claims.has(id)) {
					errors.push(`${entry.file} (${entry.data.id}): unresolved claim marker "${text}"`);
				}
			}
		}
	}
}

function validateDirectReferences(errors, entries, collections, allById) {
	for (const entry of entries.competitions) {
		const { data } = entry;
		for (const id of data.solution_ids ?? []) {
			addReferenceError(errors, entry, 'solution_ids', 'solutions', id, collections);
			const solution = collections.solutions.get(referenceId(id));
			if (solution && referenceId(solution.data.competition_id) !== data.id) {
				errors.push(`${entry.file} (${data.id}): solution "${solution.data.id}" names a different competition`);
			}
		}
		for (const id of data.practice_ids ?? []) addReferenceError(errors, entry, 'practice_ids', 'practices', id, collections);
		for (const id of data.source_ids ?? []) addReferenceError(errors, entry, 'source_ids', 'sources', id, collections);
		for (const metric of data.metrics ?? []) {
			addReferenceError(errors, entry, `metrics.${metric.id}.source_id`, 'sources', metric.source_id, collections);
			requireTopLevelSource(errors, entry, `metrics.${metric.id}`, metric.source_id);
		}
		validateClaims(errors, entry, collections, allById);
	}
	for (const entry of entries.solutions) {
		const { data } = entry;
		addReferenceError(errors, entry, 'competition_id', 'competitions', data.competition_id, collections);
		const competition = collections.competitions.get(referenceId(data.competition_id));
		if (competition && !(competition.data.solution_ids ?? []).some((id) => referenceId(id) === data.id)) {
			errors.push(`${entry.file} (${data.id}): parent competition does not list this solution`);
		}
		for (const id of data.source_ids ?? []) addReferenceError(errors, entry, 'source_ids', 'sources', id, collections);
		if (data.rank?.source_id) {
			addReferenceError(errors, entry, 'rank.source_id', 'sources', data.rank.source_id, collections);
			requireTopLevelSource(errors, entry, 'rank', data.rank.source_id);
		}
		for (const id of data.validation?.source_ids ?? []) {
			addReferenceError(errors, entry, 'validation.source_ids', 'sources', id, collections);
			requireTopLevelSource(errors, entry, 'validation', id);
		}
		for (const id of data.reproducibility?.reproduction_ids ?? []) addReferenceError(errors, entry, 'reproducibility.reproduction_ids', 'reproductions', id, collections);
		for (const item of data.resources ?? []) {
			if (item.basis !== 'unknown' && (typeof item.claim_id !== 'string' || !item.claim_id.trim())) {
				errors.push(`${entry.file} (${data.id}): resources.${item.id}.claim_id is required when resource basis is known`);
			} else if (item.claim_id) {
				addClaimReferenceError(errors, entry, `resources.${item.id}.claim_id`, item.claim_id, allById);
			}
		}
		for (const item of data.scores ?? []) {
			addClaimReferenceError(errors, entry, `scores.${item.id ?? item.metric_id}.claim_id`, item.claim_id, allById);
			if (competition && !(competition.data.metrics ?? []).some((metric) => metric.id === item.metric_id)) {
				errors.push(`${entry.file} (${data.id}): score references unknown competition metric "${item.metric_id}"`);
			}
		}
		validateClaims(errors, entry, collections, allById);
	}
	for (const entry of entries.practices) {
		const { data } = entry;
		for (const id of data.source_ids ?? []) addReferenceError(errors, entry, 'source_ids', 'sources', id, collections);
		for (const claimRef of data.evidence_claim_refs ?? []) addClaimReferenceError(errors, entry, 'evidence_claim_refs', claimRef, allById);
		validateClaims(errors, entry, collections, allById);
	}
	for (const entry of entries.reproductions) {
		const { data } = entry;
		if (data.status === 'completed') validateCompletedReproduction(errors, entry);
		addReferenceError(errors, entry, 'solution_id', 'solutions', data.solution_id, collections);
		const solutionId = referenceId(data.solution_id);
		const solution = collections.solutions.get(solutionId);
		for (const claimId of data.claim_ids ?? []) {
			if (!solution?.data.claims?.some((claim) => claim.id === claimId)) {
				errors.push(`${entry.file} (${data.id}): claim_ids references missing claim "${solutionId}#${claimId}"`);
			}
		}
	}
}

function claimTargetKey(reference, defaultOwnerId) {
	if (typeof reference !== 'string' || !reference.trim()) return null;
	const separator = reference.indexOf('#');
	return separator < 0
		? `${defaultOwnerId}#${reference}`
		: `${reference.slice(0, separator)}#${reference.slice(separator + 1)}`;
}

function validateGuideClaimReferences(errors, entries, collections) {
	for (const competition of entries.competitions) {
		if (competition.data.kaggle_bible_completeness_level < 2) continue;
		const renderedClaims = new Set();
		const renderedRecords = [competition, ...(competition.data.solution_ids ?? [])
			.map(referenceId)
			.map((id) => collections.solutions.get(id))
			.filter(Boolean)];
		for (const record of renderedRecords) {
			for (const claim of record.data.claims ?? []) renderedClaims.add(`${record.data.id}#${claim.id}`);
		}

		for (const record of renderedRecords) {
			for (const [index, claim] of (record.data.claims ?? []).entries()) {
				for (const reference of claim.supports_claim_refs ?? []) {
					const key = claimTargetKey(reference, record.data.id);
					if (key && !renderedClaims.has(key)) {
						errors.push(`${record.file} (${record.data.id}): claims[${index}].supports_claim_refs target "${reference}" is not rendered in the ${competition.data.id} guide`);
					}
				}
			}
		}
	}
}

function validatePublicationStates(errors, entries, collections, allById) {
	const policyContext = { sources: collections.sources, solutions: collections.solutions, practices: collections.practices };
	const sourcesFor = (entry) => (entry.data.source_ids ?? [])
		.map(referenceId)
		.map((id) => collections.sources.get(id))
		.filter(Boolean);

	for (const collectionName of ['competitions', 'solutions', 'practices']) {
		for (const entry of entries[collectionName]) {
			const context = collectionName === 'competitions' ? policyContext : undefined;
			if (entry.data.status === 'published' && !isPubliclyPublishable(entry, context)) {
				errors.push(`${entry.file} (${entry.data.id}): published content needs valid evidence review and published editorial state`);
			}
			if (entry.data.status === 'published'
				&& sourcesFor(entry).some(({ data }) => !data.content_reviewed || data.access_status === 'unchecked')) {
				errors.push(`${entry.file} (${entry.data.id}): published content depends on an unreviewed or unchecked source`);
			}
		}
	}

	for (const entry of entries.competitions) {
		const { data } = entry;
		if (data.kaggle_bible_completeness_level >= 2 && data.status !== 'draft') {
			for (const message of validateLevel2Readiness(entry, policyContext)) {
				errors.push(`${entry.file} (${data.id}): ${message}`);
			}
		}
		if (data.kaggle_bible_completeness_level >= 3 && data.status !== 'draft') {
			for (const message of validateLevel3Readiness(entry, policyContext)) {
				errors.push(`${entry.file} (${data.id}): ${message}`);
			}
		}
		if (data.status === 'published') {
			for (const id of data.solution_ids ?? []) {
				const solution = collections.solutions.get(referenceId(id));
				if (solution && solution.data.status !== 'published') {
					errors.push(`${entry.file} (${data.id}): published guide depends on non-published solution "${solution.data.id}"`);
				}
			}
			for (const id of data.practice_ids ?? []) {
				const practice = collections.practices.get(referenceId(id));
				if (practice && practice.data.status !== 'published') {
					errors.push(`${entry.file} (${data.id}): published guide depends on non-published practice "${practice.data.id}"`);
				}
			}
		}
	}

	for (const entry of entries.solutions) {
		if (entry.data.status !== 'published') continue;
		const competition = collections.competitions.get(referenceId(entry.data.competition_id));
		if (!competition || competition.data.status === 'draft' || competition.data.kaggle_bible_completeness_level < 2) {
			errors.push(`${entry.file} (${entry.data.id}): published solution requires a Level 2+ competition in review or published`);
		} else {
			for (const message of validateLevel2Readiness(competition, policyContext)) {
				errors.push(`${entry.file} (${entry.data.id}): parent competition is not publication-ready: ${message}`);
			}
		}
	}

	for (const entry of entries.practices) {
		if (entry.data.status !== 'published') continue;
		for (const claimRef of entry.data.evidence_claim_refs ?? []) {
			const ownerId = claimRef.split('#', 1)[0];
			const owner = allById.get(ownerId);
			if (owner && owner.data.status !== 'published') {
				errors.push(`${entry.file} (${entry.data.id}): published practice depends on non-published evidence owner "${ownerId}"`);
			}
		}
	}
}

// Issue #147: reconcile a practice's declared evidence_scope with the
// competitions its evidence_claim_refs actually span. A claim reference
// resolves to its owner record; a solution owner resolves further to its
// competition. Only published competitions count, so a draft or missing
// owner never inflates the span. content-model.md: recurring requires
// evidence from at least two independent competitions; a multi-competition
// single-case practice must instead carry an explicit single_case_rationale
// naming every spanning competition, so the single-case status is a recorded
// decision rather than an undeclared label mismatch.
const SINGLE_CASE_RATIONALE_MIN_LENGTH = 40;

function publishedCompetitionsSpannedBy(evidenceClaimRefs, collections) {
	const spanned = new Map();
	for (const claimRef of evidenceClaimRefs ?? []) {
		if (typeof claimRef !== 'string' || !claimRef.trim()) continue;
		const separator = claimRef.indexOf('#');
		const ownerId = separator < 0 ? claimRef.trim() : claimRef.slice(0, separator);
		const owner = collections.competitions.get(ownerId) ?? collections.solutions.get(ownerId);
		if (!owner) continue;
		const competitionId = owner.collection === 'competitions'
			? owner.data.id
			: referenceId(owner.data.competition_id);
		const competition = competitionId ? collections.competitions.get(competitionId) : undefined;
		if (competition && competition.data.status === 'published' && !spanned.has(competition.data.id)) {
			spanned.set(competition.data.id, competition);
		}
	}
	return [...spanned.values()];
}

export function validatePracticeEvidenceScope(errors, entries, collections) {
	for (const entry of entries.practices) {
		const { data } = entry;
		const scope = data.evidence_scope;
		const spanned = publishedCompetitionsSpannedBy(data.evidence_claim_refs, collections);
		const names = spanned.map((competition) => competition.data.id);
		if (scope === 'recurring') {
			if (spanned.length < 2) {
				errors.push(`${entry.file} (${data.id}): evidence_scope: recurring requires evidence from at least two independent competitions, but evidence_claim_refs span ${spanned.length === 0 ? 'no published competition' : `only one published competition ("${names[0]}")`}`);
			}
			if (data.single_case_rationale !== undefined) {
				errors.push(`${entry.file} (${data.id}): single_case_rationale is not meaningful for evidence_scope: recurring; remove it or reconcile the scope with the spanned competitions`);
			}
			continue;
		}
		if (scope !== 'single-case') continue;
		if (spanned.length < 2) continue;
		const rationale = data.single_case_rationale;
		if (typeof rationale !== 'string' || rationale.trim().length < SINGLE_CASE_RATIONALE_MIN_LENGTH) {
			errors.push(`${entry.file} (${data.id}): evidence_claim_refs span ${spanned.length} published competitions (${names.join(', ')}) but evidence_scope is single-case without a single_case_rationale of at least ${SINGLE_CASE_RATIONALE_MIN_LENGTH} characters; declare evidence_scope: recurring or record why the evidence is not recurring`);
			continue;
		}
		const normalizedRationale = rationale.toLowerCase();
		for (const competition of spanned) {
			const slug = typeof competition.data.slug === 'string' ? competition.data.slug.toLowerCase() : '';
			if (!normalizedRationale.includes(competition.data.id.toLowerCase()) && !(slug && normalizedRationale.includes(slug))) {
				errors.push(`${entry.file} (${data.id}): single_case_rationale must name every spanning competition; "${competition.data.id}" (slug "${competition.data.slug}") is not named in the rationale`);
			}
		}
	}
}

// Issue #185: source-access resilience warning (advisory, never an error).
// A source whose notes record an access gate — a CAPTCHA/Cloudflare shell,
// HTTP 403/404/410, or an unreachable/deleted page — without any recorded
// fallback or mirror leaves readers and future reviews without an alternative
// path to the evidence. docs/editorial-workflow.md: retain the bibliographic
// record, label the access problem, and prefer an author-provided replacement
// or a legitimately accessible archived revision. Negated fallback statements
// ("no Wayback Machine snapshot was found") do not count as a fallback;
// author-provided replacements ("the canonical repository is ...") do. The
// warning prints but never fails the gate: a source whose gate genuinely has
// no mirror yet is a recorded gap, not a broken build.
// Note when writing source notes: \b40[34]\b/\b410\b match bare tokens, and a
// comma is a non-word character, so comma'd numbers such as "39,403" or
// "1,404" contain a standalone "403"/"404" and trip the pattern even when no
// HTTP status is meant (issue #236: source-ashrae-organizers-paper's
// "39,403 predictions" was such a false positive). In access notes, write such
// figures uncomma'd ("39403") or rounded ("approximately 39.4k").
const SOURCE_GATE_PATTERN = /(\b40[34]\b|\b410\b|cloudflare|captcha|recaptcha|hcaptcha|just a moment|bot[- ]?(?:verification|check|gate|block)|render-blocked|access[- ]?blocked|unreachable|deleted or made private)/i;
const NEGATED_FALLBACK_PATTERN = /(no|without|never)\s+(?:[a-z-]+\s+){0,3}(?:wayback|archive|mirror|snapshot|fallback|proxy|replacement)\b[^.;]*\b(?:found|available|exists|created|located)\b/gi;
const SOURCE_FALLBACK_PATTERN = /(web\.archive\.org|wayback|mirror|archived (?:snapshot|revision|copy)|r\.jina\.ai|rendering proxy|proxy|canonical (?:repository|repo|url|path)|author-provided replacement|replacement (?:repository|repo|url|link))/i;

export function findSourceAccessWarnings(sources) {
	const warnings = [];
	for (const entry of sources) {
		const text = [entry.data.access_note, entry.data.notes, entry.data.locator_notes]
			.filter((value) => typeof value === 'string' && value.trim())
			.join('\n');
		if (!SOURCE_GATE_PATTERN.test(text)) continue;
		const withoutNegations = text.replace(NEGATED_FALLBACK_PATTERN, ' ');
		if (SOURCE_FALLBACK_PATTERN.test(withoutNegations)) continue;
		warnings.push(`${entry.file} (${entry.data.id}): access notes record a gate (bot block/CAPTCHA/HTTP 40x/dead) without a fallback or mirror; register a Wayback mirror, a rendering-proxy path, or an author-provided replacement, or resolve the gate`);
	}
	return warnings;
}

function normalizeLeakText(value) {
	return String(value ?? '')
		.replace(/\[claim:[^\]]+\]/gi, ' ')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, ' $1 ')
		.replace(/<[^>]*>/g, ' ')
		.replace(/&(?:#x?[0-9a-f]+|[a-z]+);/gi, ' ')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.trim()
		.replace(/\s+/g, ' ');
}

function nonPublishedTextCandidates(entry, catalogText) {
	const candidates = [];
	const add = (label, value, allowCatalogCopy = false) => {
		const normalized = normalizeLeakText(value);
		if (!normalized) return;
		const wordCount = normalized.split(' ').length;
		if ((wordCount === 1 && normalized.length < 3) || (wordCount > 1 && normalized.length < 8)) return;
		if (allowCatalogCopy && entry.collection === 'competitions' && catalogText.has(normalized)) return;
		candidates.push({ label, text: normalized });
	};

	add('title', entry.data.title, true);
	add('summary', entry.data.summary, true);
	add('short_summary', entry.data.short_summary, true);
	for (const claim of entry.data.claims ?? []) add(`claim ${claim.id}`, claim.statement);
	const body = (entry.body ?? '')
		.replace(/^\s{0,3}```[^\n]*$/gm, '');
	const isHeadingLine = (line) => /^\s{0,3}#{1,6}\s+\S/.test(line);
	const stripInlineMarkers = (text) => text
		.replace(/^\s{0,3}#{1,6}\s+/gm, '')
		.replace(/^\s{0,3}>\s?/gm, '')
		.replace(/^\s*[-*+]\s+/gm, '')
		.replace(/\[claim:[^\]]+\]/gi, ' ');
	for (const [index, rawParagraph] of body.split(/\n\s*\n/).entries()) {
		const contentLines = rawParagraph.split('\n').filter((line) => line.trim());
		if (contentLines.length > 0 && contentLines.every(isHeadingLine)) {
			// Heading-only paragraphs are structural section titles (for example the
			// template's shared "At a glance" heading). Identical headings across guides
			// collide in the fuzzy short-match branch, so only substantive heading text —
			// long enough for the exact-match branch — remains a candidate.
			const heading = normalizeLeakText(stripInlineMarkers(rawParagraph));
			if (heading.split(' ').length < 6 || heading.length < 40) continue;
		}
		add(`body paragraph ${index + 1}`, stripInlineMarkers(rawParagraph), true);
	}
	return [...new Map(candidates.map((candidate) => [candidate.text, candidate])).values()];
}

function textSegments(value) {
	return String(value ?? '')
		.split(/[\r\n.!?;:|]+/)
		.map(normalizeLeakText)
		.filter(Boolean);
}

function htmlTextSegments(html) {
	const visibleText = html
		.replace(/<(script|style|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
		.replace(/<\/?(?:address|article|aside|blockquote|br|dd|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|tbody|td|tfoot|th|thead|tr|ul)\b[^>]*>/gi, '\n')
		.replace(/<[^>]*>/g, ' ');
	const attributeText = [...html.matchAll(/<[^>]+>/g)].flatMap(([tag]) =>
		[...tag.matchAll(/\b(?:content|title|aria-label|alt|value)\s*=\s*(["'])(.*?)\1/gi)].map(([, , value]) => value));
	return [...textSegments(visibleText), ...attributeText.flatMap(textSegments)];
}

function jsonTextSegments(source) {
	let value;
	try {
		value = JSON.parse(source);
	} catch {
		return [];
	}
	const strings = [];
	const collect = (item) => {
		if (typeof item === 'string') strings.push(item);
		else if (Array.isArray(item)) item.forEach(collect);
		else if (item && typeof item === 'object') Object.values(item).forEach(collect);
	};
	collect(value);
	return strings.flatMap(textSegments);
}

function candidateAppears(candidate, normalizedOutput, segments) {
	const words = candidate.text.split(' ').length;
	if (words >= 6 && candidate.text.length >= 40) return normalizedOutput.includes(candidate.text);
	const phrase = ` ${candidate.text} `;
	return segments.some((segment) => ` ${segment} `.includes(phrase));
}

// Pilot finding 4 (2026-12-06 reader-validation): template nav entries drifted
// from the headings they link to — published guides carried dead
// #practices-heading and #suggested-first-experiment anchors because the
// section-nav emitted them unconditionally while the sections themselves were
// conditional or slugified differently. Scan every built HTML page for
// same-page fragment links (href="#...") whose target id is absent from that
// page, so nav/heading drift fails the acceptance gate instead of shipping
// dead anchors. Scope is same-page href="#..." links only; cross-page
// fragments (e.g. href="/exercises/#...") are outside this scan.
// Stale deep-link gate (issue #142): docs pages must not deep-link to the
// archive search (?view=all&q=<slug>) for a competition whose catalog row has
// a published guide_slug. Published guides are reachable at /competitions/<slug>/;
// the archive-search form ships the whole catalog payload and mislabels the
// competition as guide-pending. Extract every /competitions/?... query that
// selects the archive view with a q parameter; the caller decides per slug.
export function findCatalogDeepLinkQueries(source) {
	const slugs = [];
	const normalized = String(source ?? '').replace(/&amp;/g, '&');
	for (const match of normalized.matchAll(/\/competitions\/\?([^\s"'<>)\]]+)/g)) {
		const params = new URLSearchParams(match[1]);
		if (params.get('view') !== 'all') continue;
		const query = params.get('q');
		if (query === null || !query.trim()) continue;
		// URLSearchParams already decodes percent-encoding.
		slugs.push(query.trim());
	}
	return slugs;
}

// Published catalog rows eligible to fail the deep-link gate: editorial_status
// published with a non-empty guide_slug. Built mode prefers the dist catalog;
// otherwise the checked-in public catalog is used. A missing or invalid catalog
// skips this gate (other checks report catalog problems separately).
async function loadPublishedGuideCatalog(root) {
	const candidates = [];
	if (process.env.CHECK_BUILT_CONTENT === '1') {
		candidates.push(path.join(root, 'dist', 'data', 'competition-catalog.json'));
	}
	candidates.push(path.join(root, 'public', 'data', 'competition-catalog.json'));
	for (const candidate of candidates) {
		let rows;
		try {
			rows = JSON.parse(await readFile(candidate, 'utf8'));
		} catch {
			continue;
		}
		if (!Array.isArray(rows)) continue;
		const publishedGuides = new Map();
		for (const row of rows) {
			if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
			if (typeof row.slug !== 'string' || !row.slug.trim()) continue;
			if (row.editorial_status !== 'published') continue;
			if (typeof row.guide_slug !== 'string' || !row.guide_slug.trim()) continue;
			publishedGuides.set(row.slug, row.guide_slug);
		}
		return publishedGuides;
	}
	return null;
}

const DOC_LINK_DIRECTORIES = ['docs', 'src/content/docs'];

async function validateDocDeepLinks(errors, root) {
	const publishedGuides = await loadPublishedGuideCatalog(root);
	if (!publishedGuides || publishedGuides.size === 0) return;
	const files = [];
	for (const directory of DOC_LINK_DIRECTORIES) {
		for (const file of await walk(path.join(root, directory))) {
			if (/\.(?:md|mdx)$/i.test(file)) files.push(file);
		}
	}
	for (const file of files.sort()) {
		const relativeFile = path.relative(root, file).split(path.sep).join('/');
		let source;
		try {
			source = await readFile(file, 'utf8');
		} catch {
			continue;
		}
		for (const slug of findCatalogDeepLinkQueries(source)) {
			const guideSlug = publishedGuides.get(slug);
			if (!guideSlug) continue;
			errors.push(`${relativeFile}: stale archive deep-link for published guide "${slug}"; link the guide route /competitions/${guideSlug}/ instead of the archive search /competitions/?view=all&q=${slug}`);
		}
	}
}

function htmlAnchorIds(html) {
	return new Set([...String(html ?? '').matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
}

export function findDeadAnchors(html) {
	const ids = htmlAnchorIds(html);
	const dead = [];
	for (const match of html.matchAll(/href="#([^"]+)"/g)) {
		// A bare href="#" is a top-of-page link, not an anchor target, so the
		// regex above (one or more characters) intentionally skips it.
		const target = match[1];
		if (ids.has(target)) continue;
		dead.push(target);
	}
	return dead;
}

// Issue #166: cross-route internal link gate. Record references are validated
// by ID (validateDirectReferences) and same-page fragments by findDeadAnchors,
// so a relative or root-absolute href to a route the build never emitted —
// the published llm-detect guide shipped ../solutions/... links with no such
// route, de-linked in PR #167 — escapes every gate. Scan every built HTML
// page: internal hrefs (root-absolute or relative, excluding same-page
// fragments, external schemes such as https:/mailto:, and protocol-relative
// URLs) must resolve to an existing built file, a directory route with
// index.html, or an extensionless .html page. Query strings and fragments are
// stripped before resolution; static assets (.json/.js/.css/.png/...) resolve
// as files.
export function findInternalLinkHrefs(html) {
	const hrefs = [];
	const seen = new Set();
	// The leading (?:^|\s) guard keeps attribute names such as data-href from
	// matching; both quote styles are accepted.
	for (const match of String(html ?? '').matchAll(/(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
		const href = (match[1] ?? match[2] ?? '').trim();
		if (!href || href.startsWith('#') || href.startsWith('//')) continue;
		if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue;
		if (seen.has(href)) continue;
		seen.add(href);
		hrefs.push(href);
	}
	return hrefs;
}

async function isFile(filePath) {
	try {
		return (await stat(filePath)).isFile();
	} catch {
		return false;
	}
}

// Resolve one internal href against the built tree. Query strings and
// fragments are stripped; percent-encoding is decoded when valid. Returns null
// when the href targets the current page itself (query/fragment only), which
// is not a cross-route link.
export function resolveInternalLink(root, pageFile, href) {
	const dist = path.join(root, 'dist');
	const stripped = href.split('#')[0].split('?')[0];
	let decoded;
	try {
		decoded = decodeURIComponent(stripped);
	} catch {
		decoded = stripped;
	}
	if (!decoded) return null;
	return decoded.startsWith('/')
		? path.join(dist, decoded)
		: path.resolve(path.dirname(pageFile), decoded);
}

// Resolve one internal href target to the built file that serves it, or null
// when no built route exists. Targets with an extension must exist as files;
// extensionless route targets serve their index.html or an extensionless
// .html sibling.
async function resolveBuiltPageFile(resolved) {
	const hasExtension = /\.[A-Za-z0-9]+$/.test(path.basename(resolved));
	if (hasExtension) return (await isFile(resolved)) ? resolved : null;
	if (await isFile(resolved)) return resolved;
	const indexPath = path.join(resolved, 'index.html');
	if (await isFile(indexPath)) return indexPath;
	const siblingPage = `${resolved}.html`;
	return (await isFile(siblingPage)) ? siblingPage : null;
}

async function internalLinkResolves(resolved) {
	return (await resolveBuiltPageFile(resolved)) !== null;
}

// Issue #179(d): anchor-aware cross-route link gate. An internal href that
// carries a fragment (/path/#lesson-titanic shape) must resolve not only to an
// existing built route but to an id actually present on the target page, so
// the start.md lesson deep-links fail when a path section is renamed or
// removed. Returns { href, fragment, target } for every fragment naming a
// missing id. Dead base routes stay owned by findDeadInternalLinks and
// same-page "#..." hrefs stay owned by findDeadAnchors, so no link is ever
// reported twice.
export async function findDeadFragmentLinks(root, pageFile, html) {
	const dist = path.join(root, 'dist');
	const dead = [];
	for (const href of findInternalLinkHrefs(html)) {
		const separator = href.indexOf('#');
		if (separator < 0) continue;
		const fragment = href.slice(separator + 1);
		if (!fragment) continue;
		const resolved = resolveInternalLink(root, pageFile, href);
		if (!resolved) continue;
		const insideSite = resolved === dist || resolved.startsWith(dist + path.sep);
		if (!insideSite) continue;
		const targetFile = await resolveBuiltPageFile(resolved);
		if (!targetFile || !/\.html$/i.test(targetFile)) continue;
		let targetHtml;
		try {
			targetHtml = await readFile(targetFile, 'utf8');
		} catch {
			continue;
		}
		const ids = htmlAnchorIds(targetHtml);
		const candidates = [fragment];
		try {
			const decoded = decodeURIComponent(fragment);
			if (decoded !== fragment) candidates.push(decoded);
		} catch {
			// Keep the raw fragment when percent-decoding fails.
		}
		if (candidates.some((candidate) => ids.has(candidate))) continue;
		dead.push({ href, fragment, target: path.relative(root, targetFile).split(path.sep).join('/') });
	}
	return dead;
}

// Dead internal links of one built page: { href, expected } for every internal
// href that does not resolve to a built route. expected is the dist-relative
// route the href resolves to (index.html appended for route-style targets),
// or null when the href escapes the dist tree.
export async function findDeadInternalLinks(root, pageFile, html) {
	const dist = path.join(root, 'dist');
	const dead = [];
	for (const href of findInternalLinkHrefs(html)) {
		const resolved = resolveInternalLink(root, pageFile, href);
		if (!resolved) continue;
		const insideSite = resolved === dist || resolved.startsWith(dist + path.sep);
		if (insideSite && await internalLinkResolves(resolved)) continue;
		if (!insideSite) {
			dead.push({ href, expected: null });
			continue;
		}
		const relative = path.relative(root, resolved).split(path.sep).join('/');
		const routeStyle = !/\.[A-Za-z0-9]+$/.test(path.basename(resolved));
		dead.push({ href, expected: routeStyle ? `${relative}/index.html` : relative });
	}
	return dead;
}

// Issue #179(a): receipt grammar gate. A non-empty reviewed_by receipt must
// be either the current grammar — review-<name> subagent <route>
// (policy-named <model> unavailable) — or one of the allow-listed historical
// routes enumerated from the receipts actually preserved in the tracked
// overlay, inventory, catalog and record files on 2026-12-07:
// "Claude Sonnet high-effort" and "GPT-6 Luna Max". The docs keep historical
// deviation strings as history (docs/content-model.md), so the allow-list is
// frozen: new reviews must use the current grammar, and extending the
// allow-list is a deliberate, reviewed change. An empty receipt means
// "not reviewed yet" and stays a publication-policy concern, not a grammar
// failure.
const CURRENT_RECEIPT_GRAMMAR = /^review-[a-z0-9]+(?:-[a-z0-9]+)* subagent [A-Za-z0-9][A-Za-z0-9._-]* \(policy-named [A-Za-z][A-Za-z0-9 ._/-]* unavailable\)$/;
// Post-#164 receipts: the policy itself names qwen4-35b-a3b, so a review on
// that route carries NO deviation parenthetical; that bare form is well-formed.
const POST_POLICY_RECEIPT_GRAMMAR = /^review-[a-z0-9]+(?:-[a-z0-9]+)* subagent qwen4-35b-a3b$/;
const HISTORICAL_RECEIPT_ROUTES = new Set(['Claude Sonnet high-effort', 'GPT-6 Luna Max']);

export function reviewReceiptIsWellFormed(value) {
	const receipt = typeof value === 'string' ? value.trim() : '';
	if (!receipt) return true;
	return CURRENT_RECEIPT_GRAMMAR.test(receipt) || POST_POLICY_RECEIPT_GRAMMAR.test(receipt) || HISTORICAL_RECEIPT_ROUTES.has(receipt);
}

function reviewedByReceiptError(label, value) {
	return `${label}: reviewed_by "${value}" is not a valid review receipt; expected the current grammar "review-<name> subagent <route> (policy-named <model> unavailable)", the post-policy bare form "review-<name> subagent qwen4-35b-a3b", or an allow-listed historical route (${[...HISTORICAL_RECEIPT_ROUTES].join(', ')})`;
}

// Issue #179(a): every content record carrying a non-empty reviewed_by must
// match the receipt grammar; the record file and ID name the failure.
export function validateReviewReceipts(errors, entries) {
	for (const collection of Object.values(entries)) {
		for (const entry of collection) {
			const value = entry.data?.reviewed_by;
			if (typeof value !== 'string' || !value.trim()) continue;
			if (!reviewReceiptIsWellFormed(value)) {
				errors.push(reviewedByReceiptError(`${entry.file} (${entry.data?.id ?? 'unknown'})`, value));
			}
		}
	}
}

function validateCatalogRows(catalog, errors) {
	const requiredStrings = [
		'id', 'slug', 'title', 'subtitle', 'competition_url', 'category', 'enabled_at', 'deadline_at',
		'record_state', 'metric_abbreviation', 'metric_name', 'metric_direction', 'completeness_level',
		'completeness_label', 'editorial_status', 'priority', 'work_order', 'learning_path_stage', 'guide_slug',
	];
	const completenessLabels = { '1': 'catalog', '2': 'evidence-map', '3': 'full-guide' };
	const recordStates = new Set(['active', 'upcoming', 'closed', 'undated']);
	const editorialStatuses = new Set(['unstarted', 'queued', 'in-progress', 'blocked', 'in-review', 'published']);
	const learningStages = new Set(['', 'beginner', 'intermediate', 'advanced']);
	const validReviewDate = (value) => {
		if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
		const date = new Date(value + 'T00:00:00Z');
		return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
	};
	const validDate = (value) => {
		if (value === '') return true;
		if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) return false;
		const date = new Date(value);
		return !Number.isNaN(date.valueOf()) && date.toISOString().replace(/\.000Z$/, 'Z') === value;
	};

	for (const [index, row] of catalog.entries()) {
		const label = `dist/data/competition-catalog.json: row ${index + 1}`;
		if (!row || typeof row !== 'object' || Array.isArray(row)) {
			errors.push(`${label} must be an object`);
			continue;
		}
		for (const field of requiredStrings) {
			if (typeof row[field] !== 'string') errors.push(`${label} is missing required string "${field}"`);
		}
		for (const field of ['id', 'slug', 'title', 'competition_url']) {
			if (typeof row[field] === 'string' && !row[field].trim()) errors.push(`${label} requires a non-empty "${field}"`);
		}
		if (typeof row.competition_url === 'string' && row.competition_url.trim()) {
			try {
				const url = new URL(row.competition_url);
				if (url.protocol !== 'https:' || url.hostname !== 'www.kaggle.com' || !/^\/competitions\/[^/]+\/?$/.test(url.pathname)) {
					errors.push(`${label} has an invalid Kaggle competition URL`);
				}
			} catch {
				errors.push(`${label} has an invalid Kaggle competition URL`);
			}
		}
		if (typeof row.enabled_at === 'string' && !validDate(row.enabled_at)) errors.push(`${label} has an invalid "enabled_at" timestamp`);
		if (typeof row.deadline_at === 'string' && !validDate(row.deadline_at)) errors.push(`${label} has an invalid "deadline_at" timestamp`);
		if (typeof row.record_state === 'string' && !recordStates.has(row.record_state)) errors.push(`${label} has an invalid "record_state"`);
		if (typeof row.metric_direction === 'string' && !['', 'maximize', 'minimize'].includes(row.metric_direction)) errors.push(`${label} has an invalid "metric_direction"`);
		if (typeof row.completeness_level === 'string'
			&& completenessLabels[row.completeness_level] !== row.completeness_label) {
			errors.push(`${label} has an inconsistent completeness level and label`);
		}
		if (typeof row.editorial_status === 'string' && !editorialStatuses.has(row.editorial_status)) errors.push(`${label} has an invalid "editorial_status"`);
		if (typeof row.reviewed_by !== 'undefined' && typeof row.reviewed_by !== 'string') errors.push(`${label} has an invalid "reviewed_by"`);
		if (typeof row.reviewed_by === 'string' && row.reviewed_by.trim() && !reviewReceiptIsWellFormed(row.reviewed_by)) errors.push(reviewedByReceiptError(label, row.reviewed_by));
		if (typeof row.reviewed_at !== 'undefined' && typeof row.reviewed_at !== 'string') errors.push(`${label} has an invalid "reviewed_at"`);
		if (typeof row.reviewed_at === 'string' && row.reviewed_at !== '' && !validReviewDate(row.reviewed_at)) errors.push(`${label} has an invalid "reviewed_at" date`);
		if (row.editorial_status === 'published' && ['2', '3'].includes(row.completeness_level)) {
			if (typeof row.reviewed_by !== 'string' || !row.reviewed_by.trim()) errors.push(`${label} requires a reviewer receipt for a published evidence guide`);
			if (!validReviewDate(row.reviewed_at)) errors.push(`${label} requires a valid review date for a published evidence guide`);
			if (typeof row.guide_slug !== 'string' || !row.guide_slug.trim()) errors.push(`${label} requires a guide_slug for a published evidence guide`);
		}
		if (typeof row.learning_path_stage === 'string' && !learningStages.has(row.learning_path_stage)) errors.push(`${label} has an invalid "learning_path_stage"`);
	}
}

// Issue #141(b): the sparse editorial overlay (data/competition-editorial.csv)
// and the guide records must tell the same story. The 20270 contradiction class
// (overlay/catalog claiming "published" while the record still awaited review)
// has to fail here, so every overlay row is compared field-by-field against the
// guide record it names: editorial_status (and the record lifecycle status that
// must back it), completeness_level, and reviewed_by. Overlay rows for work-queue
// states (queued/unstarted/in-progress/blocked) may legitimately precede a guide
// record; a published overlay row may not.
const overlayEditorialStatuses = new Set(['unstarted', 'queued', 'in-progress', 'blocked', 'in-review', 'published']);
const overlayRequiredColumns = ['id', 'completeness_level', 'editorial_status', 'guide_slug', 'reviewed_by'];

// Issue #179(b): overlay notes sanity. Notes are one-paragraph editorial
// context, not a changelog. Surveyed all 20 overlay rows on 2026-12-07: the
// longest notes field is 960 characters (competition 13836, Cassava) and the
// next longest is 535; the cap is 1200 characters (~25% headroom over the
// surveyed maximum) so ordinary edits pass while concatenated or runaway
// fields fail. Quoting rule: notes carry plain prose; any double-quote
// character in the parsed value is stray quoting (the 20270 stray-quote
// class), and an odd number of quote characters on the physical row means
// unbalanced quoting somewhere in it.
const OVERLAY_NOTES_MAX_LENGTH = 1200;

// Lenient CSV parser. Returns the parsed rows plus, for each row, the raw
// source span [start, end) it was parsed from, so callers can inspect the
// physical line (quote balance) behind a row. Issue #179(b) uses the spans to
// detect unbalanced overlay quoting.
function parseCsvTable(text) {
	const rows = [];
	const spans = [];
	let row = [];
	let field = '';
	let inQuotes = false;
	let rowStart = 0;
	const endRow = (end) => {
		row.push(field);
		rows.push(row);
		spans.push({ start: rowStart, end });
		row = [];
		field = '';
		rowStart = end + 1;
	};
	for (let index = 0; index < text.length; index += 1) {
		const char = text[index];
		if (inQuotes) {
			if (char === '"') {
				if (text[index + 1] === '"') {
					field += '"';
					index += 1;
				} else {
					inQuotes = false;
				}
			} else {
				field += char;
			}
		} else if (char === '"') {
			inQuotes = true;
		} else if (char === ',') {
			row.push(field);
			field = '';
		} else if (char === '\n') {
			endRow(index);
		} else if (char !== '\r') {
			field += char;
		}
	}
	if (field !== '' || row.length > 0) {
		endRow(text.length);
	}
	return { rows, spans };
}

function overlayValue(value) {
	return value == null ? '' : String(value).trim();
}

export function validateOverlayRecordConsistency(errors, overlayText, competitionEntries) {
	const label = 'data/competition-editorial.csv';
	const { rows, spans } = parseCsvTable(overlayText);
	if (rows.length === 0) {
		errors.push(`${label}: overlay must have a header row`);
		return;
	}
	const [header, ...dataRows] = rows;
	const rowSpans = spans.slice(1);
	const columns = header.map((column) => column.trim());
	const missingColumns = overlayRequiredColumns.filter((column) => !columns.includes(column));
	if (missingColumns.length) {
		errors.push(`${label}: overlay is missing required columns ${missingColumns.map((column) => `"${column}"`).join(', ')}`);
		return;
	}

	const seenIds = new Set();
	for (const [index, values] of dataRows.entries()) {
		if (values.every((value) => overlayValue(value) === '')) continue;
		const row = Object.fromEntries(columns.map((column, columnIndex) => [column, values[columnIndex] ?? '']));
		const id = overlayValue(row.id);
		const rowLabel = `${label}: row ${index + 2}${id ? ` (competition "${id}")` : ''}`;
		if (!id) {
			errors.push(`${rowLabel} is missing an "id"`);
			continue;
		}
		if (seenIds.has(id)) {
			errors.push(`${rowLabel} duplicates competition id "${id}" listed earlier in the overlay`);
			continue;
		}
		seenIds.add(id);

		// Issue #179(b): overlay notes quoting and length sanity, named by row.
		const notes = overlayValue(row.notes);
		if (notes.includes('"')) {
			errors.push(`${rowLabel} notes field carries malformed quoting: a stray double-quote character in "${notes}"; keep notes as plain prose (single quotes or a rewrite)`);
		}
		const rawRow = overlayText.slice(rowSpans[index].start, rowSpans[index].end);
		if ((rawRow.match(/"/g) ?? []).length % 2 === 1) {
			errors.push(`${rowLabel} has unbalanced CSV quoting (an odd number of double-quote characters on the row); check the notes field for stray or unclosed quotes`);
		}
		if (notes.length > OVERLAY_NOTES_MAX_LENGTH) {
			errors.push(`${rowLabel} notes field is ${notes.length} characters, exceeding the ${OVERLAY_NOTES_MAX_LENGTH}-character overlay notes cap (the surveyed maximum across all 20 rows was 960); keep notes to one short paragraph`);
		}

		// Issue #179(a): overlay receipts follow the same grammar gate as
		// records and catalog rows; an empty reviewer stays valid here.
		const overlayReviewer = overlayValue(row.reviewed_by);
		if (overlayReviewer && !reviewReceiptIsWellFormed(overlayReviewer)) {
			errors.push(reviewedByReceiptError(rowLabel, overlayReviewer));
		}

		const editorialStatus = overlayValue(row.editorial_status);
		if (!overlayEditorialStatuses.has(editorialStatus)) {
			errors.push(`${rowLabel} has an invalid "editorial_status" "${row.editorial_status}"`);
			continue;
		}

		const guideSlug = overlayValue(row.guide_slug);
		const guide = competitionEntries.find((entry) => overlayValue(entry.data?.meta_kaggle_id) === id)
			?? (guideSlug
				? competitionEntries.find((entry) => overlayValue(entry.data?.slug) === guideSlug)
				: undefined);
		if (!guide) {
			if (editorialStatus === 'published') {
				errors.push(`${rowLabel} is published but no guide record exists for it`);
			}
			continue;
		}

		const data = guide.data ?? {};
		const recordEditorialStatus = overlayValue(data.editorial_status);
		const recordStatus = overlayValue(data.status);
		const recordLevel = overlayValue(data.kaggle_bible_completeness_level);
		const recordReviewer = overlayValue(data.reviewed_by);
		const overlayLevel = overlayValue(row.completeness_level);
		const guideLabel = `guide record "${data.id ?? guide.file}"`;

		if (recordEditorialStatus !== editorialStatus) {
			errors.push(`${rowLabel} editorial_status "${editorialStatus}" disagrees with ${guideLabel} editorial_status "${recordEditorialStatus || 'unset'}"`);
		}
		// Lifecycle status must back the overlay state: published only under a
		// published overlay, in-review under in-review, work-queue states only
		// under draft records.
		const allowedRecordStatus = editorialStatus === 'published'
			? ['published']
			: editorialStatus === 'in-review' ? ['draft', 'in-review'] : ['draft'];
		if (!allowedRecordStatus.includes(recordStatus)) {
			errors.push(`${rowLabel} editorial_status "${editorialStatus}" disagrees with ${guideLabel} status "${recordStatus || 'unset'}" (expected "${allowedRecordStatus.join('" or "')}")`);
		}
		if (recordLevel !== overlayLevel) {
			errors.push(`${rowLabel} completeness_level "${overlayLevel || 'unset'}" disagrees with ${guideLabel} kaggle_bible_completeness_level "${recordLevel || 'unset'}"`);
		}
		if (recordReviewer !== overlayReviewer) {
			errors.push(`${rowLabel} reviewed_by "${overlayReviewer || 'unset'}" disagrees with ${guideLabel} reviewed_by "${recordReviewer || 'unset'}"`);
		}
	}
}

export async function validateBuildOutput(root, entries, collections, allEntries, errors) {
	const dist = path.join(root, 'dist');
	try {
		await access(dist, constants.R_OK);
	} catch {
		errors.push('dist: build output is missing; run pnpm build before CHECK_BUILT_CONTENT=1');
		return;
	}

	const catalogPath = path.join(dist, 'data', 'competition-catalog.json');
	let catalog;
	try {
		catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
		if (!Array.isArray(catalog)) throw new Error('expected a JSON array');
	} catch (error) {
		errors.push(`dist/data/competition-catalog.json: required catalog asset is missing or invalid (${error.message})`);
		return;
	}
	if (catalog.length === 0) errors.push('dist/data/competition-catalog.json: catalog must contain at least one competition row');
	validateCatalogRows(catalog, errors);

	const outputFiles = (await walk(dist)).filter((file) => /\.(?:html|js|mjs|json|xml|txt|css|svg)$/i.test(file));
	const outputContents = await Promise.all(outputFiles.map(async (file) => ({ file, content: await readFile(file, 'utf8') })));
	const output = outputContents.map(({ content }) => content).join('\n');
	const normalizedOutput = normalizeLeakText(output);
	const shortTextSegments = outputContents.flatMap(({ file, content }) => {
		if (/\.html$/i.test(file)) return htmlTextSegments(content);
		if (/\.json$/i.test(file)) return jsonTextSegments(content);
		return [];
	});
	const leakedIds = new Set([...output.matchAll(/\b(?:competition|solution|source|practice|reproduction)-[a-z0-9-]+\b/g)].map(([id]) => id));
	const catalogText = new Set(catalog.flatMap((row) => [row.title, row.subtitle]).map(normalizeLeakText).filter(Boolean));
	for (const entry of allEntries) {
		if (['draft', 'in-review'].includes(entry.data.status) && leakedIds.has(entry.data.id)) {
			errors.push(`${entry.file} (${entry.data.id}): non-published record ID appears in the built public output`);
		}
		if (!['draft', 'in-review'].includes(entry.data.status)) continue;
		for (const candidate of nonPublishedTextCandidates(entry, catalogText)) {
			if (candidateAppears(candidate, normalizedOutput, shortTextSegments)) {
				errors.push(`${entry.file} (${entry.data.id}): non-published ${candidate.label} appears in the built public output`);
			}
		}
	}

	// Dead-anchor gate (pilot finding 4): every built HTML page must resolve its
	// same-page fragment links against ids actually present on that page, so
	// template nav/heading drift fails the acceptance gate.
	for (const { file, content } of outputContents) {
		if (!/\.html$/i.test(file)) continue;
		const deadAnchors = [...new Set(findDeadAnchors(content))];
		if (deadAnchors.length > 0) {
			const route = path.relative(root, file).split(path.sep).join('/');
			errors.push(`${route}: dead same-page anchor(s) ${deadAnchors.map((anchor) => `#${anchor}`).join(', ')}`);
		}
	}

	// Cross-route internal link gate (issue #166): every internal href in a
	// built page must resolve to an emitted route or static asset, so dead
	// relative links like the llm-detect ../solutions/... shape (PR #167) fail
	// the acceptance gate instead of shipping. Same-page fragments stay owned
	// by the dead-anchor gate above and are never reported twice.
	// Anchor-aware extension (issue #179): a cross-route href carrying a
	// fragment must additionally resolve to an id present on the target built
	// page, so /path/#lesson-titanic-style deep-links fail when the target
	// section is renamed or removed.
	for (const { file, content } of outputContents) {
		if (!/\.html$/i.test(file)) continue;
		const route = path.relative(root, file).split(path.sep).join('/');
		for (const { href, expected } of await findDeadInternalLinks(root, file, content)) {
			const detail = expected
				? `does not resolve to a built route; expected ${expected}`
				: 'resolves outside the built site';
			errors.push(`${route}: dead internal link "${href}" ${detail}`);
		}
		for (const { href, fragment, target } of await findDeadFragmentLinks(root, file, content)) {
			errors.push(`${route}: internal link "${href}" points at fragment "#${fragment}" that is not an id on the target page ${target}`);
		}
	}

	const policyContext = { sources: collections.sources, solutions: collections.solutions, practices: collections.practices };
	const competitions = new Map(entries.competitions.map((entry) => [entry.data.slug, entry]));
	const publicGuideIds = new Set(filterPublicGuides(entries.competitions, policyContext).map((entry) => entry.data.id));
	const publicPractices = filterPublicContent(entries.practices, policyContext);
	const publicPracticeIds = new Set(publicPractices.map((entry) => entry.data.id));
	for (const row of catalog) {
		if (!row.guide_slug) continue;
		const guide = competitions.get(row.guide_slug);
		if (!guide || !publicGuideIds.has(guide.data.id)) {
			errors.push(`dist/data/competition-catalog.json: guide_slug "${row.guide_slug}" does not point to a published, reviewed Level 2+ guide`);
			continue;
		}
		if (!catalogGuideMatchesRecord(row, guide.data)) {
			errors.push(`dist/data/competition-catalog.json: guide_slug "${row.guide_slug}" does not match catalog competition "${row.id}" / "${row.slug}"`);
		}
		const route = path.join(dist, 'competitions', guide.data.slug, 'index.html');
		try {
			await access(route, constants.R_OK);
		} catch (error) {
			if (error.code !== 'ENOENT') throw error;
			errors.push(`dist/data/competition-catalog.json: guide_slug "${row.guide_slug}" has no generated page at ${path.relative(root, route)}`);
		}
	}

	// Issue #141(a): mirror of the catalog->guide loop above. Catalog sync is
	// manual, so a missing or mismatched row silently hides a published guide.
	// Every guide passing filterPublicGuides must have a catalog row satisfying
	// catalogGuideMatchesRecord, or the built-content gate fails naming the
	// guide's slug and record identity.
	for (const guide of entries.competitions) {
		if (!publicGuideIds.has(guide.data.id)) continue;
		const matchingRow = catalog.find((row) => catalogGuideMatchesRecord(row, guide.data));
		if (!matchingRow) {
			errors.push(`dist/data/competition-catalog.json: published guide "${guide.data.slug}" (${guide.data.id}, Meta Kaggle id ${guide.data.meta_kaggle_id ?? 'unknown'}) has no catalog row matching its Meta Kaggle identity`);
		}
	}

	for (const entry of entries.competitions) {
		if (publicGuideIds.has(entry.data.id)) continue;
		for (const slug of [entry.data.slug, entry.data.kaggle_slug].filter(Boolean)) {
			const route = path.join(dist, 'competitions', slug, 'index.html');
			try {
				await access(route, constants.R_OK);
				errors.push(`${entry.file} (${entry.data.id}): non-public competition has a guide route at ${path.relative(root, route)}`);
			} catch (error) {
				if (error.code !== 'ENOENT') throw error;
			}
		}
	}

	for (const practice of entries.practices) {
		const route = path.join(dist, 'practices', practice.data.slug, 'index.html');
		try {
			await access(route, constants.R_OK);
			if (!publicPracticeIds.has(practice.data.id)) {
				errors.push(`${practice.file} (${practice.data.id}): non-public practice has a detail route at ${path.relative(root, route)}`);
			}
		} catch (error) {
			if (error.code !== 'ENOENT') throw error;
			if (publicPracticeIds.has(practice.data.id)) {
				errors.push(`${practice.file} (${practice.data.id}): published practice has no generated page at ${path.relative(root, route)}`);
			}
		}
	}
}

// Issue #187: catalog snapshot freshness. Freshness is a data-PR event, not a
// defect: an aged snapshot prints a warning with its current age and never
// fails the gate. The threshold is configurable via CATALOG_SNAPSHOT_MAX_AGE_DAYS
// (days, non-negative integer); anything invalid falls back to the default.
export const DEFAULT_SNAPSHOT_MAX_AGE_DAYS = 120;

export function resolveSnapshotMaxAgeDays(env = process.env) {
	const raw = env?.CATALOG_SNAPSHOT_MAX_AGE_DAYS;
	if (raw === undefined || raw === '') return DEFAULT_SNAPSHOT_MAX_AGE_DAYS;
	const parsed = Number(raw);
	if (!Number.isInteger(parsed) || parsed < 0) return DEFAULT_SNAPSHOT_MAX_AGE_DAYS;
	return parsed;
}

// Whole days between a YYYY-MM-DD snapshot date and the given instant's UTC
// calendar day. Returns null for a missing or malformed date (callers skip the
// freshness check rather than inventing an age); negative values mean the
// snapshot date lies in the future.
export function snapshotAgeInDays(snapshotDate, now = new Date()) {
	if (typeof snapshotDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(snapshotDate)) return null;
	const snapshot = new Date(`${snapshotDate}T00:00:00Z`);
	if (Number.isNaN(snapshot.valueOf()) || snapshot.toISOString().slice(0, 10) !== snapshotDate) return null;
	const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
	return Math.floor((todayUtc - snapshot.valueOf()) / 86_400_000);
}

// Warning text when the snapshot is older than the threshold, else null.
// Strictly older than the threshold triggers: an age equal to the threshold
// is still fresh enough.
export function snapshotFreshnessWarning(snapshotDate, { maxAgeDays = DEFAULT_SNAPSHOT_MAX_AGE_DAYS, now = new Date() } = {}) {
	const age = snapshotAgeInDays(snapshotDate, now);
	if (age === null || age <= maxAgeDays) return null;
	return `warning: the catalog snapshot date ${snapshotDate} is ${age} days old, exceeding the ${maxAgeDays}-day freshness threshold; refresh the Meta Kaggle snapshot in a data PR (freshness warnings never fail the content gate).`;
}

export async function checkContent(root = defaultRoot, { report = true } = {}) {
	const errors = [];
	const warnings = [];
	const entries = Object.fromEntries(definitions.map(([name]) => [name, []]));
	for (const [collection, directory, extension] of definitions) {
		const files = (await walk(path.join(root, directory))).filter((file) => file.endsWith(extension)).sort();
		for (const file of files) {
			const relativeFile = path.relative(root, file).split(path.sep).join('/');
			try {
				const source = await readFile(file, 'utf8');
				const parsed = parseRecord(source, extension);
				if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
					throw new Error('frontmatter must be a YAML mapping');
				}
				entries[collection].push({ collection, file: relativeFile, ...parsed });
			} catch (error) {
				errors.push(`${relativeFile}: ${error.message}`);
			}
		}
	}

	const collections = Object.fromEntries(definitions.map(([name]) => [name, new Map()]));
	const allById = new Map();
	for (const collection of Object.keys(entries)) {
		for (const entry of entries[collection]) {
			const id = entry.data.id;
			if (typeof id !== 'string' || !id.trim()) {
				errors.push(`${entry.file}: missing record ID`);
				continue;
			}
			if (allById.has(id)) errors.push(`${entry.file} (${id}): duplicate record ID also used by ${allById.get(id).file}`);
			else allById.set(id, entry);
			collections[collection].set(id, entry);
			if (path.basename(entry.file, path.extname(entry.file)) !== id) {
				errors.push(`${entry.file} (${id}): filename must match the record ID`);
			}
		}
	}

	validateDirectReferences(errors, entries, collections, allById);
	validateGuideClaimReferences(errors, entries, collections);
	await validateClaimMarkers(errors, entries);
	validatePublicationStates(errors, entries, collections, allById);
	validatePracticeEvidenceScope(errors, entries, collections);
	// Issue #185: advisory warnings for gated sources without fallbacks; they
	// never add to errors and never fail the gate.
	warnings.push(...findSourceAccessWarnings(entries.sources));
	validateReviewReceipts(errors, entries);

	// Issue #141(b): overlay/record consistency runs on every check-content pass
	// (the overlay is tracked repo data, not build output). A missing overlay
	// file means no rows to check; a present one is compared against the guide
	// records field by field.
	let overlayText = null;
	try {
		overlayText = await readFile(path.join(root, 'data', 'competition-editorial.csv'), 'utf8');
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
	}
	if (overlayText !== null) {
		validateOverlayRecordConsistency(errors, overlayText, entries.competitions);
	}


	await validateDocDeepLinks(errors, root);
	if (process.env.CHECK_BUILT_CONTENT === '1') {
		await validateBuildOutput(root, entries, collections, allById.values(), errors);
	}

	if (report) {
		for (const warning of warnings) process.stderr.write(`warning: ${warning}\n`);
	}
	// Issue #187: snapshot freshness is a data-PR signal, so an aged snapshot
	// prints a warning (never an error) with its current age. A missing manifest
	// skips the check; other read failures propagate.
	try {
		const manifest = JSON.parse(await readFile(path.join(root, 'data', 'competition-inventory.manifest.json'), 'utf8'));
		const warning = snapshotFreshnessWarning(manifest?.inventory?.snapshot_date, { maxAgeDays: resolveSnapshotMaxAgeDays() });
		if (warning && report) process.stdout.write(`${warning}\n`);
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
	}

	if (errors.length) {
		if (report) for (const error of errors) process.stderr.write(`- ${error}\n`);
		return { ok: false, errors, warnings };
	}
	if (report) {
		process.stdout.write(`Content checks passed: ${Object.values(entries).reduce((count, records) => count + records.length, 0)} editorial records checked.\n`);
	}
	return { ok: true, errors: [], warnings };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
	const result = await checkContent();
	if (!result.ok) process.exitCode = 1;
}
