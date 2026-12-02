import { useId, useState } from 'react';
import { createComment } from '../api.js';

const MIN_COMMENT_LENGTH = 3;

// Check the comment before sending anything to the API.
function validate(text) {
  if (text.trim() === '') return 'Please write a comment.';
  if (text.trim().length < MIN_COMMENT_LENGTH)
    return `Your comment needs at least ${MIN_COMMENT_LENGTH} characters.`;
  return '';
}

// Comment box, only rendered for logged-in users (see IndividualPostPage).
// The commenter's name and email come from the logged-in user in AuthContext,
// so the reader only types the comment. On submit it validates the text,
// sends a POST request to /posts/{postId}/comments and, when that succeeds,
// passes the saved comment to onCommentPosted so the page can add it to the list.
export default function CommentForm({ postId, user, onCommentPosted }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);
  const id = useId();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess(false);
    setSubmitError('');

    const validationError = validate(text);
    setError(validationError);
    if (validationError) return;

    setSubmitting(true);
    try {
      const saved = await createComment(postId, {
        name: user.name,
        email: user.email,
        body: text.trim(),
      });
      // JSONPlaceholder gives every new comment the same id (501), so we make
      // our own unique id to use as the React key.
      onCommentPosted({ ...saved, id: `new-${Date.now()}`, isNew: true });
      setText('');
      setSuccess(true);
    } catch {
      setSubmitError('Sorry, we couldn’t post your comment. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit} noValidate>
      <div className="commenting-as">
        <span className="avatar" aria-hidden="true">
          {user.name.charAt(0)}
        </span>
        <span>
          Commenting as <strong>{user.name}</strong>
        </span>
      </div>
      <div className="field">
        <label htmlFor={`${id}-comment`}>Comment</label>
        <textarea
          id={`${id}-comment`}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            if (error) setError('');
          }}
          placeholder="Share your thoughts..."
          rows={3}
          maxLength={500}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-comment-error` : undefined}
        />
        {error && (
          <span className="field-error" id={`${id}-comment-error`}>
            {error}
          </span>
        )}
      </div>

      {submitError && (
        <p className="form-alert form-alert-error" role="alert">
          {submitError}
        </p>
      )}
      {success && (
        <p className="form-alert form-alert-success" role="status">
          Thanks! Your comment was posted.
        </p>
      )}

      <div className="form-bottom">
        <span>Be kind. Keep the conversation going.</span>
        <button className="primary-btn" type="submit" disabled={submitting}>
          {submitting ? 'Posting…' : 'Post comment ↗'}
        </button>
      </div>
    </form>
  );
}
