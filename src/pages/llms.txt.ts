import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { learningLibrary } from '../content/learning-library';

const FALLBACK_SITE = 'https://kaggle-bible.vercel.app';

const SYNTHESIS_SLUGS = [
	'guides/when-public-lb-lies',
	'guides/open-set-retrieval',
	'guides/weak-label-audio',
	'guides/llm-era-kaggle',
] as const;

const LEARNING_PATH_PAGES = [
	{ docId: 'start', route: '/start/' },
	{ docId: 'path', route: '/path/' },
	{ docId: 'exercises', route: '/exercises/' },
	{ docId: 'milestones', route: '/milestones/' },
	{ docId: 'contribute', route: '/contribute/' },
] as const;

const cleanText = (value: string): string => value.replace(/\s+/g, ' ').trim();

const formatList = (values: readonly string[]): string =>
	values.length > 0 ? values.join(', ') : 'unknown';

function resolveDoc(
	docsById: Map<string, CollectionEntry<'docs'>>,
	docId: string,
): CollectionEntry<'docs'> {
	const entry = docsById.get(docId) ?? docsById.get(`${docId}/index`);
	if (!entry) {
		throw new Error(`llms.txt: expected docs entry "${docId}" was not found.`);
	}
	return entry;
}

export const GET: APIRoute = async ({ site }) => {
	// learningLibrary() filters strictly through filterPublicGuides() and filterPublicContent()
	// so no draft or unreviewed records can ever leak into llms.txt.
	const [library, docs] = await Promise.all([learningLibrary(), getCollection('docs')]);
	const origin = (site ?? new URL(FALLBACK_SITE)).origin;
	const docsById = new Map<string, CollectionEntry<'docs'>>(
		docs.filter((entry) => !entry.data.draft).map((entry) => [entry.id, entry]),
	);

	const guides = [...library.guides].sort((a, b) => a.data.title.localeCompare(b.data.title));
	const practices = [...library.practices].sort((a, b) => a.data.title.localeCompare(b.data.title));
	const syntheses = SYNTHESIS_SLUGS.map((slug) => ({
		route: `/${slug}/`,
		entry: resolveDoc(docsById, slug),
	}));
	const learningPages = LEARNING_PATH_PAGES.map(({ docId, route }) => ({
		route,
		entry: resolveDoc(docsById, docId),
	}));

	const lines: string[] = [
		'# Kaggle Bible',
		'',
		'> Evidence-backed lessons from Kaggle competitions, organized for the next experiment. Every guide maps primary sources, validation designs, resource budgets, and documented failures while keeping missing details explicit.',
		'',
		'Epistemic policy: Claims separate `source-reported` facts (linked to primary writeups, code, or official competition sources), `editorial-inference` (cross-competition synthesis or interpretation), and `reproduced` results (independently executed checks). Unknown values stay marked as unknown and are never inferred or filled in.',
		'',
		'## Machine-Readable Endpoints',
		'',
		`- [Knowledge Graph JSON](${origin}/data/knowledge-graph.json): Published guides, solutions, practices, documented unsuccessful attempts with evidence anchors, and guide-to-practice edges.`,
		`- [Guides Index JSON](${origin}/data/guides-index.json): Faceted metadata for published competition guides, including metrics, validation strategies, techniques, and per-resource hardware entries.`,
		`- [Competition Discovery Bootstrap JSON](${origin}/data/competition-discovery.json): Slim archive snapshot covering open competitions and every published guide row.`,
		`- [Competition Discovery Full JSON](${origin}/data/competition-discovery-full.json): Complete reconciled competition inventory snapshot.`,
		'',
		`## Competition Guides (${guides.length})`,
		'',
	];

	for (const guide of guides) {
		const data = guide.data;
		const url = `${origin}/competitions/${encodeURIComponent(data.slug)}/`;
		const level = `L${data.kaggle_bible_completeness_level}`;
		const modalities = formatList(data.modalities ?? []);
		const tasks = formatList(data.tasks ?? []);
		const metric = data.metrics[0]?.name ? cleanText(data.metrics[0].name) : 'unknown';
		const summary = cleanText(data.short_summary ?? data.summary);
		lines.push(`- [${cleanText(data.title)}](${url}): ${level} · Modalities: ${modalities} · Tasks: ${tasks} · Metric: ${metric} — ${summary}`);
	}

	lines.push('', `## Best Practices (${practices.length})`, '');

	for (const practice of practices) {
		const data = practice.data;
		const url = `${origin}/practices/${encodeURIComponent(data.slug)}/`;
		const summary = cleanText(data.summary);
		lines.push(`- [${cleanText(data.title)}](${url}): ${data.topic} · ${data.evidence_scope} — ${summary}`);
	}

	lines.push('', `## Cross-Competition Syntheses (${syntheses.length})`, '');

	for (const { route, entry } of syntheses) {
		const description = entry.data.description ? cleanText(entry.data.description) : 'Cross-competition synthesis.';
		lines.push(`- [${cleanText(entry.data.title)}](${origin}${route}): ${description}`);
	}

	lines.push('', '## Learning Path & Exercises', '');

	for (const { route, entry } of learningPages) {
		const description = entry.data.description ? cleanText(entry.data.description) : '';
		lines.push(`- [${cleanText(entry.data.title)}](${origin}${route})${description ? `: ${description}` : ''}`);
	}

	return new Response(`${lines.join('\n')}\n`, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
