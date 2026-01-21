import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Protected Route Component
 *
 * Wraps routes that require authentication and/or specific roles.
 *
 * PRODUCTION NOTES:
 * =================
 * 1. Client-side route protection is for UX only - NOT security
 * 2. Always validate permissions server-side on API requests
 * 3. Consider implementing:
 *    - Token refresh on route change
 *    - Session timeout warnings
 *    - Automatic logout on token expiration
 *
 * Usage:
 * ------
 * <ProtectedRoute>
 *   <SomeComponent />
 * </ProtectedRoute>
 *
 * <ProtectedRoute requireAdmin>
 *   <AdminComponent />
 * </ProtectedRoute>
 */

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <div className="spinner" style={{ width: '3rem', height: '3rem' }} />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check admin requirement
  if (requireAdmin && !isAdmin) {
    return (
      <div className="container" style={{ marginTop: '2rem' }}>
        <div className="alert alert-error">
          <h2>Access Denied</h2>
          <p>You do not have permission to access this page.</p>
          <p>This page requires administrator privileges.</p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
