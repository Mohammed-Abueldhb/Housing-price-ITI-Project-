import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="brand">
        <span className="brand-mark">Kothi</span>
        <span className="brand-tag">Price Estimator</span>
      </Link>
      <span className="header-stat">Trained on 174K+ Indian listings</span>
    </header>
  );
}
