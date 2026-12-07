import { access, readFile, readdir } from 'node:fs/promises';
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

export function findDeadAnchors(html) {
	const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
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

export async function checkContent(root = defaultRoot, { report = true } = {}) {
	const errors = [];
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
	await validateDocDeepLinks(errors, root);
	if (process.env.CHECK_BUILT_CONTENT === '1') {
		await validateBuildOutput(root, entries, collections, allById.values(), errors);
	}

	if (errors.length) {
		if (report) for (const error of errors) process.stderr.write(`- ${error}\n`);
		return { ok: false, errors };
	}
	if (report) {
		process.stdout.write(`Content checks passed: ${Object.values(entries).reduce((count, records) => count + records.length, 0)} editorial records checked.\n`);
	}
	return { ok: true, errors: [] };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
	const result = await checkContent();
	if (!result.ok) process.exitCode = 1;
}
