import { Link } from "react-router-dom";

export default function NotFound() {
  return <section className="container section empty-state"><span className="eyebrow">404 · Page not found</span><h1>We couldn’t find that page.</h1><p>Try returning to the homepage or browse water purifier products and services.</p><Link className="button" to="/">Go to homepage</Link></section>;
}

