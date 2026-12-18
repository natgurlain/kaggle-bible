# Beginner-to-advanced learning path

The path turns the inventory into a sequence of decisions. A reader should finish each stage with a working habit and a reviewed competition lesson, then move forward when the completion gate is met. The suggested competitions are editorial starting points; they are not ranked as universally best, and the full guide can change their order when source coverage is reviewed.

## Availability and expansion gate (2026-10-02)

The stages below describe future-study skills; they do not establish runnable actual-data packages or learner comprehension. Against the [readiness contract](content-model.md#learning-project-readiness-incremental-version-1-extension), [Titanic #67](https://github.com/natgurlain/kaggle-bible/issues/67), [House Prices #70](https://github.com/natgurlain/kaggle-bible/issues/70) and [scoped M5 #72](https://github.com/natgurlain/kaggle-bible/issues/72) are actual-data verified for one recorded run each; only [Disaster Tweets #71](https://github.com/natgurlain/kaggle-bible/issues/71) remains blocked, with its recorded recovery path. Adding new ports still requires an assigned issue owner, authorized access and a dependency-ready scope before occupying a queue slot. [#73](https://github.com/natgurlain/kaggle-bible/issues/73) preserves the distinct vision/relational roles of Digit Recognizer and Home Credit.

**IEEE-CIS Fraud Detection is a published Level 3 full guide with a linked practice** at [/competitions/ieee-fraud-detection/](/competitions/ieee-fraud-detection/). The earlier [dated research audit](research.md#ieee-cis-source-access-receipt) — two readable primary reports but unreadable official task/evaluation/data/rules/leaderboard bodies — is retained as history; the published guide records its reviewed sources and comparison, and the closed qualification work is recorded in [#76](https://github.com/natgurlain/kaggle-bible/issues/76). Participant-reported metric and rank still do not close source gates. Actual-data readiness for an IEEE-CIS port remains independent of Level 1/2/3 editorial completeness and requires the [#64 project contract](https://github.com/natgurlain/kaggle-bible/issues/64).

The [ordered research queue](research.md#ordered-queue) caps active actual-data ports at three. An assigned issue owner, authorized access and dependency-ready scope are needed before occupying a slot. An advanced topic's presence here does not reserve one. Move forward using actual receipts and explainable learner artifacts; synthetic teaching runs and reviewed historical reports remain distinct evidence.

## How to use the path

Choose one competition at a time. For each one:

1. Read the official problem statement and metric.
2. Build a simple, reproducible baseline before reading every solution.
3. Keep a validation and experiment log.
4. Read the matching Kaggle Bible guide when it reaches Level 2 or Level 3.
5. Write down one transferable lesson and one condition under which it might fail.

Advance on demonstrated capability, not on leaderboard rank. A public score is feedback, not proof that the local validation is correct.

## Stage 1 — Beginner: learn the loop

Goal: load data, inspect the target, build a baseline, use the official metric, submit a valid file, and record experiments.

| Sequence | Suggested competition | What to practice | Completion gate |
| --- | --- | --- | --- |
| 1 | [Titanic — Machine Learning from Disaster](https://www.kaggle.com/competitions/titanic) | Binary classification, missing values, categorical features, a first submission | One reproducible baseline, valid submission format, and a short explanation of the split and metric |
| 2 | [House Prices — Advanced Regression Techniques](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques) | Regression, feature types, transformations, cross-validation, error inspection | Compare a simple linear/tree baseline with one feature change and keep the experiment log |
| 3 | [Digit Recognizer](https://www.kaggle.com/competitions/digit-recognizer) | Image tensors, a simple neural model, data normalization, compute budgeting | Train a small model end to end and explain how the validation score relates to the submission |
| 4 | [Natural Language Processing with Disaster Tweets](https://www.kaggle.com/competitions/nlp-getting-started) | Text cleaning, tokenization, sparse features or a small pretrained model, class errors | Compare two text representations under the same split and inspect false positives/negatives |

Choose three of the four. The fourth is useful practice but should not become a gate if a reader’s interests or compute make it a poor fit.

## Stage 2 — Intermediate: make validation and features deliberate

Goal: recognize when random validation is misleading, create features without leakage, compare models fairly, and judge whether an ensemble is worth its cost.

| Sequence | Suggested competition | What to practice | Completion gate |
| --- | --- | --- | --- |
| 5 | [Porto Seguro’s Safe Driver Prediction](https://www.kaggle.com/competitions/porto-seguro-safe-driver-prediction) | Imbalanced classification, anonymized features, AUC, feature selection and calibration questions | State why the metric changes model selection and test at least one imbalance-aware decision |
| 6 | [Home Credit Default Risk](https://www.kaggle.com/competitions/home-credit-default-risk) | Relational-table joins, aggregation windows, entity leakage checks, out-of-fold predictions | Produce one leak-audited aggregate feature and compare it with a strong tabular baseline |
| 7 | [M5 Forecasting — Accuracy](https://www.kaggle.com/competitions/m5-forecasting-accuracy) | Time-aware validation, hierarchy, multi-horizon forecasts, reconciliation and compute tradeoffs | Use a time-respecting holdout and explain which information is available at forecast time |

Complete at least two, including M5 for anyone working on forecasting. A reader who cannot afford the full M5 pipeline can use a smaller hierarchy slice; label the result as a scoped exercise.

## Stage 3 — Advanced: reason about hidden evaluation and systems

Goal: handle complex validation, composite metrics, external data, model diversity, resource constraints, and the gap between a competition system and a transferable practice.

| Sequence | Suggested competition | What to practice | Completion gate |
| --- | --- | --- | --- |
| 8 | [IEEE-CIS Fraud Detection](/competitions/ieee-fraud-detection/) — Level 3 full guide with linked practice | Entity reconstruction, temporal behavior, sparse identifiers, leakage and distribution shift | Document feature availability in time, compare a temporal-aware check, and keep external-data provenance |
| 9 | [Jigsaw Unintended Bias in Toxicity Classification](https://www.kaggle.com/competitions/jigsaw-unintended-bias-in-toxicity-classification) | Composite metrics, subgroup diagnostics, auxiliary targets, model diversity | Report the overall and subgroup metrics separately and explain which objective the model optimizes |
| 10 | [SIIM-ISIC Melanoma Classification](https://www.kaggle.com/competitions/siim-isic-melanoma-classification) | Small imbalanced vision data, leak-free folds, external data, rank averaging | Compare a single model with a diverse ensemble under a fixed fold design and account for compute |
| 11 | [Cassava Leaf Disease Classification](https://www.kaggle.com/competitions/cassava-leaf-disease-classification) | Domain-specific pretraining, augmentation, model diversity, ensemble selection | Explain why a model is diverse in error space and what evidence supports the ensemble choice |

Complete the advanced stage by producing one evidence-backed mini-guide or reproduction note. Winning scores are optional; a clear failed hypothesis is useful evidence when its conditions are recorded.

### Published beyond the path

Twenty-one further competitions carry published guides beyond the numbered sequence. Each entry keeps its earned completeness level (see the reader-facing labels in [coverage-levels.md](coverage-levels.md#reader-facing-labels)); a guide's presence here does not reserve an actual-data port or imply a runnable learner project.

| Guide | Earned level | What it covers |
| --- | --- | --- |
| [LMSYS Chatbot Arena](/competitions/lmsys-chatbot-arena/) | Level 3 — Full guide | Three-way preference classification of open LLM responses, response-order symmetry, prompt-grouped validation |
| [Humpback Whale Identification](/competitions/humpback-whale-identification/) | Level 2 — Evidence map | Open-set whale identification: per-whale classification versus embedding retrieval |
| [TGS Salt Identification](/competitions/tgs-salt-identification-challenge/) | Level 2 — Evidence map | Salt-body segmentation in seismic image tiles under mAP over IoU thresholds |
| [Cornell Birdsong Recognition](/competitions/birdsong-recognition/) | Level 3 — Full guide | Weakly labeled soundscapes under micro-F1, with validation that did not track the leaderboard |
| [Eedi — Mining Misconceptions in Mathematics](/competitions/eedi-mining-misconceptions-in-mathematics/) | Level 2 — Evidence map | Retrieve-and-rerank pipelines, synthetic MCQ training data, runtime-weighted efficiency |
| [LLM — Detect AI Generated Text](/competitions/llm-detect-ai-generated-text/) | Level 2 — Evidence map | Synthetic datamixes and a prompt-split leaderboard under an inference budget |
| [Rainforest Connection Species Audio Detection](/competitions/rfcx-species-audio-detection/) | Level 3 — Full guide | Sparse true/false-positive labels under a row-wise weighted-label-ranking metric |
| [Happywhale — Whale and Dolphin Identification](/competitions/happy-whale-and-dolphin/) | Level 2 — Evidence map | Multi-species open-set photo ID under MAP@5 with new-individual decision rules |
| [SIIM-ACR Pneumothorax Segmentation](/competitions/siim-acr-pneumothorax-segmentation/) | Level 2 — Evidence map | Pneumothorax segmentation in chest X-ray DICOMs under mean Dice with the empty-mask convention |
| [H&M Personalized Fashion Recommendations](/competitions/h-and-m-personalized-fashion-recommendations/) | Level 2 — Evidence map | Two-stage candidate generation, popularity signals, and GBDT ranking ensembles under MAP@12 |
| [Child Mind Institute — Detect Sleep States](/competitions/child-mind-institute-detect-sleep-states/) | Level 2 — Evidence map | Sleep onset/wake event detection from accelerometer series: CNN-GRU models, tolerance-aware post-processing, and LGBM rescoring |
| [ASHRAE — Great Energy Predictor III](/competitions/ashrae-energy-prediction/) | Level 2 — Evidence map | Building energy-meter forecasting under RMSLE: meter cleaning, post-processing, and leak-era validation |
| [Global Wheat Detection](/competitions/global-wheat-detection/) | Level 2 — Evidence map | Outdoor wheat-head object detection under cross-region shift: mosaic augmentation, pseudo-labeling, and EfficientDet under IoU-sweep mAP |
| [BirdCLEF+ 2026](/competitions/birdclef-2026/) | Level 2 — Evidence map | Perch v2 distillation, capped noisy-student self-training, and weighted ensembles for Pantanal bird audio under ROC AUC |
| [GoDaddy — Microbusiness Density Forecasting](/competitions/godaddy-microbusiness-density-forecasting/) | Level 2 — Evidence map | County-level microbusiness density forecasting: linear trends, outlier-cleaned XGBoost, GRU ratios, and post-processing under SMAPE |
| [March Machine Learning Mania 2026](/competitions/march-machine-learning-mania-2026/) | Level 2 — Evidence map | Bracket forecasting under Brier score: calibrated custom ratings, clipped XGB+LR blends, and market fusion |
| [NVIDIA Nemotron Model Reasoning Challenge](/competitions/nvidia-nemotron-model-reasoning-challenge/) | Level 2 — Evidence map | Synthetic solver-trace LoRA SFT on Nemotron-3-Nano-30B: rule catalogs, generator grammars, and two-stage recall-drill training |
| [Deep Past Initiative — Machine Translation](/competitions/deep-past-initiative-machine-translation/) | Level 2 — Evidence map | Akkadian-to-English translation: LLM-extracted OCR corpora, ByT5 ensembles, and MBR decoding |
| [CAFA 6 Protein Function Prediction](/competitions/cafa-6-protein-function-prediction/) | Level 2 — Evidence map | Protein language models, homology transfer, GO hierarchy consistency, and ensembling under weighted F-max |
| [Orbit Wars](/competitions/orbit-wars/) | Level 2 — Evidence map | RTS reinforcement-learning simulation: self-play PPO, imitation learning, JAX tensors, and compact networks |
| [Hull Tactical Market Prediction](/competitions/hull-tactical-market-prediction/) | Level 2 — Evidence map | Daily S&P 500 return forecasting under penalized Sharpe: volatility targeting, binary allocation, and walk-forward validation |

## Paths by constraint

| Constraint or interest | Start with | Adaptation |
| --- | --- | --- |
| CPU or very limited GPU | Titanic, House Prices, Disaster Tweets | Use small data slices and classical baselines; record what the proxy cannot establish |
| Tabular modeling | Titanic → House Prices → Home Credit → IEEE-CIS | Emphasize leakage, grouped entities, aggregation, and validation |
| Text | Disaster Tweets → Jigsaw | Learn metric design before scaling model size |
| Vision | Digit Recognizer → Cassava → SIIM-ISIC | Start with lightweight backbones and explicit augmentation/compute logs |
| Forecasting & time series | House Prices for regression habits → M5 → [ASHRAE](/competitions/ashrae-energy-prediction/) → [GoDaddy](/competitions/godaddy-microbusiness-density-forecasting/) → [Child Mind Institute](/competitions/child-mind-institute-detect-sleep-states/) → [Hull Tactical](/competitions/hull-tactical-market-prediction/) | Treat time, leak-era hygiene, event tolerance, and information availability as first-class constraints |
| Audio | [Rainforest Connection Species Audio Detection](/competitions/rfcx-species-audio-detection/) → [Cornell Birdsong Recognition](/competitions/birdsong-recognition/) → [BirdCLEF+ 2026](/competitions/birdclef-2026/) | Published guides; compare weak-label handling, soundscape shift, and distillation before scaling model size |
| Segmentation & detection | [TGS Salt Identification](/competitions/tgs-salt-identification-challenge/) → [SIIM-ACR Pneumothorax Segmentation](/competitions/siim-acr-pneumothorax-segmentation/) → [Global Wheat Detection](/competitions/global-wheat-detection/) | Published Level 2 evidence maps; compare mask/box metrics, domain shift, and fold design across seismic, medical, and outdoor scenes |
| Photo identification | [Happywhale](/competitions/happy-whale-and-dolphin/) → [Humpback Whale Identification](/competitions/humpback-whale-identification/) | Published Level 2 evidence maps; compare open-set identification and embedding retrieval before trusting per-ID accuracy |
| Retrieval, ranking & LLM pipelines | [H&M](/competitions/h-and-m-personalized-fashion-recommendations/) → [Eedi](/competitions/eedi-mining-misconceptions-in-mathematics/) → [LLM Detect](/competitions/llm-detect-ai-generated-text/) → [LMSYS Chatbot Arena](/competitions/lmsys-chatbot-arena/) → [Nemotron Reasoning](/competitions/nvidia-nemotron-model-reasoning-challenge/) → [Deep Past Translation](/competitions/deep-past-initiative-machine-translation/) | Compare two-stage candidate generation, synthetic data, runtime tracks, and generation/reranking evaluation |
| Specialized domains & simulation | [March Mania 2026](/competitions/march-machine-learning-mania-2026/) · [CAFA 6](/competitions/cafa-6-protein-function-prediction/) · [Orbit Wars](/competitions/orbit-wars/) | Calibration and market fusion, hierarchical biological label spaces, and RL/simulation match evaluation |

## Path maintenance

When a suggested competition is not yet Level 2, link to the official page and label it `guide pending`. When a suggested competition has a published guide, link its `/competitions/<slug>/` route and state its earned completeness level instead of the official page. Do not imply that a competition has a Kaggle Bible analysis just because it appears in the learning path. Replace candidates only after a source review shows that another competition teaches the same decision with clearer, more accessible evidence.
