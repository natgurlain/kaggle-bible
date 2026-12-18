/**
 * Deterministic, zero-dependency competition advisor engine.
 *
 * Used identically by:
 *   - Astro SSR + browser interactivity in `src/pages/advisor.astro`
 *   - Node unit tests in `scripts/advisor-engine.test.mjs`
 *
 * Design invariants:
 *   1. Evidence-grounded heuristic — never claims to be an ML oracle.
 *   2. Pure and deterministic — identical inputs + guide dataset always yield
 *      identical outputs in identical order.
 *   3. Hardware scoping invariant — compute-budget matching and summaries use
 *      ONLY solution resources where `scope` is `'training'` or
 *      `'full-pipeline'`. `'inference'`-only or `'unknown'`-scope resources
 *      never satisfy a training compute budget and are surfaced separately.
 *   4. Only routes that already exist on `main` are linked (`/competitions/<slug>/`,
 *      `/practices/<slug>/`, `/guides/<slug>/`).
 */

/** @typedef {'tabular' | 'vision' | 'nlp' | 'audio' | 'time-series' | 'graph-or-other'} AdvisorModality */
/** @typedef {'iid' | 'grouped-entities' | 'temporal' | 'spatial' | 'noisy-weak-labels' | 'text-pairs-or-llm' | 'severe-imbalance' | 'unseen-test-classes'} AdvisorDataQuirk */
/** @typedef {'roc-auc' | 'logloss' | 'regression-error' | 'f1-threshold' | 'ranking-retrieval' | 'segmentation-detection' | 'forecasting' | 'financial-sharpe' | 'simulation-elo'} AdvisorMetricFamily */
/** @typedef {'cpu-only' | 'single-gpu' | 'multi-gpu' | 'any'} AdvisorComputeBudget */
/** @typedef {'weekend-sprint' | '2-4-weeks' | 'full-competition'} AdvisorTimeline */

/**
 * @typedef {object} AdvisorInputs
 * @property {AdvisorModality} modality
 * @property {AdvisorDataQuirk} data_quirk
 * @property {AdvisorMetricFamily} metric_family
 * @property {AdvisorComputeBudget} compute_budget
 * @property {AdvisorTimeline} timeline
 */

/**
 * @typedef {object} AdvisorSolutionResource
 * @property {string} id
 * @property {string} [label]
 * @property {string} [team]
 * @property {string} scope
 * @property {string} hardware_class
 * @property {string} [basis]
 */

/**
 * @typedef {object} AdvisorGuideRecord
 * @property {string} id
 * @property {string} slug
 * @property {string} title
 * @property {string} [short_summary]
 * @property {string} [url]
 * @property {number} [level]
 * @property {string | null} [reviewed_at]
 * @property {string[]} [modalities]
 * @property {string[]} [tasks]
 * @property {string[]} [characteristics]
 * @property {string[]} [metrics]
 * @property {string[]} [validation_strategies]
 * @property {string[]} [techniques]
 * @property {string[]} [practice_ids]
 * @property {AdvisorSolutionResource[]} [solutions]
 */

/**
 * @typedef {object} AdvisorPracticeRecord
 * @property {string} id
 * @property {string} slug
 * @property {string} title
 * @property {string} [url]
 * @property {string} [topic]
 */

/**
 * @typedef {object} ScopedHardwareSummary
 * @property {string[]} trainingHardware
 * @property {string[]} inferenceOnlyHardware
 * @property {boolean} hasUnknownTraining
 * @property {AdvisorSolutionResource[]} trainingResources
 * @property {AdvisorSolutionResource[]} matchedResources
 * @property {boolean | null} matchesBudget
 * @property {'exact' | 'within-budget' | 'exceeds-budget' | 'not-reported' | 'any'} budgetFit
 * @property {string} summary
 */

export const TRAINING_SCOPES = Object.freeze(new Set(['training', 'full-pipeline']));

const HARDWARE_ORDER = Object.freeze({
	'cpu-only': 0,
	'single-gpu': 1,
	'multi-gpu': 2,
	tpu: 3,
	unknown: 4,
});

const HARDWARE_LABELS = Object.freeze({
	'cpu-only': 'CPU only',
	'single-gpu': 'Single GPU',
	'multi-gpu': 'Multi-GPU',
	tpu: 'TPU',
	unknown: 'Unknown',
});

export const MODALITY_OPTIONS = Object.freeze([
	{ id: 'tabular', label: 'Tabular', description: 'Structured rows, columns, and engineered aggregations' },
	{ id: 'vision', label: 'Vision (image)', description: 'Classification, detection, segmentation, or retrieval on images' },
	{ id: 'nlp', label: 'NLP / LLM', description: 'Text classification, QA, preference pairs, translation, or extraction' },
	{ id: 'audio', label: 'Audio', description: 'Spectrograms, bioacoustics, soundscapes, and event detection' },
	{ id: 'time-series', label: 'Time series', description: 'Ordered observations, panel forecasting, or market signals' },
	{ id: 'graph-or-other', label: 'Simulation / other', description: 'RL/game environments, multimodal bundles, or graph/custom setups' },
]);

export const DATA_QUIRK_OPTIONS = Object.freeze([
	{ id: 'iid', label: 'i.i.d. rows', description: 'Independent samples with no known entity or time grouping' },
	{ id: 'grouped-entities', label: 'Grouped entities', description: 'Repeated users, patients, sites, prompts, or queries' },
	{ id: 'temporal', label: 'Temporal order', description: 'Future target values must be predicted from earlier windows' },
	{ id: 'spatial', label: 'Spatial / masks', description: 'Dense pixel masks, bounding boxes, or field-of-view overlap' },
	{ id: 'noisy-weak-labels', label: 'Noisy / weak labels', description: 'Clip-level, sparse, focal-vs-soundscape, or annotation noise' },
	{ id: 'text-pairs-or-llm', label: 'Text pairs / LLM', description: 'Prompt-response pairs, preference labels, or synthetic teacher data' },
	{ id: 'severe-imbalance', label: 'Severe imbalance', description: 'Rare positives or heavy long-tail class frequencies' },
	{ id: 'unseen-test-classes', label: 'Unseen test classes', description: 'Open-set IDs, new individuals, or novel entities at test time' },
]);

export const METRIC_FAMILY_OPTIONS = Object.freeze([
	{ id: 'roc-auc', label: 'ROC AUC / Gini', description: 'Ranking-based binary/multilabel probability metrics' },
	{ id: 'logloss', label: 'Log loss / Brier', description: 'Proper scoring rules that penalize miscalibrated probabilities' },
	{ id: 'regression-error', label: 'RMSE / RMSLE / MAE', description: 'Continuous numeric error with optional log scaling' },
	{ id: 'f1-threshold', label: 'F1 / F-max / accuracy', description: 'Hard-threshold or discrete classification metrics' },
	{ id: 'ranking-retrieval', label: 'MAP@K / WLRLAP', description: 'Top-K candidate ranking and open-set retrieval metrics' },
	{ id: 'segmentation-detection', label: 'Dice / IoU / mAP', description: 'Pixel overlap and bounding-box localization metrics' },
	{ id: 'forecasting', label: 'WRMSSE / SMAPE', description: 'Scale-normalized or hierarchical time-series error' },
	{ id: 'financial-sharpe', label: 'Sharpe / return', description: 'Risk-adjusted sequential exposure or portfolio metric' },
	{ id: 'simulation-elo', label: 'Environment / Elo', description: 'Episode reward, win rate, or interactive arena score' },
]);

export const COMPUTE_BUDGET_OPTIONS = Object.freeze([
	{ id: 'cpu-only', label: 'CPU only', description: 'Laptop or Kaggle CPU runtime (no accelerator)' },
	{ id: 'single-gpu', label: 'Single GPU', description: 'One T4 / L4 / P100 / consumer GPU' },
	{ id: 'multi-gpu', label: 'Multi-GPU / TPU', description: 'Multiple GPUs, A100/H100 node, or TPU pod' },
	{ id: 'any', label: 'Any / flexible', description: 'Show closest evidence regardless of training hardware' },
]);

export const TIMELINE_OPTIONS = Object.freeze([
	{ id: 'weekend-sprint', label: 'Weekend sprint', description: '2–3 days: lock CV, ship one solid baseline, verify submission' },
	{ id: '2-4-weeks', label: '2–4 weeks', description: 'Focused iteration: feature families, 2 model families, OOF blend' },
	{ id: 'full-competition', label: 'Full competition', description: '2–3 months: diverse backbones, distillation/PL, final selection' },
]);

export const DEFAULT_ADVISOR_INPUTS = Object.freeze({
	modality: 'tabular',
	data_quirk: 'grouped-entities',
	metric_family: 'roc-auc',
	compute_budget: 'single-gpu',
	timeline: '2-4-weeks',
});

const VALID_MODALITIES = new Set(MODALITY_OPTIONS.map((item) => item.id));
const VALID_QUIRKS = new Set(DATA_QUIRK_OPTIONS.map((item) => item.id));
const VALID_METRICS = new Set(METRIC_FAMILY_OPTIONS.map((item) => item.id));
const VALID_COMPUTES = new Set(COMPUTE_BUDGET_OPTIONS.map((item) => item.id));
const VALID_TIMELINES = new Set(TIMELINE_OPTIONS.map((item) => item.id));

const MODALITY_LABELS = Object.fromEntries(MODALITY_OPTIONS.map((item) => [item.id, item.label]));
const QUIRK_LABELS = Object.fromEntries(DATA_QUIRK_OPTIONS.map((item) => [item.id, item.label]));
const METRIC_LABELS = Object.fromEntries(METRIC_FAMILY_OPTIONS.map((item) => [item.id, item.label]));
const COMPUTE_LABELS = Object.fromEntries(COMPUTE_BUDGET_OPTIONS.map((item) => [item.id, item.label]));
const TIMELINE_LABELS = Object.fromEntries(TIMELINE_OPTIONS.map((item) => [item.id, item.label]));

const ALL_SYNTHESES = Object.freeze({
	'when-public-lb-lies': {
		slug: 'when-public-lb-lies',
		title: 'When the public leaderboard lies',
		href: '/guides/when-public-lb-lies/',
		description: 'Five structural failure modes where public LB feedback broke or inverted.',
	},
	'open-set-retrieval': {
		slug: 'open-set-retrieval',
		title: 'Open-set retrieval and two-stage ranking',
		href: '/guides/open-set-retrieval/',
		description: 'Why candidate recall, pseudo-labeling, and open-set thresholds outweigh backbones.',
	},
	'weak-label-audio': {
		slug: 'weak-label-audio',
		title: 'Weak-label audio and soundscape shift',
		href: '/guides/weak-label-audio/',
		description: 'Handling focal-to-soundscape shift, sparse labels, calibration, and audio teachers.',
	},
	'llm-era-kaggle': {
		slug: 'llm-era-kaggle',
		title: 'LLM-era Kaggle patterns',
		href: '/guides/llm-era-kaggle/',
		description: 'Synthetic data, distillation, LoRA adapters, and hidden offline compute vs inference limits.',
	},
});

/**
 * Fallback titles/URLs for published practices when a caller passes only IDs or omits `practices`.
 * Matches `src/content/practices/*.md`.
 */
const KNOWN_PRACTICE_INDEX = Object.freeze({
	'practice-compute-planning': {
		id: 'practice-compute-planning',
		slug: 'compute-resource-planning',
		title: 'Plan compute from measured pilot runs',
		url: '/practices/compute-resource-planning/',
	},
	'practice-experiment-receipts': {
		id: 'practice-experiment-receipts',
		slug: 'experiment-receipts',
		title: 'Keep a receipt with every validation score',
		url: '/practices/experiment-receipts/',
	},
	'practice-feature-families': {
		id: 'practice-feature-families',
		slug: 'feature-family-ablation',
		title: 'Add one feature family at a time on frozen folds',
		url: '/practices/feature-family-ablation/',
	},
	'practice-fold-scheme-comparability': {
		id: 'practice-fold-scheme-comparability',
		slug: 'fold-scheme-comparability',
		title: 'Compare solution scores only within a shared evaluation basis',
		url: '/practices/fold-scheme-comparability/',
	},
	'practice-identity-column-audit': {
		id: 'practice-identity-column-audit',
		slug: 'identity-column-audit',
		title: 'Audit identity columns before using them as model features',
		url: '/practices/identity-column-audit/',
	},
	'practice-leakage-boundaries': {
		id: 'practice-leakage-boundaries',
		slug: 'leakage-fit-boundaries',
		title: 'Fit data-dependent steps inside the validation boundary',
		url: '/practices/leakage-fit-boundaries/',
	},
	'practice-metric-difference-anchoring': {
		id: 'practice-metric-difference-anchoring',
		slug: 'metric-difference-anchoring',
		title: 'Anchor metric differences to locally computed baselines and noise',
		url: '/practices/metric-difference-anchoring/',
	},
	'practice-model-comparison': {
		id: 'practice-model-comparison',
		slug: 'model-comparison',
		title: 'Compare models on one frozen split, metric and budget',
		url: '/practices/model-comparison/',
	},
	'practice-oof-ensembling': {
		id: 'practice-oof-ensembling',
		slug: 'ensemble-from-oof',
		title: 'Ensemble only from aligned out-of-fold predictions',
		url: '/practices/ensemble-from-oof/',
	},
	'practice-rare-positive-rebalancing': {
		id: 'practice-rare-positive-rebalancing',
		slug: 'rare-positive-rebalancing',
		title: 'Rebalance a rare positive class one measured move at a time',
		url: '/practices/rare-positive-rebalancing/',
	},
	'practice-sparse-label-metric-alignment': {
		id: 'practice-sparse-label-metric-alignment',
		slug: 'sparse-label-metric-alignment',
		title: 'Select by a statable metric when weak or sparse labels break local validation',
		url: '/practices/sparse-label-metric-alignment/',
	},
	'practice-submission-checks': {
		id: 'practice-submission-checks',
		slug: 'submission-checks',
		title: 'Validate the file and choose finals from local evidence',
		url: '/practices/submission-checks/',
	},
	'practice-validation-checks': {
		id: 'practice-validation-checks',
		slug: 'validation-checks',
		title: 'Match validation to the prediction boundary',
		url: '/practices/validation-checks/',
	},
});

const labelFor = (map, value) => map[value] ?? String(value ?? '');

/**
 * Normalize raw advisor inputs, replacing unknown values with deterministic defaults.
 * @param {Partial<AdvisorInputs> | null | undefined} raw
 * @returns {AdvisorInputs}
 */
export function normalizeAdvisorInputs(raw = {}) {
	const source = raw && typeof raw === 'object' ? raw : {};
	return {
		modality: VALID_MODALITIES.has(source.modality) ? source.modality : DEFAULT_ADVISOR_INPUTS.modality,
		data_quirk: VALID_QUIRKS.has(source.data_quirk) ? source.data_quirk : DEFAULT_ADVISOR_INPUTS.data_quirk,
		metric_family: VALID_METRICS.has(source.metric_family) ? source.metric_family : DEFAULT_ADVISOR_INPUTS.metric_family,
		compute_budget: VALID_COMPUTES.has(source.compute_budget) ? source.compute_budget : DEFAULT_ADVISOR_INPUTS.compute_budget,
		timeline: VALID_TIMELINES.has(source.timeline) ? source.timeline : DEFAULT_ADVISOR_INPUTS.timeline,
	};
}

/**
 * Parse URL query string into normalized advisor inputs.
 * @param {string} search
 * @returns {AdvisorInputs}
 */
export function readAdvisorParams(search = '') {
	const params = new URLSearchParams(search);
	return normalizeAdvisorInputs({
		modality: params.get('modality') ?? undefined,
		data_quirk: params.get('quirk') ?? params.get('data_quirk') ?? undefined,
		metric_family: params.get('metric') ?? params.get('metric_family') ?? undefined,
		compute_budget: params.get('compute') ?? params.get('compute_budget') ?? undefined,
		timeline: params.get('timeline') ?? undefined,
	});
}

/**
 * Serialize advisor inputs into a clean query string (always explicit for shareable links).
 * @param {Partial<AdvisorInputs>} inputs
 * @returns {string}
 */
export function serializeAdvisorParams(inputs) {
	const normalized = normalizeAdvisorInputs(inputs);
	const params = new URLSearchParams();
	params.set('modality', normalized.modality);
	params.set('quirk', normalized.data_quirk);
	params.set('metric', normalized.metric_family);
	params.set('compute', normalized.compute_budget);
	params.set('timeline', normalized.timeline);
	return params.toString();
}

/**
 * Return strictly training/full-pipeline resources for a guide.
 * Inference-only and unknown-scope resources are excluded so compute budgets
 * are never falsely satisfied by cheap inference notebooks.
 *
 * @param {AdvisorSolutionResource[] | undefined} solutions
 * @returns {AdvisorSolutionResource[]}
 */
export function getScopedTrainingHardware(solutions) {
	if (!Array.isArray(solutions)) return [];
	return solutions.filter(
		(resource) =>
			resource &&
			TRAINING_SCOPES.has(resource.scope) &&
			typeof resource.hardware_class === 'string' &&
			resource.hardware_class.length > 0 &&
			resource.hardware_class !== 'unknown',
	);
}

/**
 * Check whether a single scoped hardware class fits within the user's compute budget.
 * @param {string} hardwareClass
 * @param {AdvisorComputeBudget} budget
 * @returns {'exact' | 'within-budget' | 'exceeds-budget' | 'any'}
 */
function classifyHardwareFit(hardwareClass, budget) {
	if (budget === 'any') return 'any';
	if (budget === 'cpu-only') {
		return hardwareClass === 'cpu-only' ? 'exact' : 'exceeds-budget';
	}
	if (budget === 'single-gpu') {
		if (hardwareClass === 'single-gpu') return 'exact';
		if (hardwareClass === 'cpu-only') return 'within-budget';
		return 'exceeds-budget';
	}
	if (budget === 'multi-gpu') {
		if (hardwareClass === 'multi-gpu' || hardwareClass === 'tpu') return 'exact';
		if (hardwareClass === 'cpu-only' || hardwareClass === 'single-gpu') return 'within-budget';
		return 'exceeds-budget';
	}
	return 'any';
}

/**
 * Summarize a guide's hardware strictly respecting resource `scope`.
 * Inference-only resources are reported separately and never count toward budget matching.
 *
 * @param {AdvisorSolutionResource[] | undefined} solutions
 * @param {AdvisorComputeBudget} [budget='any']
 * @returns {ScopedHardwareSummary}
 */
export function summarizeGuideHardware(solutions, budget = 'any') {
	const list = Array.isArray(solutions) ? solutions : [];
	const trainingResources = getScopedTrainingHardware(list);
	const trainingHardware = [...new Set(trainingResources.map((r) => r.hardware_class))].sort(
		(a, b) => (HARDWARE_ORDER[a] ?? 99) - (HARDWARE_ORDER[b] ?? 99),
	);
	const trainingSet = new Set(trainingHardware);

	const inferenceOnlyHardware = [
		...new Set(
			list
				.filter(
					(r) =>
						r &&
						r.scope === 'inference' &&
						typeof r.hardware_class === 'string' &&
						r.hardware_class.length > 0 &&
						r.hardware_class !== 'unknown' &&
						!trainingSet.has(r.hardware_class),
				)
				.map((r) => r.hardware_class),
		),
	].sort((a, b) => (HARDWARE_ORDER[a] ?? 99) - (HARDWARE_ORDER[b] ?? 99));

	const hasUnknownTraining =
		list.length === 0 ||
		list.some((r) => r && TRAINING_SCOPES.has(r.scope) && (!r.hardware_class || r.hardware_class === 'unknown'));

	const exactMatches = [];
	const withinMatches = [];
	for (const resource of trainingResources) {
		const fit = classifyHardwareFit(resource.hardware_class, budget);
		if (fit === 'exact') exactMatches.push(resource);
		else if (fit === 'within-budget') withinMatches.push(resource);
	}

	let budgetFit;
	let matchesBudget;
	let matchedResources;
	if (budget === 'any') {
		budgetFit = 'any';
		matchesBudget = null;
		matchedResources = trainingResources;
	} else if (exactMatches.length > 0) {
		budgetFit = 'exact';
		matchesBudget = true;
		matchedResources = exactMatches;
	} else if (withinMatches.length > 0) {
		budgetFit = 'within-budget';
		matchesBudget = true;
		matchedResources = withinMatches;
	} else if (trainingResources.length === 0) {
		budgetFit = 'not-reported';
		matchesBudget = null;
		matchedResources = [];
	} else {
		budgetFit = 'exceeds-budget';
		matchesBudget = false;
		matchedResources = [];
	}

	const trainingPart =
		trainingHardware.length > 0
			? `Training: ${trainingHardware.map((hw) => HARDWARE_LABELS[hw] ?? hw).join(' · ')}`
			: 'Training: not reported';
	const inferencePart =
		inferenceOnlyHardware.length > 0
			? ` (inference-only: ${inferenceOnlyHardware.map((hw) => HARDWARE_LABELS[hw] ?? hw).join(' · ')})`
			: '';

	return {
		trainingHardware,
		inferenceOnlyHardware,
		hasUnknownTraining,
		trainingResources,
		matchedResources,
		matchesBudget,
		budgetFit,
		summary: `${trainingPart}${inferencePart}`,
	};
}

/**
 * Determine the recommended validation split strategy from inputs.
 * @param {AdvisorInputs} inputs
 */
export function recommendValidationSplit(inputs) {
	const { modality, data_quirk: quirk, metric_family: metric } = inputs;

	if (metric === 'simulation-elo') {
		return {
			id: 'custom-episode-holdout',
			name: 'Frozen-opponent episode / seed holdout',
			splitter: 'GroupKFold',
			splitterNote: 'Evaluate every checkpoint against a frozen opponent pool and disjoint random seeds (group by opponent/scenario ID).',
			groupingRule: 'Hold out full episodes and seed clusters — never score only self-play training rollouts.',
			rationale: 'Interactive simulation scores swing wildly with opponent drift and stochastic spawns; only a frozen benchmark pool separates real policy gains from noise.',
		};
	}

	if (metric === 'financial-sharpe' || (modality === 'time-series' && quirk === 'temporal') || quirk === 'temporal' || metric === 'forecasting') {
		const isFinance = metric === 'financial-sharpe';
		const isGrouped = modality === 'time-series' || quirk === 'grouped-entities';
		return {
			id: isFinance ? 'purged-walk-forward' : 'rolling-origin',
			name: isFinance ? 'Purged walk-forward split with embargo' : 'Rolling-origin temporal holdout',
			splitter: 'TimeSeriesSplit',
			splitterNote: isFinance
				? 'Use TimeSeriesSplit with gap >= forecast_horizon so overlapping return windows never leak across the cutoff.'
				: 'Use TimeSeriesSplit (or expanding-window date cutoffs) with gap matching the prediction horizon.',
			groupingRule: isGrouped
				? 'Cut strictly by timestamp across ALL entities together so contemporaneous shocks never appear in both train and val.'
				: 'Enforce strict past-to-future ordering with an explicit embargo gap equal to the target window.',
			rationale: isFinance
				? 'Financial targets have regime shifts and overlapping labels; random folds leak future volatility and inflate Sharpe by orders of magnitude.'
				: 'Random K-fold leaks future trends and seasonal states backward into training, masking distribution shift that breaks private LB forecasts.',
		};
	}

	if (quirk === 'unseen-test-classes') {
		return {
			id: 'open-set-group-kfold',
			name: 'Open-set GroupKFold (with unseen-class holdout)',
			splitter: 'GroupKFold',
			splitterNote: 'Group by identity/entity so held-out folds mimic unseen test classes, plus track a separate closed-set vs new-class threshold split.',
			groupingRule: 'Hold out entire rare/singleton identities (or query groups) to calibrate your open-set cutoff honestly.',
			rationale: 'A closed-set stratified split never forces your retriever to reject an unseen class, which is where top open-set retrieval solutions win or lose.',
		};
	}

	if (quirk === 'noisy-weak-labels' && modality === 'audio') {
		return {
			id: 'site-grouped-soundscape-cv',
			name: 'Recording/site-grouped CV + soundscape proxy',
			splitter: 'StratifiedGroupKFold',
			splitterNote: 'Group focal clips by recordist/recording ID (or site) via StratifiedGroupKFold, and reserve labeled soundscapes as an uncontaminated shift check.',
			groupingRule: 'Never split overlapping windows or slices from the same recording across folds.',
			rationale: 'Audio slices from the same recording share microphone EQ and background noise; grouping prevents memorization and highlights focal-to-soundscape shift.',
		};
	}

	if (quirk === 'grouped-entities' || quirk === 'text-pairs-or-llm') {
		const useStratified = metric === 'roc-auc' || metric === 'logloss' || metric === 'f1-threshold' || quirk === 'severe-imbalance';
		const groupExample =
			quirk === 'text-pairs-or-llm'
				? 'Group by prompt, question, passage, or source document ID so symmetric pairs and paraphrases stay together.'
				: 'Group by entity ID (patient, user, store, site, series, or image source).';
		return {
			id: useStratified ? 'stratified-group-kfold' : 'group-kfold',
			name: useStratified ? 'StratifiedGroupKFold (5 folds)' : 'GroupKFold (5 folds)',
			splitter: useStratified ? 'StratifiedGroupKFold' : 'GroupKFold',
			splitterNote: useStratified
				? 'Keep every entity strictly inside one fold while balancing target proportions across folds.'
				: 'Keep every entity strictly inside one fold; add target-bin stratification only if group sizes are balanced.',
			groupingRule: groupExample,
			rationale:
				quirk === 'text-pairs-or-llm'
					? 'Shared prompts or swapped A/B pairs leak topic shortcuts and inflate LLM validation far above unseen test prompts.'
					: 'Shared entities let models memorize ID-level priors that vanish when test rows belong to unseen entities.',
		};
	}

	if (quirk === 'spatial' || metric === 'segmentation-detection') {
		return {
			id: 'spatial-group-stratified',
			name: 'StratifiedGroupKFold by capture / patient / domain',
			splitter: 'StratifiedGroupKFold',
			splitterNote: 'Group overlapping tiles, slices, or scenes from the same image/scan/site; stratify on positive mask presence or binned object count.',
			groupingRule: 'Group by parent scan, video, or capture session — and audit near-duplicate frames before splitting.',
			rationale: 'Adjacent slices and cropped tiles share near-identical pixels; splitting them randomly measures memorization rather than localization generalization.',
		};
	}

	if (metric === 'roc-auc' || metric === 'logloss' || metric === 'f1-threshold' || quirk === 'severe-imbalance') {
		return {
			id: 'stratified-kfold',
			name: 'StratifiedKFold (5 folds, fixed seed)',
			splitter: 'StratifiedKFold',
			splitterNote: 'Use shuffle=True with a fixed random_state; for tiny or imbalanced datasets, upgrade to RepeatedStratifiedKFold.',
			groupingRule: 'Freeze the exact fold assignment file and reuse it across every feature, model, and post-processing ablation.',
			rationale: 'Preserving class prevalence per fold stabilizes AUC/log-loss/F1 variance, especially when positive events are sparse.',
		};
	}

	if (metric === 'ranking-retrieval') {
		return {
			id: 'query-group-kfold',
			name: 'Query-grouped K-fold (GroupKFold)',
			splitter: 'GroupKFold',
			splitterNote: 'Partition by query/user ID so candidate recall and reranking are always scored on complete candidate lists.',
			groupingRule: 'Keep all candidate items for a given query together inside the same fold.',
			rationale: 'MAP@K and retrieval metrics evaluate ordered lists per query; breaking a query across folds silently invalidates candidate recall and cutoff tuning.',
		};
	}

	return {
		id: 'kfold-binned',
		name: 'KFold (5 folds, fixed seed — target-binned optional)',
		splitter: 'KFold',
		splitterNote: 'Use shuffle=True with a fixed random_state; for skewed continuous targets, stratify on quantile bins.',
		groupingRule: 'Verify no hidden entity ID, duplicate row, or timestamp exists before settling on random KFold.',
		rationale: 'With genuinely i.i.d. numeric targets and no repeated entities, a frozen 5-fold split provides unbiased variance estimates for fast iteration.',
	};
}

/**
 * Return top 3 specific leakage traps tailored to modality + data quirk + metric.
 * @param {AdvisorInputs} inputs
 * @returns {Array<{ title: string, why: string, guard: string }>}
 */
export function selectLeakageTraps(inputs) {
	const { modality, data_quirk: quirk, metric_family: metric } = inputs;
	const traps = [];
	const pushUnique = (trap) => {
		if (!traps.some((existing) => existing.title === trap.title)) {
			traps.push(trap);
		}
	};

	// Quirk-first high-severity traps
	if (quirk === 'temporal' || modality === 'time-series' || metric === 'forecasting' || metric === 'financial-sharpe') {
		pushUnique({
			title: 'Future-window target or rolling feature leakage',
			why: 'Computing rolling stats, lags, scalers, or global normalizations across the full series injects future levels and variance into past rows.',
			guard: 'Shift every target-derived lag by at least the forecast horizon and fit scalers strictly on dates <= fold cutoff.',
		});
		pushUnique({
			title: 'Overlapping label horizons across the split boundary',
			why: 'Multi-step targets spanning past the train cutoff let training rows partially encode validation outcomes.',
			guard: 'Enforce an embargo gap >= target horizon between train end and validation start.',
		});
	}

	if (quirk === 'grouped-entities') {
		pushUnique({
			title: 'Same entity split across train and validation',
			why: 'Patients, users, stores, or sites appearing in both folds let models memorize entity baselines instead of generalizing.',
			guard: 'Assert zero group-ID intersection between train and validation indices for every fold.',
		});
	}

	if (quirk === 'text-pairs-or-llm') {
		pushUnique({
			title: 'Prompt/pair leakage and uncounted teacher exposure',
			why: 'Splitting A/B response pairs or paraphrases across folds inflates CV, and distilling from a teacher trained on val rows contaminates OOF.',
			guard: 'Group splits by source prompt/document ID and track whether any synthetic or teacher label ever saw validation items.',
		});
	}

	if (quirk === 'noisy-weak-labels') {
		pushUnique({
			title: 'Validating weak labels against clean-domain metrics',
			why: 'Optimizing thresholds or pseudo-labeling iterations on focal/weak clips can improve local CV while degrading real hidden test soundscapes.',
			guard: 'Track a separate domain-shift proxy metric and cap pseudo-label rounds on held-out folds.',
		});
	}

	if (quirk === 'unseen-test-classes') {
		pushUnique({
			title: 'Closed-set leakage in embedding / kNN retrieval',
			why: 'Fitting PCA, whitening, ArcFace margins, or nearest-neighbor indices across train+val lets validation classes leak into the gallery geometry.',
			guard: 'Rebuild candidate indices and open-set similarity thresholds strictly inside each fold without val-class targets.',
		});
	}

	if (quirk === 'spatial' || metric === 'segmentation-detection') {
		pushUnique({
			title: 'Near-duplicate tiles, slices, or augmented copies in val',
			why: 'Overlapping crops, adjacent 3D slices, or pre-split augmentations give unrealistically high Dice/mAP.',
			guard: 'Deduplicate/group by parent scan or capture session BEFORE generating crops or offline augmentations.',
		});
	}

	if (quirk === 'severe-imbalance') {
		pushUnique({
			title: 'Resampling or oversampling before splitting folds',
			why: 'Duplicating minority positives before CV puts identical positives in both train and validation, blowing up AUC/F1.',
			guard: 'Apply oversampling, class weights, or focal-loss tuning strictly inside each training fold.',
		});
	}

	// Modality-specific traps
	if (modality === 'tabular') {
		pushUnique({
			title: 'Global target encoding or imputation outside the fold',
			why: 'Fitting target encoders, imputers, or high-cardinality group aggregations on full train leaks validation targets.',
			guard: 'Use out-of-fold / inside-fold encoding pipelines fitted only on train_idx.',
		});
		pushUnique({
			title: 'ID-column and row-order shortcuts',
			why: 'Monotonic IDs, timestamps disguised as hashes, or file ordering correlate with splits in historical data but break on private test.',
			guard: 'Run an adversarial validation check and drop raw identifiers unless proven valid at prediction time.',
		});
	} else if (modality === 'nlp') {
		pushUnique({
			title: 'TF-IDF / tokenizer / near-duplicate text leakage',
			why: 'Fitting vectorizers on train+val or keeping near-duplicate documents across folds inflates sparse and transformer CV alike.',
			guard: 'Fit vectorizers inside each fold and cluster near-duplicate texts before assigning fold IDs.',
		});
	} else if (modality === 'vision') {
		pushUnique({
			title: 'External dataset overlap and label-free test tuning',
			why: 'External images or pseudo-labels that duplicate validation items inflate scores and mask overfitting to augmentations.',
			guard: 'Perceptual-hash deduplicate external data against validation folds and freeze augmentations on val.',
		});
	} else if (modality === 'audio') {
		pushUnique({
			title: 'Same-recording clip leakage and spectrogram normalization',
			why: 'Multiple clips from one recording share ambient noise signatures, making random splits memorize background acoustics.',
			guard: 'Group by recording/site ID and normalize spectrograms per clip or using training-fold statistics only.',
		});
	} else if (modality === 'graph-or-other') {
		pushUnique({
			title: 'Transductive graph / simulator checkpoint drift',
			why: 'Evaluating policies against training opponents or propagating graph features from val labels creates illusory gains.',
			guard: 'Keep evaluation pools frozen and compute label-dependent neighborhood features strictly from train nodes.',
		});
	}

	// Metric-specific traps
	if (metric === 'f1-threshold') {
		pushUnique({
			title: 'Overfitting decision thresholds on full or small folds',
			why: 'Grid-searching an exact cutoff on a tiny validation set adds fake F1 points that vanish on private LB.',
			guard: 'Tune thresholds with nested/out-of-fold evaluation and verify smoothness around the chosen cutoff.',
		});
	} else if (metric === 'logloss') {
		pushUnique({
			title: 'In-sample probability calibration',
			why: 'Fitting isotonic regression or Platt scaling on predictions from the same model overfits tails and explodes log loss on outliers.',
			guard: 'Fit calibrators strictly on out-of-fold predictions and validate clipping bounds with cross-validation.',
		});
	} else if (metric === 'roc-auc') {
		pushUnique({
			title: 'Averaging uncalibrated probabilities instead of ranks/logits',
			why: 'Mixing sharply calibrated GBDT probabilities with flatter neural outputs silently downweights one model in an AUC blend.',
			guard: 'Compare raw probability, logit, and rank averaging on aligned OOF arrays.',
		});
	} else if (metric === 'ranking-retrieval') {
		pushUnique({
			title: 'Evaluating reranker without measuring stage-1 recall ceiling',
			why: 'If the retriever drops relevant items from top-K, no reranker can recover them — and CV improves only when candidate coverage is tracked.',
			guard: 'Log Recall@K separately from final MAP@K on identical query-grouped folds.',
		});
	}

	// Universal safeguard fallback to guarantee exactly 3 traps
	pushUnique({
		title: 'Fitting preprocessing or feature selection on the full dataset',
		why: 'Any step that inspects all rows before splitting leaks validation distribution and exaggerates minor ablations.',
		guard: 'Keep imputers, scalers, encoders, and feature selectors strictly inside each fold loop.',
	});
	pushUnique({
		title: 'Public leaderboard overfitting via repeated submission probing',
		why: 'Choosing hyper-parameters or seeds to chase tiny public LB moves degrades private LB generalization.',
		guard: 'Select final submissions from frozen local CV receipts and paired uncertainty, not public LB noise.',
	});

	return traps.slice(0, 3);
}

/**
 * Practical post-processing checklist tailored to the chosen metric family.
 * @param {AdvisorMetricFamily} metricFamily
 * @returns {string[]}
 */
export function selectPostProcessingRules(metricFamily) {
	switch (metricFamily) {
		case 'roc-auc':
			return [
				'Test raw probability, logit (scipy.special.logit), and rank averaging — AUC only depends on ordering, not calibration.',
				'For multi-column or group-bias AUC (e.g. Jigsaw/MCAUC), check per-subgroup calibration so high-variance slices do not skew the overall score.',
				'Do not clip aggressively unless blending with a log-loss model; clipping ties extreme probabilities and can degrade AUC.',
			];
		case 'logloss':
			return [
				'Fit temperature scaling, Platt scaling, or isotonic calibration strictly on out-of-fold predictions — never in-sample.',
				'Verify probability clipping bounds (e.g. [1e-6, 1-1e-6] or wider on noisy Brier/logloss tasks) on nested CV before locking them.',
				'Check whether train and test class priors differ; prior-shift odds adjustment can produce large log-loss gains.',
			];
		case 'regression-error':
			return [
				'Train directly on the metric-aligned target transform (e.g. log1p(y) for RMSLE) and verify inverse-transform clipping (e.g. non-negative floor).',
				'Evaluate residual-based bias correction per major segment only inside out-of-fold splits.',
				'Check extreme tail predictions first — under squared error, a handful of wild outliers dominate the entire score.',
			];
		case 'f1-threshold':
			return [
				'Sweep decision thresholds on out-of-fold probabilities and check the plateau width, not just the single peak.',
				'For rare positives or multi-label F-max, compare global vs class-specific thresholds and guard small classes with shrinkage toward the global cutoff.',
				'Audit precision/recall tradeoff when train and test base rates differ — fixed thresholds shift F1 sharply under prevalence shift.',
			];
		case 'ranking-retrieval':
			return [
				'Measure stage-1 Recall@K separately from stage-2 MAP@K so you know whether errors come from missing candidates or bad ordering.',
				'For open-set tasks, explicitly tune the empty/"new_individual" insertion threshold on held-out unseen identities.',
				'Use reciprocal-rank fusion (RRF) or weighted logit blending across diverse retrievers before truncating to top-K.',
			];
		case 'segmentation-detection':
			return [
				'Tune empty-mask / minimum-area / confidence thresholds strictly out-of-fold — empty-image false positives hammer Dice and mAP.',
				'Compare horizontal/vertical flip TTA and multi-scale inference on CV before adding extra backbones.',
				'For detection, sweep WBF (Weighted Boxes Fusion) IoU thresholds and skip-box scores instead of plain NMS.',
			];
		case 'forecasting':
			return [
				'Apply non-negativity, integer rounding (only when evaluated), and hierarchical reconciliation consistently on rolling-origin validation.',
				'Blend level-shift/multiplier adjustments carefully using median/trimmed errors if SMAPE penalizes near-zero denominators.',
				'Verify horizon-specific error curves (day 1 vs day 28) — separate short- and long-horizon models often beat one monolithic model.',
			];
		case 'financial-sharpe':
			return [
				'Convert raw return forecasts into bounded position sizes via volatility targeting and turnover damping inside walk-forward validation.',
				'Cap leverage and clip extreme signal z-scores — one blow-up day ruins annualized Sharpe.',
				'Validate exposure scaling strictly on out-of-sample rolling windows; never optimize Sharpe parameters across the whole history.',
			];
		case 'simulation-elo':
			return [
				'Keep a fixed benchmark ladder of diverse past checkpoints and public baselines to measure real Elo progress.',
				'Test inference-time action masking, safety tie-breakers, and deterministic latency budgets under exact environment time limits.',
				'Average win rates across many paired seeds/side-swaps before promoting a checkpoint — short rollouts mislead heavily.',
			];
		default:
			return [
				'Validate every post-processing step strictly out-of-fold on frozen splits.',
			];
	}
}

/**
 * Tailor timeline milestones to the user's available window.
 * @param {AdvisorInputs} inputs
 * @returns {Array<{ phase: string, goal: string, exitCriteria: string }>}
 */
export function buildTimelineChecklist(inputs) {
	if (inputs.timeline === 'weekend-sprint') {
		return [
			{
				phase: 'Day 1 · Morning',
				goal: 'Audit data schema, entity/time keys, and target metric; freeze CV split file.',
				exitCriteria: 'Zero train/val group overlap and one reproducible local CV script.',
			},
			{
				phase: 'Day 1 · Afternoon',
				goal: 'Ship the simplest valid baseline + end-to-end submission dry run.',
				exitCriteria: 'Sample-submission format verified locally and first public score logged.',
			},
			{
				phase: 'Day 2',
				goal: 'Run 2–3 high-signal feature/loss ablations + lightweight metric post-processing.',
				exitCriteria: 'Keep only CV-verified gains; save receipt with seed, split, and metric delta.',
			},
			{
				phase: 'Final 3 hours',
				goal: 'Blend top 2 diverse checkpoints on aligned OOF and select final submission.',
				exitCriteria: 'Submission row count, NaN check, and ID alignment pass before deadline.',
			},
		];
	}

	if (inputs.timeline === 'full-competition') {
		return [
			{
				phase: 'Weeks 1–2 · Foundations',
				goal: 'EDA, leakage/ID audit, metric implementation check, frozen CV split, and baseline submission.',
				exitCriteria: 'Exact metric parity verified and clean CV-to-LB anchor established.',
			},
			{
				phase: 'Weeks 3–5 · Feature & data leverage',
				goal: 'Test one feature family at a time, audit external data/deduplication, and measure pilot compute cost.',
				exitCriteria: 'Ablation table tracks CV delta per family on identical folds.',
			},
			{
				phase: 'Weeks 6–9 · Diverse model families',
				goal: 'Build 3+ genuinely diverse families (e.g. GBDT + neural/transformer/retriever) on the same saved folds.',
				exitCriteria: 'Aligned OOF arrays stored with reproducible inference scripts inside runtime budget.',
			},
			{
				phase: 'Final 2 weeks · Distillation, post-processing & selection',
				goal: 'Capped pseudo-labeling/distillation if CV improves, OOF-tuned post-processing, ensemble, and final pair choice.',
				exitCriteria: 'Two complementary finals selected from local evidence (conservative + higher-upside).',
			},
		];
	}

	return [
		{
			phase: 'Week 1 · CV & baseline',
			goal: 'Audit target metric, freeze fold assignments, ship an end-to-end baseline submission.',
			exitCriteria: 'Zero leakage checks pass and sample submission validates cleanly.',
		},
		{
			phase: 'Week 2 · High-leverage iteration',
			goal: 'Add one feature family or augmentation recipe at a time; run pilot timing checks for your compute budget.',
			exitCriteria: 'Each kept change beats baseline on the frozen split with logged seed/config.',
		},
		{
			phase: 'Week 3 · Second model family',
			goal: 'Train a genuinely different model family (different inductive bias or representation) on the same folds.',
			exitCriteria: 'Aligned OOF files exist for both families and blend beats each single model.',
		},
		{
			phase: 'Week 4 · Post-processing & final check',
			goal: 'Validate metric-specific post-processing strictly OOF, confirm inference envelope, and pick final submissions.',
			exitCriteria: 'Final submission checks pass (IDs, NaNs, distributions, runtime).',
		},
	];
}

// --- Historical analog scoring ---

const MODALITY_TARGETS = Object.freeze({
	tabular: ['tabular'],
	vision: ['image'],
	nlp: ['text'],
	audio: ['audio'],
	'time-series': ['tabular'],
	'graph-or-other': ['simulation', 'multimodal', 'video'],
});

const METRIC_PATTERNS = Object.freeze({
	'roc-auc': /\b(roc\s*auc|mcauc|auc|gini|bias auc)\b/i,
	logloss: /\b(log\s*loss|brier)\b/i,
	'regression-error': /\b(rmse|rmsle|root mean squared logarithmic|mae|smape)\b/i,
	'f1-threshold': /\b(f1|f-score|f-max|accuracy)\b/i,
	'ranking-retrieval': /\b(map@|wlrlap|ranking|retrieval)\b/i,
	'segmentation-detection': /\b(dice|iou|objectdetection|detection ap|segmentation)\b/i,
	forecasting: /\b(wrmsse|weighted root mean squared scaled|smape|forecast)\b/i,
	'financial-sharpe': /\b(sharpe)\b/i,
	'simulation-elo': /\b(orbit_wars|environment|elo|win rate)\b/i,
});

const QUIRK_MATCHERS = Object.freeze({
	iid: (g) => {
		const chars = g.characteristics ?? [];
		return !chars.includes('temporal') && !chars.includes('grouped-entities') && !chars.includes('hierarchical');
	},
	'grouped-entities': (g) => (g.characteristics ?? []).includes('grouped-entities'),
	temporal: (g) => (g.characteristics ?? []).includes('temporal') || (g.tasks ?? []).includes('forecasting'),
	spatial: (g) => (g.tasks ?? []).includes('segmentation') || (g.tasks ?? []).includes('detection'),
	'noisy-weak-labels': (g) =>
		(g.modalities ?? []).includes('audio') ||
		(g.characteristics ?? []).includes('sparse') ||
		((g.characteristics ?? []).includes('distribution-shift') && (g.characteristics ?? []).includes('imbalanced')),
	'text-pairs-or-llm': (g) =>
		(g.modalities ?? []).includes('text') &&
		((g.tasks ?? []).includes('question-answering') ||
			(g.tasks ?? []).includes('retrieval') ||
			/\b(llm|nemotron|lmsys|deep past|chatbot|translation)\b/i.test(`${g.slug} ${g.title}`)),
	'severe-imbalance': (g) => (g.characteristics ?? []).includes('imbalanced'),
	'unseen-test-classes': (g) =>
		(g.tasks ?? []).includes('retrieval') ||
		((g.characteristics ?? []).includes('high-cardinality') && (g.characteristics ?? []).includes('grouped-entities')),
});

/**
 * Score and rank the closest published historical competition guides.
 *
 * Scoring breakdown (transparent & deterministic):
 *   - Modality match: +40 (time-series also awards +35 for forecasting task or +20 for temporal char)
 *   - Data quirk match: +28
 *   - Metric family match: +22
 *   - Hardware budget match (STRICTLY `training` / `full-pipeline` scopes):
 *       exact = +12, within-budget = +6, exceeds-budget = -6, not-reported/any = 0
 *   - Completeness bonus: +3 for Level 3 guides, +1 for Level 2
 *
 * @param {AdvisorInputs} inputs
 * @param {AdvisorGuideRecord[]} guides
 * @param {{ limit?: number }} [options]
 */
export function rankHistoricalAnalogs(inputs, guides = [], options = {}) {
	const limit = Math.min(Math.max(options.limit ?? 5, 1), 5);
	const list = Array.isArray(guides) ? guides : [];
	const targetModalities = MODALITY_TARGETS[inputs.modality] ?? [];
	const metricPattern = METRIC_PATTERNS[inputs.metric_family];
	const quirkMatcher = QUIRK_MATCHERS[inputs.data_quirk];

	const scored = list.map((guide) => {
		const gMods = guide.modalities ?? [];
		const gTasks = guide.tasks ?? [];
		const gChars = guide.characteristics ?? [];
		const gMetrics = guide.metrics ?? [];
		const metricText = gMetrics.join(' ');
		let matchScore = 0;
		const matchedReasons = [];

		// Modality scoring
		if (inputs.modality === 'time-series') {
			if (gTasks.includes('forecasting')) {
				matchScore += 42;
				matchedReasons.push('Forecasting task');
			} else if (gChars.includes('temporal')) {
				matchScore += 30;
				matchedReasons.push('Temporal data');
			}
			if (gMods.includes('tabular')) {
				matchScore += 10;
				matchedReasons.push('Tabular modality');
			}
		} else if (inputs.modality === 'graph-or-other') {
			if (gMods.some((mod) => targetModalities.includes(mod)) || gTasks.includes('sequential-decision-making')) {
				matchScore += 42;
				matchedReasons.push(`${gMods.join(' / ') || 'custom'} modality`);
			} else if (gMods.length > 1) {
				matchScore += 28;
				matchedReasons.push('Multimodal setup');
			} else if (gTasks.includes('retrieval')) {
				matchScore += 18;
				matchedReasons.push('Retrieval graph-like task');
			}
		} else if (gMods.some((mod) => targetModalities.includes(mod))) {
			matchScore += 40;
			matchedReasons.push(`${MODALITY_LABELS[inputs.modality] ?? inputs.modality} modality`);
		}

		// Data quirk scoring
		if (quirkMatcher && quirkMatcher(guide)) {
			matchScore += 28;
			matchedReasons.push(QUIRK_LABELS[inputs.data_quirk] ?? inputs.data_quirk);
		} else if (inputs.data_quirk === 'temporal' && gTasks.includes('forecasting')) {
			matchScore += 24;
			matchedReasons.push('Forecasting structure');
		}

		// Metric family scoring
		if (metricPattern && metricPattern.test(metricText)) {
			matchScore += 22;
			matchedReasons.push(`${METRIC_LABELS[inputs.metric_family] ?? inputs.metric_family} metric`);
		}

		// Hardware budget scoring — STRICTLY scoped to training / full-pipeline resources.
		const hardware = summarizeGuideHardware(guide.solutions, inputs.compute_budget);
		if (inputs.compute_budget !== 'any') {
			if (hardware.budgetFit === 'exact') {
				matchScore += 12;
				matchedReasons.push(`Training HW: ${COMPUTE_LABELS[inputs.compute_budget]}`);
			} else if (hardware.budgetFit === 'within-budget') {
				matchScore += 6;
				matchedReasons.push('Fits training HW budget');
			} else if (hardware.budgetFit === 'exceeds-budget') {
				matchScore -= 6;
			}
		}

		// Editorial completeness tie-breaker
		const level = Number(guide.level ?? 0);
		if (level >= 3) matchScore += 3;
		else if (level === 2) matchScore += 1;

		const matchedSolutionLabels = [...new Set(
			hardware.matchedResources.map((r) =>
				`${r.id} (${r.scope} · ${HARDWARE_LABELS[r.hardware_class] ?? r.hardware_class})`,
			),
		)];

		return {
			id: guide.id,
			slug: guide.slug,
			title: guide.title,
			short_summary: guide.short_summary ?? '',
			url: guide.url ?? `/competitions/${encodeURIComponent(guide.slug)}/`,
			level,
			metrics: gMetrics,
			validation_strategies: guide.validation_strategies ?? [],
			matchScore: Math.max(0, matchScore),
			matchedReasons,
			hardware,
			matchedSolutionLabels,
		};
	});

	scored.sort(
		(a, b) =>
			b.matchScore - a.matchScore ||
			b.matchedReasons.length - a.matchedReasons.length ||
			b.level - a.level ||
			a.slug.localeCompare(b.slug),
	);

	// Prefer analogs with positive score; fill to at least 3 if guides exist.
	const positive = scored.filter((item) => item.matchScore > 0);
	const pool = positive.length >= 3 ? positive : scored;
	return pool.slice(0, Math.min(limit, pool.length));
}

/**
 * Select linked published practices and syntheses verified to exist on `main`.
 * @param {AdvisorInputs} inputs
 * @param {Array<{ id: string }>} analogs
 * @param {AdvisorGuideRecord[]} guides
 * @param {AdvisorPracticeRecord[]} [practices]
 */
export function selectLinkedGuidance(inputs, analogs, guides = [], practices = undefined) {
	const practiceMap = new Map();
	if (practices === undefined) {
		for (const [id, meta] of Object.entries(KNOWN_PRACTICE_INDEX)) {
			practiceMap.set(id, meta);
		}
	} else if (Array.isArray(practices)) {
		for (const practice of practices) {
			if (practice?.id && practice?.slug) {
				practiceMap.set(practice.id, {
					id: practice.id,
					slug: practice.slug,
					title: practice.title,
					url: practice.url ?? `/practices/${encodeURIComponent(practice.slug)}/`,
				});
			}
		}
	}

	const guideById = new Map((Array.isArray(guides) ? guides : []).map((g) => [g.id, g]));
	const practiceIds = new Set([
		'practice-validation-checks',
		'practice-leakage-boundaries',
		'practice-experiment-receipts',
		'practice-submission-checks',
	]);

	if (inputs.modality === 'tabular') {
		practiceIds.add('practice-feature-families');
		practiceIds.add('practice-identity-column-audit');
	}
	if (inputs.data_quirk === 'severe-imbalance') {
		practiceIds.add('practice-rare-positive-rebalancing');
	}
	if (inputs.data_quirk === 'noisy-weak-labels' || inputs.modality === 'audio') {
		practiceIds.add('practice-sparse-label-metric-alignment');
	}
	if (inputs.compute_budget !== 'any') {
		practiceIds.add('practice-compute-planning');
	}
	if (inputs.timeline === 'full-competition' || inputs.timeline === '2-4-weeks') {
		practiceIds.add('practice-oof-ensembling');
		practiceIds.add('practice-model-comparison');
	}
	if (inputs.metric_family === 'roc-auc' || inputs.metric_family === 'logloss') {
		practiceIds.add('practice-metric-difference-anchoring');
	}

	// Pull in practices linked by the top 2 matched analogs (capped cleanly)
	for (const analog of analogs.slice(0, 2)) {
		const record = guideById.get(analog.id);
		for (const pid of record?.practice_ids ?? []) {
			if (practiceIds.size < 7 && practiceMap.has(pid)) {
				practiceIds.add(pid);
			}
		}
	}

	const linkedPractices = [...practiceIds]
		.map((id) => practiceMap.get(id))
		.filter(Boolean)
		.sort((a, b) => a.title.localeCompare(b.title))
		.slice(0, 6);

	const syntheses = [];
	const addSynthesis = (slug) => {
		const item = ALL_SYNTHESES[slug];
		if (item && !syntheses.some((s) => s.slug === slug)) syntheses.push(item);
	};

	if (inputs.data_quirk === 'temporal' || inputs.modality === 'time-series' || inputs.metric_family === 'financial-sharpe' || inputs.timeline === 'full-competition') {
		addSynthesis('when-public-lb-lies');
	}
	if (inputs.data_quirk === 'unseen-test-classes' || inputs.metric_family === 'ranking-retrieval') {
		addSynthesis('open-set-retrieval');
	}
	if (inputs.modality === 'audio' || inputs.data_quirk === 'noisy-weak-labels') {
		addSynthesis('weak-label-audio');
	}
	if (inputs.modality === 'nlp' || inputs.data_quirk === 'text-pairs-or-llm') {
		addSynthesis('llm-era-kaggle');
	}
	// Always include at least one synthesis so the panel stays useful.
	if (syntheses.length === 0) {
		addSynthesis('when-public-lb-lies');
	}

	return {
		practices: linkedPractices,
		syntheses,
	};
}

/**
 * Main entry point: compute the complete deterministic advisor recommendation.
 *
 * @param {Partial<AdvisorInputs>} rawInputs
 * @param {{ guides?: AdvisorGuideRecord[], practices?: AdvisorPracticeRecord[], limit?: number }} [dataset]
 */
export function adviseCompetition(rawInputs, dataset = {}) {
	const inputs = normalizeAdvisorInputs(rawInputs);
	const guides = Array.isArray(dataset.guides) ? dataset.guides : [];
	const practices = Array.isArray(dataset.practices) ? dataset.practices : undefined;

	const validationSplit = recommendValidationSplit(inputs);
	const leakageTraps = selectLeakageTraps(inputs);
	const analogs = rankHistoricalAnalogs(inputs, guides, { limit: dataset.limit ?? 5 });
	const postProcessing = selectPostProcessingRules(inputs.metric_family);
	const timelineChecklist = buildTimelineChecklist(inputs);
	const { practices: linkedPractices, syntheses } = selectLinkedGuidance(inputs, analogs, guides, practices);

	const computeGuidance =
		inputs.compute_budget === 'cpu-only'
			? 'Prioritize tabular GBDTs, linear/TF-IDF baselines, frozen embeddings, or distilled student models. Verify training runtime on 1 fold before scaling.'
			: inputs.compute_budget === 'single-gpu'
				? 'Budget 1-fold pilot timings first, use mixed precision (fp16/bf16), and invest in 2 diverse architectures over oversized ensembles.'
				: inputs.compute_budget === 'multi-gpu'
					? 'Keep an explicit offline-training vs submission-inference budget split so exported checkpoints fit Kaggle runtime limits.'
					: 'Compare training hardware per individual solution record — never extrapolate from inference-only notebook runtimes.';

	return {
		inputs,
		disclaimer: 'Evidence-grounded heuristic — not an ML oracle. Every recommendation is deterministic and traced to published Kaggle Bible records.',
		validationSplit,
		leakageTraps,
		analogs,
		postProcessing,
		timelineChecklist,
		practices: linkedPractices,
		syntheses,
		computeGuidance,
	};
}

/**
 * Generate a downloadable `experiment-plan.md` tailored to inputs and recommendation.
 * @param {AdvisorInputs} rawInputs
 * @param {ReturnType<typeof adviseCompetition>} result
 * @returns {string}
 */
export function generateExperimentPlanMarkdown(rawInputs, result) {
	const inputs = normalizeAdvisorInputs(rawInputs);
	const lines = [
		'# Competition Experiment Plan',
		'',
		'> Generated by Kaggle Bible Competition Advisor (`https://kaggle-bible.vercel.app/advisor/`).',
		'> Evidence-grounded heuristic — not an ML oracle. Replace placeholder paths and validate every change on frozen folds.',
		'',
		'## Profile',
		'',
		`- **Modality:** ${labelFor(MODALITY_LABELS, inputs.modality)} (\`${inputs.modality}\`)`,
		`- **Data structure / quirk:** ${labelFor(QUIRK_LABELS, inputs.data_quirk)} (\`${inputs.data_quirk}\`)`,
		`- **Metric family:** ${labelFor(METRIC_LABELS, inputs.metric_family)} (\`${inputs.metric_family}\`)`,
		`- **Compute budget:** ${labelFor(COMPUTE_LABELS, inputs.compute_budget)} (\`${inputs.compute_budget}\`)`,
		`- **Timeline:** ${labelFor(TIMELINE_LABELS, inputs.timeline)} (\`${inputs.timeline}\`)`,
		'',
		'## Recommended Validation Split',
		'',
		`- **Strategy:** ${result.validationSplit.name}`,
		`- **Python splitter:** \`${result.validationSplit.splitter}\``,
		`- **Grouping / ordering rule:** ${result.validationSplit.groupingRule}`,
		`- **Implementation note:** ${result.validationSplit.splitterNote}`,
		`- **Why:** ${result.validationSplit.rationale}`,
		'',
		'## Top 3 Leakage Traps to Guard Against',
		'',
		...result.leakageTraps.map(
			(trap, idx) => `${idx + 1}. **${trap.title}** — ${trap.why}\n   - Guard: ${trap.guard}`,
		),
		'',
		'## Compute Plan',
		'',
		`- ${result.computeGuidance}`,
		'- Note: Always distinguish **training / full-pipeline** hardware from **inference-only** runtime envelopes.',
		'',
		'## Closest Historical Guide Analogs',
		'',
	];

	if (result.analogs.length === 0) {
		lines.push('- No historical guide records were provided in this snapshot.');
	} else {
		for (const analog of result.analogs) {
			const reasons = analog.matchedReasons.length ? analog.matchedReasons.join(', ') : 'General fallback';
			lines.push(
				`- **${analog.title}** (score ${analog.matchScore}; ${reasons})`,
				`  - Guide: https://kaggle-bible.vercel.app${analog.url}`,
				`  - ${analog.hardware.summary}`,
			);
		}
	}

	lines.push(
		'',
		'## Metric Post-Processing Checklist',
		'',
		...result.postProcessing.map((tip) => `- [ ] ${tip}`),
		'',
		`## Timeline Milestones (${labelFor(TIMELINE_LABELS, inputs.timeline)})`,
		'',
		...result.timelineChecklist.map(
			(step) => `- [ ] **${step.phase}:** ${step.goal} _(Exit: ${step.exitCriteria})_`,
		),
		'',
		'## Related Reading',
		'',
		...result.practices.map((p) => `- Practice: [${p.title}](https://kaggle-bible.vercel.app${p.url})`),
		...result.syntheses.map((s) => `- Synthesis: [${s.title}](https://kaggle-bible.vercel.app${s.href})`),
		'',
		'## Experiment Receipt Log',
		'',
		'| Run ID | Split / Seed | Change summary | Local CV | Delta vs baseline | Notes |',
		'| --- | --- | --- | --- | --- | --- |',
		'| base-00 | frozen-v1 | Baseline end-to-end | TODO | 0.0000 | Verified sample submission |',
		'',
	);

	return lines.join('\n');
}

function pythonMetricSnippet(metricFamily) {
	switch (metricFamily) {
		case 'roc-auc':
			return {
				importLine: 'from sklearn.metrics import roc_auc_score',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray) -> float:',
					'    """Higher is better (ROC AUC)."""',
					'    return float(roc_auc_score(y_true, y_pred))',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """AUC depends on ordering; keep raw scores or rank-average across models."""',
					'    return oof_preds',
				],
			};
		case 'logloss':
			return {
				importLine: 'from sklearn.metrics import log_loss',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray) -> float:',
					'    """Lower is better (Log loss)."""',
					'    clipped = np.clip(y_pred, 1e-6, 1.0 - 1e-6)',
					'    return float(log_loss(y_true, clipped))',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """Clip probabilities to avoid infinite log-loss penalties; fit calibrators out-of-fold."""',
					'    eps = 1e-6',
					'    return np.clip(oof_preds, eps, 1.0 - eps)',
				],
			};
		case 'regression-error':
			return {
				importLine: 'from sklearn.metrics import root_mean_squared_error',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray) -> float:',
					'    """Lower is better (RMSE). Wrap log1p for RMSLE."""',
					'    return float(root_mean_squared_error(y_true, y_pred))',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """Clip to valid target domain if known (for example >= 0)."""',
					'    return np.asarray(oof_preds, dtype=float)',
				],
			};
		case 'f1-threshold':
			return {
				importLine: 'from sklearn.metrics import f1_score',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray, threshold: float = 0.5) -> float:',
					'    """Higher is better (binary F1 at threshold)."""',
					'    labels = (np.asarray(y_pred) >= threshold).astype(int)',
					'    return float(f1_score(y_true, labels, zero_division=0))',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """Find best threshold on OOF scores; verify plateau stability across folds."""',
					'    best_thr, best_score = 0.5, -1.0',
					'    for thr in np.linspace(0.1, 0.9, 81):',
					'        score = evaluate_metric(y_true, oof_preds, threshold=float(thr))',
					'        if score > best_score:',
					'            best_thr, best_score = float(thr), score',
					'    print(f"Best OOF threshold={best_thr:.3f} (F1={best_score:.5f})")',
					'    return (oof_preds >= best_thr).astype(int)',
				],
			};
		case 'ranking-retrieval':
			return {
				importLine: '# TODO: import your exact competition MAP@K / WLRLAP implementation',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray) -> float:',
					'    """Placeholder for ranking/retrieval metric (e.g. MAP@K or WLRLAP)."""',
					'    # Track stage-1 Recall@K separately before scoring stage-2 ordering.',
					'    return float(np.mean(y_pred))',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """Apply open-set cutoff or empty-label threshold strictly out-of-fold."""',
					'    return oof_preds',
				],
			};
		case 'segmentation-detection':
			return {
				importLine: '# TODO: import your exact Dice / IoU / detection mAP scorer',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray, threshold: float = 0.5) -> float:',
					'    """Placeholder binary Dice coefficient over flattened mask predictions."""',
					'    pred_bin = (np.asarray(y_pred) >= threshold).astype(float)',
					'    true_bin = np.asarray(y_true, dtype=float)',
					'    inter = float(np.sum(pred_bin * true_bin))',
					'    denom = float(np.sum(pred_bin) + np.sum(true_bin))',
					'    return 1.0 if denom == 0.0 else (2.0 * inter) / denom',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """Tune mask/confidence/WBF thresholds out-of-fold."""',
					'    return (oof_preds >= 0.5).astype(float)',
				],
			};
		case 'forecasting':
			return {
				importLine: '# TODO: replace with exact WRMSSE / SMAPE competition scorer',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray) -> float:',
					'    """Lower is better (SMAPE placeholder)."""',
					'    denom = np.abs(y_true) + np.abs(y_pred)',
					'    safe = np.where(denom == 0.0, 1.0, denom)',
					'    return float(np.mean(np.where(denom == 0.0, 0.0, 2.0 * np.abs(y_pred - y_true) / safe)))',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """Clamp negative forecasts if target domain is non-negative."""',
					'    return np.clip(oof_preds, 0.0, None)',
				],
			};
		case 'financial-sharpe':
			return {
				importLine: '# TODO: adapt to exact competition risk-adjusted return definition',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray) -> float:',
					'    """Annualized Sharpe proxy on realized strategy returns."""',
					'    returns = np.asarray(y_true, dtype=float) * np.asarray(y_pred, dtype=float)',
					'    std = float(np.std(returns))',
					'    if std == 0.0:',
					'        return 0.0',
					'    return float(np.mean(returns) / std * np.sqrt(252.0))',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """Bound exposures to control drawdown and leverage."""',
					'    return np.clip(oof_preds, -1.0, 1.0)',
				],
			};
		case 'simulation-elo':
		default:
			return {
				importLine: '# TODO: import your local environment harness / Elo rating helper',
				body: [
					'def evaluate_metric(y_true: np.ndarray, y_pred: np.ndarray) -> float:',
					'    """Placeholder win-rate against frozen benchmark opponents."""',
					'    return float(np.mean(np.asarray(y_pred) > np.asarray(y_true)))',
				],
				postProcess: [
					'def post_process_oof(oof_preds: np.ndarray, y_true: np.ndarray) -> np.ndarray:',
					'    """Apply safety checks / action masking verified across paired seeds."""',
					'    return oof_preds',
				],
			};
	}
}

/**
 * Generate a syntactically valid Python CV skeleton (`cv_skeleton.py`) matching
 * the recommended splitter and leakage-safe preprocessing boundaries.
 *
 * @param {AdvisorInputs} rawInputs
 * @param {ReturnType<typeof adviseCompetition>} result
 * @returns {string}
 */
export function generateCvSkeletonPython(rawInputs, result) {
	const inputs = normalizeAdvisorInputs(rawInputs);
	const splitter = result.validationSplit.splitter;
	const metric = pythonMetricSnippet(inputs.metric_family);
	const isBinaryLike =
		inputs.metric_family === 'roc-auc' ||
		inputs.metric_family === 'logloss' ||
		inputs.metric_family === 'f1-threshold' ||
		inputs.metric_family === 'segmentation-detection';
	const isTemporal = splitter === 'TimeSeriesSplit';
	const isGrouped = splitter === 'GroupKFold' || splitter === 'StratifiedGroupKFold';
	const isStratified = splitter === 'StratifiedKFold' || splitter === 'StratifiedGroupKFold';
	const needsQuantileBins = isStratified && !isBinaryLike;

	const splitterInit = (() => {
		if (splitter === 'TimeSeriesSplit') {
			return 'splitter = TimeSeriesSplit(n_splits=N_SPLITS, gap=EMBARGO_GAP)';
		}
		if (splitter === 'StratifiedGroupKFold') {
			return 'splitter = StratifiedGroupKFold(n_splits=N_SPLITS)';
		}
		if (splitter === 'GroupKFold') {
			return 'splitter = GroupKFold(n_splits=N_SPLITS)';
		}
		if (splitter === 'StratifiedKFold') {
			return 'splitter = StratifiedKFold(n_splits=N_SPLITS, shuffle=True, random_state=SEED)';
		}
		return 'splitter = KFold(n_splits=N_SPLITS, shuffle=True, random_state=SEED)';
	})();

	const splitTargetExpr = needsQuantileBins ? 'strat_y' : 'y';
	const splitCall = (() => {
		if (isGrouped) return `splitter.split(X, ${splitTargetExpr}, groups=groups)`;
		if (splitter === 'StratifiedKFold') return `splitter.split(X, ${splitTargetExpr})`;
		return 'splitter.split(X)';
	})();

	const modelImport = isBinaryLike
		? 'from sklearn.linear_model import LogisticRegression'
		: 'from sklearn.linear_model import Ridge';
	const modelInit = isBinaryLike
		? 'model = LogisticRegression(max_iter=1000, random_state=SEED)'
		: 'model = Ridge(alpha=1.0)';
	const predictExpr = isBinaryLike
		? 'preds = model.predict_proba(X_va)[:, 1]'
		: 'preds = model.predict(X_va)';

	const lines = [
		'"""Leakage-safe cross-validation skeleton.',
		'',
		'Generated by Kaggle Bible Competition Advisor (https://kaggle-bible.vercel.app/advisor/).',
		`Profile: modality=${inputs.modality} | quirk=${inputs.data_quirk} | metric=${inputs.metric_family}`,
		`Compute: ${inputs.compute_budget} | Timeline: ${inputs.timeline}`,
		`Strategy: ${result.validationSplit.name}`,
		'"""',
		'',
		'from __future__ import annotations',
		'',
		'import numpy as np',
		'from sklearn.impute import SimpleImputer',
		modelImport,
		`from sklearn.model_selection import ${splitter}`,
		'from sklearn.pipeline import Pipeline',
		'from sklearn.preprocessing import StandardScaler',
		metric.importLine,
		'',
		'N_SPLITS = 5',
		'SEED = 42',
		...(isTemporal ? ['EMBARGO_GAP = 1  # Set >= forecast horizon to prevent overlapping-window leakage.'] : []),
		'',
		'',
		...metric.body,
		'',
		'',
		...metric.postProcess,
		'',
		'',
		'def build_fold_pipeline() -> Pipeline:',
		'    """Fit all data-dependent preprocessing strictly inside each training fold."""',
		'    return Pipeline([',
		'        ("imputer", SimpleImputer(strategy="median")),',
		'        ("scaler", StandardScaler()),',
		'    ])',
		...(needsQuantileBins
			? [
					'',
					'',
					'def make_stratify_labels(y: np.ndarray, n_splits: int) -> np.ndarray:',
					'    """Bin continuous targets into quantile labels for stratified splitting."""',
					'    values = np.asarray(y, dtype=float)',
					'    if len(np.unique(values)) <= 2:',
					'        return values.astype(int)',
					'    n_bins = min(n_splits, max(2, len(values) // max(1, n_splits * 2)))',
					'    edges = np.unique(np.quantile(values, np.linspace(0.0, 1.0, n_bins + 1)[1:-1]))',
					'    if len(edges) == 0:',
					'        return np.zeros(len(values), dtype=int)',
					'    return np.digitize(values, edges)',
				]
			: []),
		'',
		'',
		'def run_cv(',
		'    X: np.ndarray,',
		'    y: np.ndarray,',
		'    groups: np.ndarray | None = None,',
		') -> tuple[np.ndarray, list[float]]:',
		`    ${splitterInit}`,
		'    oof_preds = np.full(shape=len(y), fill_value=np.nan, dtype=float)',
		'    fold_scores: list[float] = []',
		...(needsQuantileBins ? ['    strat_y = make_stratify_labels(y, N_SPLITS)'] : []),
		'',
		...(isGrouped
			? [
					'    if groups is None:',
					'        raise ValueError("groups array is required to prevent entity/scenario leakage.")',
					'',
				]
			: []),
		`    for fold, (tr_idx, va_idx) in enumerate(${splitCall}):`,
		...(isGrouped
			? [
					'        overlap = np.intersect1d(groups[tr_idx], groups[va_idx])',
					'        assert len(overlap) == 0, f"Fold {fold}: group leakage detected ({len(overlap)} shared IDs)"',
				]
			: []),
		...(isTemporal
			? [
					'        assert int(np.max(tr_idx)) + EMBARGO_GAP < int(np.min(va_idx)), f"Fold {fold}: embargo violated"',
				]
			: []),
		'        prep = build_fold_pipeline()',
		'        X_tr = prep.fit_transform(X[tr_idx])',
		'        X_va = prep.transform(X[va_idx])',
		'        y_tr, y_va = y[tr_idx], y[va_idx]',
		'',
		`        ${modelInit}`,
		'        model.fit(X_tr, y_tr)',
		`        ${predictExpr}`,
		'',
		'        oof_preds[va_idx] = preds',
		'        score = evaluate_metric(y_va, preds)',
		'        fold_scores.append(score)',
		'        print(f"Fold {fold}: score={score:.5f} (n_val={len(va_idx)})")',
		'',
		'    valid_mask = ~np.isnan(oof_preds)',
		'    final_oof = post_process_oof(oof_preds[valid_mask], y[valid_mask])',
		'    overall = evaluate_metric(y[valid_mask], final_oof)',
		'    print(f"Mean fold={np.mean(fold_scores):.5f} | OOF overall={overall:.5f} (covered={int(np.sum(valid_mask))}/{len(y)})")',
		'    return oof_preds, fold_scores',
		'',
		'',
		'if __name__ == "__main__":',
		'    # TODO: replace synthetic placeholders with competition features, target, and groups.',
		'    rng = np.random.default_rng(SEED)',
		'    n_rows = 200',
		'    X_demo = rng.normal(size=(n_rows, 8))',
		...(isBinaryLike
			? ['    y_demo = rng.integers(0, 2, size=n_rows)']
			: ['    y_demo = rng.normal(size=n_rows)']),
		...(isGrouped
			? ['    groups_demo = np.repeat(np.arange(20), n_rows // 20)']
			: ['    groups_demo = None']),
		'    run_cv(X_demo, y_demo, groups=groups_demo)',
		'',
	];

	return lines.join('\n');
}
