import { z } from 'astro/zod';

const entries = <T extends readonly { id: string }[]>(values: T) =>
	values.map(({ id }) => id) as [T[number]['id'], ...T[number]['id'][]];

export const taxonomy = {
	modalities: [
		{ id: 'tabular', label: 'Tabular', aliases: [], definition: 'Structured rows and columns are the primary input.' },
		{ id: 'text', label: 'Text', aliases: ['NLP'], definition: 'Natural-language or tokenized text is a primary input.' },
		{ id: 'image', label: 'Image', aliases: ['computer vision'], definition: 'Still images are a primary input.' },
		{ id: 'audio', label: 'Audio', aliases: ['speech'], definition: 'Audio signals or derived sound features are a primary input.' },
		{ id: 'video', label: 'Video', aliases: [], definition: 'Ordered video frames are a primary input.' },
		{ id: 'multimodal', label: 'Multimodal', aliases: [], definition: 'Two or more materially different input modalities are combined.' },
		{ id: 'simulation', label: 'Simulation', aliases: ['game', 'RL environment'], definition: 'An interactive simulated environment is the primary input; an agent observes state and acts across sequential episodes rather than predicting a fixed dataset.' },
	],
	tasks: [
		{ id: 'binary-classification', label: 'Binary classification', aliases: [], definition: 'Predict one of two target classes.' },
		{ id: 'multiclass-classification', label: 'Multiclass classification', aliases: [], definition: 'Predict one of more than two mutually exclusive target classes.' },
		{ id: 'multilabel-classification', label: 'Multilabel classification', aliases: [], definition: 'Predict zero or more labels for each example.' },
		{ id: 'regression', label: 'Regression', aliases: [], definition: 'Predict a numeric target.' },
		{ id: 'forecasting', label: 'Forecasting', aliases: ['time-series forecasting'], definition: 'Predict future values from ordered observations.' },
		{ id: 'ranking', label: 'Ranking', aliases: [], definition: 'Order candidates by relevance or utility.' },
		{ id: 'segmentation', label: 'Segmentation', aliases: [], definition: 'Assign a class or value to each spatial element.' },
		{ id: 'detection', label: 'Detection', aliases: [], definition: 'Locate and classify objects or events.' },
		{ id: 'retrieval', label: 'Retrieval', aliases: [], definition: 'Find relevant items for a query.' },
		{ id: 'question-answering', label: 'Question answering', aliases: ['QA'], definition: 'Produce an answer conditioned on a question and its context.' },
		{ id: 'sequential-decision-making', label: 'Sequential decision-making', aliases: ['game playing', 'control'], definition: 'Choose actions across sequential steps to maximize delayed reward; evaluation interacts with an environment rather than scoring a fixed test set.' },
	],
	datasetCharacteristics: [
		{ id: 'temporal', label: 'Temporal', aliases: [], definition: 'Observations have meaningful order or time boundaries.' },
		{ id: 'grouped-entities', label: 'Grouped entities', aliases: [], definition: 'Rows share entities or groups that constrain splitting or aggregation.' },
		{ id: 'hierarchical', label: 'Hierarchical', aliases: [], definition: 'Observations or targets have nested aggregation levels.' },
		{ id: 'imbalanced', label: 'Imbalanced', aliases: [], definition: 'Target frequencies or relevant outcomes are materially uneven.' },
		{ id: 'high-cardinality', label: 'High cardinality', aliases: [], definition: 'Categorical or identifier-like fields have many distinct values.' },
		{ id: 'sparse', label: 'Sparse', aliases: [], definition: 'Most measured values or feature entries are absent or zero.' },
		{ id: 'distribution-shift', label: 'Distribution shift', aliases: [], definition: 'Train and evaluation data differ in a relevant distribution.' },
		{ id: 'small-labeled-set', label: 'Small labeled set', aliases: [], definition: 'The labeled sample constrains model fitting or validation.' },
		{ id: 'external-data', label: 'External data', aliases: [], definition: 'A solution uses data outside the competition-provided files.' },
	],
	validationStrategies: [
		{ id: 'random-kfold', label: 'Random K-fold', aliases: [], definition: 'Randomly partition examples into K folds.' },
		{ id: 'stratified-kfold', label: 'Stratified K-fold', aliases: [], definition: 'Partition folds while approximately preserving target proportions.' },
		{ id: 'group-kfold', label: 'Group K-fold', aliases: [], definition: 'Keep each group entirely within one fold.' },
		{ id: 'temporal-holdout', label: 'Temporal holdout', aliases: [], definition: 'Train on earlier observations and validate on a later period.' },
		{ id: 'rolling-origin', label: 'Rolling origin', aliases: [], definition: 'Evaluate multiple expanding or sliding historical cutoffs.' },
		{ id: 'custom', label: 'Custom', aliases: [], definition: 'Use a documented split that does not fit another listed strategy.' },
	],
	topics: [
		{ id: 'validation', label: 'Validation', aliases: [], definition: 'Design and interpretation of out-of-sample evaluation.' },
		{ id: 'leakage', label: 'Leakage', aliases: [], definition: 'Prevent information unavailable at prediction time entering a model.' },
		{ id: 'feature-engineering', label: 'Feature engineering', aliases: [], definition: 'Transform inputs into useful model features.' },
		{ id: 'modeling', label: 'Modeling', aliases: [], definition: 'Choose, fit, or tune predictive models.' },
		{ id: 'ensembling', label: 'Ensembling', aliases: [], definition: 'Combine predictions or models.' },
		{ id: 'experiment-tracking', label: 'Experiment tracking', aliases: [], definition: 'Record experiments, configurations, and outcomes.' },
		{ id: 'compute-efficiency', label: 'Compute efficiency', aliases: [], definition: 'Plan or reduce measured computational resources.' },
		{ id: 'submissions', label: 'Submissions', aliases: [], definition: 'Prepare, validate, and submit prediction files.' },
	],
	techniques: [
		{ id: 'convolutional-network', label: 'Convolutional network', aliases: [], definition: 'Use learned spatial filters on images or other grid-like inputs.' },
		{ id: 'dense-neural-network', label: 'Dense neural network', aliases: [], definition: 'Use fully connected learned layers to map input features to outputs.' },
		{ id: 'recurrent-network', label: 'Recurrent network', aliases: ['GRU', 'LSTM', 'RNN'], definition: 'Use gated recurrent units (GRU/LSTM family) to process sequential inputs step by step; sequence construction and fold grouping determine what is validated.' },
		{ id: 'training-augmentation', label: 'Training augmentation', aliases: [], definition: 'Transform training examples while preserving the intended target; keep validation scope distinct.' },
		{ id: 'tf-idf', label: 'TF-IDF', aliases: [], definition: 'Weight text terms by document-level frequency fitted on training data.' },
		{ id: 'linear-classifier', label: 'Linear classifier', aliases: [], definition: 'Classify a vector using learned linear scores.' },
		{ id: 'transformer', label: 'Transformer', aliases: [], definition: 'Use attention-based token representations; pretrained-data scope and tuning conditions matter.' },
		{ id: 'regularized-linear-regression', label: 'Regularized linear regression', aliases: [], definition: 'Fit a linear numeric predictor with a penalty on its coefficients.' },
		{ id: 'pca', label: 'Principal component analysis', aliases: [], definition: 'Project features onto orthogonal variance directions; fitting scope affects validation.' },
		{ id: 'support-vector-machine', label: 'Support vector machine', aliases: ['SVM'], definition: 'Fit a separating margin using linear or kernel-based representations.' },
		{ id: 'adaptive-boosting', label: 'Adaptive boosting', aliases: ['AdaBoost'], definition: 'Combine weak learners while updating example weights across training rounds.' },
		{ id: 'logistic-regression', label: 'Logistic regression', aliases: [], definition: 'Fit a linear score with a logistic probability link.' },
		{ id: 'random-forest', label: 'Random forest', aliases: [], definition: 'Combine randomized decision trees.' },
		{ id: 'out-of-fold', label: 'Out-of-fold predictions', aliases: ['OOF'], definition: 'Predictions for training rows generated without fitting on those rows.' },
		{ id: 'gradient-boosting', label: 'Gradient boosting', aliases: [], definition: 'Sequentially fit weak learners to optimize a loss.' },
		{ id: 'target-encoding', label: 'Target encoding', aliases: [], definition: 'Represent categories using target-derived statistics with leakage-safe fitting.' },
		{ id: 'test-time-augmentation', label: 'Test-time augmentation', aliases: ['TTA'], definition: 'Combine predictions across transformed inference inputs.' },
		{ id: 'groupby-aggregation', label: 'Group-by aggregation', aliases: [], definition: 'Aggregate observations by one or more entity keys.' },
		{ id: 'rank-averaging', label: 'Rank averaging', aliases: [], definition: 'Average prediction ranks rather than raw prediction values.' },
		{ id: 'stacking', label: 'Stacking', aliases: [], definition: 'Fit a model over predictions from component models.' },
		{ id: 'blending', label: 'Blending', aliases: [], definition: 'Combine model predictions using a fixed or fitted rule.' },
		{ id: 'hierarchical-reconciliation', label: 'Hierarchical reconciliation', aliases: [], definition: 'Adjust forecasts to satisfy aggregation relationships.' },
		{ id: 'stratified-cross-validation', label: 'Stratified cross-validation', aliases: [], definition: 'Estimate generalization with folds that preserve target proportions.' },
		{ id: 'knowledge-distillation', label: 'Knowledge distillation', aliases: ['distillation'], definition: 'Train a student model to match a teacher model\'s output distribution, alone or alongside the true labels; which rows the teacher saw during training affects validation.' },
		{ id: 'parameter-efficient-fine-tuning', label: 'Parameter-efficient fine-tuning', aliases: ['PEFT', 'LoRA', 'QLoRA'], definition: 'Fine-tune a pretrained model by training small added or low-rank parameters while most base weights stay frozen.' },
		{ id: 'pseudo-labeling', label: 'Pseudo-labeling', aliases: ['pseudo labels'], definition: 'Train on unlabeled or external examples labeled by an earlier model\'s predictions; that model\'s errors and any overlap with validation data limit interpretation.' },
		{ id: 'probability-calibration', label: 'Probability calibration', aliases: ['calibration', 'isotonic calibration'], definition: 'Remap model scores into probabilities with a post-hoc calibrator (isotonic or Platt-style); the predictions the calibrator was fitted on — out-of-fold versus full-model — determine what the calibration validates.' },
		{ id: 'prediction-clipping', label: 'Prediction clipping', aliases: ['probability clipping'], definition: 'Constrain predicted probabilities to a bounded range so worst-case per-event loss under squared-error-style scoring is capped; the chosen bounds are metric-specific author decisions.' },
		{ id: 'reinforcement-learning', label: 'Reinforcement learning', aliases: ['RL', 'self-play'], definition: 'Learn a policy by trial-and-error interaction with an environment; self-play variants train against the current policy or a pool of past checkpoints, and long noisy training runs make isolated ablations hard to establish.' },
		{ id: 'imitation-learning', label: 'Imitation learning', aliases: ['behavior cloning', 'BC'], definition: 'Train a policy to imitate actions from a demonstrator or recorded episodes; which replays or experts the model saw constrains what the initialization proves.' },
		{ id: 'weight-quantization', label: 'Weight quantization', aliases: ['quantization'], definition: 'Represent model weights at reduced precision (for example int8 or 4-bit codebooks) to fit submission size or latency limits; quantization error can degrade quality.' },
	],
} as const;

export const modalitySchema = z.enum(entries(taxonomy.modalities));
export const taskSchema = z.enum(entries(taxonomy.tasks));
export const datasetCharacteristicSchema = z.enum(entries(taxonomy.datasetCharacteristics));
export const validationStrategySchema = z.enum(entries(taxonomy.validationStrategies));
export const topicSchema = z.enum(entries(taxonomy.topics));
export const techniqueSchema = z.enum(entries(taxonomy.techniques));
