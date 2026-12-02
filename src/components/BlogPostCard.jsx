import { Link } from 'react-router';
import { capitalize, preview, readingTime } from '../utils/format.js';

// A short preview of a post, shown on the Blog Posts page.
// `author` is the user object from /users (it may be missing).
export default function BlogPostCard({ post, author }) {
  return (
    <article className="post-card">
      <div className="post-top">
        <span className="category">POST #{post.id}</span>
        <span className="post-date">{readingTime(post.body)}</span>
      </div>
      <h2>
        <Link to={`/posts/${post.id}`}>{capitalize(post.title)}</Link>
      </h2>
      <p className="post-content">{preview(post.body)}</p>
      <div className="post-author card-footer">
        <span className="author-icon">{author ? author.name.charAt(0) : '?'}</span>
        <span>
          By <strong>{author ? author.name : `User ${post.userId}`}</strong>
        </span>
      </div>
      <Link to={`/posts/${post.id}`} className="read-more">
        Read the full story <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
