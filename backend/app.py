"""
Flask API for iPhone Resale Price Prediction
Serves 3 ML models: Decision Tree, Random Forest, Ridge Regression
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import json
import os

app = Flask(__name__)
CORS(app)

# ============================================================
# Load Models & Artifacts
# ============================================================
MODEL_DIR = os.path.join(os.path.dirname(__file__), "trained_models")
DATASET_PATH = os.path.join(os.path.dirname(__file__), "dataset", "iphoneFeaturesPriceDataset.csv")

# Load models

models = {
    "Decision Tree": joblib.load(os.path.join(MODEL_DIR, "decision_tree.pkl")),
    "Random Forest": joblib.load(os.path.join(MODEL_DIR, "random_forest.pkl")),
    "Ridge Regression": joblib.load(os.path.join(MODEL_DIR, "ridge_regression.pkl")),
}

# Load preprocessing artifacts
encoder = joblib.load(os.path.join(MODEL_DIR, "encoder.pkl"))
scaler = joblib.load(os.path.join(MODEL_DIR, "scaler.pkl"))
feature_columns = joblib.load(os.path.join(MODEL_DIR, "feature_columns.pkl"))

# Load metadata
with open(os.path.join(MODEL_DIR, "column_info.json"), "r") as f:
    column_info = json.load(f)

with open(os.path.join(MODEL_DIR, "model_metrics.json"), "r") as f:
    model_metrics = json.load(f)

with open(os.path.join(MODEL_DIR, "dataset_stats.json"), "r") as f:
    dataset_stats = json.load(f)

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

        # Predict
        model = models[model_name]
        prediction = model.predict(df_scaled)[0]

        return jsonify({
            "prediction": round(float(prediction), 2),
            "model_used": model_name,
            "metrics": model_metrics.get(model_name, {}),
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/dataset/preview", methods=["GET"])
def get_dataset_preview():
    """Return first 10 rows of the dataset."""
    try:
        df = pd.read_csv(DATASET_PATH)
        df = df.drop(["IMEI_number", "price_at", "Release_Date"], axis=1, errors="ignore")
        preview = df.head(10).to_dict(orient="records")
        return jsonify(preview)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("\n>>> iPhone Price Prediction API running on http://localhost:5000")
    app.run(debug=True, port=5000)
