import { predictPriceLocal } from "../model/predict";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";

function formatInr(price: number): string {
  if (price >= 1e7) return `₹${(price / 1e7).toFixed(2)} Cr`;
  if (price >= 1e5) return `₹${(price / 1e5).toFixed(2)} Lac`;
  return `₹${Math.round(price).toLocaleString("en-IN")}`;
}

/**
 * "Predicts" a price entirely on-device using the Random Forest baked into the bundle
 * (see src/model/houseModel.json + src/model/predict.ts). No network request, no backend.
 * Kept as an async function so the calling code (and its loading state) doesn't need to
 * change if a real API is ever added back later.
 */
export async function predictPrice(payload: PredictionRequest): Promise<PredictionResponse> {
  const predicted_price = predictPriceLocal(payload);
  return { predicted_price, predicted_price_formatted: formatInr(predicted_price) };
}
