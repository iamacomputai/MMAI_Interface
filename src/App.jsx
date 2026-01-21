import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

// Layout components
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';

// Page components
import LoginPage from './components/Auth/LoginPage';
import Dashboard from './components/Dashboard/Dashboard';
import UserManagement from './components/Admin/UserManagement';
import DatasetList from './components/Datasets/DatasetList';
import DatasetUpload from './components/Datasets/DatasetUpload';
import DatasetDetail from './components/Datasets/DatasetDetail';
import AnalyticsPage from './components/Analytics/AnalyticsPage';

/**
 * Main Application Component
 *
 * Routing Structure:
 * ==================
 * PUBLIC ROUTES:
 * - /login - Authentication page
 *
 * PROTECTED ROUTES (require authentication):
 * - / - Dashboard (all authenticated users)
 * - /datasets - Dataset list (all authenticated users)
 * - /datasets/:id - Dataset detail (all authenticated users)
 * - /upload - Upload new dataset (all authenticated users)
 * - /analytics - Run models and view results (all authenticated users)
 * - /admin/users - User management (admin only)
 *
 * PRODUCTION ROUTING NOTES:
 * =========================
 * 1. This routing mirrors production URL structure
 * 2. Backend should implement matching API endpoints:
 *    - GET /api/datasets
 *    - GET /api/datasets/:id
 *    - POST /api/datasets/upload
 *    - GET /api/users (admin only)
 *    - POST /api/users (admin only)
 *    - etc.
 *
 * 3. Server-side authorization is CRITICAL:
 *    - Never rely solely on client-side route protection
 *    - Validate user permissions on every API request
 *    - Return 401 Unauthorized or 403 Forbidden as appropriate
 *
 * 4. For GitHub Pages deployment:
 *    - Uses HashRouter as fallback (see alternative below)
 *    - Production with proper server should use BrowserRouter
 *    - Configure server to serve index.html for all routes (SPA)
 *
 * 5. Navigation Analytics:
 *    - Consider adding route change tracking
 *    - Log page views for usage analytics
 *    - Monitor user navigation patterns
 */

function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename="/MMAI_Interface">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes - Require Authentication */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Dashboard - Default landing page */}
            <Route index element={<Dashboard />} />

            {/* Dataset Management */}
            <Route path="datasets" element={<DatasetList />} />
            <Route path="datasets/:id" element={<DatasetDetail />} />
            <Route path="upload" element={<DatasetUpload />} />

            {/* Analytics & Models */}
            <Route path="analytics" element={<AnalyticsPage />} />

            {/* Admin Routes - Require Admin Role */}
            <Route
              path="admin/users"
              element={
                <ProtectedRoute requireAdmin>
                  <UserManagement />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Catch-all route - redirect to dashboard or login */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

/**
 * ALTERNATIVE CONFIGURATION FOR GITHUB PAGES:
 * ============================================
 * If BrowserRouter doesn't work on GitHub Pages, use HashRouter instead:
 *
 * import { HashRouter } from 'react-router-dom';
 *
 * function App() {
 *   return (
 *     <AuthProvider>
 *       <HashRouter>
 *         {/* Same Routes as above *\/}
 *       </HashRouter>
 *     </AuthProvider>
 *   );
 * }
 *
 * HashRouter uses # in URLs (e.g., /#/dashboard) and works without server configuration.
 * However, BrowserRouter with proper 404.html workaround is preferred for better URLs.
 */
