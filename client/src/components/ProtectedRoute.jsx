import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader fullPage label="Checking your session…" />;
  // Remember where the user was going, so login can send them back there.
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
