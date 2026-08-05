import logging

import joblib

from app.core.config import settings
from app.schemas.prediction import PredictionRequest
from app.services.preprocessing import request_to_dataframe

logger = logging.getLogger("app.inference")

_model = None  # loaded once at startup via load_model()


def load_model() -> None:
    global _model
    logger.info("Loading model from %s", settings.model_path)
    _model = joblib.load(settings.model_path)
    logger.info("Model loaded.")


def is_model_loaded() -> bool:
    return _model is not None


def predict_price(payload: PredictionRequest) -> float:
    if _model is None:
        raise RuntimeError("Model is not loaded yet.")
    row = request_to_dataframe(payload)
    prediction = _model.predict(row)
    return float(prediction[0])
