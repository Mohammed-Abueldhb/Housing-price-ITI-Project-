import { FormEvent, useState } from "react";
import { predictPrice } from "../api/predictionClient";
import { getAllowedLocations } from "../model/predict";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";

const FURNISHING_OPTIONS = ["Unfurnished", "Semi-Furnished", "Furnished"];
const TRANSACTION_OPTIONS = ["Resale", "New Property", "Rent/Lease", "Other"];
const OWNERSHIP_OPTIONS = ["Freehold", "Leasehold", "Co-operative Society", "Power Of Attorney"];
const FACING_OPTIONS = ["East", "West", "North", "South", "North - East", "North - West", "South - East", "South -West"];
const LOCATIONS = getAllowedLocations().filter((loc) => loc !== "other");

type FormState = {
  location: string;
  carpet_area_sqft: string;
  floor_num: string;
  bathroom: string;
  balcony: string;
  furnishing: string;
  transaction: string;
  ownership: string;
  facing: string;
};

const initialState: FormState = {
  location: "",
  carpet_area_sqft: "",
  floor_num: "",
  bathroom: "",
  balcony: "",
  furnishing: FURNISHING_OPTIONS[1],
  transaction: TRANSACTION_OPTIONS[0],
  ownership: OWNERSHIP_OPTIONS[0],
  facing: FACING_OPTIONS[0],
};

interface Props {
  onSuccess: (result: PredictionResponse, input: PredictionRequest) => void;
}

export default function PredictionForm({ onSuccess }: Props) {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};

    if (!form.location) next.location = "Choose a location.";
    const area = Number(form.carpet_area_sqft);
    if (!form.carpet_area_sqft || Number.isNaN(area) || area <= 0) {
      next.carpet_area_sqft = "Enter an area greater than 0.";
    }
    if (form.floor_num === "" || Number.isNaN(Number(form.floor_num))) {
      next.floor_num = "Enter a floor number (0 = ground).";
    }
    const bathroom = Number(form.bathroom);
    if (form.bathroom === "" || Number.isNaN(bathroom) || bathroom < 0) {
      next.bathroom = "Enter the number of bathrooms.";
    }
    const balcony = Number(form.balcony);
    if (form.balcony === "" || Number.isNaN(balcony) || balcony < 0) {
      next.balcony = "Enter the number of balconies (0 if none).";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    const payload: PredictionRequest = {
      location: form.location,
      carpet_area_sqft: Number(form.carpet_area_sqft),
      floor_num: Number(form.floor_num),
      bathroom: Number(form.bathroom),
      balcony: Number(form.balcony),
      furnishing: form.furnishing as PredictionRequest["furnishing"],
      transaction: form.transaction as PredictionRequest["transaction"],
      ownership: form.ownership as PredictionRequest["ownership"],
      facing: form.facing as PredictionRequest["facing"],
    };

    setLoading(true);
    try {
      const result = await predictPrice(payload);
      onSuccess(result, payload);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <h2>Estimate a property</h2>
      <p className="form-sub">Fill in the listing details below — takes about 20 seconds.</p>

      <div className="field-grid">
        <div className="field span-2">
          <label htmlFor="location">Location</label>
          <select
            id="location"
            className={errors.location ? "invalid" : ""}
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
          >
            <option value="" disabled>
              Select a city
            </option>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc.replace(/-/g, " ")}
              </option>
            ))}
          </select>
          {errors.location && <span className="field-error">{errors.location}</span>}
        </div>

        <div className="field">
          <label htmlFor="area">Carpet area (sqft)</label>
          <input
            id="area"
            type="number"
            min="1"
            placeholder="e.g. 850"
            className={errors.carpet_area_sqft ? "invalid" : ""}
            value={form.carpet_area_sqft}
            onChange={(e) => update("carpet_area_sqft", e.target.value)}
          />
          {errors.carpet_area_sqft && <span className="field-error">{errors.carpet_area_sqft}</span>}
        </div>

        <div className="field">
          <label htmlFor="floor">Floor number</label>
          <input
            id="floor"
            type="number"
            placeholder="0 = ground, -1 = basement"
            className={errors.floor_num ? "invalid" : ""}
            value={form.floor_num}
            onChange={(e) => update("floor_num", e.target.value)}
          />
          {errors.floor_num && <span className="field-error">{errors.floor_num}</span>}
        </div>

        <div className="field">
          <label htmlFor="bathroom">Bathrooms</label>
          <input
            id="bathroom"
            type="number"
            min="0"
            placeholder="e.g. 2"
            className={errors.bathroom ? "invalid" : ""}
            value={form.bathroom}
            onChange={(e) => update("bathroom", e.target.value)}
          />
          {errors.bathroom && <span className="field-error">{errors.bathroom}</span>}
        </div>

        <div className="field">
          <label htmlFor="balcony">Balconies</label>
          <input
            id="balcony"
            type="number"
            min="0"
            placeholder="e.g. 1"
            className={errors.balcony ? "invalid" : ""}
            value={form.balcony}
            onChange={(e) => update("balcony", e.target.value)}
          />
          {errors.balcony && <span className="field-error">{errors.balcony}</span>}
        </div>

        <div className="field">
          <label htmlFor="furnishing">Furnishing</label>
          <select id="furnishing" value={form.furnishing} onChange={(e) => update("furnishing", e.target.value)}>
            {FURNISHING_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="transaction">Transaction type</label>
          <select id="transaction" value={form.transaction} onChange={(e) => update("transaction", e.target.value)}>
            {TRANSACTION_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="ownership">Ownership</label>
          <select id="ownership" value={form.ownership} onChange={(e) => update("ownership", e.target.value)}>
            {OWNERSHIP_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="facing">Facing</label>
          <select id="facing" value={form.facing} onChange={(e) => update("facing", e.target.value)}>
            {FACING_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-footer">
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "Estimating…" : "Estimate price"}
        </button>
        {loading && (
          <span className="status-line">
            <span className="spinner" /> running the model on your device…
          </span>
        )}
      </div>

      {submitError && <div className="form-error-banner">{submitError}</div>}
    </form>
  );
}
