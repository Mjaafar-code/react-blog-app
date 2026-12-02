import { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ThemeContext } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getLatestPosts, isAbortError } from '../api.js';
import { capitalize } from '../utils/format.js';

const MENU_POST_COUNT = 10;

export default function Navbar() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();
  const onPostPage = location.pathname.startsWith('/posts/');

  // Links for the Posts menu come from the API. They are fetched the first
  // time the menu is opened, then kept for the rest of the visit.
  const [menuPosts, setMenuPosts] = useState([]);
  const [menuStatus, setMenuStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'

  useEffect(() => {
    if (!menuOpen || menuStatus === 'ready' || menuStatus === 'loading') return;
    const controller = new AbortController();
    setMenuStatus('loading');
    getLatestPosts(MENU_POST_COUNT, controller.signal)
      .then((data) => {
        setMenuPosts(data);
        setMenuStatus('ready');
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        console.error('Error fetching menu posts:', err);
        setMenuStatus('error');
      });
    // If the menu closes before the request finishes, cancel it so the
    // next opening starts a fresh request.
    return () => {
      controller.abort();
      setMenuStatus((current) => (current === 'loading' ? 'idle' : current));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  // Close the posts menu after navigating.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Close the posts menu when clicking outside it or pressing Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link to="/" className="brand" aria-label="My Blog home">
          <span className="brand-mark">✦</span> MY <span className="brand-accent">BLOG</span>
        </Link>

        <nav aria-label="Main navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/blog" end>
            Blog Posts
          </NavLink>

          {/* Links to each individual post, loaded from the API */}
          <div className="posts-menu" ref={menuRef}>
            <button
              type="button"
              className={onPostPage ? 'active' : ''}
              aria-expanded={menuOpen}
              aria-controls="posts-menu-list"
              onClick={() => setMenuOpen((open) => !open)}
            >
              Posts <span aria-hidden="true">▾</span>
            </button>
            {menuOpen && (
              <ul id="posts-menu-list" className="posts-menu-list">
                {menuStatus === 'loading' && <li className="menu-note">Loading posts…</li>}
                {menuStatus === 'error' && (
                  <li className="menu-note">Couldn’t load posts. Close and reopen to try again.</li>
                )}
                {menuStatus === 'ready' &&
                  menuPosts.map((post) => (
                    <li key={post.id}>
                      <NavLink to={`/posts/${post.id}`}>
                        <span className="menu-category">POST #{post.id}</span>
                        {capitalize(post.title)}
                      </NavLink>
                    </li>
                  ))}
                <li className="menu-all">
                  <Link to="/blog">All stories →</Link>
                </li>
              </ul>
            )}
          </div>

          <NavLink to="/contact">Contact</NavLink>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>

          {/* Login state comes from AuthContext */}
          {user ? (
            <div className="nav-user">
              <NavLink to="/profile" className="nav-profile" title="My profile">
                <span className="nav-avatar" aria-hidden="true">
                  {user.name.charAt(0)}
                </span>
                <span className="nav-username">{user.username}</span>
              </NavLink>
              <button type="button" className="nav-logout" onClick={logout}>
                Log out
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="nav-login">
              Log in
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
