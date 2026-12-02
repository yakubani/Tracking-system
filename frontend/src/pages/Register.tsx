import { Navigate } from 'react-router-dom';
import { useRole } from '../hooks/useRole';

export function Register() {
  const { role, isAuthenticated } = useRole();
  if (isAuthenticated && role === 'donor') {
    return <Navigate to="/impact" replace />;
  }

  return <Navigate to="/account?mode=register" replace />;
}
