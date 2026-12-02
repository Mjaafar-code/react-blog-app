import { cleanText } from '../utils/format.js';

// Shows each comment's name and text, or a message when there are none yet.
export default function CommentList({ comments }) {
  if (comments.length === 0) {
    return <p className="no-comments">No comments yet. Be the first to comment!</p>;
  }

  return (
    <div className="comment-list">
      {comments.map((comment) => (
        <div className={`comment ${comment.isNew ? 'comment-new' : ''}`} key={comment.id}>
          <span className="avatar">{comment.name.charAt(0).toUpperCase()}</span>
          <div>
            <strong>{cleanText(comment.name)}</strong>
            {comment.email && <span className="comment-email">{comment.email.toLowerCase()}</span>}
            {comment.isNew && <span className="comment-badge">Just posted</span>}
            <p>{cleanText(comment.body)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
