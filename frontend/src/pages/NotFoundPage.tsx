import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="container notfound">
      <h1>404</h1>
      <p>This page doesn't exist — maybe it moved, or the address was mistyped.</p>
      <Link className="btn-primary" to="/">
        Back to estimator
      </Link>
    </div>
  );
}
