import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Si no hay sesión iniciada mandamos al usuario al login, guardando la ruta a la que iba
export default function ProtectedRoute({ children, soloProfesor = false }) {
  const { isAuthenticated, isProfesor } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (soloProfesor && !isProfesor) {
    return <Navigate to="/" replace />;
  }

  return children;
}
