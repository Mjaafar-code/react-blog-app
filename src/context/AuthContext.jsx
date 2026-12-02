import { createContext, startTransition, useContext, useState } from 'react';
import { useNavigate } from 'react-router';
import { getUsers } from '../api.js';

const STORAGE_KEY = 'blog-auth-user';

// Demo login: every JSONPlaceholder user (Bret, Antonette, Samantha, ...)
// can sign in with this password. There is no real backend, so the password
// is checked here in the browser. Never do this in a real app.
export const DEMO_PASSWORD = 'blog1234';

export const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  login: async () => {},
  logout: () => {},
});

// Read the logged-in user saved by a previous visit, if there is one.
function getSavedUser() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null; // storage blocked or data corrupted: start logged out
  }
}

function saveUser(user) {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Saving failed; the login still works until the page is reloaded.
  }
}

export function AuthProvider({ children }) {
  // The logged-in user's details, or null when nobody is logged in.
  const [user, setUser] = useState(getSavedUser);
  const navigate = useNavigate();

  // Look the username up in /users and check the password.
  // Throws an Error with a friendly message if the login fails.
  const login = async (username, password) => {
    let users;
    try {
      users = await getUsers();
    } catch {
      throw new Error('We couldn’t reach the server. Check your connection and try again.');
    }

    const match = users.find(
      (candidate) => candidate.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (!match || password !== DEMO_PASSWORD) {
      // Same message for both cases so we don't reveal which usernames exist.
      throw new Error('Incorrect username or password.');
    }

    // Store only the details the app needs (never the password).
    const loggedInUser = {
      id: match.id,
      name: match.name,
      username: match.username,
      email: match.email.toLowerCase(),
      website: match.website,
      company: match.company.name,
      city: match.address.city,
    };
    setUser(loggedInUser);
    saveUser(loggedInUser);
    return loggedInUser;
  };

  // Clear the authentication state everywhere and go back to the homepage.
  const logout = () => {
    saveUser(null);
    // Navigate first, and clear the user inside startTransition so React
    // applies both changes in the same render. Otherwise a protected page
    // (like /profile) would briefly see "logged out" and redirect to /login.
    navigate('/', { replace: true, state: { loggedOut: true } });
    startTransition(() => setUser(null));
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: user !== null, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Shortcut so components can write `const { user } = useAuth();`
export function useAuth() {
  return useContext(AuthContext);
}
