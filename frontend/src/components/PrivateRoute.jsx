import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Client-side route gate. NOTE: this is UX only, not the real security boundary —
// that's the `protect` middleware on the backend. Anyone can bypass this by
// calling the API directly, so every sensitive check must also happen server-side.
const PrivateRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loader">Loading…</div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
