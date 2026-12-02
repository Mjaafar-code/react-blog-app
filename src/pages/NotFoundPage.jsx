import { Link } from 'react-router';

export default function NotFoundPage({ message = "The page you're looking for doesn't exist." }) {
  return (
    <section className="simple-page">
      <span className="section-kicker">404</span>
      <h1>Page not found.</h1>
      <p>{message}</p>
      <Link to="/blog" className="primary-btn">
        ← Back to stories
      </Link>
    </section>
  );
}
