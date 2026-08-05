import modelData from "./houseModel.json";
import type { PredictionRequest } from "../types/prediction";

/**
 * Fully client-side re-implementation of the trained scikit-learn pipeline:
 *   impute -> scale (numeric) + one-hot (categorical) -> RandomForestRegressor -> expm1
 *
 * The forest was trained in notebooks/house_price_model.ipynb on log1p(price) and
 * exported (see scripts/export_model.py) as a flat JSON of decision trees so no backend
 * server is needed at all - this file *is* the model.
 */

interface TreeData {
  feature: number[];
  threshold: number[];
  left: number[];
  right: number[];
  value: number[];
}

interface ModelExport {
  meta: {
    modelType: string;
    targetTransform: string;
    nEstimators: number;
    totalNodes: number;
  };
  preprocessing: {
    numericFeatures: string[];
    numericMedians: number[];
    scalerMean: number[];
    scalerScale: number[];
    categoricalFeatures: string[];
    categoricalMostFrequent: string[];
    categoricalCategories: string[][];
  };
  trees: TreeData[];
}

const model = modelData as unknown as ModelExport;
const LOCATION_FEATURE_INDEX = model.preprocessing.categoricalFeatures.indexOf("location_grouped");
const ALLOWED_LOCATIONS = new Set(model.preprocessing.categoricalCategories[LOCATION_FEATURE_INDEX]);

function buildFeatureVector(row: {
  carpet_area_sqft: number;
  floor_num: number;
  bathroom: number;
  balcony: number;
  location_grouped: string;
  Furnishing: string;
  Transaction: string;
  Ownership: string;
  facing: string;
}): number[] {
  const prep = model.preprocessing;

  // numeric: median-impute (safety net only - the form always sends real numbers) + scale
  const numericRaw = [row.carpet_area_sqft, row.floor_num, row.bathroom, row.balcony];
  const numericScaled = numericRaw.map((v, i) => {
    const value = Number.isFinite(v) ? v : prep.numericMedians[i];
    return (value - prep.scalerMean[i]) / prep.scalerScale[i];
  });

  // categorical: one-hot, unknown values fall to all-zero (matches sklearn's
  // OneHotEncoder(handle_unknown="ignore") behaviour used during training)
  const catValues: Record<string, string> = {
    location_grouped: row.location_grouped,
    Furnishing: row.Furnishing,
    Transaction: row.Transaction,
    Ownership: row.Ownership,
    facing: row.facing,
  };

  const categoricalEncoded: number[] = [];
  prep.categoricalFeatures.forEach((featName, i) => {
    const categories = prep.categoricalCategories[i];
    const raw = catValues[featName];
    for (const c of categories) categoricalEncoded.push(c === raw ? 1 : 0);
  });

  return [...numericScaled, ...categoricalEncoded];
}

function predictTree(tree: TreeData, x: number[]): number {
  let node = 0;
  // sklearn marks leaves with children_left === -1
  while (tree.left[node] !== -1) {
    const goLeft = x[tree.feature[node]] <= tree.threshold[node];
    node = goLeft ? tree.left[node] : tree.right[node];
  }
  return tree.value[node];
}

/** Predict a price (in ₹) entirely in the browser - no network request. */
export function predictPriceLocal(request: PredictionRequest): number {
  const normalizedLocation = request.location.trim().toLowerCase();
  const locationGrouped = ALLOWED_LOCATIONS.has(normalizedLocation) ? normalizedLocation : "other";

  const x = buildFeatureVector({
    carpet_area_sqft: request.carpet_area_sqft,
    floor_num: request.floor_num,
    bathroom: request.bathroom,
    balcony: request.balcony,
    location_grouped: locationGrouped,
    Furnishing: request.furnishing,
    Transaction: request.transaction,
    Ownership: request.ownership,
    facing: request.facing,
  });

  const logPredictions = model.trees.map((tree) => predictTree(tree, x));
  const avgLogPrice = logPredictions.reduce((a, b) => a + b, 0) / logPredictions.length;
  return Math.expm1(avgLogPrice);
}

export function getAllowedLocations(): string[] {
  return [...model.preprocessing.categoricalCategories[LOCATION_FEATURE_INDEX]].sort();
}

export function getModelMeta() {
  return model.meta;
}
