import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

// Wrap a page in <ProtectedRoute> to make it members-only. Visitors who are
// not logged in are sent to /login, which remembers where they were going
// (state.from) and brings them back after they log in.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
