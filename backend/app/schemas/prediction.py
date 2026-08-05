from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    """Matches the feature set the model was trained on in notebooks/house_price_model.ipynb."""

    location: str = Field(..., description="City/locality, e.g. 'bangalore'. Unknown values map to 'other'.")
    carpet_area_sqft: float = Field(..., gt=0, description="Carpet area in square feet")
    floor_num: int = Field(..., description="Floor number (0 = Ground, -1 = Basement)")
    bathroom: int = Field(..., ge=0, le=20, description="Number of bathrooms")
    balcony: int = Field(..., ge=0, le=20, description="Number of balconies")
    furnishing: str = Field(..., description="'Furnished' | 'Semi-Furnished' | 'Unfurnished'")
    transaction: str = Field(..., description="'New Property' | 'Resale' | 'Rent/Lease' | 'Other'")
    ownership: str = Field(..., description="'Freehold' | 'Leasehold' | 'Co-operative Society' | 'Power Of Attorney'")
    facing: str = Field(..., description="e.g. 'East', 'North - West'")

    model_config = {
        "json_schema_extra": {
            "example": {
                "location": "bangalore",
                "carpet_area_sqft": 850,
                "floor_num": 3,
                "bathroom": 2,
                "balcony": 1,
                "furnishing": "Semi-Furnished",
                "transaction": "Resale",
                "ownership": "Freehold",
                "facing": "East",
            }
        }
    }


class PredictionResponse(BaseModel):
    predicted_price: float
    predicted_price_formatted: str


class HealthResponse(BaseModel):
    status: str
