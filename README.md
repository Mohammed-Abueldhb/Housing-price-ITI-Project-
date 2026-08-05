# Kothi — House Price Prediction (End-to-End ML Web App)

A machine-learning product built from a cleaned dataset of ~174K real Indian property
listings: a scikit-learn Random Forest, an EDA + model-comparison notebook, a FastAPI
backend, and a React + TypeScript frontend that can predict a price **two ways**:

1. **Fully client-side** (default, zero setup) — the frontend has a lightweight version of
   the model baked directly into the JavaScript bundle, so it works instantly with no
   backend running at all. This is what's deployed live.
2. **Via the FastAPI backend** — a classic client/server setup (matches the original project
   brief), useful for local development, grading, or if you'd rather serve the full-size
   model from a real API.

Student: Ashraf — ID 811645151

---

## 1. Overview

| Piece | What it does |
|---|---|
| `notebooks/` | Loads the raw Kaggle CSV, does EDA, cleans/engineers features, trains & compares 3 regression models (Linear Regression, Random Forest, Neural Network/MLP), exports the full winning model (`house_price.pkl`, for the backend) **and** a smaller browser-sized version (`frontend/src/model/houseModel.json`) |
| `backend/` | FastAPI service that loads the full `house_price.pkl` once at startup and exposes `POST /predict` |
| `frontend/` | React + TypeScript + Vite app. Predicts locally via `src/model/predict.ts` (no network call needed) — the backend above is optional/independent |

## 2. Architecture

```
                    ┌───────────────────────────────┐
                    │         React frontend          │
                    │   (Vite, deployed as static)     │
                    │                                  │
                    │  PredictionForm.tsx               │
                    │        │ user input                │
                    │        ▼                            │
                    │  src/model/predict.ts  ◀── src/model/houseModel.json
                    │  (35-tree Random Forest,             │
                    │   runs entirely in-browser)            │
                    └───────────────────────────────┘

                    ┌───────────────────────────────┐        ┌──────────────────────┐
                    │        FastAPI backend          │ ───▶  │  house_price.pkl       │
                    │  POST /predict, GET /health      │        │  (full 120-tree model) │
                    │  (independent - not called by    │        └──────────────────────┘
                    │   the deployed frontend by default)│
                    └───────────────────────────────┘
                              ▲
                              │ both trained + exported in
                    notebooks/house_price_model.ipynb
```

## 3. Tech stack

- **Notebook / modeling:** Python, pandas, numpy, scikit-learn, matplotlib, seaborn, joblib
- **Backend:** FastAPI, Pydantic v2, pydantic-settings, uvicorn, pytest, httpx
- **Frontend:** React 18, TypeScript, Vite, React Router

## 4. Project structure

```
house-price-project/
├── notebooks/
│   ├── data/                        # place house_prices.csv here (see below)
│   └── house_price_model.ipynb      # EDA, cleaning, model comparison, both exports
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS, model loaded at startup (lifespan)
│   │   ├── api/routes/prediction.py # GET /health, POST /predict
│   │   ├── core/config.py           # settings from .env (pydantic-settings)
│   │   ├── schemas/prediction.py    # PredictionRequest / PredictionResponse
│   │   ├── services/preprocessing.py# request -> one-row DataFrame
│   │   ├── services/inference.py    # load .pkl, run predict
│   │   └── utils/logging_config.py
│   ├── models/house_price.pkl       # ← copied from the notebook (full model)
│   ├── models/locations.json
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── model/
│   │   │   ├── houseModel.json      # smaller model, flattened to plain JSON
│   │   │   └── predict.ts           # re-implements RandomForestRegressor.predict() in TS
│   │   ├── api/predictionClient.ts  # calls the local model (see section 8 to switch to the API)
│   │   ├── components/{Header,Footer,BlueprintArt,PredictionForm}.tsx
│   │   ├── pages/{HomePage,ResultPage,NotFoundPage}.tsx
│   │   ├── types/prediction.ts
│   │   └── App.tsx
│   └── package.json
├── docs/screenshot-home.png
└── README.md
```

## 5. Dataset

**House Price** by Juhi Bhojani — Kaggle: https://www.kaggle.com/datasets/juhibhojani/house-price
(~187,500 property listings scraped from across India; file `house_prices.csv`).

The raw CSV is **not committed** (it's large). To get it:

```bash
pip install kaggle
# Get an API token: Kaggle → Settings → API → "Create New Token"
# Place kaggle.json in ~/.kaggle/ (macOS/Linux) or C:\Users\<you>\.kaggle\ (Windows)
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
```

## 6. Running the notebook

```bash
cd notebooks
python -m venv .venv && source .venv/bin/activate   # .venv\Scripts\activate on Windows
pip install jupyter pandas numpy scikit-learn matplotlib seaborn joblib nbformat nbconvert
jupyter nbconvert --to notebook --execute --inplace house_price_model.ipynb
```

This regenerates **both** `house_price.pkl` (copy into `backend/models/`) and
`frontend/src/model/houseModel.json` (used directly by the frontend, no copy needed).

## 7. Running the backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
# open http://localhost:8000/docs to try /predict from the Swagger UI
```

Run the tests:
```bash
pytest
```

### Environment variables (`backend/.env`)

| Variable | Default | Description |
|---|---|---|
| `MODEL_PATH` | `models/house_price.pkl` | Path to the pickled sklearn pipeline |
| `LOCATIONS_PATH` | `models/locations.json` | Allowed location values (unknowns map to `"other"`) |
| `ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated CORS origins |

### API reference

**`GET /health`**
```json
{ "status": "ok" }
```

**`POST /predict`**
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"location":"bangalore","carpet_area_sqft":850,"floor_num":3,"bathroom":2,"balcony":1,"furnishing":"Semi-Furnished","transaction":"Resale","ownership":"Freehold","facing":"East"}'
```
```json
{ "predicted_price": 5568924.65, "predicted_price_formatted": "₹55.69 Lac" }
```

## 8. Running the frontend

```bash
cd frontend
npm install
npm run dev
# open http://localhost:5173
```

By default the frontend predicts **locally** (`src/api/predictionClient.ts` calls
`predictPriceLocal()` from `src/model/predict.ts`) — no backend needed, no `.env` file.

**To make the frontend call the FastAPI backend instead:** edit
`src/api/predictionClient.ts` to `fetch(...)` your backend's `/predict` endpoint instead of
calling `predictPriceLocal()` (the request/response shape already matches
`PredictionRequest`/`PredictionResponse` in `src/types/prediction.ts`, so no other file needs
to change).

## 9. Deploying

**Frontend (recommended — no backend to host):**
Vercel or Netlify, Root/Base directory `frontend`, build command `npm run build`, output
`dist`. No environment variables needed.

**Backend (optional):** any host that runs a Dockerfile (Render, Railway, Hugging Face
Spaces). Set `ALLOWED_ORIGINS` to your deployed frontend's URL once you have one.

## 10. Model details

Trained on a reproducible 60,000-row random sample of the 174,237-row cleaned dataset
(test split: 12,000 rows). All models trained on `log1p(price)`, evaluated on the real ₹
scale after `expm1` inversion.

| Model | Trees | Max depth | Nodes | Test R² | Used by |
|---|---|---|---|---|---|
| **Random Forest (full)** | 120 | 16 | ~730,000 | **0.9135** | `backend/models/house_price.pkl` |
| Random Forest (browser) | 35 | 13 | ~63,500 | 0.9076 | `frontend/src/model/houseModel.json` |
| Neural Network (MLP) | — | — | — | 0.7314 | Notebook comparison only |
| Linear Regression | — | — | — | -0.1150 | Notebook comparison only |

**Why Random Forest wins:** price depends on location, area, and furnishing in ways that
interact non-linearly (an extra bathroom matters a lot more in a small flat than a huge
one). Random Forest captures those interactions naturally; Linear Regression cannot, and
with ~55 one-hot encoded location/category columns a few of its coefficients produce wild
predictions on outlier rows once exponentiated back from log-space — which is why its R² is
even below 0. The browser model trades a small amount of accuracy (35 vs. 120 trees) for a
~10x smaller download.

## 11. Screenshots

![Home page](docs/screenshot-home.png)

## 12. Common pitfalls

- Committing `.env` or the raw dataset CSV — both are gitignored on purpose.
- scikit-learn version mismatch between the notebook and the backend — pin the version from
  `sklearn.__version__` (printed at the end of the notebook) in `backend/requirements.txt`.
- Forgetting that the frontend and backend use **two different exported models** on
  purpose (full vs. browser-sized) — retraining in the notebook regenerates both.
- Reporting training-set metrics instead of test-set metrics.
