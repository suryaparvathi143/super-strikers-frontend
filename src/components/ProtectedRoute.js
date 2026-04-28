import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { user, openLoginModal } = useAuth();

  useEffect(() => {
    if (!user) openLoginModal();
  }, [user, openLoginModal]);

  return user ? children : <Navigate to="/" replace />;
}

export function AdminRoute({ children }) {
  const { user, isAdmin, openLoginModal } = useAuth();

  useEffect(() => {
    if (!user) openLoginModal();
  }, [user, openLoginModal]);

  if (!user) return <Navigate to="/" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}
