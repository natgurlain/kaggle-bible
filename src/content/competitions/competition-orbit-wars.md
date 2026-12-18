---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Drafted 2026-12-09; published after exact-head independent review per
# docs/editorial-workflow.md, with reviewer identity and date recorded in
# the frontmatter below.
schema_version: 1
id: competition-orbit-wars
slug: orbit-wars
status: published
title: Orbit Wars
summary: >-
  A Level 2 evidence map of the four documented top solutions for a real-time-strategy
  simulation competition — the first reinforcement-learning entry in this archive:
  scaling self-play PPO to a 200M-parameter transformer under submission constraints,
  a compact 4.3M-parameter ModernBERT/1D-CNN network trained from scratch after an
  imitation-learning climb, a semantic-action PPO + PFSP system built around a JAX
  reachability tensor, and behavior cloning plus IMPALA self-play with a delayed
  moving teacher on a single consumer GPU — converging on simplified action spaces
  and self-play stability machinery across a wide compute spread.
short_summary: "Four Orbit Wars RTS reinforcement-learning solutions: self-play PPO, imitation learning, JAX tensors, and compact networks."
reviewed_by: review-orbitwars-245 subagent qwen4-35b-a3b
reviewed_at: '2026-12-09'
meta_kaggle_id: '138420'
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: orbit-wars
competition_url: https://www.kaggle.com/competitions/orbit-wars
end_date: '2026-07-07'
coverage: reviewed
modalities:
  - simulation
tasks:
  - sequential-decision-making
dataset_characteristics: []
metrics:
  - id: orbit-wars-score
    name: orbit_wars (custom environment metric)
    direction: maximize
    aggregation: >-
      Kaggle scores submissions by episodes in the orbit_wars environment and aggregates
      episode performance to determine leaderboard position; simulation competitions have
      no Private Leaderboard (rules §2.10). The metric is environment-defined (API state
      ENVIRONMENT, isMax true); no inspected official page publishes its formula, and
      leaderboard scores are truncated to one decimal.
    source_id: source-orbitwars-official-meta
solution_ids:
  - solution-orbitwars-1st
  - solution-orbitwars-2nd
  - solution-orbitwars-3rd
  - solution-orbitwars-5th
practice_ids:
  - practice-experiment-receipts
  - practice-compute-planning
source_ids:
  - source-orbitwars-official-meta
  - source-orbitwars-official-overview
  - source-orbitwars-official-rules
  - source-orbitwars-official-data
  - source-orbitwars-official-leaderboard
  - source-orbitwars-official-evaluation
  - source-orbitwars-discovery-index
  - source-orbitwars-1st-writeup
  - source-orbitwars-1st-author-page
  - source-orbitwars-1st-code
  - source-orbitwars-2nd-writeup
  - source-orbitwars-2nd-code
  - source-orbitwars-3rd-writeup
  - source-orbitwars-5th-writeup
  - source-orbitwars-5th-code
claims:
  - id: task-01
    statement: >-
      Orbit Wars (Kaggle id 138420, April – July 2026) is a real-time-strategy simulation
      competition for 2 or 4 players: conquer planets on a 100x100 board around a central
      sun by launching fleets of ships. Planets produce ships each turn proportional to
      their radius (inner planets rotate around the sun, outer planets are static), fleets
      fly in straight lines with speed scaling with fleet size (1 ship = 1/turn, larger
      fleets up to 6/turn), combat subtracts arriving ships from the garrison and flips
      ownership below 0, fleets hitting the sun are destroyed, and comets are temporary
      planets on elliptical paths. The winner is the player with the highest ship count
      when time runs out (step 500 per the first-place author) or the last player
      standing. Agents submit Python code returning [from_planet_id, angle_in_radians,
      num_ships] moves within 1 second per turn plus a 60-second overage budget, with
      submissions capped at 100MiB.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-official-overview
        locator: Game Overview and Your Agent sections
        support_summary: The overview describes the board, planets, fleets, combat, sun, comets, win condition, observation fields, and the move format.
      - source_id: source-orbitwars-1st-author-page
        locator: Description of Orbit Wars section
        support_summary: The author describes step-500 wins, 20-40 randomly generated planets, simultaneous-action play, comet evacuation, and the 1-second-per-turn plus 60-second overage budget with a 100MiB cap.
      - source_id: source-orbitwars-official-meta
        locator: briefDescription and simulation JSON fields
        support_summary: The API describes conquering planets rotating around a sun in continuous 2D space for 2 or 4 players and records simulation true.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical competition framing from the official overview and the first-place author's page.
    limitations: The official overview render does not state the step-500 limit or planet count; those details come from the first-place author's page. No game was executed for this map.
  - id: metric-01
    statement: >-
      Submissions were evaluated with the custom environment metric orbit_wars (maximize):
      episode performance is aggregated to determine leaderboard position, and simulation
      competitions have no Private Leaderboard (rules §2.10). The competition API records
      evaluationAlgorithm orbit_wars with isMax true, isEnvironment true, and state
      ENVIRONMENT; leaderboard scores are truncated to one decimal; no inspected official
      page publishes the metric formula (the /overview/evaluation route returned the same
      Getting Started content as /overview).
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-official-meta
        locator: evaluationAlgorithm and scoreTruncationNumDecimals JSON fields
        support_summary: The API names orbit_wars as the evaluation algorithm (isMax true, state ENVIRONMENT) and records one-decimal score truncation.
      - source_id: source-orbitwars-official-rules
        locator: §2.10 Scoring and Leaderboard
        support_summary: The rules state submissions are scored by episode performance aggregated to the leaderboard and that there is no Private Leaderboard in Simulation competitions.
      - source_id: source-orbitwars-official-evaluation
        locator: Rendered route content
        support_summary: The evaluation route returned the Getting Started content with no metric formula or scoring decomposition.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical competition metric; the rules' no-private-leboard statement governs split labeling.
    limitations: The metric formula is not published in the inspected sources; leaderboard scores cannot be decomposed or recomputed from this map's evidence.
  - id: closed-01
    statement: >-
      The competition closed after the 2026-07-07T23:59:00Z deadline (enabled
      2026-04-16T19:01:30Z); the API records disableSubmissions true and
      finalLeaderboardHasBeenVerified true, and the leaderboard render presents final
      standings.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-official-meta
        locator: deadline, dateEnabled, disableSubmissions, and finalLeaderboardHasBeenVerified JSON fields
        support_summary: The API records the 2026-07-07 deadline, the 2026-04-16 enable date, disabled submissions, and the verified-final-leaderboard flag.
      - source_id: source-orbitwars-official-leaderboard
        locator: Rendered final standings table
        support_summary: The rendered leaderboard presents the final standings table with team, score, agent, and solution-link columns.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical lifecycle as recorded by the API and rendered page on 2026-12-08.
    limitations: The rendered leaderboard carries no 'competition has completed' banner text; completion rests on the API flags.
  - id: prizes-01
    statement: >-
      The competition offered $50,000 in prizes across ten $5,000 tiers; the API records
      numPrizes 10 and reward USD 50000; the overview render header labels it a 'Featured
      Simulation Competition'.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-official-rules
        locator: Competition-Specific Terms prize block
        support_summary: The rules state the $50,000 total as ten $5,000 prizes.
      - source_id: source-orbitwars-official-meta
        locator: numPrizes and reward JSON fields
        support_summary: The API records ten prizes and a USD 50000 reward.
      - source_id: source-orbitwars-official-overview
        locator: Rendered header
        support_summary: The render header labels the competition 'Featured Simulation Competition'.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical prize structure.
    limitations: Prize-payout mechanics are not covered in the inspected sources.
  - id: participation-01
    statement: >-
      The API records 10,196 entrants (totalJoinedUsers), 5,196 competitors, 4,729 teams,
      and 9,047 submissions; the first-place author's page independently states 4,729
      teams.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-official-meta
        locator: totalJoinedUsers, totalCompetitors, totalTeams, totalSubmissions JSON fields
        support_summary: The API records the four participation totals.
      - source_id: source-orbitwars-1st-author-page
        locator: Summary section
        support_summary: The author states 1st place out of 4,729 teams.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical participation counts as returned by the API on 2026-12-08.
    limitations: Counts are as returned at audit time; the overview render exposes no participation section.
  - id: environment-01
    statement: >-
      The Competition Data is the agent kit — README.md, agents.md, and main.py (3 files,
      16.81 kB) under Apache 2.0 terms, gated on accepting the competition rules; the
      environment installs via kaggle-environments>=1.28.0; episode replays may be
      publicly available and downloadable; and during episode evaluation a submission may
      neither pull in external information nor send any out (no ingress or egress). The
      kit files were not downloaded for this evidence map.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-official-data
        locator: Dataset Description, Files, Size, License sections and access-gate text
        support_summary: The data page describes the Python kit folder, lists the three files with total size, states the Apache 2.0 license, and gates viewing on rule acceptance.
      - source_id: source-orbitwars-official-overview
        locator: Test Locally section
        support_summary: The overview states the environment requires kaggle-environments version 1.28.0 or later.
      - source_id: source-orbitwars-official-rules
        locator: §2.11 Environments & Public Availability; §2.12 No ingress or egress; Competition Data terms
        support_summary: The rules describe Kaggle Environments, public replay availability, the no-ingress/egress condition, and Apache 2.0 data terms.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Competition Data is an agent kit, not a static training dataset; dataset_characteristics is therefore empty for this record.
    limitations: The rules-agreement gate was not passed in this audit, so kit contents beyond the rendered listing were not inspected; no game or environment was run.
  - id: rules-01
    statement: >-
      The rules capped teams at five, allowed five submissions per day and up to two final
      submissions for judging, permitted External Data when publicly available and equally
      accessible at no cost or meeting the Reasonableness Standard ('reasonably
      accessible to all', 'minimal cost'), permitted automated machine-learning tools
      (including coding agents) with AMLT-created submissions prize-eligible, set a
      CC-BY 4.0 winner license with a detailed-description and code-repository obligation,
      and allowed Competition Data use for any purpose under Apache 2.0 terms.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-official-rules
        locator: Competition-Specific Rules §2.1–§2.6 and §2.8; Competition-Specific Terms §5–§6
        support_summary: The rules state the team and submission limits, the external-data Reasonableness Standard, the AMLT terms, winner eligibility for AMLT-created submissions, the CC-BY 4.0 winner license, and the data-use terms.
      - source_id: source-orbitwars-official-meta
        locator: maxTeamSize, maxDailySubmissions, numScoredSubmissions, license JSON fields
        support_summary: The API records the five-member team cap, five daily submissions, two scored submissions, and the Apache 2.0 license.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical contest terms re-inspected 2026-12-08.
    limitations: Not legal advice; does not summarize every eligibility condition in the rules.
  - id: approach-1st-01
    statement: >-
      Isaiah Pressman (Isaiah @ Tufa Labs, first place) trained a single
      200-million-parameter transformer for 15 billion steps of pure self-play PPO across
      both game modes, scaling the model until the 1s/turn + 60s overage and 100MiB
      constraints forced int8 linear quantization, 4-bit NormalFloat codebook quantization
      (group size 128, ~40% head-to-head wins retained), a visible-fleet cap, and a 5M
      fallback model switch in ~8% of slow-CPU 4p games; a Rust environment rewrite with
      replay parity tests fed multithreaded parallel environments; PPO was stabilized with
      policy KL and cross-entropy value loss against previous-best checkpoints and a
      >70%-evaluation-win replacement gate; the author reports ~2400 B200-hours for the
      final model (~6.3M steps per GPU-hour) and open-sourced the code.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-1st-writeup
        locator: Summary; Motivation; Implementation details (architecture, submission constraints, environment rewrite, PPO, hardware)
        support_summary: The author describes the 200M/15B self-play system, the scaling hypothesis, the quantization and fallback engineering, the Rust rewrite, the PPO stabilization recipe, and the ~2400 B200-hour compute accounting.
      - source_id: source-orbitwars-1st-author-page
        locator: Summary section
        support_summary: The author's research page repeats the 200M-parameter, 15-billion-step self-play description and the first-place statement.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author's reported system and compute; not reproduced.
    limitations: The scaling hypothesis is tested against this environment only; no controlled comparison against a smaller engineered baseline is published.
  - id: approach-2nd-01
    statement: >-
      SimJeg (Hober Malloc, second place) climbed from hand-crafted heuristic/search
      agents (top 50) through behavior cloning on shared top-player replays (top 10) and
      RL finetuning (top 5) to from-scratch self-play training started five days before
      the end: a single 4.3M-parameter ModernBERT-on-1D-CNN network for both modes with a
      no-op/all-in action space toward ETA<20 targets, trained 10B steps in three 24-hour
      stages on 8xH100 (~40K steps/second); features and masks run in Rust with JAX
      inference, 4-view (2p) or 8-view (3p/4p) rotation/permutation test-time augmentation,
      and launch thresholds of 53% and 56% for the two final submissions.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-2nd-writeup
        locator: Opening paragraphs; Overview; Architecture; Inference; Imitation learning; Reinforcement Learning sections
        support_summary: The author describes the climb, the final network and action space, the architecture and feature construction, the inference stack with TTA and thresholds, the IL dataset and results table, and the staged from-scratch RL configuration.
      - source_id: source-orbitwars-2nd-code
        locator: README opening and package-parity sections
        support_summary: The repository identifies the agent 'Hober Malloc' by SimJeg and archives the two submitted packages at thresholds 0.53 and 0.56 with a parity suite.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author's reported system and climb; not reproduced.
    limitations: The author self-reports poor ablation rigor for the RL modifications; IL-phase placements are author accounts.
  - id: approach-3rd-01
    statement: >-
      The Felix M Neumann team (third place; individual byline not exposed in the rendered
      write-up) played pure self-play PPO with prioritized fictitious self-play and no
      imitation learning: a 6.2M-parameter pre-norm transformer driven by a (B, P, P, S, 3)
      reachability tensor storing ships, launch angle, and arrival time per
      (source, target, action), computed through a JAX environment and feature-engineering
      rewrite; the action representation switched in the last week from fixed ship
      fractions to semantic intents (send-all, sortie, hold, kill-at-arrival), which the
      author reports increased learning speed substantially; entropy annealing was
      'the single most important training knob'; separate 2p and 4p models trained ~8.4B
      and ~2.7B steps on rented GPUs (final: two RTX 6000 Pros, ~19k/15k steps/second).
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-3rd-writeup
        locator: TL;DR; Architecture; Reachability tensor; Action head; Training; PFSP; Evaluation sections
        support_summary: The author describes the PPO+PFSP pure self-play approach, the reachability tensor and its JAX computation, the semantic-action switch, the entropy-schedule account, the training configuration, and the hardware path with throughput and step counts.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author's reported system; no code published; not reproduced.
    limitations: Individual authorship beyond the leaderboard team name is not established; the learning-speed and entropy claims are unquantified author judgments.
  - id: approach-5th-01
    statement: >-
      tonykozlovsky (fifth place per the write-up title; the leaderboard render omitted
      rank-5 rows) avoided learning from scratch: a policy behavior-cloned on replays from
      a top player with masked cross-entropy over legal actions was fine-tuned with an
      asynchronous IMPALA-style actor-learner RL setup using V-trace, sparse win/loss
      rewards, a pool of frozen historical opponents as a simple league, and KL
      regularization toward a delayed moving teacher, on both 2p and 4p games; the final
      models trained approximately one week on a single NVIDIA RTX 5090. The write-up is
      disclosed as generated by GPT-5.6 Sol from the released source code and the author's
      notes, reviewed and endorsed by the author.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-5th-writeup
        locator: Opening paragraphs; solution overview; RL training; opponent curriculum; delayed moving teacher; model architecture; closing disclosure
        support_summary: The write-up describes the BC-plus-IMPALA pipeline, the sparse terminal reward, the opponent league, the delayed teacher, the cross-attention architecture, and the AI-assisted-description disclosure.
      - source_id: source-orbitwars-5th-code
        locator: Repository description and README
        support_summary: The GitHub description states 'Orbit Wars 5th place solution'; the README mirrors the description and adds file pointers and the research-snapshot caveat.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported system with AI-assisted description provenance; placement author-reported (leaderboard render gap); not reproduced.
    limitations: Claims from this write-up inherit its GPT-5.6-generated, author-reviewed provenance; fifth place was not matched to an official leaderboard row in this audit.
  - id: final-scores-01
    statement: >-
      The rendered final leaderboard lists 1865.1 (rank 1, Isaiah @ Tufa Labs), 1800.1
      (rank 2, Hober Malloc), 1772.1 (rank 3, Felix M Neumann), and 1758.2 (rank 4, Jake
      Will, no write-up link), each of the first three rows linking its write-up; rows 5,
      6, 8, 9, 13, and 48 are absent from both same-day renders; medal images show gold
      for rows 1–19 and silver for rows 20–49.
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-official-leaderboard
        locator: Rendered standings rows 1–4, 7, 10–12, 14–47, 49
        support_summary: The render lists the team names, scores, medal images, and write-up links as described; the six rows are absent.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Single aggregate leaderboard (no private split; rules §2.10); scores truncated to one decimal by the API.
    limitations: The absent rows are a render gap, not established facts about those ranks; the fifth-place solution has no visible official row or score; the orbit_wars formula is not published, so scores cannot be decomposed; the leaderboard API was permission-denied on 2026-12-08 (HTTP 403 — its source record carries the dated access note and is deliberately not linked from this record), so the rendered page is the evidence.
  - id: leaderboard-dynamics-01
    statement: >-
      The first-place author reports that top players were placed predominantly in
      two-player matches during the competition and that the four-player-to-two-player
      ratio 'completely inverted' at the top of the leaderboard after the submission
      deadline — matchmaking differing before and after the deadline was 'frustrating'
      for comparison; the second-place author built an OpenSkill-based local leaderboard
      to mimic Kaggle matchmaking because the matchmaking system is unknown (citing
      discussion 707660).
    kind: source-reported
    evidence:
      - source_id: source-orbitwars-1st-writeup
        locator: Things I would do differently — Balancing two-player and four-player modes
        support_summary: The author describes the 2p clustering during the competition, the post-deadline inversion, and the regret about unbalanced training rates and missing league play.
      - source_id: source-orbitwars-2nd-writeup
        locator: Evaluation section
        support_summary: The author describes the OpenSkill local leaderboard and states Kaggle's matchmaking system is unknown.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author observations from watching agents play; no official matchmaking documentation is cited in the inspected sources.
    limitations: The inversion's effect on final-score comparability is not quantified; it is a documented limitation on reading the final standings as a single stable ladder.
  - id: validation-01
    statement: >-
      Validation in these systems is match-based, not split-based: the first author used
      head-to-head evaluation ladders against previous-best checkpoints (>70% replacement
      gate) plus quantization and fallback measurements; the second author used a 45K-sample
      IL test set from ~200 independent episodes (launch AP and target accuracy tables) and
      a Rust local arena used throughout; the third author ran 1024 parallel evaluation
      games against prior checkpoints (2p near-monotonic; 4p evaluated 1v3 against a clone)
      with PFSP win rates estimated from rollouts; the fifth author describes checkpoint
      benchmarking but publishes no numeric evaluation results. No two accounts share a
      numeric result, so the reports cannot be compared on validation.
    kind: editorial-inference
    evidence:
      - source_id: source-orbitwars-1st-writeup
        locator: Reinforcement learning with PPO; Navigating submission constraints
        support_summary: The author describes evaluation-gated checkpoint replacement and the quantization/fallback head-to-head measurements.
      - source_id: source-orbitwars-2nd-writeup
        locator: Imitation learning results table; Evaluation section
        support_summary: The author describes the IL test-set protocol with AP/accuracy tables and the Rust local arena with OpenSkill leaderboards.
      - source_id: source-orbitwars-3rd-writeup
        locator: Evaluation subsection; PFSP subsection
        support_summary: The author describes the 1024-game parallel evaluation, the 1v3 clone setup, and rollout-based PFSP win-rate estimation.
      - source_id: source-orbitwars-5th-writeup
        locator: Engineering details; RL training sections
        support_summary: The write-up mentions checkpoint benchmarking for 2p/4p without numeric results.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Editorial comparison of the four re-inspected reports (2026-12-08).
    limitations: This does not establish which evaluation protocol best predicted the final standings; self-play RL's run-to-run noise (per the third author) limits what single-run observations prove.
  - id: convergence-01
    statement: >-
      All four documented top solutions are self-play reinforcement learning; all four
      simplify the action space relative to the raw observation-action interface (first:
      target selection with continuous fleet size replacing raw angles; second: no-op or
      all-in only toward ETA<20 targets; third: semantic intents replacing fixed ship
      fractions; fifth: destination x send-amount buckets with per-planet heads), and all
      four deploy self-play stability machinery (checkpoint-evaluation gating, frozen or
      prioritized opponent pools, delayed teachers, entropy scheduling); the first and
      third authors explicitly reject imitation-learning initialization while the second
      and fifth reach the top through it.
    kind: editorial-inference
    evidence:
      - source_id: source-orbitwars-1st-writeup
        locator: Motivation; Implementation details — Keeping the observation and action encoding low level; RL with PPO
        support_summary: The author describes the target-based action space with continuous fleet sizing, pure self-play without IL, and the evaluation-gated checkpoint replacement.
      - source_id: source-orbitwars-2nd-writeup
        locator: Overview; Imitation learning; Reinforcement Learning sections
        support_summary: The author describes the no-op/all-in action space, the IL climb, and the from-scratch self-play final run.
      - source_id: source-orbitwars-3rd-writeup
        locator: TL;DR; Architecture (semantic actions); PFSP subsection
        support_summary: The author describes the semantic-action switch, pure self-play without IL, and the prioritized fictitious self-play opponent sampling.
      - source_id: source-orbitwars-5th-writeup
        locator: Solution overview; Opponent curriculum; Delayed moving teacher
        support_summary: The write-up describes the destination x bucket action classes, the frozen-opponent league, and the delayed moving teacher.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Editorial synthesis of the four re-inspected write-ups (2026-12-08).
    limitations: None of these choices is a controlled ablation; the IL-versus-scratch question is contested across authors with no shared experiment; the pattern is a placement observation, not a measured causal claim.
  - id: compute-01
    statement: >-
      The documented compute spread is wide and decreases with placement rank across the
      four records: the first author reports ~2400 B200-hours (four 8xB200 nodes, ~6.3M
      steps per GPU-hour, 8192 parallel environments in the final days); the second
      reports three 24-hour stages on 8xH100 (~40K steps/second); the third reports a
      rented-GPU path ending at two RTX 6000 Pros (~19k/15k steps/second; ~8.4B and ~2.7B
      steps); the fifth reports approximately one week on a single RTX 5090 — yet the
      fourth-place system (Jake Will) is undocumented, and no source isolates compute's
      contribution to the ordering.
    kind: editorial-inference
    evidence:
      - source_id: source-orbitwars-1st-writeup
        locator: Hardware and performance section
        support_summary: The author reports the B200 cluster, throughput, parallel-environment counts, and ~2400 B200-hours.
      - source_id: source-orbitwars-2nd-writeup
        locator: Reinforcement Learning section
        support_summary: The author reports 8xH100, ~40K steps/second, and three 24-hour training stages.
      - source_id: source-orbitwars-3rd-writeup
        locator: Training section
        support_summary: The author reports the 3090 → 5090 → RTX 6000 Pro path, SPS figures, and step counts.
      - source_id: source-orbitwars-5th-writeup
        locator: Opening paragraphs
        support_summary: The write-up states ~one week on a single RTX 5090 for the final models.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Editorial comparison of author-reported hardware across the four records (2026-12-08); rank-4 compute unknown.
    limitations: No source measures compute's causal contribution; the fifth author's single-GPU feasibility rests on the BC initialization removing discovery burden, per the write-up's own account.
  - id: lesson-01
    statement: >-
      The safest bounded takeaway is methodological: in this simulation competition the
      documented top solutions converged on simplified action spaces plus self-play
      stability machinery, with reported compute scale tracking placement rank across the
      four records — but self-play RL is brutally noisy (the third author's own caveat:
      one can realistically test whether a change speeds up learning, not whether it
      changes the ceiling), no report is a controlled ablation, and no shared numeric
      validation exists, so this is a placement pattern, not a measured preference.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-orbitwars-1st#scaling-01
      - solution-orbitwars-2nd#approach-01
      - solution-orbitwars-3rd#approach-01
      - solution-orbitwars-5th#approach-01
      - solution-orbitwars-3rd#training-01
    reproduction_ids: []
    conditions: Planning hypotheses from four historical reports; not measured results.
    limitations: Single-competition evidence; placements reflect full systems (action space, stability machinery, compute, inference engineering), not any single component.
  - id: experiment-01
    statement: >-
      A bounded first experiment for a reader with RL infrastructure: reproduce the
      smallest documented pole — behavior-cloned initialization on available replays
      followed by short self-play fine-tuning (the fifth author's recipe, ~one week on one
      consumer GPU) — with a frozen local arena of past-checkpoint evaluations; compare
      learning speed against a from-scratch self-play run of equal step budget before
      scaling anything. The experiment is proposed, not performed; no runtime or score
      expectation follows from these write-ups.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-orbitwars-5th#approach-01
      - solution-orbitwars-5th#bc-01
      - solution-orbitwars-2nd#progression-01
    reproduction_ids: []
    conditions: Proposed study design, not an experiment performed by any team; no hardware, runtime, or expected score is known.
    limitations: Does not imply the design reaches the winning scores or fits any hardware budget; replay availability is assumed and must be verified per competition.
  - id: gaps-01
    statement: >-
      Remaining gaps — the leaderboard render omitted rows 5, 6, 8, 9, 13, and 48, so the
      fifth-place solution has no visible official row, team name, or score; the leaderboard
      API was permission-denied; the /writeups index rendered only a cookie-banner shell;
      no inspected official page publishes the orbit_wars metric formula; the third-place
      write-up exposes no individual byline and links no code; nine of the thirteen curated
      discovery-index links (ranks 6, 7, 8, 9, 10, 11, 19, 48, 49) remain unverified leads;
      the fourth-place team (Jake Will) has no write-up link; the second author's IL replay
      dataset (kaggle/orbit-wars-episodes-index, 189K episodes) and Meta Kaggle score
      extraction were not inspected; and no code was executed — no reproduction was
      attempted for any solution.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-orbitwars-5th#rank-01
      - solution-orbitwars-3rd#approach-01
      - solution-orbitwars-2nd#il-01
    reproduction_ids: []
    conditions: Records what the 2026-12-08 inspection did not fill; applies to the current source set.
    limitations: Missing details do not imply the authors never published them elsewhere or that their systems were ineffective.
  - id: differentiation-01
    statement: >-
      Orbit Wars is the first reinforcement-learning/simulation entry in this archive: the
      competition API categorizes it under games, artificial intelligence, reinforcement
      learning, and simulations with simulation true, while this project's published guides
      at draft time cover tabular, text, image, and audio modalities with fixed-test-set
      prediction tasks. The differentiation is honest about its limits: the RL lessons
      documented here (action-space simplification, self-play stability machinery, compute
      spread, match-based evaluation) do not inherit from or transfer to the tabular CV
      lessons of the published guides without new evidence, and no published practice
      covers this modality (practice_ids: []).
    kind: editorial-inference
    evidence:
      - source_id: source-orbitwars-official-meta
        locator: categories and simulation JSON fields
        support_summary: The API categorizes the competition under games, artificial intelligence, reinforcement learning, and simulations and records simulation true.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: The modality categorization is source-backed; the archive-coverage comparison is project-internal context, not a source-backed claim in this record.
    limitations: A single-competition evidence map cannot establish that RL lessons generalize across simulation competitions; the zero-coverage statement holds only at draft time (2026-12-08).
learning_card:
  outcome: >-
    Compare four documented top solutions for a real-time-strategy simulation — scaled
    self-play PPO, compact from-scratch self-play, semantic-action PFSP, and BC+IMPALA —
    and explain how action-space simplification and self-play stability machinery shaped
    the final standings across a wide compute spread.
  prerequisites:
    - Understand reinforcement-learning basics (policy, reward, self-play) and the difference between match-based evaluation and fixed-test-set validation.
    - Complete a supervised baseline before comparing behavior-cloning initializations.
  actual_data_access:
    instructions: >-
      For actual-data work, obtain the authorized agent kit (Python environment files)
      from the official data page; sign-in and rule acceptance are required, and the kit
      is Apache 2.0. The environment installs via kaggle-environments>=1.28.0.
      Competition data is not bundled. No executed project is published here.
    url: https://www.kaggle.com/competitions/orbit-wars/data
learning_goals:
  - Distinguish match-based self-play evaluation from fixed-split validation when reading RL competition write-ups.
  - Compare how four teams simplified the action space (target-based continuous, no-op/all-in, semantic intents, destination x bucket) under submission constraints.
  - Explain how self-play stability mechanisms (checkpoint-eval gating, frozen-opponent pools, delayed teachers, entropy schedules) address non-stationarity.
  - Recognize the compute spread from a single consumer GPU to thousands of accelerator-hours and what behavior-cloning initialization buys.
  - Note that simulation-competition leaderboards have no public/private split and that matchmaking composition shifted around the deadline.
---

# Orbit Wars

This Level 2 evidence map is for readers comparing documented approaches to a real-time-strategy simulation task — the first reinforcement-learning competition in this archive. Kaggle's Orbit Wars asked agents to play a 2- or 4-player planet-conquest game scored by the custom environment metric orbit_wars, and closed in July 2026. [claim:task-01] [claim:metric-01] [claim:closed-01]

## At a glance

The four linked reports describe different design poles within one family: scaling self-play PPO to a 200M-parameter transformer under submission constraints (first), a compact 4.3M-parameter ModernBERT/1D-CNN network trained from scratch after an imitation-learning climb (second), a semantic-action PPO + PFSP system built around a JAX reachability tensor (third), and behavior cloning plus IMPALA self-play with a delayed moving teacher on a single consumer GPU (fifth). [claim:approach-1st-01] [claim:approach-2nd-01] [claim:approach-3rd-01] [claim:approach-5th-01] Official final leaderboard scores are visible for the top three rows (1865.1, 1800.1, 1772.1); the fifth-place row is absent from the rendered leaderboard. [claim:final-scores-01]

**Decision summary.** All four documented top solutions are self-play RL and all four simplify the action space while deploying self-play stability machinery; the imitation-learning-versus-scratch question is contested across authors (first and third reject IL initialization; second and fifth climb through it) with no shared experiment resolving it. [claim:convergence-01] Reported compute decreases with placement rank across the four records (~2400 B200-hours down to one week on a single RTX 5090), but no source isolates compute's contribution and the fourth-place system is undocumented. [claim:compute-01] The validation accounts are match-based and asymmetric — no shared numeric benchmark can be reconstructed from them. [claim:validation-01]

**Coverage:** Level 2 / Evidence map. The official overview, data page, rules, leaderboard, competition API, evaluation route, four independently authored top-place write-ups, the first-place author's research page, three pinned solution repositories, and the curated discovery index are registered. Ranks 1–3 are matched to the official final leaderboard; rank 5 is author-reported because the render omitted rows 5, 6, 8, 9, 13, and 48. No system has been reproduced, and no code was executed. This compares reported methods and validation limitations, not results from a shared benchmark. All write-up families and the official pages were inspected on 2026-12-08 through a rendering proxy or direct fetch; the render-state details are recorded in the source records and below.

## Problem, data, and evaluation

The task was to play Orbit Wars, a real-time-strategy game on a 100x100 board with a sun at the center: planets produce ships each turn proportional to their radius (inner planets rotate, outer planets are static), fleets fly in straight lines with speed scaling with fleet size, comets cross the board on elliptical paths, and the winner is the player with the highest ship count when time runs out (step 500 per the first-place author) or the last player standing. Agents submit Python code returning [from_planet_id, angle_in_radians, num_ships] moves within 1 second per turn plus a 60-second overage budget, with a 100MiB submission cap. [claim:task-01]

The Competition Data is the agent kit — README.md, agents.md, and main.py (3 files, 16.81 kB) under Apache 2.0 terms, gated on accepting the competition rules — not a static training dataset; dataset_characteristics is therefore empty for this record. The environment installs via kaggle-environments>=1.28.0, episode replays may be publicly available, and submissions may neither pull in nor send out information during episode evaluation. The kit files were not downloaded for this map. [claim:environment-01]

Evaluation used the custom environment metric orbit_wars (maximize): episode performance is aggregated to determine leaderboard position, and simulation competitions have no Private Leaderboard (rules §2.10). The API records evaluationAlgorithm orbit_wars with isMax true and state ENVIRONMENT, and truncates leaderboard scores to one decimal; no inspected official page publishes the metric formula — the /overview/evaluation route returned the same Getting Started content as /overview. [claim:metric-01]

**Leaderboard composition shifted around the deadline.** The first-place author reports top players clustered in two-player matches during the competition and the 4p:2p ratio 'completely inverted' at the top after the submission deadline; the second-place author built an OpenSkill-based local leaderboard because Kaggle's matchmaking system is unknown. Read the final standings with that limitation in mind. [claim:leaderboard-dynamics-01]

## Rules and participation

The rules capped teams at five, allowed five submissions per day and up to two final submissions for judging, permitted external data when reasonably accessible and of minimal cost or publicly equally available, permitted automated machine-learning tools (including coding agents) with AMLT-created submissions prize-eligible, set a CC-BY 4.0 winner license with a detailed-description and code-repository obligation, and allowed Competition Data use for any purpose under Apache 2.0 terms. [claim:rules-01] The competition offered $50,000 across ten $5,000 prize tiers. [claim:prizes-01] Participation was 10,196 entrants, 5,196 competitors, 4,729 teams, and 9,047 submissions. [claim:participation-01] These are historical contest terms, not current legal advice.

## Approaches

Isaiah Pressman (Isaiah @ Tufa Labs, first place) trained a single 200-million-parameter transformer for 15 billion steps of pure self-play PPO across both modes, hypothesizing Sutton's Bitter Lesson; he scaled until the 1s/turn + 60s overage and 100MiB constraints forced int8 and 4-bit NormalFloat quantization, a visible-fleet cap, and a 5M-parameter fallback switch in ~8% of slow-CPU 4p games. A Rust environment rewrite with replay parity tests fed multithreaded parallel environments; PPO was stabilized with policy KL and value losses against previous-best checkpoints and a >70%-evaluation-win replacement gate. He reports ~2400 B200-hours (~6.3M steps per GPU-hour) and open-sourced the code. [claim:approach-1st-01]

SimJeg (Hober Malloc, second place) climbed from hand-crafted heuristic agents (top 50) through behavior cloning on shared top-player replays (top 10, launch AP up to 83.80 on a 45K-sample test set) and RL finetuning (top 5) to from-scratch self-play started five days before the end: a single 4.3M-parameter ModernBERT-on-1D-CNN network for both modes, a no-op/all-in action space toward ETA<20 targets, 10B steps in three 24-hour stages on 8xH100, Rust feature/mask code with JAX inference, and 4/8-view rotation/permutation test-time augmentation with 53%/56% launch thresholds. [claim:approach-2nd-01]

The Felix M Neumann team (third place; individual byline not exposed in the rendered write-up) played pure self-play PPO with prioritized fictitious self-play and no IL: a 6.2M-parameter pre-norm transformer driven by a (B, P, P, S, 3) reachability tensor computed through a JAX environment rewrite, switching in the last week from fixed ship fractions to semantic intents (send-all, sortie, hold, kill-at-arrival) that the author reports increased learning speed substantially; entropy annealing was 'the single most important training knob'. Separate 2p and 4p models trained ~8.4B and ~2.7B steps on rented GPUs (final: two RTX 6000 Pros, ~19k/15k steps/second). [claim:approach-3rd-01]

tonykozlovsky (fifth place per the write-up title; the leaderboard render omitted rank-5 rows) behavior-cloned a policy on top-player replays with masked cross-entropy, then fine-tuned it with an asynchronous IMPALA-style actor-learner setup (V-trace, sparse win/loss rewards, a frozen-opponent league, KL regularization toward a delayed moving teacher) on both modes; the final models trained approximately one week on a single RTX 5090. The write-up is disclosed as GPT-5.6-generated from the author's released code and notes, reviewed and endorsed by the author. [claim:approach-5th-01]

The official final standings list 1865.1 (rank 1), 1800.1 (rank 2), and 1772.1 (rank 3), each row linking its write-up; rank 4 (Jake Will, 1758.2) carries no write-up link. [claim:final-scores-01]

**Evidence labels.** Source-reported means the statement is attributed to an inspected author or official source; editorial-inference means this guide's synthesis; reproduced means this project executed the claim. No Orbit Wars claim in this guide is reproduced — no code was executed and no game was run.

## Validation strategy

Validation in simulation competitions is match-based rather than split-based, and the four accounts are asymmetric. [claim:validation-01] The first author gated checkpoint replacement on >70% head-to-head wins against the previous best (1v1 and 2v2) and measured the quantized model (~40% wins vs non-quantized) and the 5M fallback (100% of winning positions converted). The second author's IL stage was validated on a 45K-sample test set from ~200 independent episodes (AP/accuracy tables across finetune and TTA variants) and used a Rust local arena with OpenSkill leaderboards throughout. The third author ran 1024 parallel evaluation games against prior checkpoints — 2p near-monotonic, 4p evaluated 1v3 against a clone he later calls suboptimal — with PFSP win rates estimated from rollouts under a 512-step opponent-pinning fix. The fifth author describes checkpoint benchmarking but publishes no numeric evaluation results. Because no account shares a numeric result, the reports cannot be compared on validation; the third author's own caveat — self-play RL can realistically test whether a change speeds up learning, not whether it changes the final ceiling — bounds what any of these accounts can prove.

## Top-solution comparison

Compare the documented architecture and validation choices below; scores come from the official rendered leaderboard, not from the write-ups.

| Dimension | [First place](#solution-solution-orbitwars-1st-title) Isaiah Pressman | [Second place](#solution-solution-orbitwars-2nd-title) SimJeg | [Third place](#solution-solution-orbitwars-3rd-title) Felix M Neumann | [Fifth place](#solution-solution-orbitwars-5th-title) tonykozlovsky |
| --- | --- | --- | --- | --- |
| Learning | Pure self-play PPO (no IL) | IL climb → from-scratch self-play PPO | Pure self-play PPO + PFSP (no IL) | Behavior cloning → IMPALA self-play |
| Model | 200M-param transformer (38 blocks, 768-dim) | 4.3M ModernBERT + 1D-CNN (XXS) | 6.2M-param pre-norm transformer | 128-hidden cross-attention stack (16 blocks) |
| Action space | Target selection + continuous fleet size | no-op / all-in toward ETA<20 | Semantic intents (send-all/sortie/hold/kill-at-arrival) | Destination x send-amount buckets |
| Stability machinery | >70%-win eval gate vs previous best; KL/value loss vs previous best | Frozen-checkpoint pool (early); staged LR decay | PFSP with 512-step opponent pinning; entropy annealing | Frozen-opponent league; delayed moving teacher (KL) |
| Compute (reported) | ~2400 B200-hours (4×8×B200) | 3 × 24h stages, 8×H100 | Rented GPUs → 2× RTX 6000 Pro (~8.4B/2.7B steps) | ~1 week, single RTX 5090 |
| Inference engineering | int8 + 4-bit NFloat quantization; 5M fallback switch | Rust features/masks + JAX; 4/8-view TTA; 53%/56% thresholds | JAX env/features (compile-time risk noted) | AOTInductor CPU export; C++ runner; separate 2P/4P artifacts |
| Final score (official) | 1865.1 | 1800.1 | 1772.1 | not visible (render gap) |
| Code | github.com/IsaiahPressman/kaggle-orbit-wars (README inspected) | github.com/SimJeg/orbit-wars (README inspected) | None linked | github.com/tonykozlovsky/orbit-wars-2026-pub (README inspected) |
| Rank verification | Official final leaderboard row 1 | Official final leaderboard row 2 | Official final leaderboard row 3 | Author report (rows 5, 6, 8, 9, 13, 48 absent from render) |

The approaches agree that the game's continuous simultaneous-action structure and the submission budget make action-space simplification and inference engineering the hard parts; they differ on the learning axis (scratch scaling vs IL-initialized vs PFSP), on model scale (200M down to 4.3M parameters), and on compute. No simpler documented solution offers a verified better tradeoff — the fifth-place single-GPU recipe is the simplest pole, but its write-up is AI-assisted and its placement is not officially matched here. [claim:convergence-01] [claim:compute-01]

## Decisive techniques and evidence

**Action-space simplification (all four; documented, not isolated).** Every documented top solution collapsed the raw action interface: the first replaced raw angles with target selection plus continuous fleet size (tried planet-fleet cross-attention and discrete fleet-size bins as 'unnecessary and less elegant'); the second reduced to no-op/all-in toward ETA<20 targets; the third replaced fixed fractions with semantic intents and reports a large learning-speed gain; the fifth used destination x send-amount bucket classes per planet. None is a controlled ablation, and the third author notes RL noise limits what single-run observations prove. [claim:convergence-01]

**Self-play stability machinery (all four; present, not isolated).** Non-stationary self-play destabilizes without intervention: the first gated checkpoint replacement on >70% head-to-head wins and stabilized with KL/value losses against previous-best checkpoints; the second used staged learning rates and (early on) a frozen-checkpoint pool later dropped; the third implemented PFSP with a 512-step opponent-pinning bug fix and entropy annealing; the fifth maintained a frozen-opponent league and a delayed moving teacher. The first author regrets omitting league play entirely. [claim:convergence-01]

**Imitation-learning initialization: contested across authors.** The second and fifth authors reached the top through BC/IL initialization (the second's IL table shows launch AP 81.73 → 83.80 across variants; the fifth frames BC as avoiding 'discovering basic behavior'); the first explicitly avoided IL ('pure self-play reinforcement learning') on Bitter Lesson grounds, and the third played 'no imitation learning'. No shared experiment compares the poles; the second author wishes he had started from scratch earlier, while his IL stage still shaped his architecture and feature space. [claim:convergence-01]

**Environment rewrite and parity engineering (all four; engineering practice, not a learned component).** The first rewrote the environment in Rust with replay parity tests; the second runs features/masks in Rust (and ported them to C for PufferLib); the third rewrote environment and features in JAX while warning that XLA compile times are risky on the evaluation servers; the fifth ships a C++ simulation checkable against the reference Python implementation ('a faster environment is only useful if it produces exactly the same game transitions'). Speed infrastructure appears in every account, but no source measures its placement contribution. [claim:convergence-01]

**Also present but unevaluated in isolation:** quantization and the 5M fallback (first place only), 4/8-view TTA and launch thresholds (second), FiLM conditioning and attention biases (third), BF16/torch.compile throughput work (fifth), and the coding-agent workflows all four authors describe (first: fully agentic with Codex; second: Codex/GPT-5.5 porting; third: Cursor Ultra with 'no library'; fifth: GPT-5.6-written description). The rules permit AMLT-created submissions to win prizes. [claim:rules-01]

## Bounded lesson

The safest takeaway is methodological: for a continuous simultaneous-action simulation scored by an environment metric, the documented top solutions converged on simplified action spaces plus explicit self-play stability machinery, with reported compute scale tracking placement rank across the four records — but self-play RL is brutally noisy, no report is a controlled ablation, and no shared numeric validation exists, so this is a placement pattern, not a measured preference. [claim:lesson-01]

## Suggested first experiment

For a reader with RL infrastructure: reproduce the smallest documented pole — behavior-cloned initialization on available replays followed by short self-play fine-tuning (the fifth author's recipe) — with a frozen local arena of past-checkpoint evaluations, and compare learning speed against a from-scratch self-play run of equal step budget before scaling anything. Report each evaluation batch separately; do not infer compute requirements or expected scores from these write-ups, none of which publishes a shared numeric validation. [claim:experiment-01]

## Gaps

The inspected sources do not provide a shared numeric validation benchmark, the orbit_wars metric formula, an officially matched fifth-place row, or any executed receipt. [claim:gaps-01] Specifically: the leaderboard render omitted rows 5, 6, 8, 9, 13, and 48 (no official row, team name, or score for fifth place); the leaderboard API was permission-denied; the /writeups index rendered only a cookie-banner shell; the third-place write-up exposes no individual byline and links no code; nine of the thirteen curated discovery-index links (ranks 6, 7, 8, 9, 10, 11, 19, 48, 49) remain unverified leads; the fourth-place team (Jake Will) has no write-up link; the second author's IL replay dataset (kaggle/orbit-wars-episodes-index, 189K episodes shared by @bovard) and the Meta Kaggle score extraction were not inspected; and no code was executed — the three pinned repositories were inspected at their READMEs only. [claim:gaps-01]

## Unsuccessful approaches

Each attempt below was described by its author as unsuccessful; none of them is a controlled ablation.

The first-place author reports that an action mask preventing obviously silly launches made the trained model worse (hypothesized to force the model to internally model more physics), that 3-bit encodings lost more than they gained under the 100MiB cap, that gamma=1.0 produced a stall play-style wasting training compute on decided games, and that prioritizing 90% two-player training in the second half was a mistake once the post-deadline leaderboard inverted toward 4p. [View the first-place solution record](#solution-solution-orbitwars-1st-title)

The second-place author reports two RL failure modes — 'the agent never launched' (mitigated by launch-logit shifting, a 5x launch-distribution entropy coefficient, and a 40-no-action-step rollout cutoff he flags as maybe a bad idea) and 4p mutual neutralization until the 500-step limit (mitigated by the -1/+0.5/+1 reward scheme) — plus autoresearch-like rule-based approaches that 'quickly plateaued', and dropped IL-era ideas (ship-fraction heads, horizons beyond T=20, size variants, target-mask positional bias). He self-reports poor ablation rigor. [View the second-place solution record](#solution-solution-orbitwars-2nd-title)

The third-place author reports a crucial bug unearthed 36 hours before the end that 'severely crippled my 4p performance', JAX compile-time timeouts on 4p games on the evaluation servers, the suboptimal 1v3-clone 4p evaluation design, and that at least three times as many runs as those shown plateaued or crashed to 0. [View the third-place solution record](#solution-solution-orbitwars-3rd-title)

The fifth-place write-up documents no unsuccessful attempts; its account describes progression and design choices rather than failed experiments. This does not mean no experiments failed. [View the fifth-place solution record](#solution-solution-orbitwars-5th-title)

## Compute and reproduction

The documented compute spread decreases with placement rank across the four records: ~2400 B200-hours (first), three 24-hour stages on 8xH100 (second), a rented-GPU path ending at two RTX 6000 Pros with ~8.4B/2.7B steps (third), and approximately one week on a single RTX 5090 (fifth). [claim:compute-01] The fifth author's single-GPU feasibility rests on the BC initialization removing most discovery burden, per the write-up's own account; the first author explicitly framed his approach around having the requisite compute. No source measures compute's causal contribution to placement, and the fourth-place system is undocumented.

Code availability: the first, second, and fifth place authors link public repositories (MIT, Apache-2.0, MIT licenses respectively), inspected at pinned revisions on 2026-12-08 (32b3ec90, f7d06acc, c386f7af); the third-place write-up links no code. No repository was executed, no reproduction was attempted, and no reproduction receipt exists for any solution. The second repository bundles the checkpoint (checkpoint/weight.npz) and describes a submission-parity suite; the fifth repository is a research snapshot whose configs contain original-machine checkpoint paths. [claim:gaps-01]

## Transferable lessons and limits

**What could transfer.** Three documented hypotheses carry over to other simulation competitions, as hypotheses only: (a) simplifying the action space (target-based, intent-based, or bucketed actions) can beat raw-angle control — all four documented top solutions did so, though none ablates it; (b) self-play stability machinery (checkpoint-evaluation gating, frozen/prioritized opponent pools, delayed teachers, entropy schedules) addresses the non-stationarity that naive self-play exhibits — the fifth author names the failure mode explicitly; and (c) behavior-cloning initialization is a low-compute pole that can reach top-five play on a single consumer GPU, per the fifth author's account. [claim:convergence-01] [claim:compute-01]

**When it does not transfer.** The compute ordering is not causal evidence: rank-4's system is undocumented and no source isolates compute's contribution. Competition-specific fitted values (launch thresholds 53%/56%, T=19/20 horizons, entropy schedules, the reachability tensor's collision rules) do not transfer without recomputation. Simulation leaderboards have no public/private split and the matchmaking composition shifted around the deadline, so final standings should not be read as a stable ladder. Single-competition evidence with no shared validation cannot establish causal gains for any transferred idea. [claim:leaderboard-dynamics-01] [claim:validation-01]

**A disconfirming experiment.** Run the fifth author's BC+IMPALA recipe and a from-scratch self-play run at equal step budget on the same environment with a frozen evaluation arena; if the IL-initialized run does not learn faster or reach comparable strength, the 'BC as low-compute pole' hypothesis does not hold for that environment. This experiment is proposed, not measured. [claim:experiment-01]

**Differentiation from the published guides.** This project's published guides at draft time cover tabular, text, image, and audio modalities with fixed-test-set prediction tasks (forecasting, classification, regression, segmentation). Orbit Wars is the first reinforcement-learning/simulation entry: its evidence concerns agent training, self-play stability, and match-based evaluation under environment scoring, and its lessons do not inherit from the tabular CV lessons of the published guides without new evidence. That is the honest differentiation — a modality gap filled, not a deeper version of an existing pattern. [claim:differentiation-01]

**Canonical practices.** Linked as general related reading: [experiment receipts](/practices/experiment-receipts/) and [compute planning](/practices/compute-resource-planning/). The action-space, stability, and IL-pole observations above remain single-competition observations and do not inherit from any published practice's evidence registry.

## Sources, gaps, and corrections

The task, metric, lifecycle, prizes, participation, rules, and final standings are linked to Kaggle's official pages and competition API. The approach descriptions, validation accounts, unsuccessful attempts, compute reports, and the leaderboard-dynamics observation are from independent participant write-ups, the first-place author's research page, and the pinned repositories. Ranks 1–3 are matched to the official final leaderboard; rank 5 is author-reported; no score, hardware capacity, or reproduction claim is inferred from rankings. [claim:task-01] [claim:metric-01] [claim:closed-01] [claim:prizes-01] [claim:participation-01] [claim:environment-01] [claim:rules-01] [claim:final-scores-01] [claim:leaderboard-dynamics-01]

Readable links: official overview <https://www.kaggle.com/competitions/orbit-wars/overview>, data page <https://www.kaggle.com/competitions/orbit-wars/data>, rules <https://www.kaggle.com/competitions/orbit-wars/rules>, leaderboard <https://www.kaggle.com/competitions/orbit-wars/leaderboard>, competition API <https://www.kaggle.com/api/i/competitions.CompetitionService/GetCompetition?competitionName=orbit-wars>, first-place write-up <https://www.kaggle.com/competitions/orbit-wars/writeups/1st-place-solution-scaling-reinforcement-learnin>, first-place author's research page <https://tufalabs.ai/research/orbit-wars>, first-place code <https://github.com/IsaiahPressman/kaggle-orbit-wars>, second-place write-up <https://www.kaggle.com/competitions/orbit-wars/writeups/2nd-place-solution-for-orbit-wars>, second-place code <https://github.com/SimJeg/orbit-wars>, third-place write-up <https://www.kaggle.com/competitions/orbit-wars/writeups/3rd-place-ab-in-den-orbit>, fifth-place write-up <https://www.kaggle.com/competitions/orbit-wars/writeups/orbit-wars-5th-place-solution>, fifth-place code <https://github.com/tonykozlovsky/orbit-wars-2026-pub>, and the curated discovery index <https://kaggle.farid.one/> (raw <https://raw.githubusercontent.com/faridrashidi/kaggle-solutions/main/data/competitions.yml>).

**Render-state note (2026-12-08).** Kaggle pages were inspected through the r.jina.ai rendering proxy with ~12s pacing: overview 6,610 bytes (full), evaluation route 6,621 bytes (redirects to the same Getting Started content), rules 36,957 bytes (full on the first attempt), data 1,505 bytes (full), leaderboard 6,892 bytes (rows 1–4, 7, 10–12, 14–47, 49; rows 5, 6, 8, 9, 13, 48 absent; a same-day retry render was byte-identical), first-place write-up 14,034 bytes (full), second place 18,053 bytes (full), third place 19,811 bytes (full), fifth place 8,593 bytes (full). The /writeups index rendered only a cookie-banner error shell (1,259 bytes, 'We can't find that page'), and the leaderboard API returned HTTP 403 (permission `competitions.get` denied). The competition API was fetched directly (JSON, not via a rendering proxy). The farid competitions.yml index was fetched directly (959,290 bytes, file commit 02be839f, 2026-12-06). The Tufa Labs page was fetched directly (40,111 bytes of HTML after one redirect). The three GitHub repositories were read via the GitHub API at pinned revisions (32b3ec90, f7d06acc, c386f7af; READMEs 26,014 / 2,821 / 9,433 bytes). Reviewer: review-orbitwars-245 subagent qwen4-35b-a3b; review date: 2026-12-09 (both recorded in the frontmatter). No material correction is recorded.

## Unresolved questions

- Why did the leaderboard render omit rows 5, 6, 8, 9, 13, and 48 — is the fifth team's name and score recoverable through another route?
- What is the orbit_wars metric formula? The environment documentation is not exposed in the inspected routes, and the rules defer to 'the evaluation documentation on the Competition Website'.
- Who individually authored the third-place write-up, and did they publish code elsewhere? The write-up exposes no byline and links no repository.
- What did the fourth-place team (Jake Will, 1758.2) do? The leaderboard carries no write-up link for that row.
- Do the nine unverified discovery-index write-ups (ranks 6, 7, 8, 9, 10, 11, 19, 48, 49 — RL league search, structured experiments, end-to-end JAX PPO, critic-free RL, top-50 IL) add distinct approaches worth recording?
- How did Kaggle's 2p/4p matchmaking actually work, and how did the post-deadline inversion change the comparability of final scores?
- Can the organizers' 189K-episode replay index (kaggle/orbit-wars-episodes-index) and the Meta Kaggle score extraction be inspected to verify the second author's IL dataset construction?
