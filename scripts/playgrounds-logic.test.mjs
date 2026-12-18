import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
	LEAKAGE_DRILLS,
	LOGLOSS_EPS_EXPONENTS,
	SPLIT_STRATEGIES,
	computeAverageRanks,
	computeBlendCurve,
	computeRocAuc,
	computeSplitSimulation,
	computeThresholdCurve,
	createSyntheticBlendDataset,
	createSyntheticLogLossDataset,
	createSyntheticSplitDataset,
	createSyntheticThresholdDataset,
	evaluateBlendVsRank,
	evaluateDrillAnswer,
	evaluateLogLossClipping,
	evaluateThreshold,
} from '../src/content/playgrounds-logic.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distSentinel = path.join(root, 'dist', 'index.html');

test('synthetic split dataset is deterministic and covers repeated entities over time', () => {
	const a = createSyntheticSplitDataset();
	const b = createSyntheticSplitDataset();
	assert.deepEqual(a, b);
	assert.ok(a.length >= 36 && a.length <= 48, `expected 36–48 rows, got ${a.length}`);

	const entities = new Set(a.map((r) => r.entity));
	assert.ok(entities.size >= 5, 'expected multiple distinct entities');
	for (let i = 1; i < a.length; i += 1) {
		assert.ok(a[i].time > a[i - 1].time, 'expected strictly increasing timestamps');
	}
	assert.ok(SPLIT_STRATEGIES.length === 3);
});

test('split strategies demonstrate expected entity leakage, future leakage, and embargo counts', () => {
	const dataset = createSyntheticSplitDataset();

	const randomSim = computeSplitSimulation({ strategy: 'random-kfold', nFolds: 4, dataset });
	assert.equal(randomSim.folds.length, 4);
	assert.ok(randomSim.summary.entityOverlapCount > 0, 'random-kfold should exhibit entity overlap leakage');
	assert.ok(randomSim.summary.futureLeakCount > 0, 'random-kfold should exhibit future-to-past temporal leakage');
	assert.equal(randomSim.summary.embargoedCount, 0);

	const groupSim = computeSplitSimulation({ strategy: 'group-kfold', nFolds: 4, dataset });
	assert.equal(groupSim.summary.entityOverlapCount, 0, 'group-kfold must have zero entity overlap');
	assert.equal(groupSim.summary.entityOverlapRate, 0);
	assert.ok(groupSim.summary.futureLeakCount > 0, 'group-kfold without time ordering still leaks future rows');
	for (const fold of groupSim.folds) {
		assert.equal(fold.entityOverlapCount, 0);
		assert.equal(fold.entityLeakValIds.length, 0);
	}

	const wfGap0 = computeSplitSimulation({ strategy: 'walk-forward-embargo', nFolds: 4, embargo: 0, dataset });
	const wfGap3 = computeSplitSimulation({ strategy: 'walk-forward-embargo', nFolds: 4, embargo: 3, dataset });
	assert.equal(wfGap0.summary.futureLeakCount, 0, 'walk-forward must have zero future leakage');
	assert.equal(wfGap0.summary.embargoedCount, 0);
	assert.equal(wfGap3.summary.futureLeakCount, 0, 'walk-forward with embargo must have zero future leakage');
	assert.equal(wfGap3.summary.embargoedCount, 12, '4 folds x 3 embargoed rows should equal 12');

	for (const fold of wfGap3.folds) {
		assert.equal(fold.futureLeakCount, 0);
		assert.equal(fold.embargoedCount, 3);
		assert.ok(fold.trainCount > 0, 'every walk-forward fold must retain training rows');
		assert.ok(fold.valCount > 0, 'every walk-forward fold must retain validation rows');
	}
	assert.ok(
		wfGap3.summary.avgTrainCount < wfGap0.summary.avgTrainCount,
		'larger embargo gap must reduce average training size',
	);
	assert.throws(() => computeSplitSimulation({ strategy: 'unknown-split' }), /Unknown split strategy/);
});

test('all 6 leakage drills have valid line bounds, existing practice links, and exact evaluation logic', async () => {
	assert.equal(LEAKAGE_DRILLS.length, 6);
	const seenIds = new Set();

	for (const drill of LEAKAGE_DRILLS) {
		assert.ok(!seenIds.has(drill.id), `duplicate drill id ${drill.id}`);
		seenIds.add(drill.id);

		assert.ok(drill.title.length > 0);
		assert.ok(Array.isArray(drill.codeLines) && drill.codeLines.length >= 6);
		assert.ok(Array.isArray(drill.leakyLines) && drill.leakyLines.length >= 1);
		assert.ok(drill.explanation.length > 20);
		assert.ok(drill.fixSnippet.length > 10);
		assert.match(drill.linkedPracticeHref, /^\/practices\/[a-z0-9-]+\/$/);

		for (const line of drill.leakyLines) {
			assert.ok(
				Number.isInteger(line) && line >= 1 && line <= drill.codeLines.length,
				`${drill.id}: leaky line ${line} out of bounds 1..${drill.codeLines.length}`,
			);
		}

		// Verify linked practice exists as a published record in src/content/practices.
		const practiceSlug = drill.linkedPracticeHref.split('/').filter(Boolean)[1];
		const practicesDir = path.join(root, 'src', 'content', 'practices');
		const { readdir } = await import('node:fs/promises');
		const files = await readdir(practicesDir);
		let foundPublished = false;
		for (const file of files) {
			if (!file.endsWith('.md')) continue;
			const content = await readFile(path.join(practicesDir, file), 'utf8');
			if (content.includes(`slug: ${practiceSlug}`) && content.includes('status: published')) {
				foundPublished = true;
				break;
			}
		}
		assert.ok(foundPublished, `${drill.id}: linkedPracticeHref ${drill.linkedPracticeHref} has no published practice record`);

		// Exact match passes.
		const exact = evaluateDrillAnswer(drill.id, drill.leakyLines);
		assert.equal(exact.correct, true);
		assert.deepEqual(exact.missedLines, []);
		assert.deepEqual(exact.extraLines, []);

		// Empty selection fails and lists all leaky lines as missed.
		const empty = evaluateDrillAnswer(drill.id, []);
		assert.equal(empty.correct, false);
		assert.deepEqual(empty.missedLines, [...drill.leakyLines].sort((a, b) => a - b));
		assert.deepEqual(empty.extraLines, []);

		// Extra line fails even if all leaky lines are included.
		const nonLeaky = Array.from({ length: drill.codeLines.length }, (_, idx) => idx + 1)
			.find((n) => !drill.leakyLines.includes(n));
		const withExtra = evaluateDrillAnswer(drill.id, [...drill.leakyLines, nonLeaky]);
		assert.equal(withExtra.correct, false);
		assert.deepEqual(withExtra.missedLines, []);
		assert.deepEqual(withExtra.extraLines, [nonLeaky]);
	}

	// Partial match test on multi-line drill.
	const multi = LEAKAGE_DRILLS.find((d) => d.leakyLines.length >= 2);
	assert.ok(multi, 'expected at least one multi-line leakage drill');
	const partial = evaluateDrillAnswer(multi.id, [multi.leakyLines[0]]);
	assert.equal(partial.correct, false);
	assert.deepEqual(partial.exactMatches, [multi.leakyLines[0]]);
	assert.deepEqual(partial.missedLines, multi.leakyLines.slice(1));
	assert.deepEqual(partial.extraLines, []);

	assert.throws(() => evaluateDrillAnswer('no-such-drill', [1]), /Unknown drill id/);
});

test('threshold evaluation handles confusion counts, edge thresholds, and curve generation', () => {
	const { probs, labels } = createSyntheticThresholdDataset();
	const n = probs.length;

	for (const thr of [0, 0.25, 0.5, 0.75, 1]) {
		const res = evaluateThreshold(probs, labels, thr);
		assert.equal(res.tp + res.fp + res.tn + res.fn, n);
		assert.ok(res.precision >= 0 && res.precision <= 1);
		assert.ok(res.recall >= 0 && res.recall <= 1);
		assert.ok(res.f1 >= 0 && res.f1 <= 1);
		assert.ok(res.accuracy >= 0 && res.accuracy <= 1);
		assert.ok(res.mcc >= -1 && res.mcc <= 1);
	}

	const allPos = evaluateThreshold(probs, labels, 0);
	assert.equal(allPos.predictedPositives, n);
	assert.equal(allPos.recall, 1);
	assert.equal(allPos.tn, 0);
	assert.equal(allPos.fn, 0);

	const allNeg = evaluateThreshold(probs, labels, 1);
	assert.equal(allNeg.predictedPositives, 0);
	assert.equal(allNeg.recall, 0);
	assert.equal(allNeg.f1, 0);
	assert.equal(allNeg.mcc, 0);

	const curve = computeThresholdCurve(probs, labels, 11);
	assert.equal(curve.length, 11);
	assert.equal(curve[0].threshold, 0);
	assert.equal(curve[curve.length - 1].threshold, 1);
});

test('LogLoss clipping stays finite for extreme probabilities and decreases monotonically on errors', () => {
	const { probs, labels } = createSyntheticLogLossDataset();
	const losses = LOGLOSS_EPS_EXPONENTS.map((exp) => evaluateLogLossClipping(probs, labels, 10 ** exp));

	assert.equal(losses[0].rawHasInfinity, true, 'dataset should contain an extreme probability that triggers raw inf');
	for (const entry of losses) {
		assert.ok(Number.isFinite(entry.logLoss), `logLoss must be finite at eps=${entry.epsilon}`);
		assert.ok(entry.logLoss > 0);
		assert.ok(entry.worstErrorShare > 0 && entry.worstErrorShare <= 1);
	}

	// Because the dataset has sharp wrong predictions (0.999 and 1.0 on y=0),
	// increasing epsilon from 1e-15 to 1e-1 must monotonically decrease logLoss.
	for (let i = 1; i < losses.length; i += 1) {
		assert.ok(
			losses[i].logLoss <= losses[i - 1].logLoss + 1e-12,
			`expected monotonic reduction at eps=${losses[i].epsilon}`,
		);
	}

	// Explicit p=0 on y=1 and p=1 on y=0 must never yield NaN or Infinity.
	const extreme = evaluateLogLossClipping([0, 1], [1, 0], 1e-15);
	assert.ok(Number.isFinite(extreme.logLoss));
	assert.equal(extreme.rawHasInfinity, true);
});

test('tie-aware ROC-AUC and probability blend vs rank averaging behave accurately', () => {
	// Average rank tie handling.
	assert.deepEqual(computeAverageRanks([10, 20, 20, 30]), [1, 2.5, 2.5, 4]);

	// Edge cases: perfect, inverted, constant, single-class.
	assert.equal(computeRocAuc([0.1, 0.2, 0.8, 0.9], [0, 0, 1, 1]), 1);
	assert.equal(computeRocAuc([0.9, 0.8, 0.2, 0.1], [0, 0, 1, 1]), 0);
	assert.equal(computeRocAuc([0.5, 0.5, 0.5, 0.5], [0, 1, 0, 1]), 0.5);
	assert.equal(computeRocAuc([0.2, 0.8], [1, 1]), null);

	const { predsA, predsB, labels } = createSyntheticBlendDataset();
	const atHalf = evaluateBlendVsRank(predsA, predsB, labels, 0.5);
	assert.ok(atHalf.aucA > 0.7 && atHalf.aucA < 0.9);
	assert.ok(atHalf.aucB > 0.75 && atHalf.aucB < 0.95);
	assert.ok(
		atHalf.rankBlendAuc > atHalf.probBlendAuc,
		`expected rank averaging (${atHalf.rankBlendAuc}) to beat raw prob blend (${atHalf.probBlendAuc}) at w=0.5`,
	);
	assert.equal(atHalf.winner, 'rank');
	assert.ok(Math.abs(atHalf.deltaAuc - (atHalf.rankBlendAuc - atHalf.probBlendAuc)) < 1e-12);

	const curve = computeBlendCurve(predsA, predsB, labels, 11);
	assert.equal(curve.length, 11);
	assert.equal(curve[0].probBlendAuc, curve[0].rankBlendAuc);
	assert.equal(curve[10].probBlendAuc, curve[10].rankBlendAuc);
});

test('built /playgrounds/ route exists and avoids contrast anti-pattern and SVG href/url refs', async (t) => {
	if (!existsSync(distSentinel)) {
		t.skip('dist/index.html not built yet');
		return;
	}

	const htmlPath = path.join(root, 'dist', 'playgrounds', 'index.html');
	assert.ok(existsSync(htmlPath), 'dist/playgrounds/index.html must exist when dist/ is built');
	const html = await readFile(htmlPath, 'utf8');

	assert.match(html, /role="tablist"/);
	assert.match(html, /role="tab"/);
	assert.match(html, /role="tabpanel"/);
	assert.match(html, /kb-drills-solved/);
	assert.match(html, /Synthetic illustrative/i);

	// Guard against prohibited inline SVG patterns, innerHTML, and low-contrast contrast anti-patterns
	// across built HTML and all referenced /_astro/ JS & CSS bundles (whitespace-independent for LightningCSS).
	const assertSafeScriptOrHtml = (content, label) => {
		assert.ok(!content.includes('innerHTML'), `${label} must not use innerHTML`);
		assert.ok(!content.includes('xlink:href'), `${label} must not use xlink:href`);
		assert.ok(!/<use\b/i.test(content), `${label} must not use <use href>`);
		assert.ok(!/url\(#/.test(content), `${label} must not use url(#...)`);
	};
	assertSafeScriptOrHtml(html, 'dist/playgrounds/index.html');
	assert.ok(
		!/color-mix\([^)]*--kb-accent-ink/.test(html),
		'dist/playgrounds/index.html must not use low-contrast translucent accent-ink pill background',
	);

	const distDir = path.join(root, 'dist');
	const scriptAssets = [...new Set(
		[...html.matchAll(/<script\b[^>]*\bsrc="(\/_astro\/[^"]+\.js)"/g)].map((match) => match[1]),
	)];
	assert.ok(scriptAssets.length > 0, 'expected at least one built /_astro/*.js bundle referenced by /playgrounds/');
	for (const assetUrl of scriptAssets) {
		const js = await readFile(path.join(distDir, assetUrl.replace(/^\/+/, '')), 'utf8');
		assertSafeScriptOrHtml(js, `built script bundle ${assetUrl}`);
	}

	const styleAssets = [...new Set(
		[...html.matchAll(/<link\b[^>]*\bhref="(\/_astro\/[^"]+\.css)"[^>]*>/g)]
			.filter((match) => /\brel="stylesheet"/.test(match[0]))
			.map((match) => match[1]),
	)];
	assert.ok(styleAssets.length > 0, 'expected at least one built /_astro/*.css bundle referenced by /playgrounds/');
	for (const assetUrl of styleAssets) {
		const css = await readFile(path.join(distDir, assetUrl.replace(/^\/+/, '')), 'utf8');
		assert.ok(
			!/color-mix\([^)]*--kb-accent-ink/.test(css),
			`built stylesheet ${assetUrl} must not use low-contrast color-mix with --kb-accent-ink`,
		);
	}
});
