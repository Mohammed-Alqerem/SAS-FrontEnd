import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { getRoleDashboard } from './roleHelpers';

function ProtectedRoute({ requiredRole }) {
  const { isLoggedIn, user } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && !user?.roles?.includes(requiredRole)) {
    return <Navigate to={getRoleDashboard(user?.roles)} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
