import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

export const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    Swal.fire({
      icon: 'warning',
      title: 'Login Required',
      text: 'Please login to access this page.',
      confirmButtonColor: '#2563eb'
    });
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    Swal.fire({
      icon: 'error',
      title: 'Access Denied',
      text: 'You do not have permission to view this page.',
      confirmButtonColor: '#2563eb'
    });
    return <Navigate to="/" replace />;
  }

  return children;
};
