"""
Flask API for iPhone Resale Price Prediction
Serves 3 ML models: Decision Tree, Random Forest, Ridge Regression
Predictions returned in IDR (Rupiah)
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import json
import os
from train_models import train_and_save_models

app = Flask(__name__)
CORS(app)

# ============================================================
# Load Models & Artifacts
# ============================================================
MODEL_DIR = os.path.join(os.path.dirname(__file__), "trained_models")
DATASET_PATH = os.path.join(os.path.dirname(__file__), "dataset", "iphoneFeaturesPriceDataset.csv")

models = {}
encoder = None
scaler = None
feature_columns = []
column_info = {}
model_metrics = {}
dataset_stats = {}

# Kurs konversi: 1 LKR ≈ 50 IDR (Rupiah)
LKR_TO_IDR = 50


def reload_artifacts():
    """Reload models and metadata from disk after training or startup."""
    global models, encoder, scaler, feature_columns, column_info, model_metrics, dataset_stats

    models = {
        "Decision Tree": joblib.load(os.path.join(MODEL_DIR, "decision_tree.pkl")),
        "Random Forest": joblib.load(os.path.join(MODEL_DIR, "random_forest.pkl")),
        "Ridge Regression": joblib.load(os.path.join(MODEL_DIR, "ridge_regression.pkl")),
    }

    encoder = joblib.load(os.path.join(MODEL_DIR, "encoder.pkl"))
    scaler = joblib.load(os.path.join(MODEL_DIR, "scaler.pkl"))
    feature_columns = joblib.load(os.path.join(MODEL_DIR, "feature_columns.pkl"))

    with open(os.path.join(MODEL_DIR, "column_info.json"), "r") as f:
        column_info = json.load(f)

    with open(os.path.join(MODEL_DIR, "model_metrics.json"), "r") as f:
        model_metrics = json.load(f)

    with open(os.path.join(MODEL_DIR, "dataset_stats.json"), "r") as f:
        dataset_stats = json.load(f)


reload_artifacts()
print("All models and artifacts loaded successfully!")


# ============================================================
# API Routes                          
# ============================================================

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "Server is running!"})


@app.route("/api/dataset", methods=["GET"])
def get_dataset_info():
    """Return dataset statistics for the About page."""
    return jsonify(dataset_stats)


@app.route("/api/models", methods=["GET"])
def get_models_info():
    """Return model names and their metrics."""
    return jsonify(model_metrics)


@app.route("/api/columns", methods=["GET"])
def get_columns_info():
    """Return feature columns and their possible values."""
    return jsonify(column_info)


@app.route("/api/predict", methods=["POST"])
def predict():
    """Make a prediction using a selected model."""
    try:
        data = request.json
        model_name = data.get("model_name", "Random Forest")
        features = data.get("features", {})

        if model_name not in models:
            return jsonify({"error": f"Model '{model_name}' not found. Available: {list(models.keys())}"}), 400

        # Build the DataFrame from input
        input_data = {}
        cat_cols = column_info["cat_cols"]
        bool_cols = column_info["bool_cols"]
        num_cols = column_info["num_cols"]

        for col in feature_columns:
            if col in features:
                input_data[col] = [features[col]]
            else:
                return jsonify({"error": f"Missing feature: {col}"}), 400

        df_input = pd.DataFrame(input_data)

        # Convert booleans
        for col in bool_cols:
            if col in df_input.columns:
                val = df_input[col].iloc[0]
                if isinstance(val, str):
                    df_input[col] = 1 if val.lower() in ["true", "1", "yes"] else 0
                else:
                    df_input[col] = int(bool(val))

        # Convert numerics
        for col in num_cols:
            if col in df_input.columns:
                df_input[col] = pd.to_numeric(df_input[col], errors="coerce")

        # Encode categorical
        df_input[cat_cols] = encoder.transform(df_input[cat_cols])

        # Scale
        df_scaled = pd.DataFrame(
            scaler.transform(df_input[feature_columns]),
            columns=feature_columns
        )

        # Predict (model outputs LKR)
        model = models[model_name]
        prediction_lkr = model.predict(df_scaled)[0]
        prediction_idr = prediction_lkr * LKR_TO_IDR

        return jsonify({
            "prediction_idr": round(float(prediction_idr), 0),
            "prediction_lkr": round(float(prediction_lkr), 2),
            "model_used": model_name,
            "metrics": model_metrics.get(model_name, {}),
            "lkr_to_idr": LKR_TO_IDR,
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/dataset/preview", methods=["GET"])
def get_dataset_preview():
    """Return first 10 rows of the dataset."""
    try:
        df = pd.read_csv(DATASET_PATH)
        df = df.drop(
            ["IMEI_number", "price_at", "Release_Date", "Exchange_rate_1_USD_to_LKR"],
            axis=1,
            errors="ignore",
        )
        preview = df.head(10).to_dict(orient="records")
        return jsonify(preview)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/dataset/add", methods=["POST"])
def add_dataset_row():
    """Append a new labeled row into dataset and optionally retrain models."""
    try:
        payload = request.json or {}
        new_row = payload.get("record", {})
        auto_retrain = bool(payload.get("retrain", False))

        if not isinstance(new_row, dict) or not new_row:
            return jsonify({"error": "'record' harus berupa object dan tidak boleh kosong."}), 400

        required_cols = list(feature_columns) + ["current_price(LKR)"]
        missing = [c for c in required_cols if c not in new_row]
        if missing:
            return jsonify({"error": f"Kolom wajib belum lengkap: {missing}"}), 400

        df = pd.read_csv(DATASET_PATH)

        # Keep CSV schema stable while allowing optional extra columns.
        normalized_row = {col: new_row.get(col, np.nan) for col in df.columns}
        for col in required_cols:
            if col not in normalized_row:
                normalized_row[col] = new_row[col]

        df = pd.concat([df, pd.DataFrame([normalized_row])], ignore_index=True)
        df.to_csv(DATASET_PATH, index=False)

        response = {
            "message": "Data baru berhasil ditambahkan ke dataset.",
            "new_total_rows": int(df.shape[0]),
        }

        if auto_retrain:
            training_result = train_and_save_models(DATASET_PATH, MODEL_DIR)
            reload_artifacts()
            response["retrain"] = {
                "status": "success",
                "rows_used": training_result["rows_used"],
            }

        return jsonify(response)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/dataset/update-price", methods=["POST"])
def update_dataset_price():
    """Update target price for an existing row. Accepts price in IDR, stores in LKR."""
    try:
        payload = request.json or {}
        new_price_idr = payload.get("price_idr")
        row_index = payload.get("row_index")

        if new_price_idr is None:
            return jsonify({"error": "Field 'price_idr' (harga dalam Rupiah) wajib diisi."}), 400

        try:
            new_price_idr = float(new_price_idr)
        except (TypeError, ValueError):
            return jsonify({"error": "'price_idr' harus berupa angka."}), 400

        # Konversi IDR → LKR untuk penyimpanan di CSV
        new_price_lkr = new_price_idr / LKR_TO_IDR

        df = pd.read_csv(DATASET_PATH)

        if row_index is None:
            return jsonify({"error": "Field 'row_index' wajib diisi."}), 400

        try:
            row_index = int(row_index)
        except (TypeError, ValueError):
            return jsonify({"error": "'row_index' harus berupa integer."}), 400

        if row_index < 0 or row_index >= len(df):
            return jsonify({"error": "'row_index' di luar jumlah baris dataset."}), 400

        df.at[row_index, "current_price(LKR)"] = new_price_lkr
        df.to_csv(DATASET_PATH, index=False)

        return jsonify(
            {
                "message": "Harga berhasil diupdate.",
                "price_idr": new_price_idr,
                "price_lkr_stored": round(new_price_lkr, 2),
                "row_index": row_index,
            }
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/retrain", methods=["POST"])
def retrain_models():
    """Retrain all models from current dataset and reload artifacts in memory."""
    try:
        training_result = train_and_save_models(DATASET_PATH, MODEL_DIR)
        reload_artifacts()
        return jsonify(
            {
                "message": "Retrain berhasil. Model terbaru sudah aktif.",
                "rows_used": training_result["rows_used"],
                "models": list(training_result["metrics"].keys()),
            }
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("\n>>> iPhone Price Prediction API running on http://localhost:5000")
    app.run(debug=True, port=5000)
