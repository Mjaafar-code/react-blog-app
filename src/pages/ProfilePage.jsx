import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import { getPostsByUser, isAbortError } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { capitalize, preview } from '../utils/format.js';

// Protected page (see ProtectedRoute in App.jsx): only logged-in users get here.
// Shows the details stored in AuthContext and the user's own posts from the API.
export default function ProfilePage() {
  const { user, logout } = useAuth();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getPostsByUser(user.id, controller.signal)
      .then((data) => {
        setPosts(data);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        console.error('Error fetching your posts:', err);
        setError('We couldn’t load your stories right now.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [user.id, reloadKey]);

  return (
    <div className="content-wrap profile-page">
      <section className="profile-card">
        <span className="auth-avatar" aria-hidden="true">
          {user.name.charAt(0)}
        </span>
        <div className="profile-info">
          <span className="section-kicker">MY PROFILE</span>
          <h1>{user.name}</h1>
          <p className="profile-handle">@{user.username}</p>
          <ul className="author-details">
            <li>
              <span>Email</span>
              {user.email}
            </li>
            <li>
              <span>Website</span>
              {user.website}
            </li>
            <li>
              <span>Company</span>
              {user.company}
            </li>
            <li>
              <span>City</span>
              {user.city}
            </li>
          </ul>
        </div>
        <div className="profile-actions">
          <Link to="/blog" className="primary-btn">
            Browse the blog ↗
          </Link>
          <button type="button" className="secondary-btn" onClick={logout}>
            Log out
          </button>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <span className="section-kicker">WRITTEN BY YOU</span>
          <h2>
            Your stories<span className="heading-period">.</span>
          </h2>
        </div>
      </div>

      {loading && <Loader label="Loading your stories..." />}
      {!loading && error && (
        <ErrorMessage message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      )}
      {!loading && !error && (
        <ul className="my-posts">
          {posts.map((post) => (
            <li key={post.id}>
              <Link to={`/posts/${post.id}`}>
                <span className="menu-category">POST #{post.id}</span>
                <strong>{capitalize(post.title)}</strong>
                <span className="my-post-preview">{preview(post.body, 90)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
