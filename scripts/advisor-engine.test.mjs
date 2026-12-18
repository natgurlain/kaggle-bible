import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { constants } from 'node:fs';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import {
	COMPUTE_BUDGET_OPTIONS,
	DATA_QUIRK_OPTIONS,
	DEFAULT_ADVISOR_INPUTS,
	METRIC_FAMILY_OPTIONS,
	MODALITY_OPTIONS,
	TIMELINE_OPTIONS,
	adviseCompetition,
	generateCvSkeletonPython,
	generateExperimentPlanMarkdown,
	getScopedTrainingHardware,
	normalizeAdvisorInputs,
	rankHistoricalAnalogs,
	readAdvisorParams,
	recommendValidationSplit,
	selectLinkedGuidance,
	selectLeakageTraps,
	selectPostProcessingRules,
	serializeAdvisorParams,
	summarizeGuideHardware,
} from '../src/content/advisor-engine.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const distSentinel = path.join(distDir, 'index.html');

const exists = (target) => access(target, constants.R_OK).then(() => true, () => false);

function hasPython3() {
	try {
		execFileSync('python3', ['--version'], { stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
}

async function loadPublishedDataset() {
	const parseMd = (raw) => {
		const match = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
		assert.ok(match, 'missing YAML frontmatter');
		return parse(match[1]);
	};

	const solutions = new Map();
	for (const file of (await readdir(path.join(root, 'src/content/solutions'))).filter((f) => f.endsWith('.yaml')).sort()) {
		const data = parse(await readFile(path.join(root, 'src/content/solutions', file), 'utf8'));
		solutions.set(data.id, data);
	}

	const practices = [];
	for (const file of (await readdir(path.join(root, 'src/content/practices'))).filter((f) => f.endsWith('.md')).sort()) {
		const data = parseMd(await readFile(path.join(root, 'src/content/practices', file), 'utf8'));
		if (data.status === 'published') {
			practices.push({
				id: data.id,
				slug: data.slug,
				title: data.title,
				url: `/practices/${data.slug}/`,
				topic: data.topic,
			});
		}
	}

	const guides = [];
	for (const file of (await readdir(path.join(root, 'src/content/competitions'))).filter((f) => f.endsWith('.md')).sort()) {
		const data = parseMd(await readFile(path.join(root, 'src/content/competitions', file), 'utf8'));
		if (data.status !== 'published') continue;
		const linked = (data.solution_ids ?? []).map((id) => solutions.get(id)).filter(Boolean);
		const solResources = linked.flatMap((sol) => {
			const res = sol.resources ?? [];
			if (res.length === 0) {
				return [{ id: sol.id, team: sol.team, scope: 'unknown', hardware_class: 'unknown', basis: 'unknown' }];
			}
			return res.map((r) => ({
				id: sol.id,
				team: sol.team,
				scope: r.scope,
				hardware_class: r.hardware_class,
				basis: r.basis,
			}));
		});
		guides.push({
			id: data.id,
			slug: data.slug,
			title: data.title,
			short_summary: data.short_summary ?? data.summary,
			url: `/competitions/${data.slug}/`,
			level: data.kaggle_bible_completeness_level,
			reviewed_at: data.reviewed_at ?? null,
			modalities: data.modalities ?? [],
			tasks: data.tasks ?? [],
			characteristics: data.dataset_characteristics ?? [],
			metrics: (data.metrics ?? []).map((m) => m.name),
			validation_strategies: [...new Set(linked.map((s) => s.validation?.strategy).filter(Boolean))].sort(),
			techniques: [...new Set(linked.flatMap((s) => s.techniques ?? []))].sort(),
			practice_ids: data.practice_ids ?? [],
			solutions: solResources,
		});
	}

	return { guides, practices };
}

test('URL parameter parsing and serialization round-trip deterministically with safe defaults', () => {
	const custom = {
		modality: 'audio',
		data_quirk: 'noisy-weak-labels',
		metric_family: 'ranking-retrieval',
		compute_budget: 'cpu-only',
		timeline: 'weekend-sprint',
	};
	const qs = serializeAdvisorParams(custom);
	assert.deepEqual(readAdvisorParams(`?${qs}`), custom);

	const fallback = readAdvisorParams('?modality=bogus&quirk=unknown&metric=nope&compute=quantum&timeline=forever');
	assert.deepEqual(fallback, DEFAULT_ADVISOR_INPUTS);

	assert.deepEqual(normalizeAdvisorInputs(null), DEFAULT_ADVISOR_INPUTS);
	assert.deepEqual(
		readAdvisorParams('?modality=nlp&data_quirk=text-pairs-or-llm&metric_family=logloss&compute_budget=multi-gpu&timeline=full-competition'),
		{
			modality: 'nlp',
			data_quirk: 'text-pairs-or-llm',
			metric_family: 'logloss',
			compute_budget: 'multi-gpu',
			timeline: 'full-competition',
		},
	);
});

test('hardware scoping invariant: inference-only resources never satisfy training compute budget', async () => {
	const synthetic = [
		{ id: 'sol-a', scope: 'training', hardware_class: 'multi-gpu', basis: 'source-reported' },
		{ id: 'sol-b', scope: 'inference', hardware_class: 'cpu-only', basis: 'source-reported' },
		{ id: 'sol-c', scope: 'unknown', hardware_class: 'cpu-only', basis: 'unknown' },
	];

	const scoped = getScopedTrainingHardware(synthetic);
	assert.deepEqual(scoped.map((r) => r.id), ['sol-a']);

	const cpuSummary = summarizeGuideHardware(synthetic, 'cpu-only');
	assert.equal(cpuSummary.matchesBudget, false);
	assert.equal(cpuSummary.budgetFit, 'exceeds-budget');
	assert.deepEqual(cpuSummary.trainingHardware, ['multi-gpu']);
	assert.deepEqual(cpuSummary.inferenceOnlyHardware, ['cpu-only']);
	assert.match(cpuSummary.summary, /Training: Multi-GPU/);
	assert.match(cpuSummary.summary, /inference-only: CPU only/);

	const multiSummary = summarizeGuideHardware(synthetic, 'multi-gpu');
	assert.equal(multiSummary.matchesBudget, true);
	assert.equal(multiSummary.budgetFit, 'exact');
	assert.deepEqual(multiSummary.matchedResources.map((r) => r.id), ['sol-a']);

	const inferenceOnlyGuide = [
		{ id: 'sol-inf', scope: 'inference', hardware_class: 'single-gpu', basis: 'source-reported' },
	];
	const infSummary = summarizeGuideHardware(inferenceOnlyGuide, 'single-gpu');
	assert.equal(infSummary.matchesBudget, null);
	assert.equal(infSummary.budgetFit, 'not-reported');
	assert.deepEqual(infSummary.trainingHardware, []);
	assert.deepEqual(infSummary.inferenceOnlyHardware, ['single-gpu']);

	// Verify real repo example: eedi has inference:cpu-only + training:multi-gpu -> MUST NOT match cpu-only!
	const dataset = await loadPublishedDataset();
	const eedi = dataset.guides.find((g) => g.slug === 'eedi-mining-misconceptions-in-mathematics');
	assert.ok(eedi, 'expected eedi guide in published dataset');
	const eediCpu = summarizeGuideHardware(eedi.solutions, 'cpu-only');
	assert.equal(eediCpu.matchesBudget, false, 'eedi inference:cpu-only must not match cpu-only training budget');
	assert.ok(eediCpu.inferenceOnlyHardware.includes('cpu-only'));
	assert.ok(eediCpu.trainingHardware.includes('multi-gpu'));
});

test('every option combination produces deterministic split, 3 leakage traps, post-processing, and valid links', async () => {
	const dataset = await loadPublishedDataset();
	assert.ok(dataset.guides.length >= 30, 'expected published guides to be loaded');

	const forbiddenPrefixes = ['/failed-experiments/', '/metrics/', '/techniques/', '/playgrounds/'];

	for (const mod of MODALITY_OPTIONS) {
		for (const quirk of DATA_QUIRK_OPTIONS) {
			const inputs = {
				modality: mod.id,
				data_quirk: quirk.id,
				metric_family: METRIC_FAMILY_OPTIONS[0].id,
				compute_budget: 'single-gpu',
				timeline: '2-4-weeks',
			};
			const a = adviseCompetition(inputs, dataset);
			const b = adviseCompetition(inputs, dataset);
			assert.deepEqual(a, b, `non-deterministic result for ${mod.id}/${quirk.id}`);
			assert.ok(a.validationSplit.name.length > 0);
			assert.ok(a.validationSplit.splitter.length > 0);
			assert.equal(a.leakageTraps.length, 3, `expected 3 leakage traps for ${mod.id}/${quirk.id}`);
			assert.ok(a.analogs.length >= 3 && a.analogs.length <= 5, `expected 3-5 analogs for ${mod.id}/${quirk.id}, got ${a.analogs.length}`);
			assert.ok(a.postProcessing.length >= 1);
			assert.ok(a.timelineChecklist.length >= 3);
			assert.ok(a.practices.length >= 1);
			assert.ok(a.syntheses.length >= 1);

			for (const p of a.practices) {
				assert.match(p.url, /^\/practices\/[a-z0-9-]+\/$/);
				for (const prefix of forbiddenPrefixes) assert.ok(!p.url.startsWith(prefix));
			}
			for (const s of a.syntheses) {
				assert.match(s.href, /^\/guides\/[a-z0-9-]+\/$/);
				for (const prefix of forbiddenPrefixes) assert.ok(!s.href.startsWith(prefix));
			}
		}
	}

	// Exhaustively check every metric, compute, and timeline option directly.
	for (const metric of METRIC_FAMILY_OPTIONS) {
		assert.ok(selectPostProcessingRules(metric.id).length >= 3, `metric ${metric.id} needs >= 3 post-proc rules`);
		const res = recommendValidationSplit({
			modality: 'tabular',
			data_quirk: 'iid',
			metric_family: metric.id,
			compute_budget: 'any',
			timeline: '2-4-weeks',
		});
		assert.ok(res.splitter && res.rationale);
		assert.equal(selectLeakageTraps({ modality: 'tabular', data_quirk: 'iid', metric_family: metric.id }).length, 3);
	}

	for (const compute of COMPUTE_BUDGET_OPTIONS) {
		for (const timeline of TIMELINE_OPTIONS) {
			const result = adviseCompetition(
				{ ...DEFAULT_ADVISOR_INPUTS, compute_budget: compute.id, timeline: timeline.id },
				dataset,
			);
			assert.ok(result.computeGuidance.length > 0);
			assert.ok(result.timelineChecklist.length >= 4);
		}
	}
});

test('realistic profiles rank expected historical analogs in top 5', async () => {
	const dataset = await loadPublishedDataset();

	const audio = rankHistoricalAnalogs(
		{ modality: 'audio', data_quirk: 'noisy-weak-labels', metric_family: 'roc-auc', compute_budget: 'any', timeline: 'full-competition' },
		dataset.guides,
	);
	assert.ok(audio.some((a) => a.slug === 'birdclef-2026' || a.slug === 'birdsong-recognition'));

	const ts = rankHistoricalAnalogs(
		{ modality: 'time-series', data_quirk: 'temporal', metric_family: 'forecasting', compute_budget: 'any', timeline: '2-4-weeks' },
		dataset.guides,
	);
	assert.ok(ts.some((a) => a.slug === 'm5-forecasting-accuracy' || a.slug === 'godaddy-microbusiness-density-forecasting'));

	const seg = rankHistoricalAnalogs(
		{ modality: 'vision', data_quirk: 'spatial', metric_family: 'segmentation-detection', compute_budget: 'single-gpu', timeline: '2-4-weeks' },
		dataset.guides,
	);
	assert.ok(seg.some((a) => a.slug === 'siim-acr-pneumothorax-segmentation' || a.slug === 'global-wheat-detection'));

	const openSet = rankHistoricalAnalogs(
		{ modality: 'vision', data_quirk: 'unseen-test-classes', metric_family: 'ranking-retrieval', compute_budget: 'multi-gpu', timeline: 'full-competition' },
		dataset.guides,
	);
	assert.ok(openSet.some((a) => a.slug === 'happy-whale-and-dolphin' || a.slug === 'humpback-whale-identification'));
});

test('generated experiment-plan.md includes profile, split, traps, analogs, and checklist', async () => {
	const dataset = await loadPublishedDataset();
	const inputs = {
		modality: 'nlp',
		data_quirk: 'text-pairs-or-llm',
		metric_family: 'logloss',
		compute_budget: 'multi-gpu',
		timeline: 'full-competition',
	};
	const result = adviseCompetition(inputs, dataset);
	const md = generateExperimentPlanMarkdown(inputs, result);

	assert.match(md, /# Competition Experiment Plan/);
	assert.match(md, /Evidence-grounded heuristic/);
	assert.match(md, /text-pairs-or-llm/);
	assert.match(md, /logloss/);
	assert.match(md, /## Recommended Validation Split/);
	assert.match(md, /## Top 3 Leakage Traps/);
	assert.match(md, /## Closest Historical Guide Analogs/);
	assert.match(md, /## Metric Post-Processing Checklist/);
	assert.match(md, /## Timeline Milestones/);
	assert.match(md, /https:\/\/kaggle-bible\.vercel\.app\/competitions\//);
	assert.match(md, /https:\/\/kaggle-bible\.vercel\.app\/practices\//);
	assert.match(md, /https:\/\/kaggle-bible\.vercel\.app\/guides\/llm-era-kaggle\//);
});

test('generated cv_skeleton.py parses cleanly with Python ast.parse across splitters and metrics', async (t) => {
	if (!hasPython3()) {
		t.skip('python3 not available in environment');
		return;
	}
	const dataset = await loadPublishedDataset();
	const profiles = [
		{ modality: 'tabular', data_quirk: 'iid', metric_family: 'regression-error', compute_budget: 'cpu-only', timeline: 'weekend-sprint' },
		{ modality: 'tabular', data_quirk: 'iid', metric_family: 'roc-auc', compute_budget: 'cpu-only', timeline: '2-4-weeks' },
		{ modality: 'tabular', data_quirk: 'grouped-entities', metric_family: 'logloss', compute_budget: 'single-gpu', timeline: '2-4-weeks' },
		{ modality: 'nlp', data_quirk: 'text-pairs-or-llm', metric_family: 'ranking-retrieval', compute_budget: 'multi-gpu', timeline: 'full-competition' },
		{ modality: 'time-series', data_quirk: 'temporal', metric_family: 'forecasting', compute_budget: 'cpu-only', timeline: '2-4-weeks' },
		{ modality: 'time-series', data_quirk: 'temporal', metric_family: 'financial-sharpe', compute_budget: 'single-gpu', timeline: 'full-competition' },
		{ modality: 'audio', data_quirk: 'noisy-weak-labels', metric_family: 'f1-threshold', compute_budget: 'single-gpu', timeline: 'full-competition' },
		{ modality: 'vision', data_quirk: 'spatial', metric_family: 'segmentation-detection', compute_budget: 'multi-gpu', timeline: 'full-competition' },
		{ modality: 'graph-or-other', data_quirk: 'iid', metric_family: 'simulation-elo', compute_budget: 'multi-gpu', timeline: 'full-competition' },
	];

	const seenSplitters = new Set();
	for (const profile of profiles) {
		const result = adviseCompetition(profile, dataset);
		seenSplitters.add(result.validationSplit.splitter);
		const py = generateCvSkeletonPython(profile, result);
		assert.ok(py.includes('fit_transform(X[tr_idx])'), 'must fit preprocessing inside fold');
		assert.ok(py.includes('.transform(X[va_idx])'), 'must only transform validation fold');
		execFileSync(
			'python3',
			['-c', 'import ast, sys; ast.parse(sys.stdin.read())'],
			{ input: py, encoding: 'utf8' },
		);
	}
	assert.deepEqual(
		[...seenSplitters].sort(),
		['GroupKFold', 'KFold', 'StratifiedGroupKFold', 'StratifiedKFold', 'TimeSeriesSplit'],
	);
});

test('selectLinkedGuidance only uses KNOWN_PRACTICE_INDEX when practices argument is omitted', async () => {
	const dataset = await loadPublishedDataset();
	const analogs = rankHistoricalAnalogs(DEFAULT_ADVISOR_INPUTS, dataset.guides);

	const explicitEmpty = selectLinkedGuidance(DEFAULT_ADVISOR_INPUTS, analogs, dataset.guides, []);
	assert.deepEqual(explicitEmpty.practices, []);

	const omittedFallback = selectLinkedGuidance(DEFAULT_ADVISOR_INPUTS, analogs, dataset.guides);
	assert.ok(omittedFallback.practices.length > 0);
});

test('all modality x quirk x metric combinations generate splitter-compatible Python CV code', async (t) => {
	const dataset = await loadPublishedDataset();
	const pyAvailable = hasPython3();
	const binaryMetrics = new Set(['roc-auc', 'logloss', 'f1-threshold', 'segmentation-detection']);
	const checkedContinuousStratified = new Set();

	for (const mod of MODALITY_OPTIONS) {
		for (const quirk of DATA_QUIRK_OPTIONS) {
			for (const metric of METRIC_FAMILY_OPTIONS) {
				const inputs = {
					modality: mod.id,
					data_quirk: quirk.id,
					metric_family: metric.id,
					compute_budget: 'single-gpu',
					timeline: '2-4-weeks',
				};
				const result = adviseCompetition(inputs, dataset);
				const splitter = result.validationSplit.splitter;
				const py = generateCvSkeletonPython(inputs, result);
				const isStratified = splitter === 'StratifiedKFold' || splitter === 'StratifiedGroupKFold';
				const isBinary = binaryMetrics.has(metric.id);

				if (isBinary) {
					assert.ok(py.includes('y_demo = rng.integers(0, 2, size=n_rows)'), `expected discrete target for ${metric.id}`);
				}
				if (isStratified && !isBinary) {
					assert.ok(
						py.includes('def make_stratify_labels(') && py.includes('strat_y = make_stratify_labels(y, N_SPLITS)'),
						`stratified splitter ${splitter} with continuous metric ${metric.id} (${mod.id}/${quirk.id}) must bin targets`,
					);
					assert.ok(
						py.includes('splitter.split(X, strat_y'),
						`stratified splitter ${splitter} with continuous metric ${metric.id} must pass strat_y`,
					);
					checkedContinuousStratified.add(`${splitter}:${metric.id}`);
				}
			}
		}
	}

	assert.ok(checkedContinuousStratified.size > 0, 'expected to exercise stratified + continuous combinations');

	if (pyAvailable) {
		const sample = {
			modality: 'audio',
			data_quirk: 'noisy-weak-labels',
			metric_family: 'ranking-retrieval',
			compute_budget: 'single-gpu',
			timeline: '2-4-weeks',
		};
		const res = adviseCompetition(sample, dataset);
		assert.equal(res.validationSplit.splitter, 'StratifiedGroupKFold');
		const py = generateCvSkeletonPython(sample, res);
		assert.ok(py.includes('def make_stratify_labels('));
		execFileSync(
			'python3',
			['-c', 'import ast, sys; ast.parse(sys.stdin.read())'],
			{ input: py, encoding: 'utf8' },
		);

		const stratifiedReg = {
			modality: 'tabular',
			data_quirk: 'severe-imbalance',
			metric_family: 'regression-error',
			compute_budget: 'cpu-only',
			timeline: '2-4-weeks',
		};
		const regRes = adviseCompetition(stratifiedReg, dataset);
		assert.equal(regRes.validationSplit.splitter, 'StratifiedKFold');
		const regPy = generateCvSkeletonPython(stratifiedReg, regRes);
		assert.ok(regPy.includes('def make_stratify_labels('));
		execFileSync(
			'python3',
			['-c', 'import ast, sys; ast.parse(sys.stdin.read())'],
			{ input: regPy, encoding: 'utf8' },
		);

		// Verify segmentation-detection uses discrete targets and parses cleanly.
		const segProfile = {
			modality: 'vision',
			data_quirk: 'spatial',
			metric_family: 'segmentation-detection',
			compute_budget: 'single-gpu',
			timeline: '2-4-weeks',
		};
		const segPy = generateCvSkeletonPython(segProfile, adviseCompetition(segProfile, dataset));
		assert.ok(segPy.includes('y_demo = rng.integers(0, 2, size=n_rows)'));
		execFileSync(
			'python3',
			['-c', 'import ast, sys; ast.parse(sys.stdin.read())'],
			{ input: segPy, encoding: 'utf8' },
		);
	} else {
		t.diagnostic('python3 unavailable; skipped ast.parse for continuous stratified sample');
	}
});

test('built /advisor/ route contains SSR content, inline JSON payload, controls, and zero draft leaks', async (t) => {
	if (!(await exists(distSentinel))) {
		t.skip('dist/index.html not built yet');
		return;
	}
	const advisorHtmlPath = path.join(distDir, 'advisor', 'index.html');
	assert.ok(await exists(advisorHtmlPath), 'dist/advisor/index.html must exist after build');

	const html = await readFile(advisorHtmlPath, 'utf8');
	assert.match(html, /Competition Advisor/);
	assert.match(html, /Evidence-grounded heuristic/);
	assert.match(html, /id="advisor-data"/);
	assert.match(html, /Download experiment-plan\.md/);
	assert.match(html, /Download cv_skeleton\.py/);
	assert.match(html, /StratifiedGroupKFold/);
	assert.match(html, /data-language="markdown"/);
	assert.match(html, /data-language="python"/);
	assert.doesNotMatch(html, /class="advisor-results"[^>]*aria-live=/);
	for (const toolkitRoute of ['/advisor/', '/failed-experiments/', '/metrics/', '/techniques/', '/playgrounds/']) {
		assert.ok(html.includes(`href="${toolkitRoute}"`), `expected unified Toolkit nav link to ${toolkitRoute}`);
	}

	const dataMatch = html.match(/<script[^>]*id="advisor-data"[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/)
		?? html.match(/<script[^>]*type="application\/json"[^>]*id="advisor-data"[^>]*>([\s\S]*?)<\/script>/);
	assert.ok(dataMatch, 'expected inline #advisor-data JSON script');
	const embedded = JSON.parse(dataMatch[1]);

	const parseMd = (raw) => {
		const m = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
		return m ? parse(m[1]) : {};
	};
	const draftCompIds = new Set();
	const draftCompSlugs = new Set();
	for (const file of (await readdir(path.join(root, 'src/content/competitions'))).filter((f) => f.endsWith('.md'))) {
		const d = parseMd(await readFile(path.join(root, 'src/content/competitions', file), 'utf8'));
		if (d.status !== 'published') {
			if (d.id) draftCompIds.add(d.id);
			if (d.slug) draftCompSlugs.add(d.slug);
		}
	}
	const draftPracticeIds = new Set();
	const draftPracticeSlugs = new Set();
	for (const file of (await readdir(path.join(root, 'src/content/practices'))).filter((f) => f.endsWith('.md'))) {
		const d = parseMd(await readFile(path.join(root, 'src/content/practices', file), 'utf8'));
		if (d.status !== 'published') {
			if (d.id) draftPracticeIds.add(d.id);
			if (d.slug) draftPracticeSlugs.add(d.slug);
		}
	}
	const draftSolIds = new Set();
	for (const file of (await readdir(path.join(root, 'src/content/solutions'))).filter((f) => f.endsWith('.yaml'))) {
		const d = parse(await readFile(path.join(root, 'src/content/solutions', file), 'utf8'));
		if (d.status !== 'published' && d.id) draftSolIds.add(d.id);
	}

	for (const g of embedded.guides) {
		assert.ok(!draftCompIds.has(g.id), `draft competition ID leaked: ${g.id}`);
		assert.ok(!draftCompSlugs.has(g.slug), `draft competition slug leaked: ${g.slug}`);
		for (const s of g.solutions ?? []) {
			assert.ok(!draftSolIds.has(s.id), `draft solution ID leaked: ${s.id}`);
		}
	}
	for (const p of embedded.practices) {
		assert.ok(!draftPracticeIds.has(p.id), `draft practice ID leaked: ${p.id}`);
		assert.ok(!draftPracticeSlugs.has(p.slug), `draft practice slug leaked: ${p.slug}`);
	}
});
