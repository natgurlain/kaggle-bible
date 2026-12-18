---
schema_version: 1
id: competition-nvidia-nemotron-model-reasoning-challenge
meta_kaggle_id: '129716'
slug: nvidia-nemotron-model-reasoning-challenge
status: published
title: "NVIDIA Nemotron Model Reasoning Challenge: solver-generated synthetic traces, memorized rule catalogs, and two-stage training under an accuracy metric"
summary: "An evidence map of the 2026 LLM-reasoning competition in which all three reviewed podium teams SFT a LoRA adapter onto Nemotron-3-Nano-30B on synthetic problems with solver-generated reasoning traces, diverging on where the memorization/compute boundary sits: 1st place memorized a 4,205-signature cryptarithm catalog and a 5,238-sequence bit-manipulation catalog and ran DFS and catalog repair inside the trace, 2nd place reverse-engineered the data generator's grammar into disciplined traces trained with plain cross-entropy, and 3rd place split training into memorization drills and execution learning — all under an accuracy metric that grades boxed answers exactly or within a 1e-2 relative tolerance."
short_summary: "Synthetic solver-trace LoRA SFT on Nemotron-3-Nano-30B: rule catalogs, generator grammars, and two-stage recall-drill training."
reviewed_by: review-nemotron-241 subagent qwen4-35b-a3b
reviewed_at: '2026-12-09'
learning_card:
  outcome: "Explain how the three reviewed Nemotron podium solutions placed the memorization/compute boundary in solver-generated trace SFT, how their validation regimes diverged under a 50/50 public/private split, and why the measured systems are heavy-compute despite transferable low-compute ideas."
  prerequisites:
    - "Understand LoRA fine-tuning of a pretrained language model, supervised fine-tuning on synthetic reasoning traces, and deterministic solver design under a fixed generation-token budget."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized access to train.csv and the sample test.csv from the official data page after signing in and accepting the competition rules (CC BY 4.0, attribution to the NVIDIA Research team); the hidden test set of several hundred problems existed only at scoring time and is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/nvidia-nemotron-model-reasoning-challenge/data
learning_goals:
  - "Compare memorization-heavy catalog recall, generator-grammar reverse-engineering, and two-stage memorization/execution training for LLM reasoning SFT under a fixed token budget."
  - "Design validation when the hidden test set is replaced at scoring time and the public leaderboard can diverge from the private one."
  - "Evaluate when a precomputed rule catalog should be memorized by the model versus executed by a program at inference time."
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: nvidia-nemotron-model-reasoning-challenge
competition_url: https://www.kaggle.com/competitions/nvidia-nemotron-model-reasoning-challenge
end_date: '2026-06-15'
coverage: reviewed
modalities:
  - text
tasks:
  - question-answering
dataset_characteristics:
  - small-labeled-set
metrics:
  - id: nemotron-metric
    name: "NVIDIA Nemotron Metric"
    direction: maximize
    aggregation: "Accuracy: the submitted LoRA adapter (rank at most 32) is loaded onto NVIDIA Nemotron-3-Nano-30B with vLLM (temperature 0.0, top_p 1.0, max_tokens 7680, max_model_len 8192, max_num_seqs 64, gpu_memory_utilization 0.85); the metric extracts the final answer from the generated text, prioritizing the \\boxed{} LaTeX command with heuristic fallbacks to other patterns or the last numeric value, and grades a prediction correct if it matches the ground truth exactly as a string or within a relative numerical tolerance of 1e-2; the final score is the proportion of correctly answered questions. Documented in the official overview's rendered Evaluation section; the competition API records evaluation algorithm id 6150 with evaluation kernel id 109982711, maximized, under a 'custom metric' category."
    source_id: source-nemotron-official-overview
solution_ids:
  - solution-nemotron-1st
  - solution-nemotron-2nd
  - solution-nemotron-3rd
practice_ids:
  - practice-compute-planning
  - practice-experiment-receipts
source_ids:
  - source-nemotron-official-api
  - source-nemotron-official-leaderboard-api
  - source-nemotron-official-overview
  - source-nemotron-official-data
  - source-nemotron-official-rules
  - source-nemotron-official-leaderboard
  - source-nemotron-meta-inventory
  - source-nemotron-discovery-index
  - source-nemotron-1st-writeup
  - source-nemotron-2nd-writeup
  - source-nemotron-2nd-code
  - source-nemotron-3rd-writeup
  - source-nemotron-3rd-code
claims:
  - id: task-01
    statement: "The NVIDIA Nemotron Model Reasoning Challenge (March 16 – June 15, 2026, host NVIDIA) asked participants to improve reasoning accuracy on a novel NVIDIA Research benchmark: each prompt gives several input-output examples generated by a hidden transformation rule, and the model must infer the rule and apply it to a final query; the provided train.csv contained 9,500 labeled problems across seven categories — bit manipulation, equation numeric, cryptarithm, text cipher, numeral system, unit conversion and gravity — and the hidden test set was a set of several hundred problems that replaced the sample test.csv at scoring time."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-official-data
        locator: "Dataset Description; File and Field Information (train.csv, test.csv)"
        support_summary: "The data page describes the puzzle collection ('identification and application of underlying transformation rules'), the train.csv id/prompt/answer columns and the test.csv sample that 'will be replaced by a test set of several hundred problems' at scoring time."
      - source_id: source-nemotron-official-overview
        locator: "Description; Overview intro"
        support_summary: "The overview frames the competition as improving reasoning accuracy on a shared Nemotron 3 Nano baseline and a novel NVIDIA Research reasoning benchmark."
      - source_id: source-nemotron-1st-writeup
        locator: "Competition Overview"
        support_summary: "The 1st-place author enumerates the seven categories and the 9,500 labeled train.csv problems, and describes the examples-then-query task format with the boxed-answer evaluation."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition task as framed by the host; the hidden test set was not inspected because it existed only at scoring time."
    limitations: "The 9,500-row train count is author-reported by all three reviewed write-ups; the official data render is gated at the file-preview level and does not state row counts."
  - id: metric-01
    statement: "The official metric is the NVIDIA Nemotron Metric, maximized: the submitted LoRA adapter is loaded onto Nemotron-3-Nano-30B with vLLM at temperature 0.0, top_p 1.0 and max_tokens 7680, the final answer is extracted prioritizing the \\boxed{} command with heuristic fallbacks, a prediction counts as correct on an exact string match or within a 1e-2 relative numerical tolerance, and the score is the proportion of correctly answered questions."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-official-overview
        locator: "Evaluation section (accuracy wording, \\boxed{} extraction, 1e-2 tolerance, evaluation parameters table)"
        support_summary: "The rendered Evaluation section documents the accuracy definition, the boxed-answer extraction with fallbacks, the exact-string-or-1e-2 grading and the full evaluation parameter table (max_lora_rank 32, max_tokens 7680, top_p 1.0, temperature 0.0, max_num_seqs 64, gpu_memory_utilization 0.85, max_model_len 8192)."
      - source_id: source-nemotron-official-api
        locator: "evaluationAlgorithm; custom-metric category"
        support_summary: "The competition API returns evaluationAlgorithm {id 6150, name 'NVIDIA Nemotron Metric', isMax true, kernelId 109982711} and a category noting the metric is defined under the 'Evaluation' tab."
      - source_id: source-nemotron-meta-inventory
        locator: "data/competition-inventory.csv row id=129716"
        support_summary: "The inventory row records metric name 'NVIDIA Nemotron Metric', direction maximize and abbreviation 109982711 (the evaluation-kernel id)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official ranking metric on the private leaderboard; the public split is 50% of test data per the competition API (leaderboardPercentage 50)."
    limitations: "The metric kernel implementation page (kaggle.com/code/metric/nvidia-nemotron-metric) was not inspected; the heuristic fallback patterns beyond 'last numeric value' are not enumerated in the inspected renders."
  - id: submission-01
    statement: "Submissions were LoRA adapters of rank at most 32 for the Nemotron-3-Nano-30B base model, packaged into submission.zip; at evaluation time the adapter was loaded with vLLM and no program could be run to compute answers, so every reasoning step had to be produced inside the model's 7680-token generation; the competition API records 5 submissions per day with 2 scored, and the rendered rules page confirms 5 submissions per day with up to 2 final submissions for judging."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-official-overview
        locator: "Submitting section; Evaluation section"
        support_summary: "The Submitting section requires a LoRA adapter of rank at most 32 in submission.zip; the Evaluation section documents the vLLM loading and the 7680-token generation cap."
      - source_id: source-nemotron-official-api
        locator: "maxDailySubmissions 5; numScoredSubmissions 2; requiredSubmissionFilename submission.zip; fileBasedSubmissions true"
        support_summary: "The API records the submission cadence, the scored-submission count and the file-based submission requirement."
      - source_id: source-nemotron-1st-writeup
        locator: "Competition Overview"
        support_summary: "The 1st-place author states the evaluation could not run a program at evaluation time, which shaped the whole trace-design approach."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical submission rules; the rules render is complete for this competition (unlike some earlier guides' rules pages)."
    limitations: "The adapter-compatibility check details (adapter_config.json requirements) are documented on the overview; the metric kernel's exact fallback extraction was not inspected."
  - id: data-01
    statement: "The competition data comprises train.csv (id, prompt with input-output examples and the query instance, answer) and a 1.46 kB sample test.csv (id, prompt) replaced at scoring time by a several-hundred-problem hidden test set; the Data Explorer lists 2 files totaling 3.07 MB, and the data is licensed CC BY 4.0 with attribution to the NVIDIA Research team."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-official-data
        locator: "Dataset Description; File and Field Information; Data Explorer (3.07 MB, 2 files)"
        support_summary: "The data page lists the file groups and columns, the hidden-test replacement note and the Data Explorer summary."
      - source_id: source-nemotron-official-rules
        locator: "Competition-Specific Rules — Competition Data (CC BY 4.0, NVIDIA Research attribution)"
        support_summary: "The rendered rules page records the CC BY 4.0 data license and the attribution condition."
      - source_id: source-nemotron-official-api
        locator: "license {id 13, CC BY 4.0, agreementRequired false}"
        support_summary: "The competition API records the CC BY 4.0 license with no separate agreement gate."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official data-page and rules descriptions; no data files were downloaded for this record."
    limitations: "Per-category row counts in train.csv are not stated on the official page; the seven-category breakdown and the 9,500 total come from the reviewed write-ups."
  - id: rules-01
    statement: "The rendered rules page sets a maximum team size of 5, permits team mergers, allows external data and tools only when publicly available and equally accessible at no cost or meeting the host's Reasonableness Standard, requires a public notebook and solution write-up for prize eligibility, deems publicly shared competition code OSI-licensed without commercial-use limits, and licenses winners' submissions and source code under CC BY 4.0; the competition API records leaderboardPercentage 50, meaning the public leaderboard used 50% of the test data."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-official-rules
        locator: "Competition-Specific Rules (team limits, submission limits, data license, winner license); Foundational Rules sections 6 and 7"
        support_summary: "The full render documents every condition listed, including the external-data Reasonableness Standard and the public-documentation prize requirement."
      - source_id: source-nemotron-official-api
        locator: "leaderboardPercentage 50; maxTeamSize 5"
        support_summary: "The API records the 50/50 public/private split and the team-size limit, corroborating the rendered rules."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition rules as rendered on 2026-12-08; the render was complete."
    limitations: "The rendered page does not restate the evaluation metric; overview and API cover that. Whether any reviewed team used external data is not addressed in the inspected write-ups."
  - id: prizes-01
    statement: "Total prizes were USD 106,388: 1st place $25,000 + 5 DGX Sparks, 2nd $15,000 + 2, 3rd $5,000 + 1, with eight DGX Spark systems awarded across final leaderboard placements (the overview gives an approximate retail value of $4,699 per system); an Open Progress Prize of $5,000 + 1 DGX Spark went to the highest leaderboard score at the April 9 midpoint cut-off; and three Open Contribution Awards (Best Data/Synthetic Data Method, Best RL Method, Best Fine-tuning Method) each awarded 1 DGX Spark to top-10% teams. The competition API's reward clarification reads '$50,000 in cash + $56,388 in NVIDIA DGX Spark GPUs'."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-official-overview
        locator: "Prizes section (final leaderboard prizes, DGX Spark cascade, Open Progress Prize, Open Contribution Awards)"
        support_summary: "The rendered Prizes section gives the cash/hardware breakdown, the eight-spark total with the $4,699 approximate retail value, the midpoint prize and the contribution awards with the top-10% condition."
      - source_id: source-nemotron-official-api
        locator: "reward {id USD, quantity 106388, clarification}"
        support_summary: "The API records the USD 106,388 total and its cash/GPU clarification."
      - source_id: source-nemotron-meta-inventory
        locator: "data/competition-inventory.csv row id=129716 (reward USD 106388, num_prizes 3)"
        support_summary: "The inventory row corroborates the total reward and prize count."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official prize structure as rendered and as recorded by the API."
    limitations: "The overview's per-system approximate retail value (8 x $4,699 = $37,592) and the API's GPU clarification ($56,388) imply different hardware valuations; the discrepancy is recorded, not resolved. The Open Progress Prize winner (huikang per the reviewed write-ups' acknowledgements) was not verified against an official announcement."
  - id: leaderboard-01
    statement: "Kaggle's final leaderboard API lists NullSira (GoodMeatDay, re, reopon) at rank 1 with private 0.920, vli at rank 2 with private 0.908 and YS-L at rank 3 with private 0.900 — all GOLD and in the money across 4,185 teams — with public scores of 0.912, 0.884 and (for YS-L, not in the public top 5) unlisted among the inspected public rows; the rendered leaderboard page omits ranks 1-3 and 9, while every rank it does show (4-8 and 10-49) matches the API's private scores exactly; 35 teams carry write-up URLs, and the farid curated index lists 13 of them."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-official-leaderboard-api
        locator: "privateLeaderboard ranks 1-3; publicLeaderboard ranks 1-5; teams array (4,186 entries, 35 solutionWriteUpUrl values)"
        support_summary: "The API names the top three teams and members with their private scores, gives the public top-5 rows, and counts 35 write-up-bearing teams."
      - source_id: source-nemotron-official-leaderboard
        locator: "Rendered standings ranks 4-49"
        support_summary: "The rendered page begins at rank 4 and matches the API private scores for every rank present; ranks 1-3 and 9 are absent from the render."
      - source_id: source-nemotron-meta-inventory
        locator: "data/competition-inventory.csv row id=129716 (total_teams 4185, final_leaderboard_verified true)"
        support_summary: "The inventory row records 4,185 teams and the verified final leaderboard state."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official final standings as of the 2026-12-08 inspection; the API is the registered anchor for the rows the render omits."
    limitations: "The farid index lists 4,182 teams (minor discrepancy against the API/inventory 4,185, unresolved); public scores for rank-3 YS-L were not in the inspected public top rows; only one page render was fetched with no same-day re-check."
  - id: lesson-01
    statement: "All three reviewed podium solutions converged on the same core recipe — supervised fine-tuning of a LoRA adapter onto Nemotron-3-Nano-30B on programmatically generated synthetic problems with deterministic solver-generated reasoning traces, under the constraint that no program runs at evaluation time — and diverged on where the memorization/compute boundary sits: 1st place memorized two precomputed catalogs (4,205 cryptarithm signatures with candidate rows, 5,238 valid bit-manipulation rule sequences) and ran DFS consistency checks and Hamming-distance catalog repair inside the trace; 2nd place reverse-engineered the generator's grammar (21-atom bit-manipulation space, 24-rule equation space, 77-word cipher vocabulary) and encoded shift-tagged operators and length-error scoring into disciplined traces trained with plain cross-entropy; 3rd place split training explicitly — stage 1 memorized a 3,678-signature multiplication lookup table through packed recall drills, stage 2 learned execution on the full mix with drills injected to retain memory."
    kind: editorial-inference
    evidence:
      - source_id: source-nemotron-1st-writeup
        locator: "Summary; Cryptarithm — Solution; Bit Manipulation — Solution"
        support_summary: "The write-up states the memorize-vs-compute framing and documents both catalogs with their construction and in-trace use."
      - source_id: source-nemotron-2nd-writeup
        locator: "Summary; Bit manipulation — Hypothesized generator; Conclusion (adapter-as-computer: storage vs compute)"
        support_summary: "The write-up presents the generator-grammar reverse-engineering, the trace discipline and the explicit storage-vs-compute framing of the adapter."
      - source_id: source-nemotron-3rd-writeup
        locator: "Overview; Cryptarithm — Pattern lookup table; Modeling: Two-Stage Training"
        support_summary: "The write-up presents the lookup-table construction and the two-stage memorization/execution split with its ablation evidence."
    supports_claim_refs:
      - solution-nemotron-1st#signature-catalog-01
      - solution-nemotron-1st#bit-repair-01
      - solution-nemotron-2nd#generator-hypothesis-01
      - solution-nemotron-3rd#cryptarithm-csp-01
      - solution-nemotron-3rd#two-stage-01
    reproduction_ids: []
    conditions: "Editorial synthesis of three independently reviewed accounts from the same competition; the shared upstream references (huikang's discussions 689915/690307, youkinasa 701981, kemshim 703479, llkh0a's notebook) were cited by all three but not inspected, so the convergence is at the recipe level, not independent discovery."
    limitations: "Three solutions cannot establish a general procedure; each author attributes different weight to the components (e.g. the 2nd place reports complex losses and multi-stage schemes did not beat plain cross-entropy, while the 3rd place reports two-stage training beat direct training by +0.012 private)."
  - id: validation-lesson-01
    statement: "The three teams ran three different validation regimes with three different reliability stories: 1st place had too little GPU capacity for local checkpoint evaluation and used periodic Public LB submissions as a noisy external signal, later finding local validation reasonably aligned with the Public LB trend; 2nd place generated all training data synthetically and used train.csv itself as the validation set — and documented that internal validation stayed high even while a fused-QKV export bug corrupted the adapter, a caution that internal metrics can mask pipeline defects; 3rd place held out a 10% stratified split (954 rows) with augmentation exclusion and reports it tracked private LB well but not public LB, where a 0.86 wall was visible and one 0.85-public submission scored 0.90 private."
    kind: editorial-inference
    evidence:
      - source_id: source-nemotron-1st-writeup
        locator: "Leaderboard Variance and Checkpoint Selection"
        support_summary: "The write-up documents the GPU-capacity constraint, the Public LB as external signal and the later validation/LB alignment."
      - source_id: source-nemotron-2nd-writeup
        locator: "Summary (train.csv as validation set); Modeling and workflow (QKV bug, high internal validation)"
        support_summary: "The write-up states train.csv was used as validation and documents the bug episode where internal validation stayed high despite a corrupted export."
      - source_id: source-nemotron-3rd-writeup
        locator: "Validation strategy (holdout design, exclusion, public/private divergence)"
        support_summary: "The write-up documents the stratified holdout, the augmentation exclusion and the observed tracking behavior on both leaderboards."
    supports_claim_refs:
      - solution-nemotron-1st#validation-01
      - solution-nemotron-2nd#traincsv-01
      - solution-nemotron-2nd#peft-bug-01
      - solution-nemotron-3rd#validation-01
    reproduction_ids: []
    conditions: "Editorial synthesis of three author-reported validation accounts; the 50/50 public/private split (competition API) makes the public-private divergence observable but not exploitable in real time."
    limitations: "No two regimes are directly comparable — they validate different artifacts (checkpoints vs exported adapters vs held-out rows) — and none of the three reports a controlled correlation study."
  - id: compute-01
    statement: "All three reviewed solutions report substantial GPU budgets: 1st place ran about 119h of main training plus about 51h of extra training (roughly 170 GPU-hours) on the team's own workstation with one NVIDIA RTX PRO 6000 Blackwell; 3rd place trained two stages for 25.2h and 32.7h (about 58 GPU-hours) on a single RTX PRO 6000 Blackwell (96 GB); 2nd place trained for 11 hours plus 4 hours of Kaggle validation on 4x A100 80GB (about 44 accelerator-hours) at roughly 15M tokens/hr over 159.3M tokens. The competition itself offered NVIDIA RTX PRO 6000 Blackwell Server Edition G4 VMs on Google Cloud as its compute backbone, so the winning hardware class was host-provided."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-1st-writeup
        locator: "Compute and Implementation; SFT table (training time row)"
        support_summary: "The write-up names the single-GPU workstation and the ~119h/~51h training durations."
      - source_id: source-nemotron-3rd-writeup
        locator: "Training durations (paragraph and table)"
        support_summary: "The write-up gives the single-Blackwell platform and the 25.2h/32.7h stage durations."
      - source_id: source-nemotron-2nd-writeup
        locator: "Final training details (hardware, throughput, wall-clock rows)"
        support_summary: "The table gives 4x A100 80GB, ~15M tokens/hr and 11h train + 4h validate."
      - source_id: source-nemotron-official-overview
        locator: "Compute Powered by NVIDIA Blackwell on Google Cloud section"
        support_summary: "The overview documents the G4 VM / RTX PRO 6000 Blackwell Server Edition compute partnership for the challenge."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported wall-clock figures on the authors' own hardware; they cover the reported final training runs, not full experimentation histories."
    limitations: "GPU-hours are approximations ('about'); no team reports total experimentation cost, and the 2nd place's 44 accelerator-hours are computed as 4 GPUs x 11h, not separately reported. Against this guide's modest-compute preference, these measured systems are heavy: the transferable ideas (trace design, synthetic-data discipline, memorization/compute splits) are conceptually cheap, but no reviewed account demonstrates a podium score on a small budget — the closest is the 2nd place's belief that ~80M tokens (about half the final budget) could have placed second, which the author did not submit as a final entry."
  - id: leakage-01
    statement: "Leakage and validation-integrity caveats are documented by the authors themselves: the 1st place states its solver-coverage table 'essentially includes leakage' because solver design and rule extraction followed a full look at train.csv (solver 93.16% vs model 92.00% over its 9,500 rows); the 3rd place excludes validation-derived augmentations from training to reduce subtle leakage; and the 2nd place documents an exported-adapter QKV bug that internal validation failed to catch until late, with the fix moving public 0.884 -> 0.880 while private stayed 0.908."
    kind: source-reported
    evidence:
      - source_id: source-nemotron-1st-writeup
        locator: "Solver Coverage and Model Validation (caveat paragraph)"
        support_summary: "The write-up explicitly labels its coverage table as leaked and not an unbiased evaluation."
      - source_id: source-nemotron-3rd-writeup
        locator: "Validation strategy (augmentation exclusion)"
        support_summary: "The write-up documents excluding augmented samples derived from validation originals from training."
      - source_id: source-nemotron-2nd-writeup
        locator: "Modeling and workflow (QKV bug paragraph)"
        support_summary: "The write-up documents the bug, the misleadingly high internal validation and the score movements after the fix."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported caveats recorded verbatim in substance; none of the three tables is an official leakage audit."
    limitations: "The 1st place's train.csv-based figures should not be read as held-out estimates; the 2nd place's train.csv-as-validation regime carries the same class of caveat without being labeled as such; the hidden test set was never inspected."
  - id: gaps-01
    statement: "This evidence map is bounded by source gaps — the rendered leaderboard page omits ranks 1-3 and 9 (filled by the competition API, which corroborates every rendered rank), the competition's /writeups index route rendered only a 'We can't find that page' shell in the 2026-12-08 proxy fetch, the API confirms 35 write-up-bearing teams while the farid index lists 13 and only ranks 1-3 were reviewed, the upstream resources all three write-ups build on (huikang's discussions 689915 and 690307, youkinasa's 701981, kemshim's 703479, llkh0a's Unsloth notebook) were not inspected, the metric kernel implementation and the Nemotron-3-Nano-30B model card were not inspected, the 1st-place team published no code or artifacts at all, and the 2nd/3rd-place Kaggle model, notebook and dataset artifacts and repository contents were not read beyond READMEs — so those remain leads, not evidence."
    kind: editorial-inference
    evidence:
      - source_id: source-nemotron-official-leaderboard
        locator: "Render gap, 2026-12-08"
        support_summary: "The rendered standings begin at rank 4; ranks 1-3 and 9 are absent."
      - source_id: source-nemotron-discovery-index
        locator: "Index listing and /writeups route render, 2026-12-08"
        support_summary: "The farid GitHub index lists 13 solution links; the competition's own /writeups route rendered a 1,545-byte shell with a 'We can't find that page' notice and zero write-up links."
      - source_id: source-nemotron-official-leaderboard-api
        locator: "teams array"
        support_summary: "35 teams carry solutionWriteUpUrl values; only the rank 1, 2 and 3 write-ups were reviewed."
      - source_id: source-nemotron-1st-writeup
        locator: "Full render (no repository, notebook, model or dataset links)"
        support_summary: "The 1st-place write-up contains no artifact links; its Codex statement is the only implementation disclosure."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Coverage statement as of the 2026-12-08 inspection pass."
    limitations: "The 32 remaining write-up teams' accounts could change the comparative picture; they were not inspected. The 2026-12-08 audit brief separately surfaced a 10th-place lead (aiwiki.ai and the kaggle.com 10th-place-solution URL) that was also not inspected."
---

# NVIDIA Nemotron Model Reasoning Challenge: solver-generated synthetic traces, memorized rule catalogs, and two-stage training under an accuracy metric

## At a glance

The NVIDIA Nemotron Model Reasoning Challenge (Kaggle id 129716, March 16 – June 15, 2026; host NVIDIA, Featured, USD 106,388 across 3 cash prizes plus DGX Spark hardware, 4,185 teams) asked participants to improve reasoning accuracy on a novel NVIDIA Research benchmark: each prompt gives input-output examples produced by a hidden transformation rule, and a submitted LoRA adapter for Nemotron-3-Nano-30B must infer the rule and apply it to a query, all inside a 7680-token generation budget with no program allowed at evaluation time [claim:task-01]. Scoring was the NVIDIA Nemotron Metric — accuracy over the hidden test set, grading boxed answers exactly or within a 1e-2 relative tolerance, evaluated with vLLM at temperature 0.0 [claim:metric-01]. Submissions were LoRA adapters of rank at most 32 in a submission.zip [claim:submission-01]. The instructive part is the recipe convergence on the podium: all three reviewed teams SFT a LoRA adapter on programmatically generated synthetic problems with deterministic solver-generated traces, but they placed the memorization/compute boundary differently — 1st place (NullSira) memorized a 4,205-signature cryptarithm catalog and a 5,238-sequence bit-manipulation catalog and ran DFS and nearest-neighbor repair inside the trace [claim:lesson-01]; 2nd place (vli) reverse-engineered the generator's grammar into disciplined traces with plain cross-entropy [claim:lesson-01]; 3rd place (YS-L) split training into memorization drills and execution learning with a +0.012 private-score ablation [claim:lesson-01]. This is an advanced LLM-reasoning case: a fixed enumerable rule space, a hard token budget, and a memorization-versus-execution design question that generalizes beyond this competition.

**Coverage:** reviewed. Three solution records are registered — 1st place (NullSira), 2nd place (vli) and 3rd place (YS-L) — each backed by its fully rendered write-up, plus six official competition sources (overview, data, rules and leaderboard renders; competition and leaderboard APIs), the meta-Kaggle inventory row and the curated farid discovery index. Official pages were inspected through the r.jina.ai rendering proxy on 2026-12-08; the APIs were inspected as direct JSON GETs the same day. The API confirms 35 teams published write-ups; the farid index lists 13 of them; only the three reviewed podium teams have structured records, and the remaining write-ups — including the 10th-place account surfaced by the audit brief — are leads, not evidence [claim:gaps-01].

**Suggested first experiment — editorial inference:** before committing to catalog memorization, test whether a small enumerable lookup table actually transfers into traces: the 3rd-place author reports that direct single-stage training solved 0/11 held-out cryptarithm problems where two-stage (drill-memorization then execution) training solved 7/11, and his post-competition ablation gave direct 12/17 (private 0.888) versus two-stage 16/17 (private 0.900) [View evidence](#evidence-solution-nemotron-3rd-two-stage-01). A bounded first experiment is to pick one category with an enumerable rule space (numeric equations need no lookup table at all — the 2nd place's 24-rule space fit in a trace), generate a few thousand solver-trace samples, and compare single-stage SFT against a drill-pretrained two-stage run on a held-out slice before scaling. This is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes solver code for the category; it does not presume the ~58 GPU-hours the reviewed 3rd-place system actually used [claim:compute-01].

## Evidence summary

Three independent top-team accounts were inspected live on 2026-12-08, each fully rendered through the proxy and each anchored to the leaderboard API's official ranks and private scores. The 1st-place pipeline (NullSira, private 0.920) generates 220,000 main plus 140,000 extra synthetic samples with solver-attached traces, SFTs a LoRA rank-32 adapter with Unsloth, memorizes a signature catalog for cryptarithm DFS and a rule-sequence catalog for bit-manipulation repair, and selects checkpoints using the Public LB as a noisy external signal [View evidence](#evidence-solution-nemotron-1st-signature-catalog-01). The 2nd-place pipeline (vli, private 0.908) reverse-engineers the data generator — a 21-atom bit-manipulation grammar that explains 99% of the category versus the 85% public baseline, a 24-rule equation space with domain constraints, and a 77-word cipher vocabulary with an error-correction loop — and trains plain cross-entropy LoRA SFT on 4x A100 80GB for 11 hours over 159.3M synthetic tokens [View evidence](#evidence-solution-nemotron-2nd-generator-hypothesis-01). The 3rd-place pipeline (YS-L, private 0.900) builds a multiplication-pattern lookup table (3,678 signatures), intersects candidate mappings across equations into anchor assignments before backtracking, and trains in two stages — recall drills first (25.2h), then the full 72,377-sample mix (32.7h) — on a single RTX PRO 6000 Blackwell, with validation tracking private but not public scores [View evidence](#evidence-solution-nemotron-3rd-two-stage-01). Known gaps (2026-12-08 inspection): the rendered leaderboard page omits ranks 1-3 and 9 (API-filled), the /writeups index route renders as a shell, only 3 of 35 write-up teams were reviewed, and the shared upstream references were not inspected [claim:gaps-01].

## Problem, data, and evaluation

The task is rule-inference question answering over seven structured categories: bit manipulation (infer an 8-bit transformation from input-output examples), equation numeric and cryptarithm (infer hidden operator rules over two-digit or symbol-encoded equations), text cipher (word-aligned substitution decryption), numeral system (hidden Roman-numeral variant), unit conversion (hidden coefficient) and gravity (hidden gravitational constant) [claim:task-01]. Training data is train.csv — 9,500 labeled problems with id, prompt and answer columns per the official data page's file description, with the seven-category breakdown and row total author-reported by all three write-ups; the hidden test set was a several-hundred-problem replacement delivered at scoring time [claim:data-01]. The data is CC BY 4.0 with NVIDIA Research attribution [claim:rules-01].

The metric is the NVIDIA Nemotron Metric, maximized: vLLM loads the submitted adapter at temperature 0.0, top_p 1.0 and max_tokens 7680; the final answer is extracted from \boxed{} with heuristic fallbacks; correctness is an exact string match or a 1e-2 relative numeric tolerance; the score is the proportion of correct answers [claim:metric-01]. Two structural constraints shaped every reviewed solution: no program may run at evaluation time, so all computation must happen inside the generated trace, and the 7680-token cap makes trace length a first-class design variable [claim:submission-01]. The public leaderboard used 50% of the test data per the competition API — an unusually even split that makes public-private movement observable [claim:rules-01]. The rules render is complete for this competition: team size 5, 5 submissions/day with 2 scored, external data only under the host's Reasonableness Standard, public notebook plus write-up required for prize eligibility, and CC BY 4.0 winner licensing [claim:rules-01]. Prize structure: $106,388 total, with the overview's per-DGX-Spark approximate retail value ($4,699 x 8) and the API's GPU clarification ($56,388) implying different valuations — a recorded discrepancy, not a resolved one [claim:prizes-01].

## Approaches

The 1st-place solution's core decision was "what the model should memorize through synthetic traces and what it should compute inside the trace." Synthetic problems were generated programmatically — statistics extracted from train.csv, prompt structures sampled, hidden rules and values instantiated, competition-format templates rendered, and rule-based solvers attached as traces — for 220,000 main samples (890.1M tokens) and 140,000 extra bit-manipulation-heavy samples (590.7M tokens), SFT onto a LoRA rank-32 adapter with Unsloth [View evidence](#evidence-solution-nemotron-1st-pipeline-01). For cryptarithm, the naive search space (~5e10 digit-assignment and operator-rule combinations) cannot fit a trace, so the team precomputed a signature catalog by exhaustively enumerating both 2-digit operands under the 22 non-join rules: 4,205 unique signatures, each mapping to candidate rows of (rule, slot digit strings, candidate count) that the model memorizes; at inference the trace retrieves catalog candidates, anchors DFS on the smallest-candidate equation and prunes with the prompt-level mode and group constraints — reaching Public 0.89 / Private 0.908 before the bit-manipulation work [View evidence](#evidence-solution-nemotron-1st-signature-catalog-01). For bit manipulation, starting from huikang's solver, the team compressed bit columns to HEX (median generated tokens 6,771 -> 4,888, −27.8%), added majority/parity/choice rule families, and built a catalog of 5,238 valid 8-rule sequences; the trace repairs the heuristically selected sequence by checking up to 32 nearest catalog candidates under Hamming distance against the examples — the repair format was learned partly from an accidental sample whose trace ended with the ground-truth answer. With repair and extra training the system reached Public 0.91 / Private 0.920; the author's best unselected submission scored 0.932 private [View evidence](#evidence-solution-nemotron-1st-bit-repair-01).

The 2nd-place solution is a generator-grammar reconstruction. Its bit-manipulation solver posits atoms as 21 operations (rotate/shift-left/shift-right by k in 1..7) combined with six binary operations including negated-second-operand variants, with measured family shares (51.6% one-op, 18.7% two-op Shape A/B, 12.4% majority, 4.7% choice, 3.5% Shape C, 9.1% no-op); because every shift is at least 1, corner output regions are at-most-2nd-order functions, so only 10 corner functions need testing, and chains are scored by length error with over-run and Shape-C fallbacks — solving 99% of the category versus the 85% baseline [View evidence](#evidence-solution-nemotron-2nd-generator-hypothesis-01). Equation-numeric uses a 24-rule space with normal/reversed domains (measured 39.1%/60.9%), sign-marker gating and five filtering steps that always commit to a single best guess [View evidence](#evidence-solution-nemotron-2nd-equation-numeric-01). Text cipher adds an error-correction loop over the 77-word vocabulary and 4 sentence templates (1 point for length match, 10 per known letter, 1 per missing letter), improving the category from ~98.5% to ~99.5% [View evidence](#evidence-solution-nemotron-2nd-cipher-correction-01). Cryptarithm was deliberately left largely untouched (0.0960 accuracy on its 823 rows). Training was plain cross-entropy LoRA SFT — 57,600 synthetic examples, 159.3M tokens, 1 epoch — on 4x A100 80GB via Megatron-Bridge after the author found the backend switch alone raised bit-manipulation accuracy from 0.81 to 0.89 (Tinker LoRA requires a lossy SVD-to-PEFT conversion) [View evidence](#evidence-solution-nemotron-2nd-training-infra-01).

The 3rd-place solution separates memorization from execution. Its numeric solver was rewritten around two global per-problem structures (simple and digit-reversed) and a 13-operation set argued to be complete, with family co-occurrence zeros in train.csv (a*b never co-occurs with a*b±1) driving unseen-operator guessing; solve-rate ceilings were 93.79% deduce / 38.97% guess / 83.61% overall [View evidence](#evidence-solution-nemotron-3rd-numeric-solver-01). For cryptarithm, a precomputed multiplication-pattern lookup table — 100x100 operand pairs under both structures and the three multiplication-family operations, yielding 3,678 signatures and 11,334 non-empty triples — supplies per-symbol digit domains and candidate mapping rows; intersecting domains across multiplication examples merges candidates into anchor mappings (capped at 48 candidates per signature and 8 anchors), and a backtracking solver with at most 2 unknowns per equation finishes the rest, solving 24.2% of cryptarithm problems within budget [View evidence](#evidence-solution-nemotron-3rd-cryptarithm-csp-01). Training was two-stage: stage 1 memorized the lookup table through 16-packed recall drills with tags masked from loss (44,136 samples, 25.2h, 97.1% exact recall on 1,000 held-out signatures), stage 2 learned execution on the full 72,377-sample augmentation-heavy mix with 3K drills injected (32.7h); a 12K-sample experiment showed direct training solved 0/11 held-out cryptarithm problems versus 7/11 two-stage, and a post-competition ablation gave direct 12/17 (private 0.888) versus two-stage 16/17 (private 0.900) [View evidence](#evidence-solution-nemotron-3rd-two-stage-01).

## Validation strategy

The three validation regimes diverge as much as the recipes. The 1st place validated on a 15% train.csv split but, with insufficient GPU capacity to evaluate many checkpoints locally during training, used periodic Public LB submissions as a noisy external signal — averaging repeated submissions of the same checkpoint — and only later found local validation reasonably aligned with the Public LB trend, which anchored the final two-submission selection despite temperature-0 nondeterminism [View evidence](#evidence-solution-nemotron-1st-validation-01). The 2nd place generated all training data synthetically and used train.csv itself as the validation set (overall synthetic 0.9107 vs LoRA-emitted 0.9074), with results robust to learning rates 1e-4..3e-4 — but documented that internal validation stayed high even while a fused-QKV export bug corrupted the adapter's Q/K/V rows, a caution that internal metrics can mask pipeline defects [View evidence](#evidence-solution-nemotron-2nd-traincsv-01). The 3rd place held out a 10% stratified split (954 rows), excluded validation-derived augmentations from training, and reports the split tracked private LB well but not public LB — a visible 0.86 wall on public, with one 0.85-public submission scoring 0.90 private; supplementary perfect-trace-rate metrics (targets >85% bit, >95% cipher/numeric) and single-category "ceiling" runs guided variant selection [View evidence](#evidence-solution-nemotron-3rd-validation-01). No two regimes are directly comparable, and none reports a controlled correlation study [claim:validation-lesson-01].

## Top-solution comparison

| Rank | Team | Score (private) | Base recipe | Validation | Decisive technique |
| --- | --- | --- | --- | --- | --- |
| 1 | NullSira | 0.920 | Synthetic solver traces + SFT (Unsloth, LoRA 32) | 15% train split; Public LB as external signal | Memorized signature + rule-sequence catalogs; in-trace DFS and Hamming-distance repair |
| 2 | vli | 0.908 | Generator-grammar synthetic traces + plain CE SFT (Megatron-Bridge) | train.csv as validation set | 21-atom bit grammar (99% solve), length-error scoring, backend switch 0.81 -> 0.89 |
| 3 | YS-L | 0.900 | Multiplication lookup + augmentation-heavy mix, two-stage SFT | 10% stratified holdout (tracks private, not public) | Anchor intersection + backtracking CSP; drill-memorization stage (+0.012 private ablation) |

The three approaches agree on the entry ticket — deterministic solver traces over programmatically generated problems, SFT into a LoRA adapter — and diverge on the memorization/compute boundary: catalogs memorized and repaired in-trace (1st), generator grammar encoded into trace discipline (2nd), and an explicit two-stage memorization-then-execution split (3rd) [claim:lesson-01]. The 2nd and 3rd places bracket the two-stage question from opposite sides: the 3rd place reports two-stage beat direct training by +0.012 private in a post-competition ablation, while the 2nd place reports multi-stage training schemes did not convincingly beat plain cross-entropy — a genuine disagreement between two reviewed accounts, retained as such; the schemes differ (loss/learning-rate staging versus recall-drill pretraining), so the conflict may be about kind rather than degree, but no inspected source reconciles them. All three cite the same upstream references (huikang's discussions 689915 and 690307; youkinasa 701981; kemshim 703479; llkh0a's notebook), which were not inspected and remain leads [claim:gaps-01].

## Decisive techniques and evidence

Three techniques carry the comparative weight. First, catalog memorization with in-trace verification: the 1st place reports the signature catalog turned the cryptarithm search from ~5e10 combinations into a recalled candidate lookup plus DFS consistency checks, reaching 0.908 private at that stage, and the rule-sequence catalog repaired incoherent baseline sequences (the v1-not-in-catalog / v3-passes worked example), carrying the final system to 0.920 [View evidence](#evidence-solution-nemotron-1st-signature-catalog-01). Second, generator-grammar reverse-engineering: the 2nd place reports the k-in-1..7 corner-region argument cuts the bit-manipulation corner-function search to 10 functions and lifts the category solver from the 85% baseline to 99%, with synthetic-trace accuracy 0.9906 on train.csv [View evidence](#evidence-solution-nemotron-2nd-generator-hypothesis-01). Third, the memorization/execution training split: the 3rd place reports 0/11 versus 7/11 held-out cryptarithm solves in the 12K experiment and 12/17 (private 0.888) versus 16/17 (private 0.900) in the post-competition ablation — the only controlled-ish comparison any reviewed author offers for a training-scheme claim [View evidence](#evidence-solution-nemotron-3rd-two-stage-01).

Smaller documented effects: HEX compression cut median generated tokens 27.8% (1st place), enabling the added rule families and the repair step; the 3rd place's tail-bit hex notation saved ~25% tokens and enabled majority search, with rule reordering adding ~0.6% solve rate; the 2nd place's cipher error-correction loop added ~1 point of category accuracy; the 2nd place's backend switch added 0.08 bit-manipulation accuracy in one run; and the 2nd place reports diminishing returns after ~80M tokens — "I believe it would have been possible to place second in this competition with a LoRA trained on 80M tokens" — an unsubmitted counterfactual, recorded as such.

## Unsuccessful approaches

The 1st place documents: early HEX traces lowering accuracy before the synthetic-data increase recovered it; modular-arithmetic/inequality filters that were hard to pack into short traces and gave no large gain alone; and operator priors that did not transfer from equation numeric to cryptarithm [View evidence](#evidence-solution-nemotron-1st-pipeline-01). The 2nd place documents: focal loss, token-loss reweighting and multi-stage training that did not convincingly beat plain cross-entropy; the Tinker backend abandoned for Megatron-Bridge; and cryptarithm left untouched by design (0.0960) [View evidence](#evidence-solution-nemotron-2nd-training-infra-01). The 3rd place documents: direct single-stage training underperforming (0/11 and 12/17 against two-stage), and left/right-padded hex tail-bit encodings that confused the model on 9-10-example problems [View evidence](#evidence-solution-nemotron-3rd-two-stage-01). These are author-reported summaries, not measured ablation tables, except the 3rd place's two comparisons.

## Compute and reproducibility

This competition is heavy-compute, and the guide says so plainly against its modest-compute preference. The measured systems: 1st place ~119h main + ~51h extra (~170 GPU-hours) on one NVIDIA RTX PRO 6000 Blackwell on the team's own workstation; 3rd place 25.2h + 32.7h (~58 GPU-hours) on one RTX PRO 6000 Blackwell (96 GB); 2nd place 11h train + 4h validate on 4x A100 80GB (~44 accelerator-hours, 159.3M tokens at ~15M tokens/hr) [claim:compute-01]. The host offered exactly this hardware class — RTX PRO 6000 Blackwell Server Edition G4 VMs on Google Cloud — as the challenge compute backbone, so the winning configurations reflect host-provided compute rather than participant frugality. The transferable ideas are conceptually cheap — trace design, synthetic-data discipline, recall drills, catalog repair — but no reviewed account demonstrates a podium score on a small budget; the closest evidence is the 2nd place's untested belief that half the token budget sufficed for second place. No team reports total experimentation cost, and the 1st place's figures cover "almost all" experiments, not a complete accounting.

Reproducibility is uneven by design of the podium. The 1st place published nothing: no repository, notebook, model or dataset links appear in the write-up, and the authors state "All code was written with Codex. We did not write a single line of code directly. However, the ideas, analysis direction, and trace design decisions that improved the score almost never came from Codex" — recorded honestly as an author report, with implementation provenance unauditable [View evidence](#evidence-solution-nemotron-1st-codex-01). The 2nd place publishes the full workflow at github.com/livctr/nvidia-nemotron (MIT per GitHub; trace generation, training, upload and analysis scripts), credited as inspired by tonghuikang/nemotron. The 3rd place publishes end-to-end reproduction code at github.com/YS-L/nvidia-nemotron-reasoning-3rd-place-solution (MIT per its LICENSE file) with checked-in solver artifacts and validation split, plus Kaggle model, submission notebook and trace-dataset links. Only the READMEs were inspected; no code, data, weights or notebooks were downloaded or executed for this record.

## Bounded lesson

Where a task space is enumerable and the evaluation forbids running programs, the documented differentiation on this podium is placing the memorization/compute boundary deliberately — and the three reviewed placements show three defensible placements, not one correct answer. The 1st place won by memorizing exhaustive catalogs and verifying recalled candidates in-trace; the 2nd place took second by reconstructing the generator's grammar so traces needed less memorized structure; the 3rd place took third by explicitly separating recall-drill memorization from execution learning and measuring the split's value. The bounded lesson for a participant: before scaling compute, characterize the task space — if rules are enumerable, a small precomputed table plus in-trace verification (or a drill-pretraining stage) is the documented lever; if the space resists enumeration, generator analysis and trace discipline are the documented levers. The evidence cannot separate a robust procedure from leaderboard variance — the 1st place's own best unselected submission scored 0.932 against the selected 0.920 — and the 2nd place's counterfactual (80M tokens for second) remains untested [claim:lesson-01].

## Suggested first experiment

Pick one category with an enumerable rule space and build the smallest version of the documented split. Numeric equations need no lookup table at all: the 2nd place's 24-rule space with five filtering steps fit entirely inside a trace, and the 3rd place's rewritten solver reached an 83.61% training-data ceiling [View evidence](#evidence-solution-nemotron-2nd-equation-numeric-01). Generate a few thousand solver-trace samples for that category, hold out 10% stratified, and compare single-stage cross-entropy SFT against a two-stage run in which stage 1 is pure recall drills over the category's enumerable table (mirroring the 3rd-place design, which reported 0/11 versus 7/11 held-out solves and +0.012 private in the ablation) [View evidence](#evidence-solution-nemotron-3rd-two-stage-01). Stop criterion: if the drill stage does not improve held-out solves on the target category in a single-category run, do not scale to the full mix; the 3rd place treats standalone single-category validation as the variant ceiling before mix inclusion. This is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes working solver code for the category — it does not presume the reviewed systems' GPU budgets [claim:compute-01].

## Transferable lessons and limits

- Solver-generated synthetic traces with SFT is the documented common denominator of all three podium accounts; whether it transfers beyond competitions with enumerable rule spaces is untested here.
- Catalog memorization works when the catalog is an exhaustive enumeration of a fixed rule space (4,205 signatures; 5,238 sequences; 3,678 multiplication signatures) and the trace can verify recalled candidates in-trace; it does not transfer to open-ended reasoning without an enumerable space.
- The two-stage memorization/execution split has the podium's only scheme-comparison evidence (+0.012 private ablation; 0/11 vs 7/11), but the 2nd place's contrary multi-stage result is retained as a live disagreement — stage kind (recall drills vs loss/learning-rate staging) may matter more than stage count.
- Internal validation can mask export defects: the 2nd place's QKV bug stayed hidden behind high internal validation until late; pair internal metrics with an end-to-end export check before trusting them.
- Public-vs-private divergence was real and edition-specific (50/50 split; the 3rd place's 0.86 public wall); do not assume the same tracking pattern elsewhere.
- Leakage caveats are author-documented and must travel with the numbers: the 1st place's coverage table "essentially includes leakage"; train.csv-as-validation regimes carry the same class of caveat unlabeled [claim:leakage-01].
- Compute honesty: the reviewed systems cost ~170, ~58 and ~44 GPU-hours respectively on host-class hardware; the guide's modest-compute readers should treat the recipes as design lessons, not budgets [claim:compute-01].
- The 1st place's Codex disclosure shows a fully agent-written implementation reaching rank 1 with human-directed trace design — recorded as an author report, not a verified tooling claim, and with no published code to audit.

## Source limitations

- The rendered leaderboard page omits ranks 1-3 and 9; the competition API supplies them and matches every rendered rank (4-8, 10-49) exactly. One render was fetched; no same-day re-check was made.
- The competition's /writeups index route rendered only a 1,545-byte "We can't find that page" shell through the proxy on 2026-12-08 (consistent with the audit brief's shell finding); discovery used the farid curated GitHub index instead, which lists 13 of the API's 35 write-up-bearing teams.
- The data page render is gated at the file-preview level (rules-agreement wall); row counts and per-category breakdowns come from the reviewed write-ups, not the official page.
- Only 3 of 35 write-up teams were reviewed. The 10th-place write-up (kansai-kanto-kaggler, 0.880) surfaced by the audit brief — both via aiwiki.ai and the kaggle.com writeups URL — was not inspected; ranks 4-25 farid entries likewise remain leads.
- The upstream resources all three write-ups build on — huikang's Open Progress Prize Publication (discussion 689915), huikang's bit-manipulation strategy (690307), youkinasa's pattern-matching discussion (701981), kemshim's cryptarithm feedback (703479) and llkh0a's Unsloth SFT notebook — were not inspected; the Open Progress Prize winner attribution (huikang) comes from the write-ups' acknowledgements, not an official announcement.
- The metric kernel implementation page and the Nemotron-3-Nano-30B model card were not inspected; the metric's heuristic fallback extraction patterns are therefore not enumerated beyond the overview's wording.
- The 2nd and 3rd place repository contents were read only at README level (plus the YS-L LICENSE header); their Kaggle model, notebook and trace-dataset artifacts were not inspected; no commit SHAs were pinned.
- The 1st place published no artifacts; its write-up is the only implementation disclosure, including the Codex statement.
- Kaggle notebook and dataset pages were not inspected as rendered metadata for this competition; no data, weights, notebooks or code were downloaded or executed for this record.
- The farid index lists 4,182 teams against the API/inventory 4,185 — a minor discrepancy recorded, not resolved.

## Unresolved questions

- What exactly did the 32 unreviewed write-up teams do — in particular the 10th-place account and the rank-4/5/6 podium-adjacent teams, whose rendered rows show heavy submission counts (34/123/134)?
- How did the Open Progress Prize (April 9 cutoff) winners relate to the final podium, and did any midpoint method survive into the final solutions?
- Did any reviewed or unreviewed team use external data under the Reasonableness Standard, and were any Open Contribution Awards (data/RL/fine-tuning) announced?
- What is the metric kernel's full fallback extraction behavior beyond "last numeric value"?
- Was the 1st place's 0.932 unselected submission reproducible, and what distinguished it from the selected 0.920 adapter?
- How much experimentation compute beyond the reported final runs did each team actually spend?
- Does the two-stage recall-drill result replicate outside cryptarithm-style enumeration tasks, given the 2nd place's contrary multi-stage finding?

## Sources, gaps, and corrections

Sources registered for this record: the competition API and leaderboard API (direct JSON GETs); the official overview, data, rules and leaderboard page renders; the meta-Kaggle inventory row for id 129716; the farid curated discovery index; and the 1st-, 2nd- and 3rd-place write-ups plus the 2nd- and 3rd-place GitHub repositories. All were inspected live on 2026-12-08 (r.jina.ai rendering proxy for Kaggle pages at ~12s pacing with retries; direct curl for the Kaggle APIs, raw.githubusercontent.com and the GitHub API); access status, locator notes and dated render states are recorded per source. The /writeups index render state is recorded in the discovery-index source.