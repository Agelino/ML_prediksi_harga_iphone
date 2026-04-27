"""
Train 3 ML models for iPhone resale price prediction:
1. Decision Tree Regressor
2. Random Forest Regressor
3. Ridge Regression

All models use the same preprocessing pipeline for consistency.
Predictions are in LKR then converted to IDR for display.
"""

import pandas as pd
import numpy as np
import joblib
import json
import os

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import OrdinalEncoder, StandardScaler
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Kurs konversi: 1 LKR ≈ 50 IDR (Rupiah)
LKR_TO_IDR = 50

# ============================================================
# 1. Load & Clean Dataset
# ============================================================
DATASET_PATH = os.path.join(os.path.dirname(__file__), "dataset", "iphoneFeaturesPriceDataset.csv")
MODEL_DIR = os.path.join(os.path.dirname(__file__), "trained_models")
os.makedirs(MODEL_DIR, exist_ok=True)

def train_and_save_models(dataset_path=DATASET_PATH, model_dir=MODEL_DIR):
    print("=" * 60)
    print("Loading dataset...")
    df = pd.read_csv(dataset_path)
    print(f"Raw data shape: {df.shape}")

    # Drop columns not useful for prediction
    # Drop kolom yang tidak berguna untuk prediksi
    # Exchange_rate_1_USD_to_LKR juga di-drop agar user tidak perlu input kurs
    df = df.drop(
        ["IMEI_number", "price_at", "Release_Date", "Exchange_rate_1_USD_to_LKR"],
        axis=1,
        errors="ignore",
    )

    # Drop rows with missing values
    df = df.dropna()
    print(f"After cleaning: {df.shape}")

    # ============================================================
    # 2. Separate features & target
    # ============================================================
    target_col = "current_price(LKR)"
    X = df.drop(target_col, axis=1)
    y = df[target_col]

    # Identify column types
    cat_cols = X.select_dtypes(include=["object"]).columns.tolist()
    bool_cols = X.select_dtypes(include=["bool"]).columns.tolist()
    num_cols = X.select_dtypes(include=["int64", "float64"]).columns.tolist()

    print(f"\nCategorical columns: {cat_cols}")
    print(f"Boolean columns: {bool_cols}")
    print(f"Numerical columns: {num_cols}")

    # Save unique values for each categorical column (for frontend dropdowns)
    col_info = {}
    for col in cat_cols:
        col_info[col] = sorted(X[col].unique().tolist())
    for col in bool_cols:
        col_info[col] = [True, False]
    for col in num_cols:
        col_info[col] = {
            "min": float(X[col].min()),
            "max": float(X[col].max()),
            "mean": float(X[col].mean()),
            "unique": sorted(X[col].unique().tolist()) if X[col].nunique() <= 20 else None,
        }

    # Save column info
    with open(os.path.join(model_dir, "column_info.json"), "w") as f:
        json.dump(
            {
                "feature_columns": X.columns.tolist(),
                "cat_cols": cat_cols,
                "bool_cols": bool_cols,
                "num_cols": num_cols,
                "col_info": col_info,
            },
            f,
            indent=2,
            default=str,
        )
    print("Column info saved!")

    # ============================================================
    # 3. Encoding & Scaling
    # ============================================================
    # Convert booleans to int
    for col in bool_cols:
        X[col] = X[col].astype(int)

    # Ordinal encode categorical columns
    encoder = OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)
    X[cat_cols] = encoder.fit_transform(X[cat_cols])
    joblib.dump(encoder, os.path.join(model_dir, "encoder.pkl"))
    print("Encoder saved!")

    # Scale numerical features
    scaler = StandardScaler()
    all_feature_cols = X.columns.tolist()
    X_scaled = pd.DataFrame(scaler.fit_transform(X), columns=all_feature_cols, index=X.index)
    joblib.dump(scaler, os.path.join(model_dir, "scaler.pkl"))
    print("Scaler saved!")

    # Save column order
    joblib.dump(all_feature_cols, os.path.join(model_dir, "feature_columns.pkl"))

    # ============================================================
    # 4. Train/Test Split
    # ============================================================
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42
    )
    print(f"\nTrain shape: {X_train.shape}")
    print(f"Test shape:  {X_test.shape}")

    # ============================================================
    # 5. Train Models
    # ============================================================
    results = {}

    # --- Decision Tree ---
    print("\n" + "=" * 60)
    print("Training Decision Tree...")
    dt_params = {
        "max_depth": [5, 10, 15, None],
        "min_samples_split": [2, 5, 10],
        "min_samples_leaf": [1, 2, 4],
    }
    dt_grid = GridSearchCV(
        DecisionTreeRegressor(random_state=42),
        dt_params, cv=5, scoring="r2", n_jobs=-1
    )
    dt_grid.fit(X_train, y_train)
    dt_best = dt_grid.best_estimator_
    dt_pred = dt_best.predict(X_test)

    dt_metrics = {
        "mae": float(mean_absolute_error(y_test, dt_pred)),
        "mse": float(mean_squared_error(y_test, dt_pred)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, dt_pred))),
        "r2": float(r2_score(y_test, dt_pred)),
        "best_params": {k: str(v) for k, v in dt_grid.best_params_.items()},
    }
    print(f"  Best params: {dt_grid.best_params_}")
    print(f"  MAE:  {dt_metrics['mae']:.2f}")
    print(f"  RMSE: {dt_metrics['rmse']:.2f}")
    print(f"  R2:   {dt_metrics['r2']:.4f}")

    joblib.dump(dt_best, os.path.join(model_dir, "decision_tree.pkl"))
    results["Decision Tree"] = dt_metrics

    # --- Random Forest ---
    print("\n" + "=" * 60)
    print("Training Random Forest...")
    rf_params = {
        "n_estimators": [50, 100, 200],
        "max_depth": [None, 5, 10],
        "min_samples_split": [2, 5],
    }
    rf_grid = GridSearchCV(
        RandomForestRegressor(random_state=42),
        rf_params, cv=3, scoring="r2", n_jobs=-1
    )
    rf_grid.fit(X_train, y_train)
    rf_best = rf_grid.best_estimator_
    rf_pred = rf_best.predict(X_test)

    rf_metrics = {
        "mae": float(mean_absolute_error(y_test, rf_pred)),
        "mse": float(mean_squared_error(y_test, rf_pred)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, rf_pred))),
        "r2": float(r2_score(y_test, rf_pred)),
        "best_params": {k: str(v) for k, v in rf_grid.best_params_.items()},
    }
    print(f"  Best params: {rf_grid.best_params_}")
    print(f"  MAE:  {rf_metrics['mae']:.2f}")
    print(f"  RMSE: {rf_metrics['rmse']:.2f}")
    print(f"  R2:   {rf_metrics['r2']:.4f}")

    joblib.dump(rf_best, os.path.join(model_dir, "random_forest.pkl"))
    results["Random Forest"] = rf_metrics

    # --- Ridge Regression ---
    print("\n" + "=" * 60)
    print("Training Ridge Regression...")
    ridge_params = {
        "alpha": [0.01, 0.1, 1, 10, 100],
    }
    ridge_grid = GridSearchCV(
        Ridge(),
        ridge_params, cv=5, scoring="neg_mean_squared_error", n_jobs=-1
    )
    ridge_grid.fit(X_train, y_train)
    ridge_best = ridge_grid.best_estimator_
    ridge_pred = ridge_best.predict(X_test)

    ridge_metrics = {
        "mae": float(mean_absolute_error(y_test, ridge_pred)),
        "mse": float(mean_squared_error(y_test, ridge_pred)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, ridge_pred))),
        "r2": float(r2_score(y_test, ridge_pred)),
        "best_params": {k: str(v) for k, v in ridge_grid.best_params_.items()},
    }
    print(f"  Best params: {ridge_grid.best_params_}")
    print(f"  MAE:  {ridge_metrics['mae']:.2f}")
    print(f"  RMSE: {ridge_metrics['rmse']:.2f}")
    print(f"  R2:   {ridge_metrics['r2']:.4f}")

    joblib.dump(ridge_best, os.path.join(model_dir, "ridge_regression.pkl"))
    results["Ridge Regression"] = ridge_metrics

    # ============================================================
    # 6. Save Results Summary
    # ============================================================
    with open(os.path.join(model_dir, "model_metrics.json"), "w") as f:
        json.dump(results, f, indent=2)

    # Save dataset stats for the About page
    dataset_stats = {
        "total_rows": int(df.shape[0]),
        "total_columns": int(df.shape[1]),
        "columns": df.columns.tolist(),
        "target_column": target_col,
        "target_currency": "LKR",
        "display_currency": "IDR",
        "lkr_to_idr": LKR_TO_IDR,
        "description": df.describe().to_dict(),
        "source": "https://www.kaggle.com/datasets/malithlekamge/iphone-resale-price-prediction-dataset",
    }
    with open(os.path.join(model_dir, "dataset_stats.json"), "w") as f:
        json.dump(dataset_stats, f, indent=2, default=str)

    print("\n" + "=" * 60)
    print("ALL MODELS TRAINED AND SAVED SUCCESSFULLY!")
    print(f"Files saved in: {model_dir}")
    print("=" * 60)

    return {
        "rows_used": int(df.shape[0]),
        "metrics": results,
    }


if __name__ == "__main__":
    train_and_save_models()
