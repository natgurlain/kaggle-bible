// Pure, zero-dependency logic for /playgrounds/ (Ticket R9 / #284).
// All datasets in this module are synthetic illustrative examples built for
// intuition — they are NOT sourced competition results or reproduction receipts.

export const PLAYGROUND_SYNTHETIC_NOTICE =
	'Synthetic illustrative datasets built for interactive intuition — not sourced competition data or reproduced receipts.';

export const SPLIT_STRATEGIES = [
	{
		id: 'random-kfold',
		label: 'Random K-Fold',
		shortLabel: 'Random',
		summary:
			'Shuffles rows uniformly across folds. Breaks both entity isolation and chronological order when repeated entities or timestamps exist.',
	},
	{
		id: 'group-kfold',
		label: 'Group K-Fold',
		shortLabel: 'Group',
		summary:
			'Keeps every row of an entity inside a single fold (zero entity overlap), but ignores time so later rows still leak into earlier validation windows.',
	},
	{
		id: 'walk-forward-embargo',
		label: 'Walk-Forward + Embargo',
		shortLabel: 'Walk-Forward',
		summary:
			'Trains strictly on earlier timestamps, holds out a contiguous future block, and purges an embargo buffer between train end and validation start.',
	},
];

// Deterministic integer hash / LCG helper (no Math.random).
function createSeededRng(seed) {
	let state = seed >>> 0;
	return () => {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		return state / 0x100000000;
	};
}

/**
 * Generates a deterministic synthetic tabular dataset with repeated entities
 * spread chronologically across time so entity and future-to-past leakage are
 * unmistakable under naive CV splits.
 *
 * Default: 42 rows (7 entities x 6 observations each).
 */
export function createSyntheticSplitDataset(rowCount = 42) {
	const count = Math.max(24, Math.min(60, Math.round(rowCount)));
	const entityCount = 7;
	const rng = createSeededRng(20260418);
	const rows = [];

	for (let i = 0; i < count; i += 1) {
		const entityIdx = (i + Math.floor(i / entityCount)) % entityCount;
		const entity = `E${String(entityIdx + 1).padStart(2, '0')}`;
		const time = i + 1;
		// Mild entity + temporal drift in positive probability for realistic balance checks.
		const entityBias = entityIdx === 0 || entityIdx === 3 || entityIdx === 5 ? 0.22 : -0.14;
		const timeDrift = (i / Math.max(1, count - 1) - 0.5) * 0.26;
		const p = Math.max(0.08, Math.min(0.92, 0.42 + entityBias + timeDrift));
		const label = rng() < p ? 1 : 0;

		rows.push({
			id: i + 1,
			time,
			timeLabel: `D${String(time).padStart(2, '0')}`,
			entity,
			label,
		});
	}

	return rows;
}

function positiveRate(rows) {
	if (!rows.length) return 0;
	const positives = rows.reduce((sum, r) => sum + (r.label === 1 ? 1 : 0), 0);
	return positives / rows.length;
}

function computeFoldMetrics(foldIndex, trainRows, valRows, embargoRows) {
	const trainEntities = new Set(trainRows.map((r) => r.entity));
	const entityLeakValIds = valRows
		.filter((r) => trainEntities.has(r.entity))
		.map((r) => r.id);

	const minValTime = valRows.length ? Math.min(...valRows.map((r) => r.time)) : Infinity;
	const maxValTime = valRows.length ? Math.max(...valRows.map((r) => r.time)) : -Infinity;

	const futureLeakTrainIds = trainRows
		.filter((r) => r.time > minValTime)
		.map((r) => r.id);

	const entityOverlapCount = entityLeakValIds.length;
	const entityOverlapRate = valRows.length ? entityOverlapCount / valRows.length : 0;

	return {
		foldIndex,
		trainIds: trainRows.map((r) => r.id),
		valIds: valRows.map((r) => r.id),
		embargoIds: embargoRows.map((r) => r.id),
		entityLeakValIds,
		futureLeakTrainIds,
		entityOverlapCount,
		entityOverlapRate,
		futureLeakCount: futureLeakTrainIds.length,
		embargoedCount: embargoRows.length,
		trainCount: trainRows.length,
		valCount: valRows.length,
		trainPosRate: positiveRate(trainRows),
		valPosRate: positiveRate(valRows),
		minValTime: Number.isFinite(minValTime) ? minValTime : null,
		maxValTime: Number.isFinite(maxValTime) ? maxValTime : null,
	};
}

function assignRandomKFolds(rows, nFolds) {
	const rng = createSeededRng(4207);
	const shuffled = rows.map((row) => ({ row, key: rng() }));
	shuffled.sort((a, b) => a.key - b.key);

	const valFoldById = new Map();
	shuffled.forEach((entry, idx) => {
		valFoldById.set(entry.row.id, idx % nFolds);
	});

	const folds = [];
	for (let f = 0; f < nFolds; f += 1) {
		const valRows = rows.filter((r) => valFoldById.get(r.id) === f);
		const trainRows = rows.filter((r) => valFoldById.get(r.id) !== f);
		folds.push(computeFoldMetrics(f, trainRows, valRows, []));
	}
	return folds;
}

function assignGroupKFolds(rows, nFolds) {
	const entities = [...new Set(rows.map((r) => r.entity))].sort();
	const foldByEntity = new Map();
	entities.forEach((entity, idx) => {
		foldByEntity.set(entity, idx % nFolds);
	});

	const folds = [];
	for (let f = 0; f < nFolds; f += 1) {
		const valRows = rows.filter((r) => foldByEntity.get(r.entity) === f);
		const trainRows = rows.filter((r) => foldByEntity.get(r.entity) !== f);
		folds.push(computeFoldMetrics(f, trainRows, valRows, []));
	}
	return folds;
}

function assignWalkForwardEmbargoFolds(rows, nFolds, embargo) {
	const sorted = [...rows].sort((a, b) => a.time - b.time || a.id - b.id);
	const n = sorted.length;
	const blockSize = Math.floor(n / (nFolds + 1));
	const folds = [];

	for (let f = 0; f < nFolds; f += 1) {
		const valStart = blockSize * (f + 1);
		const valEnd = f === nFolds - 1 ? n : blockSize * (f + 2);
		const safeEmbargo = Math.max(0, Math.min(embargo, Math.max(0, valStart - 1)));
		const trainEnd = valStart - safeEmbargo;

		const trainRows = sorted.slice(0, trainEnd);
		const embargoRows = sorted.slice(trainEnd, valStart);
		const valRows = sorted.slice(valStart, valEnd);
		folds.push(computeFoldMetrics(f, trainRows, valRows, embargoRows));
	}
	return folds;
}

/**
 * Computes fold assignments and exact leakage counts for the chosen split strategy.
 */
export function computeSplitSimulation({
	strategy = 'random-kfold',
	nFolds = 4,
	embargo = 2,
	dataset = createSyntheticSplitDataset(),
} = {}) {
	const clampedFolds = Math.max(3, Math.min(5, Math.round(nFolds)));
	const clampedEmbargo = Math.max(0, Math.min(6, Math.round(embargo)));
	const sortedRows = [...dataset].sort((a, b) => a.time - b.time || a.id - b.id);

	let folds;
	if (strategy === 'random-kfold') {
		folds = assignRandomKFolds(sortedRows, clampedFolds);
	} else if (strategy === 'group-kfold') {
		folds = assignGroupKFolds(sortedRows, clampedFolds);
	} else if (strategy === 'walk-forward-embargo') {
		folds = assignWalkForwardEmbargoFolds(sortedRows, clampedFolds, clampedEmbargo);
	} else {
		throw new Error(`Unknown split strategy: ${strategy}`);
	}

	const totalEntityOverlap = folds.reduce((s, f) => s + f.entityOverlapCount, 0);
	const totalVal = folds.reduce((s, f) => s + f.valCount, 0);
	const totalFutureLeak = folds.reduce((s, f) => s + f.futureLeakCount, 0);
	const totalTrain = folds.reduce((s, f) => s + f.trainCount, 0);
	const totalEmbargoed = folds.reduce((s, f) => s + f.embargoedCount, 0);

	return {
		strategy,
		nFolds: clampedFolds,
		embargo: strategy === 'walk-forward-embargo' ? clampedEmbargo : 0,
		rows: sortedRows,
		folds,
		summary: {
			entityOverlapCount: totalEntityOverlap,
			entityOverlapRate: totalVal ? totalEntityOverlap / totalVal : 0,
			futureLeakCount: totalFutureLeak,
			futureLeakRate: totalTrain ? totalFutureLeak / totalTrain : 0,
			embargoedCount: totalEmbargoed,
			avgTrainCount: totalTrain / folds.length,
			avgValCount: totalVal / folds.length,
			avgTrainPosRate: folds.reduce((s, f) => s + f.trainPosRate, 0) / folds.length,
			avgValPosRate: folds.reduce((s, f) => s + f.valPosRate, 0) / folds.length,
			maxPosRateGap: Math.max(...folds.map((f) => Math.abs(f.trainPosRate - f.valPosRate))),
		},
	};
}

// ---------------------------------------------------------------------------
// Tab 2: 6 Interactive "Spot the Leakage" Code Drills
// ---------------------------------------------------------------------------

export const LEAKAGE_DRILLS = [
	{
		id: 'scaler-before-split',
		title: 'Scaling before splitting',
		difficulty: 'Beginner',
		context:
			'Binary tabular classifier evaluated with a single holdout split and logistic regression.',
		codeLines: [
			'import pandas as pd',
			'from sklearn.model_selection import train_test_split',
			'from sklearn.preprocessing import StandardScaler',
			'from sklearn.linear_model import LogisticRegression',
			'',
			'df = pd.read_csv("train.csv")',
			'X, y = df.drop(columns=["target"]), df["target"]',
			'scaler = StandardScaler()',
			'X_scaled = scaler.fit_transform(X)',
			'X_tr, X_va, y_tr, y_va = train_test_split(X_scaled, y, test_size=0.2, random_state=42)',
			'model = LogisticRegression().fit(X_tr, y_tr)',
			'print("Val AUC:", model.score(X_va, y_va))',
		],
		leakyLines: [9],
		hint: 'Look at which rows contribute to the mean and standard deviation before the validation split exists.',
		explanation:
			'Calling fit_transform(X) on line 9 computes feature means and standard deviations using validation rows before train_test_split runs. Even mild preprocessing leakage breaks the fit boundary; wrap scaling inside a sklearn Pipeline or fit exclusively on X_tr.',
		fixSnippet: [
			'X_tr, X_va, y_tr, y_va = train_test_split(X, y, test_size=0.2, random_state=42)',
			'pipe = make_pipeline(StandardScaler(), LogisticRegression())',
			'pipe.fit(X_tr, y_tr)',
			'preds = pipe.predict_proba(X_va)[:, 1]',
		].join('\n'),
		linkedPracticeHref: '/practices/leakage-fit-boundaries/',
		linkedPracticeLabel: 'Fit data-dependent steps inside the validation boundary',
	},
	{
		id: 'target-encoding-full-train',
		title: 'Target encoding on full train',
		difficulty: 'Intermediate',
		context:
			'High-cardinality merchant_id feature encoded with mean target rate before 5-fold CV.',
		codeLines: [
			'from sklearn.model_selection import StratifiedKFold',
			'from lightgbm import LGBMClassifier',
			'',
			'df["merchant_te"] = df.groupby("merchant_id")["target"].transform("mean")',
			'skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)',
			'oof = np.zeros(len(df))',
			'for tr_idx, va_idx in skf.split(df, df["target"]):',
			'    model = LGBMClassifier(n_estimators=500, random_state=42)',
			'    model.fit(df.loc[tr_idx, ["amount", "merchant_te"]], df.loc[tr_idx, "target"])',
			'    oof[va_idx] = model.predict_proba(df.loc[va_idx, ["amount", "merchant_te"]])[:, 1]',
		],
		leakyLines: [4],
		hint: 'Which feature carries each validation row’s own target value straight into the training fold?',
		explanation:
			'Line 4 computes group target means across the entire dataframe before cross-validation starts. Rare merchants literally encode their own row labels into merchant_te, inflating CV dramatically while failing on unseen test rows. Compute smoothed target statistics strictly inside each fold (using tr_idx only) or via out-of-fold inner encoding.',
		fixSnippet: [
			'for tr_idx, va_idx in skf.split(df, df["target"]):',
			'    stats = df.iloc[tr_idx].groupby("merchant_id")["target"].mean()',
			'    global_mean = df.iloc[tr_idx]["target"].mean()',
			'    X_tr = df.iloc[tr_idx].assign(merchant_te=df.iloc[tr_idx]["merchant_id"].map(stats).fillna(global_mean))',
			'    X_va = df.iloc[va_idx].assign(merchant_te=df.iloc[va_idx]["merchant_id"].map(stats).fillna(global_mean))',
		].join('\n'),
		linkedPracticeHref: '/practices/leakage-fit-boundaries/',
		linkedPracticeLabel: 'Fit data-dependent steps inside the validation boundary',
	},
	{
		id: 'future-rolling-shift',
		title: 'Future lag and centered rolling window',
		difficulty: 'Intermediate',
		context:
			'Daily store sales forecasting where predictions at day t may only use observations available before day t.',
		codeLines: [
			'df = df.sort_values(["store_id", "date"]).reset_index(drop=True)',
			'grp = df.groupby("store_id")["sales"]',
			'df["lag_1"] = grp.shift(1)',
			'df["lag_next"] = grp.shift(-1)',
			'df["roll_7"] = grp.transform(lambda s: s.rolling(7, center=True).mean())',
			'train = df[df["date"] < "2024-05-01"]',
			'valid = df[df["date"] >= "2024-05-01"]',
			'model.fit(train[["lag_1", "lag_next", "roll_7"]], train["sales"])',
			'preds = model.predict(valid[["lag_1", "lag_next", "roll_7"]])',
		],
		leakyLines: [4, 5],
		hint: 'Two engineered time features peek ahead past day t — check both the shift sign and rolling window alignment.',
		explanation:
			'Line 4 (shift(-1)) reads tomorrow’s actual sales directly as a feature. Line 5 (rolling(7, center=True)) averages three future days (t+1, t+2, t+3) alongside day t itself. Even on a clean chronological train/valid split, both features leak future targets into every validation row and will be missing or unusable at real inference time.',
		fixSnippet: [
			'df["lag_1"] = grp.shift(1)',
			'df["lag_7"] = grp.shift(7)',
			'df["roll_7_past"] = grp.transform(lambda s: s.shift(1).rolling(7).mean())',
		].join('\n'),
		linkedPracticeHref: '/practices/validation-checks/',
		linkedPracticeLabel: 'Match validation to the prediction boundary',
	},
	{
		id: 'missing-group-kfold',
		title: 'Repeated patient IDs split randomly',
		difficulty: 'Intermediate',
		context:
			'Medical imaging dataset where each patient contributes 4–8 lesions, and the test set contains only unseen patients.',
		codeLines: [
			'from sklearn.model_selection import StratifiedKFold',
			'from sklearn.metrics import roc_auc_score',
			'',
			'skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=7)',
			'oof = np.zeros(len(meta_df))',
			'for fold, (tr, va) in enumerate(skf.split(meta_df, meta_df["target"])):',
			'    train_df, val_df = meta_df.iloc[tr], meta_df.iloc[va]',
			'    model = train_image_model(train_df)',
			'    oof[va] = model.predict(val_df)',
			'print("OOF AUC:", roc_auc_score(meta_df["target"], oof))',
		],
		leakyLines: [4, 6],
		hint: 'Compare how test patients are grouped versus how rows are assigned to folds.',
		explanation:
			'Lines 4 and 6 use StratifiedKFold without grouping on patient_id. The same patient’s skin/scan context, lighting, and demographics land in both train_df and val_df, letting the model memorize patient identity rather than lesion pathology. Use StratifiedGroupKFold grouped by patient_id so CV mirrors unseen test patients.',
		fixSnippet: [
			'from sklearn.model_selection import StratifiedGroupKFold',
			'sgkf = StratifiedGroupKFold(n_splits=5)',
			'for fold, (tr, va) in enumerate(sgkf.split(meta_df, meta_df["target"], groups=meta_df["patient_id"])):',
			'    train_df, val_df = meta_df.iloc[tr], meta_df.iloc[va]',
		].join('\n'),
		linkedPracticeHref: '/practices/identity-column-audit/',
		linkedPracticeLabel: 'Audit identity columns before using them as model features',
	},
	{
		id: 'smote-before-cv',
		title: 'Oversampling with SMOTE before CV',
		difficulty: 'Intermediate',
		context:
			'Rare-positive fraud classification (1.2% positive rate) evaluated with 5-fold cross-validation.',
		codeLines: [
			'from imblearn.over_sampling import SMOTE',
			'from sklearn.model_selection import StratifiedKFold, cross_val_score',
			'from sklearn.ensemble import RandomForestClassifier',
			'',
			'smote = SMOTE(random_state=42)',
			'X_res, y_res = smote.fit_resample(X, y)',
			'cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)',
			'clf = RandomForestClassifier(n_estimators=200, random_state=42)',
			'scores = cross_val_score(clf, X_res, y_res, cv=cv, scoring="roc_auc")',
			'print("CV AUC:", scores.mean())',
		],
		leakyLines: [6, 9],
		hint: 'What happens to synthetic minority neighbors when validation rows are generated before splitting?',
		explanation:
			'Line 6 interpolates synthetic positive examples across the entire dataset, mixing nearest neighbors that later end up on opposite sides of a fold boundary. Line 9 then evaluates on resampled synthetic rows instead of the real imbalanced distribution. Fit resampling strictly inside each training fold (imblearn Pipeline) and always score validation on untouched original rows.',
		fixSnippet: [
			'from imblearn.pipeline import Pipeline',
			'pipe = Pipeline([("smote", SMOTE(random_state=42)), ("clf", RandomForestClassifier(n_estimators=200, random_state=42))])',
			'scores = cross_val_score(pipe, X, y, cv=cv, scoring="roc_auc")',
		].join('\n'),
		linkedPracticeHref: '/practices/rare-positive-rebalancing/',
		linkedPracticeLabel: 'Rebalance a rare positive class one measured move at a time',
	},
	{
		id: 'oof-blend-and-threshold-in-sample',
		title: 'Tuning weights and threshold on the same OOF',
		difficulty: 'Advanced',
		context:
			'Post-processing three OOF model arrays by searching both blend weights and F1 decision threshold before reporting final CV.',
		codeLines: [
			'best_score, best_cfg = -1.0, None',
			'for w1 in np.linspace(0, 1, 51):',
			'    for w2 in np.linspace(0, 1 - w1, 51):',
			'        w3 = 1.0 - w1 - w2',
			'        blend = w1 * oof_lgb + w2 * oof_cat + w3 * oof_nn',
			'        for thr in np.linspace(0.05, 0.95, 181):',
			'            score = f1_score(y_true, (blend >= thr).astype(int))',
			'            if score > best_score:',
			'                best_score, best_cfg = score, (w1, w2, w3, thr)',
			'print(f"Final verified CV F1: {best_score:.5f} with {best_cfg}")',
		],
		leakyLines: [7, 10],
		hint: 'How many combinations are tried against y_true, and is there any untouched split left to validate the winner?',
		explanation:
			'Over 230,000 weight-and-threshold combinations are evaluated directly against y_true on line 7, and line 10 reports the maximum in-sample score as "verified CV F1". Especially for noisy step metrics like F1 or rare positives, that maximum overfits the OOF noise by a wide margin. Optimize weights and thresholds inside an outer/nested fold split and report the out-of-fold score of the chosen post-processing procedure.',
		fixSnippet: [
			'nested_preds = np.zeros(len(y_true))',
			'for tr_idx, va_idx in outer_skf.split(oof_matrix, y_true):',
			'    w_opt, thr_opt = fit_weights_and_threshold(oof_matrix[tr_idx], y_true[tr_idx])',
			'    nested_preds[va_idx] = (oof_matrix[va_idx] @ w_opt >= thr_opt).astype(int)',
			'print("Nested OOF F1:", f1_score(y_true, nested_preds))',
		].join('\n'),
		linkedPracticeHref: '/practices/ensemble-from-oof/',
		linkedPracticeLabel: 'Ensemble only from aligned out-of-fold predictions',
	},
];

/**
 * Evaluates a user's selected 1-based line numbers against a drill's ground truth.
 */
export function evaluateDrillAnswer(drillId, selectedLines) {
	const drill = LEAKAGE_DRILLS.find((d) => d.id === drillId);
	if (!drill) {
		throw new Error(`Unknown drill id: ${drillId}`);
	}

	const maxLine = drill.codeLines.length;
	const selectedSet = new Set(
		(Array.isArray(selectedLines) ? selectedLines : [])
			.map((n) => Number(n))
			.filter((n) => Number.isInteger(n) && n >= 1 && n <= maxLine),
	);
	const leakySet = new Set(drill.leakyLines);

	const exactMatches = [...selectedSet].filter((n) => leakySet.has(n)).sort((a, b) => a - b);
	const missedLines = [...leakySet].filter((n) => !selectedSet.has(n)).sort((a, b) => a - b);
	const extraLines = [...selectedSet].filter((n) => !leakySet.has(n)).sort((a, b) => a - b);

	return {
		drillId: drill.id,
		correct: missedLines.length === 0 && extraLines.length === 0,
		exactMatches,
		missedLines,
		extraLines,
		leakyLines: [...drill.leakyLines].sort((a, b) => a - b),
		explanation: drill.explanation,
	};
}

// ---------------------------------------------------------------------------
// Tab 3: Metric & Post-Processing Simulator
// ---------------------------------------------------------------------------

/**
 * Deterministic imbalanced binary dataset (~25% positives, 60 samples)
 * for interactive threshold tuning.
 */
export function createSyntheticThresholdDataset() {
	const rng = createSeededRng(90210);
	const probs = [];
	const labels = [];

	for (let i = 0; i < 60; i += 1) {
		const isPos = i % 4 === 0;
		// Realistic imbalanced separation: positives center around ~0.52, negatives around ~0.22.
		const raw = isPos
			? 0.26 + rng() * 0.58 - (i % 16 === 0 ? 0.14 : 0)
			: 0.03 + rng() * 0.42 + (i % 10 === 0 ? 0.22 : 0);
		const p = Math.max(0.02, Math.min(0.98, Math.round(raw * 1000) / 1000));
		probs.push(p);
		labels.push(isPos ? 1 : 0);
	}

	return { probs, labels };
}

/**
 * Computes binary classification confusion counts and threshold metrics.
 */
export function evaluateThreshold(probs, labels, threshold = 0.5) {
	if (!Array.isArray(probs) || !Array.isArray(labels) || probs.length !== labels.length || probs.length === 0) {
		throw new Error('probs and labels must be non-empty arrays of equal length');
	}
	const thr = Math.max(0, Math.min(1, Number(threshold)));
	let tp = 0;
	let fp = 0;
	let tn = 0;
	let fn = 0;

	for (let i = 0; i < probs.length; i += 1) {
		const pred = probs[i] >= thr ? 1 : 0;
		const actual = labels[i] === 1 ? 1 : 0;
		if (pred === 1 && actual === 1) tp += 1;
		else if (pred === 1 && actual === 0) fp += 1;
		else if (pred === 0 && actual === 0) tn += 1;
		else fn += 1;
	}

	const n = probs.length;
	const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
	const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
	const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
	const accuracy = (tp + tn) / n;
	const mccDenom = Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn));
	const mcc = mccDenom > 0 ? (tp * tn - fp * fn) / mccDenom : 0;

	return {
		threshold: thr,
		tp,
		fp,
		tn,
		fn,
		predictedPositives: tp + fp,
		actualPositives: tp + fn,
		positiveRate: (tp + fp) / n,
		precision,
		recall,
		f1,
		accuracy,
		mcc,
	};
}

export function computeThresholdCurve(probs, labels, steps = 21) {
	const count = Math.max(3, Math.round(steps));
	const points = [];
	for (let i = 0; i < count; i += 1) {
		const threshold = i / (count - 1);
		points.push(evaluateThreshold(probs, labels, threshold));
	}
	return points;
}

/**
 * Deterministic binary dataset with well-calibrated samples plus 2 sharp
 * overconfident mistakes (including one literal 1.0 prediction) so LogLoss
 * clipping trade-offs are concrete.
 */
export function createSyntheticLogLossDataset() {
	const probs = [
		0.92, 0.87, 0.79, 0.72, 0.65, 0.58,
		0.11, 0.16, 0.22, 0.28, 0.34, 0.41,
		0.88, 0.81, 0.69, 0.14, 0.21, 0.29,
		0.95, 0.08, 0.62, 0.38,
		0.999, // sharp overconfident false positive (label = 0)
		1.0,   // literal 1.0 mistake (label = 0) -> infinite unclipped log loss
	];
	const labels = [
		1, 1, 1, 1, 1, 1,
		0, 0, 0, 0, 0, 0,
		1, 1, 1, 0, 0, 0,
		1, 0, 1, 0,
		0,
		0,
	];
	return { probs, labels };
}

export const LOGLOSS_EPS_EXPONENTS = [-15, -12, -9, -6, -4, -3, -2, -1.5, -1];

/**
 * Computes clipped binary LogLoss and highlights how much a single overconfident
 * error contributes relative to the baseline epsilon (1e-15).
 */
export function evaluateLogLossClipping(probs, labels, epsilon = 1e-15) {
	if (!Array.isArray(probs) || !Array.isArray(labels) || probs.length !== labels.length || probs.length === 0) {
		throw new Error('probs and labels must be non-empty arrays of equal length');
	}
	const eps = Math.max(1e-15, Math.min(0.49, Number(epsilon)));
	const baselineEps = 1e-15;

	let sumLoss = 0;
	let maxSampleLoss = 0;
	let baselineSum = 0;
	let rawHasInfinity = false;

	for (let i = 0; i < probs.length; i += 1) {
		const y = labels[i] === 1 ? 1 : 0;
		const rawP = probs[i];
		if ((y === 1 && rawP <= 0) || (y === 0 && rawP >= 1)) {
			rawHasInfinity = true;
		}
		const p = Math.max(eps, Math.min(1 - eps, rawP));
		const sampleLoss = -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
		sumLoss += sampleLoss;
		if (sampleLoss > maxSampleLoss) maxSampleLoss = sampleLoss;

		const bp = Math.max(baselineEps, Math.min(1 - baselineEps, rawP));
		baselineSum += -(y * Math.log(bp) + (1 - y) * Math.log(1 - bp));
	}

	const logLoss = sumLoss / probs.length;
	const baselineLoss = baselineSum / probs.length;
	const worstErrorShare = sumLoss > 0 ? maxSampleLoss / sumLoss : 0;

	return {
		epsilon: eps,
		logLoss,
		baselineLoss,
		deltaFromBaseline: logLoss - baselineLoss,
		maxSampleLoss,
		worstErrorShare,
		rawHasInfinity,
	};
}

/**
 * Computes average 1-based ranks for an array of numeric scores (ties get the
 * mean of their spanned rank positions).
 */
export function computeAverageRanks(values) {
	const n = values.length;
	const indexed = values.map((v, i) => ({ v: Number(v), i }));
	indexed.sort((a, b) => a.v - b.v);

	const ranks = new Array(n);
	let start = 0;
	while (start < n) {
		let end = start;
		while (end + 1 < n && indexed[end + 1].v === indexed[start].v) {
			end += 1;
		}
		const avgRank = (start + end) / 2 + 1;
		for (let k = start; k <= end; k += 1) {
			ranks[indexed[k].i] = avgRank;
		}
		start = end + 1;
	}
	return ranks;
}

/**
 * Exact tie-aware ROC-AUC using the Mann-Whitney U statistic.
 * Returns null if all labels belong to a single class.
 */
export function computeRocAuc(scores, labels) {
	if (!Array.isArray(scores) || !Array.isArray(labels) || scores.length !== labels.length || scores.length === 0) {
		throw new Error('scores and labels must be non-empty arrays of equal length');
	}
	let nPos = 0;
	let nNeg = 0;
	for (const y of labels) {
		if (y === 1) nPos += 1;
		else nNeg += 1;
	}
	if (nPos === 0 || nNeg === 0) return null;

	const ranks = computeAverageRanks(scores);
	let posRankSum = 0;
	for (let i = 0; i < labels.length; i += 1) {
		if (labels[i] === 1) posRankSum += ranks[i];
	}
	return (posRankSum - (nPos * (nPos + 1)) / 2) / (nPos * nNeg);
}

/**
 * Deterministic synthetic two-model ensemble dataset where Model A has strong,
 * sharp/overconfident probabilities (0.01–0.99) and Model B has complementary
 * ordering but compressed probabilities (0.41–0.59). Raw probability blending
 * lets Model A drown out Model B, whereas rank averaging restores both models'
 * influence and achieves higher ROC-AUC.
 */
export function createSyntheticBlendDataset() {
	// 20 positives (1) and 20 negatives (0), crafted so the two models catch
	// complementary subsets of positives and negatives.
	const labels = [
		1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
		1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
		0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
		0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
	];

	// Model A: wide, overconfident scale (0.01..0.99).
	// Gets most samples right, misses positives #16..#19 and assigns high scores
	// to negatives #20..#23.
	const predsA = [
		0.98, 0.96, 0.95, 0.93, 0.91, 0.89, 0.86, 0.84, 0.81, 0.78,
		0.75, 0.72, 0.68, 0.65, 0.61, 0.57, 0.19, 0.15, 0.12, 0.08,
		0.87, 0.83, 0.79, 0.74, 0.36, 0.33, 0.30, 0.27, 0.24, 0.21,
		0.18, 0.16, 0.14, 0.11, 0.09, 0.07, 0.05, 0.04, 0.02, 0.01,
	];

	// Model B: compressed scale (0.41..0.59), complementary ranking signal.
	// Correctly rescues positives #16..#19 and correctly suppresses negatives #20..#23,
	// while making a few different mistakes (#10..#13 low, #30..#33 high).
	const predsB = [
		0.59, 0.585, 0.58, 0.575, 0.57, 0.565, 0.56, 0.555, 0.55, 0.545,
		0.435, 0.43, 0.425, 0.42, 0.535, 0.53, 0.582, 0.578, 0.572, 0.568,
		0.418, 0.422, 0.426, 0.432, 0.465, 0.46, 0.455, 0.45, 0.445, 0.44,
		0.548, 0.542, 0.538, 0.532, 0.415, 0.414, 0.413, 0.412, 0.411, 0.41,
	];

	return {
		predsA,
		predsB,
		labels,
		modelALabel: 'Model A (wide scale 0.01–0.99)',
		modelBLabel: 'Model B (compressed scale 0.41–0.59)',
	};
}

/**
 * Compares raw probability blending vs percentile rank averaging at weightA.
 */
export function evaluateBlendVsRank(predsA, predsB, labels, weightA = 0.5) {
	if (
		!Array.isArray(predsA) ||
		!Array.isArray(predsB) ||
		!Array.isArray(labels) ||
		predsA.length !== predsB.length ||
		predsA.length !== labels.length ||
		predsA.length === 0
	) {
		throw new Error('predsA, predsB, and labels must be non-empty arrays of equal length');
	}
	const wA = Math.max(0, Math.min(1, Number(weightA)));
	const wB = 1 - wA;
	const n = predsA.length;

	const probBlend = predsA.map((a, i) => wA * a + wB * predsB[i]);

	const ranksA = computeAverageRanks(predsA).map((r) => r / n);
	const ranksB = computeAverageRanks(predsB).map((r) => r / n);
	const rankBlend = ranksA.map((ra, i) => wA * ra + wB * ranksB[i]);

	const aucA = computeRocAuc(predsA, labels);
	const aucB = computeRocAuc(predsB, labels);
	const probBlendAuc = computeRocAuc(probBlend, labels);
	const rankBlendAuc = computeRocAuc(rankBlend, labels);
	const deltaAuc =
		probBlendAuc !== null && rankBlendAuc !== null ? rankBlendAuc - probBlendAuc : null;

	let winner = 'tie';
	if (deltaAuc !== null) {
		if (deltaAuc > 1e-9) winner = 'rank';
		else if (deltaAuc < -1e-9) winner = 'prob';
	}

	return {
		weightA: wA,
		weightB: wB,
		aucA,
		aucB,
		probBlendAuc,
		rankBlendAuc,
		deltaAuc,
		winner,
	};
}

export function computeBlendCurve(predsA, predsB, labels, steps = 21) {
	const count = Math.max(3, Math.round(steps));
	const points = [];
	for (let i = 0; i < count; i += 1) {
		const weightA = i / (count - 1);
		points.push(evaluateBlendVsRank(predsA, predsB, labels, weightA));
	}
	return points;
}
