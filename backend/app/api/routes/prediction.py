from fastapi import APIRouter, HTTPException

from app.schemas.prediction import HealthResponse, PredictionRequest, PredictionResponse
from app.services import inference

router = APIRouter()


def _format_inr(price: float) -> str:
    if price >= 1e7:
        return f"₹{price / 1e7:.2f} Cr"
    if price >= 1e5:
        return f"₹{price / 1e5:.2f} Lac"
    return f"₹{price:,.0f}"


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    if not inference.is_model_loaded():
        raise HTTPException(status_code=503, detail="Model not loaded")
    return HealthResponse(status="ok")


@router.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionRequest) -> PredictionResponse:
    try:
        price = inference.predict_price(payload)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return PredictionResponse(predicted_price=price, predicted_price_formatted=_format_inr(price))
