import assert from 'node:assert/strict';
import { constants } from 'node:fs';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const distSentinel = path.join(distDir, 'index.html');
const llmsPath = path.join(distDir, 'llms.txt');
const graphPath = path.join(distDir, 'data', 'knowledge-graph.json');

const exists = (target) =>
	access(target, constants.R_OK).then(() => true, () => false);

async function loadRecordMeta(relativeDir, extension) {
	const dir = path.join(root, relativeDir);
	const files = (await readdir(dir)).filter((file) => file.endsWith(extension)).sort();
	const records = [];
	for (const file of files) {
		const raw = await readFile(path.join(dir, file), 'utf8');
		let data;
		if (extension === '.yaml') {
			data = parse(raw);
		} else {
			const match = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
			assert.ok(match, `${relativeDir}/${file}: missing frontmatter`);
			data = parse(match[1]);
		}
		records.push({ id: data.id, slug: data.slug ?? null, status: data.status });
	}
	return records;
}

const htmlIdsCache = new Map();
async function getHtmlIds(routePath) {
	const normalized = routePath.replace(/^\/+/, '');
	const htmlFile = path.join(distDir, normalized, 'index.html');
	if (!htmlIdsCache.has(htmlFile)) {
		const html = await readFile(htmlFile, 'utf8');
		htmlIdsCache.set(
			htmlFile,
			new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])),
		);
	}
	return htmlIdsCache.get(htmlFile);
}

test('knowledge-graph.json matches schema, exact counts, published-only policy, and built evidence anchors', async (t) => {
	if (!(await exists(distSentinel))) {
		t.skip('dist/index.html not built yet');
		return;
	}
	assert.ok(await exists(graphPath), 'dist/data/knowledge-graph.json must exist when dist/ is built');

	const raw = await readFile(graphPath, 'utf8');
	const graph = JSON.parse(raw);

	assert.equal(graph.schema_version, 1);
	assert.equal(graph.site, 'https://kaggle-bible.vercel.app');
	assert.equal(graph.generated_from, 'published-library');

	assert.equal(graph.counts.guides, 32);
	assert.equal(graph.counts.solutions, 82);
	assert.equal(graph.counts.practices, 13);
	assert.equal(graph.counts.unsuccessful_attempts, 148);

	assert.equal(graph.guides.length, graph.counts.guides);
	assert.equal(graph.solutions.length, graph.counts.solutions);
	assert.equal(graph.practices.length, graph.counts.practices);

	const totalAttempts = graph.solutions.reduce(
		(sum, solution) => sum + solution.unsuccessful_attempts.length,
		0,
	);
	assert.equal(totalAttempts, graph.counts.unsuccessful_attempts);
	assert.ok(Array.isArray(graph.edges?.guide_to_practice));
	assert.ok(graph.edges.guide_to_practice.length > 0);

	// Zero draft / non-published IDs across competitions, solutions, and practices.
	const [compRecords, solRecords, practiceRecords] = await Promise.all([
		loadRecordMeta('src/content/competitions', '.md'),
		loadRecordMeta('src/content/solutions', '.yaml'),
		loadRecordMeta('src/content/practices', '.md'),
	]);
	const compStatuses = new Map(compRecords.map((record) => [record.id, record.status]));
	const solStatuses = new Map(solRecords.map((record) => [record.id, record.status]));
	const practiceStatuses = new Map(practiceRecords.map((record) => [record.id, record.status]));

	for (const guide of graph.guides) {
		assert.equal(compStatuses.get(guide.id), 'published', `guide ${guide.id} must be published`);
		assert.match(guide.url, /^\/competitions\/[a-z0-9-]+\/$/);
		const guideHtml = path.join(distDir, guide.url.replace(/^\/+/, ''), 'index.html');
		assert.ok(await exists(guideHtml), `missing built guide HTML for ${guide.url}`);
		assert.ok(Array.isArray(guide.metrics) && guide.metrics.length > 0);
		assert.ok(typeof guide.short_summary === 'string' && guide.short_summary.length > 0);
	}

	for (const practice of graph.practices) {
		assert.equal(practiceStatuses.get(practice.id), 'published', `practice ${practice.id} must be published`);
		assert.match(practice.url, /^\/practices\/[a-z0-9-]+\/$/);
		const practiceHtml = path.join(distDir, practice.url.replace(/^\/+/, ''), 'index.html');
		assert.ok(await exists(practiceHtml), `missing built practice HTML for ${practice.url}`);
	}

	const guideIds = new Set(graph.guides.map((guide) => guide.id));
	const practiceIds = new Set(graph.practices.map((practice) => practice.id));
	const guideById = new Map(graph.guides.map((guide) => [guide.id, guide]));

	for (const edge of graph.edges.guide_to_practice) {
		assert.ok(guideIds.has(edge.guide_id), `edge references unknown guide ${edge.guide_id}`);
		assert.ok(practiceIds.has(edge.practice_id), `edge references unknown practice ${edge.practice_id}`);
	}

	for (const solution of graph.solutions) {
		assert.equal(solStatuses.get(solution.id), 'published', `solution ${solution.id} must be published`);
		const guide = guideById.get(solution.competition_id);
		assert.ok(guide, `solution ${solution.id} links to missing guide ${solution.competition_id}`);
		assert.equal(solution.competition_slug, guide.slug);

		for (const attempt of solution.unsuccessful_attempts) {
			assert.ok(attempt.description.length > 0);
			assert.ok(attempt.claim_id.length > 0);
			const [routePath, fragment] = attempt.evidence_href.split('#');
			assert.equal(routePath, guide.url, `evidence_href route mismatch for ${solution.id}#${attempt.claim_id}`);
			assert.equal(fragment, `evidence-${solution.id}-${attempt.claim_id}`);
			const ids = await getHtmlIds(routePath);
			assert.ok(ids.has(fragment), `built guide ${routePath} missing anchor id="${fragment}"`);
		}
	}
});

test('llms.txt lists epistemic policy, machine-readable endpoints, and all published routes', async (t) => {
	if (!(await exists(distSentinel))) {
		t.skip('dist/index.html not built yet');
		return;
	}
	assert.ok(await exists(llmsPath), 'dist/llms.txt must exist when dist/ is built');
	assert.ok(await exists(graphPath), 'dist/data/knowledge-graph.json must exist when dist/ is built');

	const [llms, graphRaw, compRecords, practiceRecords] = await Promise.all([
		readFile(llmsPath, 'utf8'),
		readFile(graphPath, 'utf8'),
		loadRecordMeta('src/content/competitions', '.md'),
		loadRecordMeta('src/content/practices', '.md'),
	]);
	const graph = JSON.parse(graphRaw);

	assert.match(llms, /^# Kaggle Bible\b/m);
	assert.match(llms, /source-reported/);
	assert.match(llms, /editorial-inference/);
	assert.match(llms, /reproduced/);

	for (const endpoint of [
		'/data/knowledge-graph.json',
		'/data/failed-experiments.json',
		'/data/guides-index.json',
		'/data/competition-discovery.json',
		'/data/competition-discovery-full.json',
	]) {
		assert.ok(llms.includes(`](${graph.site}${endpoint})`), `llms.txt missing absolute endpoint URL ${graph.site}${endpoint}`);
	}

	assert.ok(llms.includes(`## Competition Guides (${graph.guides.length})`));
	assert.ok(llms.includes(`## Best Practices (${graph.practices.length})`));
	assert.ok(llms.includes('## Cross-Competition Syntheses (4)'));
	assert.ok(llms.includes('## Interactive Toolkit (5)'));
	assert.ok(llms.includes('## Learning Path & Exercises'));

	for (const toolUrl of [
		'/advisor/',
		'/failed-experiments/',
		'/metrics/',
		'/techniques/',
		'/playgrounds/',
	]) {
		assert.ok(llms.includes(`](${graph.site}${toolUrl})`), `llms.txt missing absolute toolkit URL ${graph.site}${toolUrl}`);
	}

	for (const guide of graph.guides) {
		assert.ok(llms.includes(`](${graph.site}${guide.url})`), `llms.txt missing absolute guide URL ${graph.site}${guide.url}`);
	}

	for (const practice of graph.practices) {
		assert.ok(llms.includes(`](${graph.site}${practice.url})`), `llms.txt missing absolute practice URL ${graph.site}${practice.url}`);
	}

	for (const synthesisUrl of [
		'/guides/when-public-lb-lies/',
		'/guides/open-set-retrieval/',
		'/guides/weak-label-audio/',
		'/guides/llm-era-kaggle/',
	]) {
		assert.ok(llms.includes(`](${graph.site}${synthesisUrl})`), `llms.txt missing absolute synthesis URL ${graph.site}${synthesisUrl}`);
	}

	for (const navUrl of ['/start/', '/path/', '/exercises/', '/milestones/', '/contribute/']) {
		assert.ok(llms.includes(`](${graph.site}${navUrl})`), `llms.txt missing absolute learning page URL ${graph.site}${navUrl}`);
	}

	// Negative draft-leak check: zero non-published competition/practice IDs or URLs in llms.txt.
	for (const record of compRecords) {
		if (record.status === 'published') continue;
		assert.ok(!llms.includes(record.id), `llms.txt leaked non-published competition id ${record.id}`);
		if (record.slug) {
			assert.ok(!llms.includes(`/competitions/${record.slug}/`), `llms.txt leaked non-published competition URL /competitions/${record.slug}/`);
		}
	}
	for (const record of practiceRecords) {
		if (record.status === 'published') continue;
		assert.ok(!llms.includes(record.id), `llms.txt leaked non-published practice id ${record.id}`);
		if (record.slug) {
			assert.ok(!llms.includes(`/practices/${record.slug}/`), `llms.txt leaked non-published practice URL /practices/${record.slug}/`);
		}
	}
});
