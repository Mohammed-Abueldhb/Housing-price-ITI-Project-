import json
from functools import lru_cache

import pandas as pd

from app.core.config import settings
from app.schemas.prediction import PredictionRequest

# Column order MUST match notebooks/house_price_model.ipynb section 4
NUMERIC_FEATURES = ["carpet_area_sqft", "floor_num", "bathroom", "balcony"]
CATEGORICAL_FEATURES = ["location_grouped", "Furnishing", "Transaction", "Ownership", "facing"]
FEATURE_ORDER = NUMERIC_FEATURES + CATEGORICAL_FEATURES


@lru_cache(maxsize=1)
def get_allowed_locations() -> set[str]:
    with open(settings.locations_path) as f:
        return set(json.load(f))


def request_to_dataframe(payload: PredictionRequest) -> pd.DataFrame:
    """Build a one-row DataFrame with exactly the column names used in training.

    The exported model is a full sklearn Pipeline (imputer + scaler + one-hot encoder +
    regressor, wrapped in a log1p/expm1 TransformedTargetRegressor), so no manual
    encoding is needed here - the pipeline does it.
    """
    allowed = get_allowed_locations()
    location_grouped = payload.location.strip().lower() if payload.location.strip().lower() in allowed else "other"

    row = {
        "carpet_area_sqft": payload.carpet_area_sqft,
        "floor_num": payload.floor_num,
        "bathroom": payload.bathroom,
        "balcony": payload.balcony,
        "location_grouped": location_grouped,
        "Furnishing": payload.furnishing,
        "Transaction": payload.transaction,
        "Ownership": payload.ownership,
        "facing": payload.facing,
    }
    return pd.DataFrame([row], columns=FEATURE_ORDER)
