import { Link, Navigate, useLocation } from "react-router-dom";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";

interface LocationState {
  result: PredictionResponse;
  input: PredictionRequest;
}

export default function ResultPage() {
  const location = useLocation();
  const state = location.state as LocationState | null;

  if (!state) {
    // Someone landed here directly (refresh, bookmark, etc.) — send them back to estimate.
    return <Navigate to="/" replace />;
  }

  const { result, input } = state;

  return (
    <div className="container">
      <section className="result-wrap">
        <div className="stamp">
          <span className="stamp-label">Estimated value</span>
          <span className="stamp-price">{result.predicted_price_formatted}</span>
          <span className="stamp-sub">Kothi Model Estimate</span>
        </div>

        <div className="result-details">
          <span className="eyebrow">Estimate ready</span>
          <h1>₹{Math.round(result.predicted_price).toLocaleString("en-IN")}</h1>
          <p>
            Based on the details you entered, our model places this property's market value at the
            figure above. Estimates are guidance, not a formal valuation — actual sale price depends
            on factors the model doesn't see, like renovation quality or exact street.
          </p>

          <div className="detail-grid">
            <div className="detail-item">
              <span>Location</span>
              <strong>{input.location.replace(/-/g, " ")}</strong>
            </div>
            <div className="detail-item">
              <span>Carpet area</span>
              <strong>{input.carpet_area_sqft} sqft</strong>
            </div>
            <div className="detail-item">
              <span>Floor</span>
              <strong>{input.floor_num}</strong>
            </div>
            <div className="detail-item">
              <span>Bathrooms / Balconies</span>
              <strong>
                {input.bathroom} / {input.balcony}
              </strong>
            </div>
            <div className="detail-item">
              <span>Furnishing</span>
              <strong>{input.furnishing}</strong>
            </div>
            <div className="detail-item">
              <span>Transaction</span>
              <strong>{input.transaction}</strong>
            </div>
          </div>

          <div className="result-actions">
            <Link className="btn-primary" to="/">
              Estimate another property
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
