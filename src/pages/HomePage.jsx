import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import { getLatestPosts, isAbortError } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { capitalize, preview } from '../utils/format.js';

const FEATURES = [
  {
    icon: '✦',
    title: 'Read freely',
    text: 'Browse 100 stories from 10 writers. Search by title, topic or author. No account needed.',
  },
  {
    icon: '❝',
    title: 'Join the conversation',
    text: 'Log in to leave comments on any story and see what other readers think.',
  },
  {
    icon: '☺',
    title: 'Meet the writers',
    text: 'Every story links to its author, with their email, website, company and city.',
  },
  {
    icon: '☾',
    title: 'Read your way',
    text: 'Switch between light and dark mode at any time. We’ll remember your choice.',
  },
];

// Landing page: introduces the blog and points visitors to the blog or the login page.
export default function HomePage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const loggedOut = Boolean(location.state?.loggedOut);

  // Three latest stories for the preview section.
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getLatestPosts(3, controller.signal)
      .then((data) => {
        setLatest(data);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        console.error('Error fetching latest posts:', err);
        setError('We couldn’t load the latest stories.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  // Remove the "logged out" note from the history entry once it's dismissed.
  const dismissNotice = () => navigate(location.pathname, { replace: true, state: null });

  return (
    <>
      <section className="landing-hero">
        <div className="landing-inner">
          <div className="landing-copy">
            {loggedOut && !user && (
              <div className="notice" role="status">
                <span>You’ve been logged out. See you soon!</span>
                <button type="button" onClick={dismissNotice} aria-label="Dismiss">
                  ×
                </button>
              </div>
            )}
            <div className="eyebrow">
              <span className="dot" />{' '}
              {user ? `WELCOME BACK, ${user.name.split(' ')[0].toUpperCase()}` : 'WELCOME TO MY BLOG'}
            </div>
            <h1>
              Good stories.
              <br />
              <em>Fresh perspectives.</em>
            </h1>
            <p>
              My Blog is a little corner of the internet for big ideas and everyday inspiration.
              Read stories from our writers, meet the people behind them, and log in to add
              your voice to the conversation.
            </p>
            <div className="cta-row">
              <Link to="/blog" className="hero-link">
                Explore the blog <span aria-hidden="true">↗</span>
              </Link>
              {user ? (
                <Link to="/profile" className="ghost-link">
                  My profile
                </Link>
              ) : (
                <Link to="/login" className="ghost-link">
                  Log in
                </Link>
              )}
            </div>
          </div>

          {/* Decorative preview of a story and a comment */}
          <div className="hero-visual" aria-hidden="true">
            <div className="mock-card">
              <span className="mock-tag">POST #1</span>
              <span className="mock-line mock-title" />
              <span className="mock-line mock-title short" />
              <span className="mock-line" />
              <span className="mock-line" />
              <span className="mock-line short" />
              <span className="mock-author">
                <span className="mock-avatar">L</span> Leanne Graham
              </span>
            </div>
            <div className="mock-comment">
              <span className="mock-avatar">J</span>
              <span>
                <strong>Jaafar</strong>
                <span>Loved this one. Saving it for later!</span>
              </span>
            </div>
            <div className="hero-decor">✳</div>
          </div>
        </div>
      </section>

      <section className="stats-strip" aria-label="The blog in numbers">
        <div>
          <strong>100</strong>
          <span>stories</span>
        </div>
        <div>
          <strong>10</strong>
          <span>writers</span>
        </div>
        <div>
          <strong>500</strong>
          <span>comments</span>
        </div>
        <div>
          <strong>2</strong>
          <span>themes</span>
        </div>
      </section>

      <section className="content-wrap landing-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">WHAT YOU CAN DO</span>
            <h2>
              Made for readers<span className="heading-period">.</span>
            </h2>
          </div>
        </div>
        <div className="feature-grid">
          {FEATURES.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <span className="feature-icon" aria-hidden="true">
                {feature.icon}
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="content-wrap landing-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">FRESH FROM THE JOURNAL</span>
            <h2>
              Latest stories<span className="heading-period">.</span>
            </h2>
          </div>
          <Link to="/blog" className="read-more">
            See all stories <span aria-hidden="true">→</span>
          </Link>
        </div>

        {loading && <Loader label="Loading the latest stories..." />}
        {!loading && error && (
          <ErrorMessage message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        )}
        {!loading && !error && (
          <div className="latest-grid">
            {latest.map((post) => (
              <Link to={`/posts/${post.id}`} className="latest-card" key={post.id}>
                <span className="category">POST #{post.id}</span>
                <h3>{capitalize(post.title)}</h3>
                <p>{preview(post.body, 100)}</p>
                <span className="read-more">
                  Read story <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="cta-band">
        <div className="cta-band-inner">
          {user ? (
            <>
              <div>
                <h2>Pick up where you left off.</h2>
                <p>You’re logged in as @{user.username}. There’s always another story waiting.</p>
              </div>
              <Link to="/blog" className="hero-link">
                Go to the blog <span aria-hidden="true">↗</span>
              </Link>
            </>
          ) : (
            <>
              <div>
                <h2>Ready to join the conversation?</h2>
                <p>Log in to comment on stories. Use the demo account on the login page to try it out.</p>
              </div>
              <Link to="/login" className="hero-link">
                Log in <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}
        </div>
      </section>
    </>
  );
}
