#!/usr/bin/env python3
"""Duplicate-aware v2 runner for Disaster Tweets private-input diagnostics.

Python 3.12+ (stdlib only). No downloads, network calls, or uploads.
Emits sanitized aggregate JSON diagnostics only — zero raw tweet text,
zero tweet IDs, and zero private file paths.

Supported duplicate policies:
  - group (default): deterministic GroupKFold-style partitioning grouped by
    token-normalized text so identical normalized texts never cross train/val folds.
  - dedup-drop-conflicts: drop normalized-text groups with conflicting labels,
    deduplicate consistent duplicate groups to one representative row, record
    exact dropped/deduped counts, then run deterministic stratified folding.
"""
from __future__ import annotations

import argparse
import collections
import csv
import hashlib
import io
import json
import math
import platform
import random
import re
try:
    import resource
except ImportError:  # Windows fallback
    resource = None  # type: ignore[assignment]
import statistics
import sys
import time
import tracemalloc
from dataclasses import dataclass
from enum import Enum
from pathlib import Path
from typing import Any

SCHEMA_VERSION = 2
EXERCISE_SLUG = "nlp-actual-data-v2"
PROVENANCE_URL = "https://www.kaggle.com/competitions/nlp-getting-started/data"
DEFAULT_SEED = 17
DEFAULT_FOLDS = 5
METHODS: tuple[str, ...] = ("unigrams", "unigrams-and-pairs")
TOKEN_RE = re.compile(r"[a-z0-9]+")

LIMITATIONS: tuple[str, ...] = (
    "Sanitized diagnostic runner only; not a verified competition-data receipt or leaderboard score.",
    "Normalization keeps lowercase ASCII alphanumeric tokens only; punctuation, URLs, emojis, and non-ASCII text are stripped.",
    "Exact token-normalized duplicate policies do not eliminate near-duplicates, retweets with extra words, event overlap, user overlap, or temporal drift.",
    "Mean fold positive-class F1 is distinct from pooled OOF F1 and hidden competition test F1.",
    "Emitted JSON omits all raw text, tweet IDs, token vocabularies, and input/output file paths; inspect errors locally only.",
    "Runtime covers this local CPU run only; memory reflects process peak RSS where available or traced Python allocations otherwise.",
    "Input authorization and provenance remain operator responsibilities requiring review before any publication.",
)


class DuplicatePolicy(str, Enum):
    GROUP = "group"
    DEDUP_DROP_CONFLICTS = "dedup-drop-conflicts"


@dataclass(frozen=True)
class TextRow:
    row_index: int
    row_id: str
    text: str
    normalized: str
    target: int


@dataclass(frozen=True)
class DuplicateAudit:
    raw_row_count: int
    unique_normalized_text_count: int
    collision_group_count: int
    conflicting_label_group_count: int
    rows_dropped: int
    rows_deduped: int
    evaluated_row_count: int


def private_path(path: Path) -> Path:
    """Reject inputs/outputs located inside Git checkouts or static web roots."""
    resolved = path.expanduser().resolve()
    if any((parent / ".git").exists() for parent in (resolved, *resolved.parents)):
        raise ValueError("Inputs and outputs must be outside every Git checkout.")
    if any(parent.name in ("public", "dist") for parent in (resolved, *resolved.parents)):
        raise ValueError("Inputs and outputs must be outside public/dist directories.")
    return resolved


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(text.lower())


def normalize_text(text: str) -> str:
    return " ".join(tokenize(text))


def extract_features(text: str, method: str) -> list[str]:
    words = tokenize(text)
    if method == "unigrams":
        return words
    if method == "unigrams-and-pairs":
        return words + [f"pair:{a}_{b}" for a, b in zip(words, words[1:])]
    raise ValueError(f"Unsupported method: {method}")


def load_training_rows(snapshot: bytes) -> list[TextRow]:
    """Parse training CSV bytes into validated TextRow records."""
    with io.StringIO(snapshot.decode("utf-8-sig"), newline="") as stream:
        reader = csv.DictReader(stream)
        fieldnames = reader.fieldnames
        if not fieldnames or len(fieldnames) != len(set(fieldnames)):
            raise ValueError("CSV header must contain unique column names.")
        required = {"id", "text", "target"}
        if not required.issubset(fieldnames):
            raise ValueError("CSV must contain id, text, and target columns.")

        rows: list[TextRow] = []
        seen_ids: set[str] = set()
        for idx, raw in enumerate(reader):
            if None in raw or any(raw.get(col) is None for col in required):
                raise ValueError("CSV row field count does not match header.")
            row_id = raw["id"].strip()
            if not row_id or row_id in seen_ids:
                raise ValueError("id must be non-empty and unique.")
            seen_ids.add(row_id)

            target_raw = raw["target"].strip()
            if target_raw not in ("0", "1"):
                raise ValueError("target must be binary 0 or 1.")
            target = int(target_raw)

            text = raw["text"]
            normalized = normalize_text(text)
            if not normalized:
                raise ValueError("Blank or token-empty text encountered; resolve explicitly before scoring.")

            rows.append(
                TextRow(
                    row_index=idx,
                    row_id=row_id,
                    text=text,
                    normalized=normalized,
                    target=target,
                )
            )
    if not rows:
        raise ValueError("CSV contains no training rows.")
    return rows


def apply_duplicate_policy(
    rows: list[TextRow],
    policy: DuplicatePolicy,
) -> tuple[list[TextRow], DuplicateAudit]:
    """Audit duplicates and return rows selected under the declared policy."""
    groups: dict[str, list[TextRow]] = collections.defaultdict(list)
    for row in rows:
        groups[row.normalized].append(row)

    collision_group_count = sum(1 for group in groups.values() if len(group) > 1)
    conflicting_label_group_count = sum(
        1 for group in groups.values() if len({r.target for r in group}) > 1
    )

    if policy is DuplicatePolicy.GROUP:
        evaluated = list(rows)
        rows_dropped = 0
        rows_deduped = 0
    elif policy is DuplicatePolicy.DEDUP_DROP_CONFLICTS:
        evaluated = []
        rows_dropped = 0
        rows_deduped = 0
        # Preserve original file order for deterministic representative selection.
        for row in rows:
            group = groups[row.normalized]
            labels = {r.target for r in group}
            if len(labels) > 1:
                rows_dropped += 1
                continue
            if group[0].row_index == row.row_index:
                evaluated.append(row)
            else:
                rows_deduped += 1
    else:
        raise ValueError(f"Unsupported duplicate policy: {policy}")

    if len(evaluated) + rows_dropped + rows_deduped != len(rows):
        raise AssertionError("Row accounting invariant violated during duplicate handling.")

    audit = DuplicateAudit(
        raw_row_count=len(rows),
        unique_normalized_text_count=len(groups),
        collision_group_count=collision_group_count,
        conflicting_label_group_count=conflicting_label_group_count,
        rows_dropped=rows_dropped,
        rows_deduped=rows_deduped,
        evaluated_row_count=len(evaluated),
    )
    return evaluated, audit


def _stable_hash(seed: int, key: str) -> str:
    return hashlib.sha256(f"{seed}:{key}".encode("utf-8")).hexdigest()


def build_folds(
    rows: list[TextRow],
    policy: DuplicatePolicy,
    n_folds: int,
    seed: int,
) -> list[list[int]]:
    """Build deterministic fold validation index lists with zero normalized-text overlap."""
    if n_folds < 2:
        raise ValueError("n_folds must be at least 2.")

    if policy is DuplicatePolicy.GROUP:
        groups: dict[str, list[int]] = collections.defaultdict(list)
        for idx, row in enumerate(rows):
            groups[row.normalized].append(idx)
        if len(groups) < n_folds:
            raise ValueError(
                f"Need at least {n_folds} unique normalized-text groups for {n_folds} grouped folds."
            )

        # Deterministic largest-group-first assignment balancing dominant class then fold size.
        ordered_groups = sorted(
            groups.items(),
            key=lambda item: (-len(item[1]), _stable_hash(seed, item[0])),
        )
        fold_indices: list[list[int]] = [[] for _ in range(n_folds)]
        fold_totals = [0] * n_folds
        fold_class_counts = [[0, 0] for _ in range(n_folds)]

        for _, idxs in ordered_groups:
            pos_count = sum(1 for i in idxs if rows[i].target == 1)
            neg_count = len(idxs) - pos_count
            dominant = 1 if pos_count >= neg_count else 0
            chosen_fold = min(
                range(n_folds),
                key=lambda f: (fold_class_counts[f][dominant], fold_totals[f], f),
            )
            fold_indices[chosen_fold].extend(idxs)
            fold_totals[chosen_fold] += len(idxs)
            fold_class_counts[chosen_fold][0] += neg_count
            fold_class_counts[chosen_fold][1] += pos_count

        for f in range(n_folds):
            fold_indices[f].sort()
    elif policy is DuplicatePolicy.DEDUP_DROP_CONFLICTS:
        rng = random.Random(seed)
        by_class: dict[int, list[int]] = collections.defaultdict(list)
        for idx, row in enumerate(rows):
            by_class[row.target].append(idx)
        if set(by_class.keys()) != {0, 1} or min(len(v) for v in by_class.values()) < n_folds:
            raise ValueError(
                f"Need at least {n_folds} examples of each binary class after deduplication."
            )
        fold_indices = [[] for _ in range(n_folds)]
        for label in sorted(by_class.keys()):
            indices = list(by_class[label])
            rng.shuffle(indices)
            for offset, idx in enumerate(indices):
                fold_indices[offset % n_folds].append(idx)
        for f in range(n_folds):
            fold_indices[f].sort()
    else:
        raise ValueError(f"Unsupported duplicate policy: {policy}")

    assert_valid_folds(rows, fold_indices, n_folds)
    return fold_indices


def assert_valid_folds(
    rows: list[TextRow],
    fold_indices: list[list[int]],
    n_folds: int,
) -> bool:
    """Verify complete partition coverage, class presence, and zero text overlap."""
    if len(fold_indices) != n_folds:
        raise AssertionError(f"Expected {n_folds} folds, got {len(fold_indices)}.")
    all_assigned = sorted(idx for fold in fold_indices for idx in fold)
    if all_assigned != list(range(len(rows))):
        raise AssertionError("Folds must validate every evaluated row exactly once.")
    total_pos = sum(row.target for row in rows)
    for fold_num, val_indices in enumerate(fold_indices, 1):
        if not val_indices:
            raise AssertionError(f"Fold {fold_num} is empty.")
        val_set = set(val_indices)
        train_size = len(rows) - len(val_indices)
        val_pos = sum(rows[i].target for i in val_indices)
        train_pos = total_pos - val_pos
        if train_pos == 0 or train_pos == train_size:
            raise ValueError(f"Training fold {fold_num} must contain both binary classes.")
        train_texts = {rows[i].normalized for i in range(len(rows)) if i not in val_set}
        val_texts = {rows[i].normalized for i in val_indices}
        overlap = train_texts.intersection(val_texts)
        if overlap:
            raise AssertionError(
                f"Normalized-text leakage detected in fold {fold_num}: {len(overlap)} overlapping group(s)."
            )
    return True


def fit_naive_bayes(
    train_rows: list[TextRow],
    method: str,
) -> tuple[list[collections.Counter[str]], list[int], set[str], list[int]]:
    counts: list[collections.Counter[str]] = [collections.Counter(), collections.Counter()]
    documents = [0, 0]
    for row in train_rows:
        counts[row.target].update(extract_features(row.text, method))
        documents[row.target] += 1
    vocabulary = set(counts[0]) | set(counts[1])
    totals = [sum(counter.values()) + len(vocabulary) for counter in counts]
    return counts, documents, vocabulary, totals


def predict_naive_bayes(
    model: tuple[list[collections.Counter[str]], list[int], set[str], list[int]],
    validation_rows: list[TextRow],
    method: str,
) -> list[int]:
    counts, documents, vocabulary, totals = model
    total_docs = sum(documents)
    if total_docs == 0 or documents[0] == 0 or documents[1] == 0:
        raise ValueError("Each training fold must contain both binary classes.")
    log_priors = [math.log(documents[label] / total_docs) for label in (0, 1)]
    predictions: list[int] = []
    for row in validation_rows:
        feats = [f for f in extract_features(row.text, method) if f in vocabulary]
        scores = [
            log_priors[label]
            + sum(math.log((counts[label][feat] + 1) / totals[label]) for feat in feats)
            for label in (0, 1)
        ]
        predictions.append(int(scores[1] > scores[0]))
    return predictions


def binary_metrics(truth: list[int], predicted: list[int]) -> dict[str, Any]:
    tp = sum(1 for t, p in zip(truth, predicted) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(truth, predicted) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(truth, predicted) if t == 1 and p == 0)
    tn = sum(1 for t, p in zip(truth, predicted) if t == 0 and p == 0)
    prec_denom = tp + fp
    rec_denom = tp + fn
    f1_denom = 2 * tp + fp + fn
    precision = tp / prec_denom if prec_denom else 0.0
    recall = tp / rec_denom if rec_denom else 0.0
    f1 = 2 * tp / f1_denom if f1_denom else 0.0
    return {
        "tp": tp,
        "fp": fp,
        "fn": fn,
        "tn": tn,
        "precision": round(precision, 6),
        "recall": round(recall, 6),
        "f1": round(f1, 6),
    }


def _mean_std(values: list[float]) -> dict[str, float]:
    if not values:
        return {"mean": 0.0, "std": 0.0}
    mean_val = statistics.mean(values)
    std_val = statistics.stdev(values) if len(values) >= 2 else 0.0
    return {"mean": round(mean_val, 6), "std": round(std_val, 6)}


def _measure_peak_memory(traced_peak_bytes: int) -> tuple[str, int]:
    if resource is not None:
        try:
            ru_maxrss = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
            if ru_maxrss > 0:
                # Darwin reports bytes; Linux reports kilobytes.
                rss_bytes = ru_maxrss if platform.system() == "Darwin" else ru_maxrss * 1024
                return "process-peak-rss", int(rss_bytes)
        except OSError:
            pass
    return "traced-python-allocations", int(traced_peak_bytes)


def evaluate_rows(
    rows: list[TextRow],
    fold_indices: list[list[int]],
) -> dict[str, Any]:
    """Run baseline vs bigram change inside each fold and emit sanitized metrics."""
    assert_valid_folds(rows, fold_indices, len(fold_indices))
    fold_sizes: list[dict[str, int]] = []
    fold_metrics: list[dict[str, Any]] = []
    per_method_values: dict[str, dict[str, list[float]]] = {
        method: {"precision": [], "recall": [], "f1": []} for method in METHODS
    }
    oof_predictions: dict[str, dict[int, int]] = {method: {} for method in METHODS}

    for fold_num, val_indices in enumerate(fold_indices, 1):
        val_set = set(val_indices)
        train_rows = [rows[i] for i in range(len(rows)) if i not in val_set]
        val_rows = [rows[i] for i in val_indices]
        truth = [r.target for r in val_rows]

        fold_sizes.append(
            {
                "fold": fold_num,
                "train_size": len(train_rows),
                "validation_size": len(val_rows),
                "train_positive": sum(r.target for r in train_rows),
                "validation_positive": sum(r.target for r in val_rows),
            }
        )

        # Deterministic integer-only split membership fingerprint (no text or user IDs).
        split_digest = sha256_bytes(
            json.dumps(
                {"fold": fold_num, "validation_positions": val_indices},
                separators=(",", ":"),
            ).encode("utf-8")
        )

        method_results: dict[str, dict[str, Any]] = {}
        for method in METHODS:
            model = fit_naive_bayes(train_rows, method)
            preds = predict_naive_bayes(model, val_rows, method)
            metrics = binary_metrics(truth, preds)
            method_results[method] = metrics
            for key in ("precision", "recall", "f1"):
                per_method_values[method][key].append(metrics[key])
            oof_predictions[method].update(zip(val_indices, preds))

        fold_metrics.append(
            {
                "fold": fold_num,
                "split_sha256": split_digest,
                "zero_text_overlap": True,
                "methods": method_results,
                "f1_delta": round(
                    method_results["unigrams-and-pairs"]["f1"] - method_results["unigrams"]["f1"],
                    6,
                ),
            }
        )

    truth_all = [r.target for r in rows]
    summary: dict[str, Any] = {}
    pooled_oof: dict[str, Any] = {}
    for method in METHODS:
        summary[method] = {
            metric_name: _mean_std(per_method_values[method][metric_name])
            for metric_name in ("precision", "recall", "f1")
        }
        preds_all = [oof_predictions[method][i] for i in range(len(rows))]
        pooled_oof[method] = binary_metrics(truth_all, preds_all)

    f1_deltas = [entry["f1_delta"] for entry in fold_metrics]
    return {
        "fold_sizes": fold_sizes,
        "folds": fold_metrics,
        "summary": summary,
        "f1_delta_summary": _mean_std(f1_deltas),
        "pooled_oof_diagnostic": pooled_oof,
    }


def run_v2(
    input_csv: Path,
    policy: DuplicatePolicy,
    n_folds: int = DEFAULT_FOLDS,
    seed: int = DEFAULT_SEED,
    verify_only: bool = False,
    acknowledged: bool = False,
) -> dict[str, Any]:
    """Execute duplicate-aware audit (and optional cross-validated comparison)."""
    resolved_input = private_path(input_csv)
    tracemalloc.start()
    start = time.perf_counter()
    try:
        snapshot = resolved_input.read_bytes()
        input_sha256 = sha256_bytes(snapshot)
        script_sha256 = sha256_file(Path(__file__).resolve())

        raw_rows = load_training_rows(snapshot)
        evaluated_rows, audit = apply_duplicate_policy(raw_rows, policy)
        fold_indices = build_folds(evaluated_rows, policy, n_folds=n_folds, seed=seed)

        # Ensure input file did not mutate during reading/evaluation.
        if sha256_file(resolved_input) != input_sha256:
            raise ValueError("Input file changed during execution; rerun with a frozen file.")

        payload: dict[str, Any] = {
            "schema_version": SCHEMA_VERSION,
            "exercise": EXERCISE_SLUG,
            "mode": "verify-only" if verify_only else "evaluate",
            "status": "diagnostic-only",
            "provenance_url": PROVENANCE_URL,
            "authorized_input_acknowledged": bool(acknowledged),
            "script_sha256": script_sha256,
            "input_sha256": input_sha256,
            "duplicate_policy": policy.value,
            "seed": seed,
            "n_folds": n_folds,
            "raw_row_count": audit.raw_row_count,
            "unique_normalized_text_count": audit.unique_normalized_text_count,
            "collision_group_count": audit.collision_group_count,
            "conflicting_label_group_count": audit.conflicting_label_group_count,
            "rows_dropped": audit.rows_dropped,
            "rows_deduped": audit.rows_deduped,
            "evaluated_row_count": audit.evaluated_row_count,
            "zero_train_val_text_overlap": True,
            "python_version": platform.python_version(),
            "platform": f"{platform.system()} {platform.machine()}",
            "dependencies": "Python standard library only",
            "limitations": list(LIMITATIONS),
        }

        if verify_only:
            total_pos = sum(row.target for row in evaluated_rows)
            fold_sizes: list[dict[str, int]] = []
            for fold_num, val_indices in enumerate(fold_indices, 1):
                val_pos = sum(evaluated_rows[i].target for i in val_indices)
                fold_sizes.append(
                    {
                        "fold": fold_num,
                        "train_size": len(evaluated_rows) - len(val_indices),
                        "validation_size": len(val_indices),
                        "train_positive": total_pos - val_pos,
                        "validation_positive": val_pos,
                    }
                )
            payload["fold_sizes"] = fold_sizes
        else:
            payload.update(evaluate_rows(evaluated_rows, fold_indices))

        traced_peak = tracemalloc.get_traced_memory()[1]
        memory_scope, peak_memory_bytes = _measure_peak_memory(traced_peak)
        payload["runtime_seconds"] = round(time.perf_counter() - start, 6)
        payload["memory_scope"] = memory_scope
        payload["peak_memory_bytes"] = peak_memory_bytes
        return payload
    finally:
        tracemalloc.stop()


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Duplicate-aware v2 diagnostic runner for Disaster Tweets (stdlib only)."
    )
    parser.add_argument(
        "--input-csv",
        required=True,
        type=Path,
        help="Path to training CSV containing id, text, target columns.",
    )
    parser.add_argument(
        "--output-json",
        type=Path,
        default=None,
        help="Destination path for sanitized summary JSON diagnostic.",
    )
    parser.add_argument(
        "--duplicate-policy",
        choices=[p.value for p in DuplicatePolicy],
        default=DuplicatePolicy.GROUP.value,
        help="Policy for exact token-normalized duplicate texts (default: group).",
    )
    parser.add_argument(
        "--folds",
        type=int,
        default=DEFAULT_FOLDS,
        help=f"Number of cross-validation folds (default: {DEFAULT_FOLDS}).",
    )
    parser.add_argument(
        "--seed",
        type=int,
        default=DEFAULT_SEED,
        help=f"Deterministic seed for fold partitioning (default: {DEFAULT_SEED}).",
    )
    parser.add_argument(
        "--verify-only",
        action="store_true",
        help="Audit duplicates and verify zero-overlap splits without fitting models.",
    )
    parser.add_argument(
        "--acknowledge-authorized-data",
        action="store_true",
        help="Operator affirmation for authorized private competition inputs.",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    if sys.version_info < (3, 12):
        raise SystemExit("Use Python >=3.12.")
    args = build_parser().parse_args(argv)
    if not args.verify_only and args.output_json is None:
        raise SystemExit("--output-json is required unless --verify-only is specified.")

    output_path: Path | None = None
    try:
        resolved_input = private_path(args.input_csv)
        if args.output_json is not None:
            output_path = private_path(args.output_json)
            if output_path.exists():
                raise ValueError("Output file already exists; choose a new path without overwriting.")

        report = run_v2(
            input_csv=resolved_input,
            policy=DuplicatePolicy(args.duplicate_policy),
            n_folds=args.folds,
            seed=args.seed,
            verify_only=args.verify_only,
            acknowledged=args.acknowledge_authorized_data,
        )
    except (csv.Error, UnicodeError):
        raise SystemExit("CSV encoding or parsing failed; inspect the input locally.") from None
    except (ValueError, AssertionError, OSError) as exc:
        message = str(exc) if isinstance(exc, (ValueError, AssertionError)) else "File access failed; check paths and permissions."
        raise SystemExit(message) from None

    serialized = json.dumps(report, indent=2, sort_keys=True) + "\n"
    if output_path is not None:
        try:
            output_path.parent.mkdir(parents=True, exist_ok=True)
            with output_path.open("x", encoding="utf-8") as handle:
                handle.write(serialized)
        except FileExistsError:
            raise SystemExit("Output file already exists; choose a new path without overwriting.") from None
        except OSError:
            raise SystemExit("Output write failed; check path and permissions.") from None
    else:
        sys.stdout.write(serialized)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
