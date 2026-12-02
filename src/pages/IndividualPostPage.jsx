import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import CommentForm from '../components/CommentForm.jsx';
import CommentList from '../components/CommentList.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import { getComments, getPost, getUser, isAbortError } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { capitalize, cleanText, readingTime } from '../utils/format.js';
import NotFoundPage from './NotFoundPage.jsx';

const TOTAL_POSTS = 100; // JSONPlaceholder has posts 1–100

export default function IndividualPostPage() {
  // Read the post ID from the URL (/posts/:postId).
  const { postId } = useParams();
  // key={postId} gives each post a fresh component: when the URL changes to
  // another post, the old post, comments and form text are cleared instead of
  // showing for a moment while the new post loads.
  return <PostDetails key={postId} postId={postId} />;
}

function PostDetails({ postId }) {
  const { user } = useAuth(); // who is logged in (null if nobody)
  const location = useLocation();
  const isValidId = /^\d+$/.test(postId) && Number(postId) >= 1;

  // Post + author
  const [post, setPost] = useState(null);
  const [author, setAuthor] = useState(null); // null while loading, false if it failed
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error' | 'not-found'
  const [postReloadKey, setPostReloadKey] = useState(0);

  // Comments
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState('');
  const [commentsReloadKey, setCommentsReloadKey] = useState(0);

  // 1) Fetch the post, then the user who wrote it (the post has a userId).
  useEffect(() => {
    if (!isValidId) {
      setStatus('not-found');
      return;
    }
    const controller = new AbortController();
    setStatus('loading');

    getPost(postId, controller.signal)
      .then((postData) => {
        setPost(postData);
        setStatus('ready');
        return getUser(postData.userId, controller.signal);
      })
      .then((userData) => setAuthor(userData))
      .catch((err) => {
        if (isAbortError(err)) return;
        console.error('Error fetching post:', err);
        setAuthor(false); // false = author details unavailable
        // A 404 from /posts/{id} means the post doesn't exist. If the post
        // loaded but the user request failed, we still show the post.
        setStatus((current) => {
          if (current === 'ready') return current;
          return err.status === 404 ? 'not-found' : 'error';
        });
      });

    return () => controller.abort();
  }, [postId, isValidId, postReloadKey]);

  // 2) Fetch the comments for this post, but only for logged-in users
  //    (logged-out visitors don't see the comment section at all).
  const isLoggedIn = user !== null;
  useEffect(() => {
    if (!isValidId || !isLoggedIn) return;
    const controller = new AbortController();
    setCommentsLoading(true);
    setCommentsError('');

    getComments(postId, controller.signal)
      .then((data) => {
        setComments(data);
        setCommentsLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        console.error('Error fetching comments:', err);
        setCommentsError('We couldn’t load the comments for this story.');
        setCommentsLoading(false);
      });

    return () => controller.abort();
  }, [postId, isValidId, isLoggedIn, commentsReloadKey]);

  // Called by CommentForm after the POST request succeeds.
  const handleCommentPosted = (newComment) => {
    setComments((current) => [...current, newComment]);
  };

  if (status === 'not-found') {
    return <NotFoundPage message="We couldn't find that story. It may have been moved or never existed." />;
  }

  const id = Number(postId);

  return (
    <div className="content-wrap post-page">
      <Link to="/blog" className="back-link">
        ← All stories
      </Link>

      {status === 'loading' && (
        <div className="post-card full-post">
          <Loader label="Loading story..." />
        </div>
      )}

      {status === 'error' && (
        <ErrorMessage
          message="We couldn’t load this story right now. Please check your connection and try again."
          onRetry={() => setPostReloadKey((key) => key + 1)}
        />
      )}

      {status === 'ready' && post && (
        <article className="post-card full-post">
          <div className="post-top">
            <span className="category">POST #{post.id}</span>
            <span className="post-date">{readingTime(post.body)}</span>
          </div>
          <h1>{capitalize(post.title)}</h1>

          <div className="post-author">
            <span className="author-icon">{author ? author.name.charAt(0) : '·'}</span>
            <span>
              Written by <strong>
                {author ? author.name : author === false ? 'Unknown author' : 'Loading author…'}
              </strong>
              {author && <span className="author-handle"> @{author.username}</span>}
            </span>
          </div>

          <div className="post-body">
            <p>{cleanText(post.body)}</p>
          </div>

          {author && (
            <aside className="author-card" aria-label="About the author">
              <span className="author-icon author-icon-lg">{author.name.charAt(0)}</span>
              <div>
                <span className="section-kicker">ABOUT THE AUTHOR</span>
                <h3>{author.name}</h3>
                <ul className="author-details">
                  <li>
                    <span>Email</span>
                    <a href={`mailto:${author.email}`}>{author.email.toLowerCase()}</a>
                  </li>
                  <li>
                    <span>Website</span>
                    <a href={`https://${author.website}`} target="_blank" rel="noreferrer">
                      {author.website}
                    </a>
                  </li>
                  <li>
                    <span>Company</span>
                    {author.company.name}
                  </li>
                  <li>
                    <span>City</span>
                    {author.address.city}
                  </li>
                </ul>
              </div>
            </aside>
          )}

          <section className="comments" aria-labelledby="comments-heading">
            <h3 id="comments-heading">
              Conversation{' '}
              {user && !commentsLoading && !commentsError && (
                <span className="count">{comments.length}</span>
              )}
            </h3>

            {/* Conditional rendering: the comment box (comments + form) is only
                visible to logged-in users. Everyone else sees a message instead. */}
            {user ? (
              <>
                {commentsLoading && <Loader label="Loading comments..." />}
                {!commentsLoading && commentsError && (
                  <ErrorMessage
                    message={commentsError}
                    onRetry={() => setCommentsReloadKey((key) => key + 1)}
                  />
                )}
                {!commentsLoading && !commentsError && <CommentList comments={comments} />}
                <CommentForm postId={post.id} user={user} onCommentPosted={handleCommentPosted} />
              </>
            ) : (
              <div className="login-prompt">
                <span className="login-prompt-icon" aria-hidden="true">
                  ❝
                </span>
                <div>
                  <strong>Comments are for members</strong>
                  <p>You need to be logged in to read and leave comments on this story.</p>
                </div>
                {/* state.from brings the reader back to this post after logging in */}
                <Link to="/login" state={{ from: location }} className="primary-btn">
                  Log in to see comments
                </Link>
              </div>
            )}
          </section>
        </article>
      )}

      <nav className="post-pager" aria-label="More stories">
        {id > 1 ? (
          <Link to={`/posts/${id - 1}`}>
            <span>← Previous</span>
            Story #{id - 1}
          </Link>
        ) : (
          <span />
        )}
        {id < TOTAL_POSTS && (
          <Link to={`/posts/${id + 1}`} className="pager-next">
            <span>Next →</span>
            Story #{id + 1}
          </Link>
        )}
      </nav>
    </div>
  );
}
