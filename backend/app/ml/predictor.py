"""
MalScan ML Predictor

Loads the trained XGBoost model and makes predictions.
"""

import joblib
import numpy as np
from pathlib import Path
from typing import Optional, Dict
import logging

logger = logging.getLogger(__name__)

# =====================================================
# Model Paths
# =====================================================

ML_DIR = Path(__file__).parent
MODEL_PATH = ML_DIR / "xgboost_malware_detector.pkl"
FEATURE_PATH = ML_DIR / "feature_columns.pkl"

model = None
feature_columns = None


def load_model():
    """Load XGBoost model from disk."""
    global model, feature_columns
    
    try:
        if not MODEL_PATH.exists():
            logger.warning(f"Model not found at {MODEL_PATH}")
            return False
        
        model = joblib.load(MODEL_PATH)
        feature_columns = joblib.load(FEATURE_PATH)
        
        logger.info(f"Loaded model with {len(feature_columns)} features")
        return True
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        return False


def predict(features: Dict[str, float]) -> Optional[Dict]:
    """
    Predict malware probability using XGBoost.
    
    Parameters:
    -----------
    features : dict
        Feature dictionary from feature_builder.extract_features()
    
    Returns:
    --------
    dict : {
        "prediction": "Malware" | "Benign",
        "confidence": 0-100,
        "ml_score": 0-100,
        "probabilities": {"Benign": X, "Malware": Y}
    }
    or None if model not loaded
    """
    
    if model is None:
        logger.warning("Model not loaded")
        return None
    
    try:
        # Build feature vector in correct order
        feature_vector = np.array([
            features.get(col, 0.0) for col in feature_columns
        ]).reshape(1, -1)
        
        # Get prediction and probabilities
        prediction = model.predict(feature_vector)[0]
        probabilities = model.predict_proba(feature_vector)[0]
        
        benign_prob = float(probabilities[0]) * 100
        malware_prob = float(probabilities[1]) * 100
        confidence = max(benign_prob, malware_prob)
        
        label = "Malware" if prediction == 1 else "Benign"
        ml_score = malware_prob  # Return malware probability as score
        
        return {
            "prediction": label,
            "confidence": round(confidence, 1),
            "ml_score": round(ml_score, 1),
            "probabilities": {
                "Benign": round(benign_prob, 1),
                "Malware": round(malware_prob, 1)
            }
        }
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        return None


# Load model on startup
load_model()
