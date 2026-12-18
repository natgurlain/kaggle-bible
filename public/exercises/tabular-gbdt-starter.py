#!/usr/bin/env python3
"""Bring-your-own-CSV tabular GBDT starter template (NOT a verified receipt).

A clean, modular starting point for binary classification Kaggle competitions.
Uses scikit-learn's HistGradientBoostingClassifier by default, with an optional
`--backend lightgbm` flag if LightGBM is installed in your environment.

Features:
  - Inside-fold preprocessing (numeric median imputation, categorical ordinal
    encoding with unknown handling) to prevent train/validation leakage.
  - StratifiedKFold by default, or StratifiedGroupKFold when --group-col is set.
  - Out-of-fold (OOF) probability predictions with ROC AUC and log-loss metrics.
  - Out-of-fold permutation importance summary across validation folds.
  - Explicit submission validation (row count, ID alignment, NaN/Inf, [0, 1] range).

Usage:
  python3 tabular-gbdt-starter.py \\
    --train path/to/train.csv \\
    --test path/to/test.csv \\
    --target target \\
    --id-col id \\
    --output submission.csv
"""
from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from enum import Enum
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.metrics import log_loss, roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold, StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OrdinalEncoder


class ModelBackend(str, Enum):
    SKLEARN_HGB = "sklearn"
    LIGHTGBM = "lightgbm"


@dataclass(frozen=True)
class FoldMetric:
    fold: int
    train_size: int
    val_size: int
    roc_auc: float
    log_loss: float


def build_preprocessor(
    numeric_cols: list[str],
    categorical_cols: list[str],
) -> ColumnTransformer:
    """Create an inside-fold preprocessor safe against unseen categories."""
    transformers: list[tuple[str, Any, list[str]]] = []
    if numeric_cols:
        transformers.append(
            (
                "num",
                SimpleImputer(strategy="median"),
                numeric_cols,
            )
        )
    if categorical_cols:
        transformers.append(
            (
                "cat",
                Pipeline(
                    steps=[
                        ("imputer", SimpleImputer(strategy="most_frequent")),
                        (
                            "encoder",
                            OrdinalEncoder(
                                handle_unknown="use_encoded_value",
                                unknown_value=-1,
                            ),
                        ),
                    ]
                ),
                categorical_cols,
            )
        )
    if not transformers:
        raise ValueError("No numeric or categorical feature columns found.")
    return ColumnTransformer(transformers=transformers, remainder="drop")


def build_estimator(backend: ModelBackend, seed: int) -> Any:
    """Instantiate the selected gradient-boosted tree classifier."""
    if backend is ModelBackend.SKLEARN_HGB:
        return HistGradientBoostingClassifier(
            learning_rate=0.05,
            max_iter=300,
            max_leaf_nodes=31,
            min_samples_leaf=20,
            l2_regularization=1.0,
            early_stopping=True,
            random_state=seed,
        )
    if backend is ModelBackend.LIGHTGBM:
        try:
            from lightgbm import LGBMClassifier  # type: ignore[import-not-found]
        except ImportError as exc:
            raise SystemExit(
                "LightGBM backend requested but 'lightgbm' is not installed. "
                "Install it (e.g. `pip install lightgbm`) or omit --backend lightgbm."
            ) from exc
        return LGBMClassifier(
            n_estimators=500,
            learning_rate=0.05,
            num_leaves=31,
            subsample=0.8,
            subsample_freq=1,
            colsample_bytree=0.8,
            random_state=seed,
            verbose=-1,
        )
    raise ValueError(f"Unsupported backend: {backend}")


def build_pipeline(
    numeric_cols: list[str],
    categorical_cols: list[str],
    backend: ModelBackend,
    seed: int,
) -> Pipeline:
    return Pipeline(
        steps=[
            ("preprocess", build_preprocessor(numeric_cols, categorical_cols)),
            ("model", build_estimator(backend, seed)),
        ]
    )


def validate_inputs(
    train_df: pd.DataFrame,
    test_df: pd.DataFrame,
    target_col: str,
    id_col: str,
    group_col: str | None,
    n_folds: int,
) -> tuple[list[str], list[str], list[str]]:
    """Validate schema, target values, and return feature column lists."""
    for name, df in (("train", train_df), ("test", test_df)):
        if id_col not in df.columns:
            raise ValueError(f"ID column '{id_col}' not found in {name} CSV.")
        if df[id_col].isna().any():
            raise ValueError(f"ID column '{id_col}' contains missing values in {name} CSV.")
        if df[id_col].duplicated().any():
            raise ValueError(f"ID column '{id_col}' contains duplicates in {name} CSV.")

    if target_col not in train_df.columns:
        raise ValueError(f"Target column '{target_col}' not found in train CSV.")
    if target_col in test_df.columns:
        raise ValueError(f"Target column '{target_col}' must not appear in test CSV.")

    unique_targets = set(train_df[target_col].dropna().unique().tolist())
    if unique_targets != {0, 1}:
        raise ValueError(
            f"This starter template expects binary 0/1 targets; found {sorted(unique_targets, key=str)}."
        )
    if train_df[target_col].isna().any():
        raise ValueError(f"Target column '{target_col}' contains missing values.")

    if group_col is not None:
        if group_col == target_col:
            raise ValueError(f"Group column '{group_col}' must differ from target column '{target_col}'.")
        if group_col not in train_df.columns:
            raise ValueError(f"Group column '{group_col}' not found in train CSV.")
        if train_df[group_col].isna().any():
            raise ValueError(f"Group column '{group_col}' contains missing values.")
        if int(train_df[group_col].nunique()) < n_folds:
            raise ValueError(
                f"Group column '{group_col}' has fewer unique groups ({int(train_df[group_col].nunique())}) than --folds ({n_folds})."
            )

    excluded = {target_col, id_col}
    if group_col is not None:
        excluded.add(group_col)

    feature_cols = [c for c in train_df.columns if c not in excluded]
    missing_in_test = [c for c in feature_cols if c not in test_df.columns]
    if missing_in_test:
        raise ValueError(f"Feature columns missing from test CSV: {missing_in_test}")

    numeric_cols = [c for c in feature_cols if pd.api.types.is_numeric_dtype(train_df[c])]
    categorical_cols = [c for c in feature_cols if c not in numeric_cols]
    if not numeric_cols and not categorical_cols:
        raise ValueError("No usable feature columns remain after excluding id/target/group.")
    return feature_cols, numeric_cols, categorical_cols


def validate_submission(
    submission: pd.DataFrame,
    expected_ids: pd.Series,
    id_col: str,
    target_col: str,
) -> None:
    """Enforce row count, ID alignment, finiteness, and [0, 1] probability range."""
    if len(submission) != len(expected_ids):
        raise ValueError(
            f"Submission row count mismatch: expected {len(expected_ids)}, got {len(submission)}."
        )
    if list(submission.columns) != [id_col, target_col]:
        raise ValueError(
            f"Submission columns must be [{id_col}, {target_col}], got {list(submission.columns)}."
        )
    if not np.array_equal(submission[id_col].to_numpy(), expected_ids.to_numpy()):
        raise ValueError("Submission IDs do not match test CSV order/values.")
    preds = submission[target_col].to_numpy(dtype=float)
    if not np.isfinite(preds).all():
        raise ValueError("Submission predictions contain NaN or Inf values.")
    if (preds < 0.0).any() or (preds > 1.0).any():
        raise ValueError(
            f"Submission probabilities outside [0, 1]: min={preds.min():.6f}, max={preds.max():.6f}."
        )


def train_and_evaluate(
    train_df: pd.DataFrame,
    test_df: pd.DataFrame,
    target_col: str,
    id_col: str,
    group_col: str | None,
    n_folds: int,
    seed: int,
    backend: ModelBackend,
    top_features: int = 15,
) -> tuple[np.ndarray, np.ndarray, list[FoldMetric], pd.DataFrame]:
    """Run cross-validated training with inside-fold preprocessing and OOF diagnostics."""
    feature_cols, numeric_cols, categorical_cols = validate_inputs(
        train_df, test_df, target_col, id_col, group_col, n_folds
    )
    x_train = train_df[feature_cols]
    y_train = train_df[target_col].to_numpy(dtype=int)
    x_test = test_df[feature_cols]

    if group_col is not None:
        splitter = StratifiedGroupKFold(n_splits=n_folds)
        splits = list(splitter.split(x_train, y_train, groups=train_df[group_col]))
        split_label = f"StratifiedGroupKFold(n_splits={n_folds}, group='{group_col}')"
    else:
        splitter = StratifiedKFold(n_splits=n_folds, shuffle=True, random_state=seed)
        splits = list(splitter.split(x_train, y_train))
        split_label = f"StratifiedKFold(n_splits={n_folds}, shuffle=True, seed={seed})"

    print(
        f"Backend={backend.value} | Split={split_label} | "
        f"Features={len(feature_cols)} ({len(numeric_cols)} num, {len(categorical_cols)} cat)"
    )

    oof_preds = np.zeros(len(train_df), dtype=float)
    test_preds = np.zeros(len(test_df), dtype=float)
    fold_metrics: list[FoldMetric] = []
    importance_accumulator = np.zeros(len(feature_cols), dtype=float)

    for fold_num, (train_idx, val_idx) in enumerate(splits, start=1):
        pipeline = build_pipeline(numeric_cols, categorical_cols, backend, seed + fold_num)
        x_tr, y_tr = x_train.iloc[train_idx], y_train[train_idx]
        x_va, y_va = x_train.iloc[val_idx], y_train[val_idx]

        pipeline.fit(x_tr, y_tr)
        val_prob = np.clip(pipeline.predict_proba(x_va)[:, 1], 0.0, 1.0)
        oof_preds[val_idx] = val_prob
        test_preds += np.clip(pipeline.predict_proba(x_test)[:, 1], 0.0, 1.0) / n_folds

        auc = float(roc_auc_score(y_va, val_prob))
        loss = float(log_loss(y_va, np.clip(val_prob, 1e-15, 1.0 - 1e-15)))
        fold_metrics.append(
            FoldMetric(
                fold=fold_num,
                train_size=len(train_idx),
                val_size=len(val_idx),
                roc_auc=auc,
                log_loss=loss,
            )
        )
        print(
            f"  Fold {fold_num}/{n_folds}: train={len(train_idx)} val={len(val_idx)} "
            f"AUC={auc:.5f} LogLoss={loss:.5f}"
        )

        # Validation-fold permutation importance on raw feature columns.
        perm = permutation_importance(
            pipeline,
            x_va,
            y_va,
            scoring="roc_auc",
            n_repeats=3,
            random_state=seed + fold_num,
            n_jobs=1,
        )
        importance_accumulator += perm.importances_mean / n_folds

    oof_auc = float(roc_auc_score(y_train, oof_preds))
    oof_loss = float(log_loss(y_train, np.clip(oof_preds, 1e-15, 1.0 - 1e-15)))
    print(f"OOF pooled: AUC={oof_auc:.5f} LogLoss={oof_loss:.5f}")

    importance_df = (
        pd.DataFrame({"feature": feature_cols, "mean_auc_drop": importance_accumulator})
        .sort_values("mean_auc_drop", ascending=False)
        .head(top_features)
        .reset_index(drop=True)
    )
    print("\nTop validation permutation importances (mean AUC drop):")
    for row in importance_df.itertuples(index=False):
        print(f"  {row.feature:<30s} {row.mean_auc_drop:+.5f}")

    return oof_preds, test_preds, fold_metrics, importance_df


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Starter tabular GBDT baseline template (bring your own Kaggle CSV)."
    )
    parser.add_argument("--train", required=True, type=Path, help="Path to training CSV.")
    parser.add_argument("--test", required=True, type=Path, help="Path to test CSV.")
    parser.add_argument("--target", required=True, help="Binary (0/1) target column name.")
    parser.add_argument("--id-col", required=True, help="Unique row identifier column name.")
    parser.add_argument(
        "--group-col",
        default=None,
        help="Optional group column for StratifiedGroupKFold.",
    )
    parser.add_argument(
        "--output",
        default=Path("submission.csv"),
        type=Path,
        help="Output submission CSV path (default: submission.csv).",
    )
    parser.add_argument("--folds", type=int, default=5, help="Number of CV folds (default: 5).")
    parser.add_argument("--seed", type=int, default=42, help="Random seed (default: 42).")
    parser.add_argument(
        "--backend",
        choices=[b.value for b in ModelBackend],
        default=ModelBackend.SKLEARN_HGB.value,
        help="Model backend (default: sklearn HistGradientBoostingClassifier).",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if args.folds < 2:
        raise SystemExit("--folds must be at least 2.")

    train_df = pd.read_csv(args.train)
    test_df = pd.read_csv(args.test)

    _, test_preds, _, _ = train_and_evaluate(
        train_df=train_df,
        test_df=test_df,
        target_col=args.target,
        id_col=args.id_col,
        group_col=args.group_col,
        n_folds=args.folds,
        seed=args.seed,
        backend=ModelBackend(args.backend),
    )

    submission = pd.DataFrame({args.id_col: test_df[args.id_col], args.target: test_preds})
    validate_submission(submission, test_df[args.id_col], args.id_col, args.target)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    submission.to_csv(args.output, index=False)
    print(f"\nValidated submission written to {args.output} ({len(submission)} rows).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
