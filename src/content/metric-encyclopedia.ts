/**
 * Metric Encyclopedia data module (Ticket #283 / R8).
 *
 * Covers the 9 core Kaggle evaluation metric families with plain-text formulas,
 * intuition, common traps, post-processing cheat-sheets, verified published
 * practice links, and dynamic guide-matching patterns that map real published
 * guide YAML `metrics` entries without fabricating links.
 */

export type MetricDirection = 'higher-is-better' | 'lower-is-better';

export type MetricCategory =
	| 'Ranking & Probability'
	| 'Probability & Calibration'
	| 'Regression & Error'
	| 'Discrete Classification'
	| 'Retrieval & Recommendation'
	| 'Spatial & Event Detection'
	| 'Time Series & Forecasting'
	| 'Finance & Risk-Adjusted'
	| 'Simulation & Agents';

export interface MetricFamily {
	readonly id: string;
	readonly title: string;
	readonly shortLabel: string;
	readonly category: MetricCategory;
	readonly aliases: readonly string[];
	readonly direction: MetricDirection;
	readonly directionNote: string;
	readonly formulaPlain: string;
	readonly intuition: string;
	readonly topTraps: readonly [string, string, string];
	readonly postProcessing: readonly string[];
	readonly matchPatterns: readonly RegExp[];
	readonly relatedPractices: readonly string[];
}

export interface GuideMetricInput {
	readonly id: string;
	readonly name: string;
	readonly direction: 'minimize' | 'maximize';
}

export interface GuideForMetricMatching {
	readonly id: string;
	readonly slug: string;
	readonly title: string;
	readonly modalities: readonly string[];
	readonly metrics: readonly GuideMetricInput[];
}

export interface MatchedGuideEntry {
	readonly guide: GuideForMetricMatching;
	readonly matchedMetrics: readonly GuideMetricInput[];
}

export interface MetricMatchResult {
	readonly byFamily: Map<string, MatchedGuideEntry[]>;
	readonly unmatched: GuideForMetricMatching[];
}

export const METRIC_FAMILIES: readonly MetricFamily[] = [
	{
		id: 'roc-auc',
		title: 'ROC AUC & Normalized Gini',
		shortLabel: 'ROC AUC / Gini',
		category: 'Ranking & Probability',
		aliases: ['auc', 'roc auc', 'roc-auc', 'mcauc', 'normalized gini', 'gini', 'bias auc', 'jigsaw bias auc', 'area under roc', 'birdclef roc auc'],
		direction: 'higher-is-better',
		directionNote: '0.5 = random ordering · 1.0 = perfect ranking (Gini = 2 × AUC − 1)',
		formulaPlain: 'AUC = P(score(positive) > score(negative)) + 0.5 × P(score(positive) = score(negative))   |   Normalized Gini = 2 × AUC − 1',
		intuition:
			'Measures the probability that a randomly drawn positive example receives a higher predicted score than a randomly drawn negative example. It depends only on relative ordering, not probability calibration or a decision threshold.',
		topTraps: [
			'Blending raw probabilities across folds or models with shifted scales hurts global ordering; validate rank-averaging or logit-space blending on combined out-of-fold predictions.',
			'Evaluating fold-mean AUC instead of pooled out-of-fold AUC masks inter-fold score drift — especially dangerous on imbalanced or multi-group splits.',
			'In subgroup or macro-averaged variants (like Jigsaw Bias AUC or MCAUC), improving the dominant class can still degrade the leaderboard if rare classes or subgroup tails lose separation.',
		],
		postProcessing: [
			'Prefer rank averaging, power scaling (p^k), or logit averaging over naive arithmetic means when combining diverse model families.',
			'Check both pooled OOF AUC and per-fold / per-subgroup AUC before trusting a small leaderboard gain.',
			'Skip threshold tuning and symmetric probability clipping — strictly monotonic transforms leave ROC AUC unchanged.',
			'When evaluating on an Efficiency Prize track (runtime-weighted AUC), benchmark full inference wall time alongside score deltas.',
		],
		matchPatterns: [
			/\broc[\s-]*auc\b/i,
			/\bmca?uc\b/i,
			/\bjigsaw[\s-]*bias[\s-]*auc\b/i,
			/\barea under (?:the )?(?:receiver operating characteristic|roc)\b/i,
			/\bnormalized[\s-]*gini\b/i,
			/\bgini coefficient\b/i,
			/\bruntime-weighted auc\b/i,
			/^auc$/i,
		],
		relatedPractices: [
			'ensemble-from-oof',
			'rare-positive-rebalancing',
			'metric-difference-anchoring',
			'fold-scheme-comparability',
		],
	},
	{
		id: 'logloss',
		title: 'Binary & Multi-class Log Loss (Cross-Entropy)',
		shortLabel: 'Log Loss',
		category: 'Probability & Calibration',
		aliases: ['log loss', 'log-loss', 'logloss', 'cross-entropy', 'cross entropy', 'binary cross-entropy', 'multiclass log loss', 'categorical cross-entropy', 'nll'],
		direction: 'lower-is-better',
		directionNote: '0.0 = exact confident truth · unbounded penalty on confident mistakes',
		formulaPlain: 'LogLoss = −(1 / N) × Σ_i Σ_c [ y_ic × ln(clip(p_ic, ε, 1 − ε)) ]',
		intuition:
			'Scores how well-calibrated predicted probabilities are as a strictly proper scoring rule. Because the penalty grows logarithmically toward infinity as predicted probability approaches zero on a true event, one overconfident miss can erase hundreds of solid predictions.',
		topTraps: [
			'Under-calibrated neural nets or boosted trees trained with heavy class weighting, focal loss, or label smoothing often hurt log loss dramatically despite strong AUC.',
			'Clipping predictions with an aggressive fixed ε hides model confidence errors on validation and can lose points if the test distribution shifts or ε is mis-tuned.',
			'Ensemble temperature scaling fitted on training predictions instead of out-of-fold predictions silently overfits sharpness and looks better locally than on the private LB.',
		],
		postProcessing: [
			'Fit temperature scaling, Platt scaling, or Dirichlet calibration strictly inside out-of-fold splits before ensembling.',
			'Ensure multi-class rows sum to exactly 1.0 after blending, calibration, or clipping.',
			'Sweep probability clipping bounds (ε) only on pooled OOF predictions and inspect the tail errors driving loss.',
			'Compare arithmetic probability blends against log-odds (geometric mean) blends on frozen OOF folds.',
		],
		matchPatterns: [
			/\blog[\s-]*loss\b/i,
			/\blogloss\b/i,
			/\bcross[\s-]*entropy\b/i,
			/\bnegative log[- ]likelihood\b/i,
		],
		relatedPractices: [
			'ensemble-from-oof',
			'leakage-fit-boundaries',
			'model-comparison',
			'validation-checks',
		],
	},
	{
		id: 'regression-error',
		title: 'Regression & Squared Error (RMSE / MAE / RMSLE / R² / Brier)',
		shortLabel: 'RMSE / MAE / RMSLE / R²',
		category: 'Regression & Error',
		aliases: ['rmse', 'mae', 'rmsle', 'mse', 'r2', 'r-squared', 'brier', 'brier score', 'log-rmse', 'root mean squared', 'mean squared error', 'mean absolute error'],
		direction: 'lower-is-better',
		directionNote: '0.0 = perfect fit for RMSE / MAE / RMSLE / MSE / Brier (R² is higher-is-better, max 1.0)',
		formulaPlain: 'RMSE = √((1/N) Σ (ŷ − y)²)  |  RMSLE = √((1/N) Σ (ln(1+ŷ) − ln(1+y))²)  |  MAE = (1/N) Σ |ŷ − y|  |  Brier = (1/N) Σ (p − y)²',
		intuition:
			'Directly penalizes distance between predicted numbers and ground truth. Squared-error losses (RMSE, MSE, Brier) punish large outlier errors quadratically and push optima toward the conditional mean; MAE optimizes the conditional median; RMSLE turns multiplicative ratio errors into symmetric log-space residuals.',
		topTraps: [
			'Training with standard RMSE on a right-skewed target evaluated under RMSLE systematically under-predicts low values and over-weights extreme outliers — transform the target with log1p instead.',
			'Computing global target statistics or outlier clipping thresholds before splitting leaks extreme values across folds and biases CV downward.',
			'For probability Brier/MSE tasks (like tournament brackets), sharp deterministic overrides or aggressive clipping trade expected value for variance and can swing small test sets violently.',
		],
		postProcessing: [
			'Align training loss with metric geometry: train on log1p(y) for RMSLE/log-RMSE, L1 loss for MAE, and squared error for RMSE/Brier.',
			'Invert log1p predictions carefully and clamp physically impossible outputs (for example, negative energy meter readings or probabilities outside [0, 1]).',
			'Test mean-centering, linear bias/slope recalibration, or variance shrinkage strictly on out-of-fold residuals.',
			'Audit residuals by group, time window, and tail magnitude — a few corrupted or anomalous records often dominate squared error.',
		],
		matchPatterns: [
			/\brmsle\b/i,
			/\blog[- ]?rmse\b/i,
			/\brmse\b/i,
			/\broot mean squared(?: logarithmic)? error\b/i,
			/\bmean squared error\b/i,
			/\bbrier(?: score)?\b/i,
			/\bmean absolute error\b/i,
			/\br[- ]?squared\b/i,
			/\br2 score\b/i,
			/^mse$/i,
			/^mae$/i,
		],
		relatedPractices: [
			'validation-checks',
			'leakage-fit-boundaries',
			'ensemble-from-oof',
			'metric-difference-anchoring',
		],
	},
	{
		id: 'f1-threshold',
		title: 'F1, F-beta, MCC & Balanced Accuracy',
		shortLabel: 'F1 / Macro-F1 / MCC',
		category: 'Discrete Classification',
		aliases: ['f1', 'f-score', 'f-beta', 'f-max', 'wfmax', 'macro f1', 'micro f1', 'mcc', 'matthews correlation', 'balanced accuracy', 'cafa6'],
		direction: 'higher-is-better',
		directionNote: '0.0–1.0 for F1 / F-beta / Balanced Accuracy · −1.0 to +1.0 for MCC',
		formulaPlain: 'Fβ = (1 + β²) × (Precision × Recall) / (β² × Precision + Recall)   |   MCC = (TP·TN − FP·FN) / √((TP+FP)(TP+FN)(TN+FP)(TN+FN))',
		intuition:
			'Scores discrete decision sets rather than raw probabilities, balancing false positives against false negatives. Macro-F1 and weighted F-max place heavy leverage on rare classes and empty-prediction handling, so the optimal probability cutoff is rarely 0.5.',
		topTraps: [
			'Using a fixed 0.5 probability threshold under class imbalance leaves major score on the table — optimal F1 cutoffs shift roughly with target prevalence and calibration.',
			'Overfitting per-class thresholds on a small validation set inflates CV sharply while degrading private LB generalization; prefer nested OOF tuning or shared/regularized thresholds.',
			'Ignoring label-set sparsity or weak-label mismatch (such as clip-level vs. frame-level audio targets) makes local F1 rankings disagree with the hidden test soundscapes.',
		],
		postProcessing: [
			'Ensemble continuous probabilities first, then optimize the decision threshold(s) on pooled out-of-fold predictions.',
			'Evaluate nested CV (tune threshold on K−1 folds, score on the held-out fold) to quantify threshold overfitting variance.',
			'For multi-label F1/F-max, test row-wise top-K fallback rules or relative-to-row-max thresholds alongside global cutoffs.',
			'When weak/sparse labels corrupt local validation, anchor changes to a statable metric comparison instead of chasing noisy threshold bumps.',
		],
		matchPatterns: [
			/\bf[- ]?score\b/i,
			/\bf[- ]?beta\b/i,
			/\bf[- ]?max\b/i,
			/\bwfmax\b/i,
			/\bpositive-class f1\b/i,
			/\bmacro[\s-]*f1\b/i,
			/\bmicro[\s-]*f1\b/i,
			/^f1$/i,
			/\bmcc\b/i,
			/\bmatthews correlation\b/i,
			/\bbalanced accuracy\b/i,
		],
		relatedPractices: [
			'sparse-label-metric-alignment',
			'rare-positive-rebalancing',
			'submission-checks',
			'model-comparison',
		],
	},
	{
		id: 'ranking-retrieval',
		title: 'Ranking & Retrieval (MAP@K / NDCG@K / MRR / Recall@K / WLRLAP)',
		shortLabel: 'MAP@K / NDCG@K / MRR',
		category: 'Retrieval & Recommendation',
		aliases: ['map@k', 'map@5', 'map@12', 'map@25', 'ndcg', 'mrr', 'recall@k', 'wlrlap', 'label ranking average precision', 'mean average precision', 'open-set retrieval'],
		direction: 'higher-is-better',
		directionNote: '0.0–1.0 · rewards putting correct items as close to rank 1 as possible',
		formulaPlain: 'MAP@K = (1/U) Σ_u (1/min(m_u, K)) Σ_{k=1..K} [ P_u(k) × rel_u(k) ]   |   NDCG@K = DCG@K / IDCG@K',
		intuition:
			'Evaluates ordered top-K candidate lists per query or user. Placing the right item at rank 1 scores far higher than rank 5, and in retrieval pipelines your final score is strictly capped by first-stage candidate recall.',
		topTraps: [
			'In two-stage retrieve-and-rerank pipelines, optimizing the reranker while ignoring candidate Recall@N caps the achievable MAP@K/NDCG@K ceiling permanently.',
			'For open-set identification (like whale photo-ID), miscalibrating the "new_individual" insertion threshold costs huge MAP@5 points across both seen and unseen entities.',
			'Duplicate predictions or mis-formatted space-delimited IDs silently waste top-K slots and forfeit recoverable precision.',
		],
		postProcessing: [
			'Always measure first-stage Recall@N separately from second-stage reranker MAP@K/NDCG@K on identical folds.',
			'Blend ranked model lists using weighted reciprocal rank fusion (RRF), rank-aware score weights, or probability calibration per model before sorting.',
			'Deduplicate every row’s candidate list and verify exact top-K length before generating the submission file.',
			'In open-set matching, tune the "unknown/new" insertion position explicitly on out-of-fold queries containing held-out unseen identities.',
		],
		matchPatterns: [
			/\bmap\s*(?:@|at)\s*\d+\b/i,
			/\bmean average precision\s*(?:@|at)\s*\d+\b/i,
			/\bndcg\b/i,
			/\bmrr\b/i,
			/\brecall\s*(?:@|at)\s*\d+\b/i,
			/\bwlrlap\b/i,
			/\blabel ranking average precision\b/i,
		],
		relatedPractices: [
			'feature-family-ablation',
			'sparse-label-metric-alignment',
			'ensemble-from-oof',
			'compute-resource-planning',
		],
	},
	{
		id: 'segmentation-detection',
		title: 'Segmentation & Detection (Dice / IoU / mAP / Event AP)',
		shortLabel: 'Dice / IoU / mAP',
		category: 'Spatial & Event Detection',
		aliases: ['dice', 'iou', 'map', 'siimdice', 'intersection over union', 'object detection ap', 'event detection ap', 'rsnaobjectdetectionap', 'rle', 'segmentation'],
		direction: 'higher-is-better',
		directionNote: '0.0–1.0 · overlap and localization quality across thresholds',
		formulaPlain: 'Dice = (2 × |A ∩ B|) / (|A| + |B|)   |   IoU = |A ∩ B| / |A ∪ B|   |   mAP = mean AP over IoU or tolerance thresholds',
		intuition:
			'Rewards exact spatial or temporal overlap between predicted masks, bounding boxes, or event timestamps and ground truth. Edge conventions — especially empty-mask scoring — can swing final leaderboard placement more than backbone swaps.',
		topTraps: [
			'Empty-vs-empty scoring rules (for instance, scoring 1.0 when both ground truth and prediction are empty, 0.0 for a single stray pixel) turn tiny mask-area thresholds into massive leaderboard swings.',
			'Optimizing pixel-level BCE alone misaligns with object-level Dice/IoU sweeps when small regions or sparse positive masks dominate the average.',
			'Blending bounding boxes with naive NMS instead of Weighted Boxes Fusion (WBF) discards high-confidence consensus coordinates and lowers IoU-sweep mAP.',
		],
		postProcessing: [
			'Separate classification ("is the target present?") and mask-pixel thresholds, tuning both jointly via out-of-fold validation.',
			'Filter tiny predicted components by minimum area / confidence threshold to eliminate costly false-positive empty masks.',
			'Use Weighted Boxes Fusion (WBF) for object detection ensembles and test-time augmentation (flips/multi-scale) for masks and boxes.',
			'For 1D temporal event detection, tune peak-finding width, NMS radius, and confidence score decay against the exact tolerance sweep.',
		],
		matchPatterns: [
			/\bdice\b/i,
			/\biou\b/i,
			/\bintersection\s*over\s*union\b/i,
			/\bobject[\s-]*detection[\s-]*ap\b/i,
			/\bevent[\s-]*detection[\s-]*ap\b/i,
			/\biou-sweep\b/i,
			/\bover iou thresholds\b/i,
		],
		relatedPractices: [
			'rare-positive-rebalancing',
			'ensemble-from-oof',
			'metric-difference-anchoring',
			'leakage-fit-boundaries',
		],
	},
	{
		id: 'forecasting',
		title: 'Forecasting (WRMSSE / SMAPE / Pinball / Weighted MAE)',
		shortLabel: 'WRMSSE / SMAPE / Pinball',
		category: 'Time Series & Forecasting',
		aliases: ['wrmsse', 'smape', 'pinball', 'weighted mae', 'mase', 'rmsse', 'quantile loss', 'forecasting metric', 'hierarchical forecasting'],
		direction: 'lower-is-better',
		directionNote: '0.0 = perfect horizon forecast · scale- and weight-sensitive',
		formulaPlain: 'SMAPE = (200/N) Σ |ŷ − y| / (|y| + |ŷ|)   |   WRMSSE = Σ_i w_i × √(MSE_i / scale_i)   |   Pinball_q(e) = max(q·e, (q−1)·e), e = y − ŷ',
		intuition:
			'Evaluates future values ordered strictly in time across horizons, often weighted by revenue/volume or aggregated across hierarchies. Unlike i.i.d. regression, relative error scaling and zero-heavy intermittent series dominate the gradient.',
		topTraps: [
			'Random K-fold leaks future lags, rolling averages, and holiday demand patterns into training — producing phantom CV scores that collapse on forward horizons.',
			'SMAPE is asymmetric for over- vs. under-prediction near zero; training directly with MSE/MAE ignores the denominator and over-predicts small-scale series.',
			'In hierarchical metrics like WRMSSE, ignoring revenue/volume weights or bottom-up summation consistency over-invests compute in low-weight noisy leaf series.',
		],
		postProcessing: [
			'Validate exclusively with temporal holdouts or rolling-origin splits whose gap matches the exact competition forecast horizon.',
			'Reconcile hierarchical forecasts (bottom-up, weighted scaling, or MinT-style reconciliation) and verify parent-child totals on out-of-time windows.',
			'Test multiplicative bias/multiplier adjustments or zero-flooring cautiously on rolling origins — avoid fitting a single multiplier to one noisy validation month.',
			'For Pinball / quantile loss, enforce monotonic quantile ordering (q10 ≤ q50 ≤ q90) before submission.',
		],
		matchPatterns: [
			/\bwrmsse\b/i,
			/\bweighted root mean squared scaled error\b/i,
			/\bsmape\b/i,
			/\bsymmetric mean absolute percentage error\b/i,
			/\bpinball\b/i,
			/\bweighted mae\b/i,
			/\bquantile loss\b/i,
			/\bmase\b/i,
		],
		relatedPractices: [
			'validation-checks',
			'metric-difference-anchoring',
			'compute-resource-planning',
			'ensemble-from-oof',
		],
	},
	{
		id: 'financial-sharpe',
		title: 'Financial & Risk-Adjusted (Sharpe / Sortino / Pearson / Spearman / Portfolio Return)',
		shortLabel: 'Sharpe / Correlation / Return',
		category: 'Finance & Risk-Adjusted',
		aliases: ['sharpe', 'hull sharpe', 'sortino', 'pearson', 'spearman', 'ic', 'information coefficient', 'portfolio return', 'volatility targeting', 'risk-adjusted'],
		direction: 'higher-is-better',
		directionNote: 'Higher risk-adjusted return or rank correlation per unit of risk/penalty',
		formulaPlain: 'Sharpe = (mean(r_excess) / std(r_excess)) × √T   |   Spearman = corr(rank(ŷ), rank(y))',
		intuition:
			'Measures signal consistency relative to volatility, drawdowns, or excess-risk penalties. In low signal-to-noise financial series, exposure sizing and volatility control often contribute more to final score than marginal prediction correlation gains.',
		topTraps: [
			'Ignoring overlapping target horizons, autocorrelation, or look-ahead standardization (z-scoring across the whole dataset) creates fake Sharpe ratios that evaporate live.',
			'Maximizing raw MSE or return ignores volatility and downside penalties — an unscaled high-variance model can score worse than a conservative dampened signal.',
			'Short public market regimes can reward extreme leverage or constant-bias bets by pure luck, triggering massive private leaderboard shakeups.',
		],
		postProcessing: [
			'Evaluate strictly with walk-forward / purged-embargoed time splits and track score stability across distinct market regimes.',
			'Separate signal modeling from portfolio construction: map forecasts into bounded positions with volatility targeting and penalty-aware exposure scaling.',
			'Regularize aggressively toward simple baselines (shrinkage, ridge, heavy bagging across seeds/windows) to fight ultra-low SNR.',
			'Compare turnover, drawdown, and exposure-capped variants — never trust a single-period Sharpe spike without stress-testing across windows.',
		],
		matchPatterns: [
			/\bsharpe\b/i,
			/\bsortino\b/i,
			/\bpearson\b/i,
			/\bspearman\b/i,
			/\bportfolio return\b/i,
			/\binformation coefficient\b/i,
		],
		relatedPractices: [
			'validation-checks',
			'leakage-fit-boundaries',
			'metric-difference-anchoring',
			'experiment-receipts',
		],
	},
	{
		id: 'simulation-elo',
		title: 'Simulation & Agent Scoring (Elo / Glicko / Win-Rate / Game Score)',
		shortLabel: 'Elo / Glicko / Game Score',
		category: 'Simulation & Agents',
		aliases: ['elo', 'glicko', 'win-rate', 'win rate', 'game score', 'orbit_wars', 'orbit wars', 'simulation', 'environment metric', 'self-play'],
		direction: 'higher-is-better',
		directionNote: 'Higher rating / episode score against the live opponent pool (typically no Private LB split)',
		formulaPlain: 'ΔElo = K × (S − E), where E = 1 / (1 + 10^((R_opp − R_self) / 400))   |   Episode score = aggregate over simulated matches',
		intuition:
			'Scores interactive agents across sequential episodes against evolving opponents rather than a fixed static test file. Relative strength depends on the opponent distribution, making deterministic replays, runtime budgets, and rating drift critical.',
		topTraps: [
			'Evaluating a new agent only against yesterday’s checkpoint causes cyclic rock-paper-scissors forgetting where win rate climbs locally while true ladder rating drops.',
			'Ignoring inference latency, memory, or episode timeout constraints causes silent forfeits that tank rating far more than minor policy flaws.',
			'Because simulation competitions have no static private holdout, small noisy live-ladder swings tempt premature overwrites of robust agents.',
		],
		postProcessing: [
			'Maintain a fixed, diverse local arena benchmark of frozen checkpoints plus scripted baselines before submitting.',
			'Record seed counts and confidence intervals for head-to-head win rates — a 55% win rate over 40 games is mostly noise.',
			'Profile worst-case step latency and enforce strict time-budget fallbacks so agents never time out mid-episode.',
			'Combine learned policies with lightweight search, safety checks, or rule-based endgame overrides only when proven on the fixed arena.',
		],
		matchPatterns: [
			/\belo\b/i,
			/\bglicko\b/i,
			/\bwin[\s-]*rate\b/i,
			/\bgame score\b/i,
			/\benvironment metric\b/i,
			/\borbit_wars\b/i,
		],
		relatedPractices: [
			'experiment-receipts',
			'compute-resource-planning',
			'model-comparison',
		],
	},
] as const;

/**
 * Dynamically maps published competition guides to metric families based on
 * each guide's real YAML `metrics` entries. Returns matched guides grouped by
 * family ID (deduplicated per family) plus an honest list of any unmatched guides.
 */
export function matchGuidesToMetrics(guides: readonly GuideForMetricMatching[]): MetricMatchResult {
	const byFamily = new Map<string, MatchedGuideEntry[]>();
	for (const family of METRIC_FAMILIES) {
		byFamily.set(family.id, []);
	}
	const unmatched: GuideForMetricMatching[] = [];

	for (const guide of guides) {
		let matchedAnyFamily = false;

		for (const family of METRIC_FAMILIES) {
			const matchedMetrics = guide.metrics.filter((metric) => {
				const haystack = `${metric.id} ${metric.name}`;
				return family.matchPatterns.some((pattern) => pattern.test(haystack));
			});
			if (matchedMetrics.length > 0) {
				matchedAnyFamily = true;
				byFamily.get(family.id)!.push({ guide, matchedMetrics });
			}
		}

		if (!matchedAnyFamily) {
			unmatched.push(guide);
		}
	}

	for (const entries of byFamily.values()) {
		entries.sort((a, b) => a.guide.title.localeCompare(b.guide.title));
	}
	unmatched.sort((a, b) => a.title.localeCompare(b.title));

	return { byFamily, unmatched };
}
