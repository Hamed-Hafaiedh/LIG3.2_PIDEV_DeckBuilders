// src/components/common/ProtectedRoute.jsx
// ─────────────────────────────────────────────────────────────
// Composant de protection des routes privées.
// Si l'utilisateur n'est pas connecté → redirige vers /login
// Si un rôle est requis et ne correspond pas → redirige vers /unauthorized
// ─────────────────────────────────────────────────────────────
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

// Props :
//   requiredRole (optionnel) : 'developer' | 'organization' | 'admin'
const ProtectedRoute = ({ requiredRole }) => {
  const { isAuthenticated, currentUser } = useAuth();

  // Pas connecté → page de connexion
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Rôle incorrect → page non autorisée
  if (requiredRole && currentUser?.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Tout est OK → affiche la page demandée
  return <Outlet />;
};

export default ProtectedRoute;

