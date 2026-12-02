import { useEffect, useState } from 'react';
import BlogPostCard from '../components/BlogPostCard.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import { getPosts, getUsers, isAbortError } from '../api.js';

const PAGE_SIZE = 10;

export default function BlogPostsPage() {
  const [posts, setPosts] = useState([]); // posts from /posts
  const [usersById, setUsersById] = useState({}); // authors from /users, keyed by id
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0); // bumped by "Try again"
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Fetch the posts (and their authors) when the page first loads.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    Promise.all([getPosts(controller.signal), getUsers(controller.signal)])
      .then(([postsData, usersData]) => {
        setPosts(postsData);
        setUsersById(Object.fromEntries(usersData.map((user) => [user.id, user])));
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        console.error('Error fetching posts:', err);
        setError('We couldn’t load the stories right now. Please check your connection and try again.');
        setLoading(false);
      });

    // Cancel the request if the user leaves the page before it finishes.
    return () => controller.abort();
  }, [reloadKey]);

  const query = search.trim().toLowerCase();
  const filtered = posts.filter((post) => {
    const author = usersById[post.userId]?.name ?? '';
    return [post.title, post.body, author].join(' ').toLowerCase().includes(query);
  });
  const visible = filtered.slice(0, visibleCount);

  return (
    <>
      <section className="content-wrap blog-page">
        <div className="section-heading">
          <div>
            <span className="section-kicker">THE JOURNAL</span>
            <h1>
              All stories<span className="heading-period">.</span>
            </h1>
            <p className="page-sub">
              {loading || error
                ? 'Every story on the blog.'
                : `${posts.length} stories from ${Object.keys(usersById).length} writers.`}
            </p>
          </div>
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search stories..."
              aria-label="Search blog posts"
              disabled={loading || Boolean(error)}
            />
          </label>
        </div>

        {loading && <Loader label="Loading stories..." />}

        {!loading && error && (
          <ErrorMessage message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        )}

        {!loading && !error && (
          <>
            {query && (
              <p className="result-count">
                {filtered.length} {filtered.length === 1 ? 'story matches' : 'stories match'} “{search.trim()}”
              </p>
            )}
            <div className="posts">
              {visible.length > 0 ? (
                visible.map((post) => (
                  <BlogPostCard key={post.id} post={post} author={usersById[post.userId]} />
                ))
              ) : (
                <div className="empty">No stories match your search. Try another word.</div>
              )}
            </div>
            {visibleCount < filtered.length && (
              <div className="load-more">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                >
                  Show more stories
                </button>
                <span>
                  Showing {visible.length} of {filtered.length}
                </span>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
