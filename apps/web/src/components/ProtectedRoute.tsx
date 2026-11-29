import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="grid min-h-screen place-items-center bg-apex-wash"><div className="h-10 w-10 animate-spin rounded-full border-4 border-apex-teal border-t-transparent" /></div>;
  if (!user) return <Navigate to="/" state={{ from: location }} replace />;
  return <Outlet />;
}
