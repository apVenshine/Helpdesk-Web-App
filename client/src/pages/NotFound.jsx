import { Link } from "react-router-dom";

export default function NotFound({
  title = "Page not found",
  message = "The page you requested could not be found.",
}) {
  return (
    <section className="not-found-box">
      <h1>{title}</h1>
      <p>{message}</p>
      <Link to="/" className="btn-primary">
        Back to Complaints
      </Link>
    </section>
  );
}
