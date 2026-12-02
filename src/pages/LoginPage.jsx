import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { DEMO_PASSWORD, useAuth } from '../context/AuthContext.jsx';

const MIN_USERNAME = 3;
const MIN_PASSWORD = 6;

// Check the fields before trying to log in.
function validate({ username, password }) {
  const errors = {};
  if (username.trim() === '') errors.username = 'Please enter your username.';
  else if (username.trim().length < MIN_USERNAME)
    errors.username = `Usernames are at least ${MIN_USERNAME} characters.`;
  else if (/\s/.test(username.trim())) errors.username = 'Usernames can’t contain spaces.';

  if (password === '') errors.password = 'Please enter your password.';
  else if (password.length < MIN_PASSWORD)
    errors.password = `Passwords are at least ${MIN_PASSWORD} characters.`;
  return errors;
}

export default function LoginPage() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Where to go after logging in: the page that sent the user here
  // (e.g. a post they wanted to comment on), or the protected profile page.
  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/profile';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
    setLoginError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = validate(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    setLoginError('');
    try {
      await login(form.username, form.password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setLoginError(error.message);
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setForm({ username: 'Bret', password: DEMO_PASSWORD });
    setErrors({});
    setLoginError('');
  };

  // Already logged in: offer to continue or to log out. (While a login we just
  // made is redirecting, `submitting` is still true, so keep showing the form.)
  if (user && !submitting) {
    return (
      <section className="auth-page">
        <div className="auth-card">
          <span className="auth-avatar" aria-hidden="true">
            {user.name.charAt(0)}
          </span>
          <span className="section-kicker">YOU’RE SIGNED IN</span>
          <h1>Hi, {user.name.split(' ')[0]}.</h1>
          <p className="auth-lead">
            You’re logged in as <strong>@{user.username}</strong>. Pick up where you left off,
            or log out to switch accounts.
          </p>
          <div className="auth-actions">
            <Link to="/blog" className="primary-btn">
              Go to the blog ↗
            </Link>
            <Link to="/profile" className="secondary-btn">
              My profile
            </Link>
            <button type="button" className="text-btn" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <span className="section-kicker">MEMBERS</span>
        <h1>Welcome back.</h1>
        <p className="auth-lead">
          {from
            ? 'Log in to continue. We’ll take you right back to where you were.'
            : 'Log in to join the conversation and see your profile.'}
        </p>

        <div className="demo-hint">
          <div>
            <strong>Demo account</strong>
            <span>
              Username <code>Bret</code> (or any JSONPlaceholder username) · password{' '}
              <code>{DEMO_PASSWORD}</code>
            </span>
          </div>
          <button type="button" onClick={fillDemo}>
            Fill it in
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. Bret"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'login-username-error' : undefined}
            />
            {errors.username && (
              <span className="field-error" id="login-username-error">
                {errors.username}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <div className="password-wrap">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                placeholder="Your password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((show) => !show)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && (
              <span className="field-error" id="login-password-error">
                {errors.password}
              </span>
            )}
          </div>

          {loginError && (
            <p className="form-alert form-alert-error" role="alert">
              {loginError}
            </p>
          )}

          <button className="primary-btn login-submit" type="submit" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in ↗'}
          </button>
        </form>

        <p className="auth-footnote">
          Just browsing? <Link to="/blog">Read the blog without an account →</Link>
        </p>
      </div>
    </section>
  );
}
