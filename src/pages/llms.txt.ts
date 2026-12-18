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

const TOOLKIT_PAGES = [
	{
		route: '/advisor/',
		title: 'Competition advisor',
		description: 'Interactive Day-1 triage matching modality, metric family, compute budget, and data quirks to published guides, CV skeletons, and experiment plans.',
	},
	{
		route: '/failed-experiments/',
		title: 'What didn’t work',
		description: 'Filterable explorer of documented unsuccessful attempts and dead ends across published Kaggle solutions, linked directly to supporting evidence anchors.',
	},
	{
		route: '/metrics/',
		title: 'Metric encyclopedia',
		description: 'Reference across 9 metric families detailing formulas, directions, edge-case traps, and linked competition guides and practices.',
	},
	{
		route: '/techniques/',
		title: 'Technique matrix',
		description: 'Cross-guide coverage matrix mapping 44 canonical ML techniques across published competition guides and validation setups.',
	},
	{
		route: '/playgrounds/',
		title: 'Interactive ML Playgrounds',
		description: 'Synthetic illustrative labs covering split leakage visualization, 6 spot-the-leakage Python drills, threshold tuning, LogLoss clipping, and blend-vs-rank AUC.',
	},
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
		`- [Failed Experiments JSON](${origin}/data/failed-experiments.json): Flattened published unsuccessful attempts with modality, technique, competition, and claim-anchor metadata.`,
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

	lines.push('', `## Interactive Toolkit (${TOOLKIT_PAGES.length})`, '');

	for (const tool of TOOLKIT_PAGES) {
		lines.push(`- [${tool.title}](${origin}${tool.route}): ${tool.description}`);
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
