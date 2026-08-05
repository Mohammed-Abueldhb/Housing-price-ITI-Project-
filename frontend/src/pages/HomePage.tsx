import { useNavigate } from "react-router-dom";
import BlueprintArt from "../components/BlueprintArt";
import PredictionForm from "../components/PredictionForm";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";

export default function HomePage() {
  const navigate = useNavigate();

  function handleSuccess(result: PredictionResponse, input: PredictionRequest) {
    navigate("/result", { state: { result, input } });
  }

  return (
    <div className="container">
      <section className="hero">
        <div>
          <span className="eyebrow">Machine-learning estimator</span>
          <h1>
            Know what your <em>property</em> is really worth.
          </h1>
          <p className="hero-sub">
            Kothi is trained on real Indian property listings — carpet area, floor, furnishing and
            more — to give you an instant, data-backed price estimate before you list, buy, or
            negotiate. The model runs entirely on your device — nothing you type is sent anywhere.
          </p>
          <BlueprintArt />
          <div className="hero-facts">
            <div className="hero-fact">
              <strong>174K+</strong>
              <span>listings analyzed</span>
            </div>
            <div className="hero-fact">
              <strong>50+</strong>
              <span>cities covered</span>
            </div>
            <div className="hero-fact">
              <strong>0ms</strong>
              <span>server round-trip</span>
            </div>
          </div>
        </div>

        <PredictionForm onSuccess={handleSuccess} />
      </section>
    </div>
  );
}
