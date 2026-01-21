import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './LoginPage.css';

/**
 * Login Page Component
 *
 * Provides authentication interface with email/password login.
 *
 * MOCKED AUTHENTICATION - FOR PROTOTYPE ONLY
 *
 * Test Credentials:
 * -----------------
 * Admin User:
 *   Email: admin@example.com
 *   Password: admin123
 *
 * Researcher User:
 *   Email: researcher@example.com
 *   Password: researcher123
 *
 * PRODUCTION IMPLEMENTATION:
 * ==========================
 * 1. Replace mock login with API call to backend
 * 2. Implement secure password transmission (HTTPS only)
 * 3. Add CSRF protection
 * 4. Implement rate limiting (client and server)
 * 5. Add "Remember Me" functionality (secure tokens)
 * 6. Add password reset flow
 * 7. Consider adding:
 *    - Multi-factor authentication (MFA/2FA)
 *    - Single Sign-On (SSO) integration
 *    - OAuth/SAML for institutional authentication
 *    - Biometric authentication
 *
 * Security Features to Add:
 * -------------------------
 * - Password visibility toggle
 * - Strength meter for password resets
 * - Account lockout after failed attempts
 * - IP-based restrictions if required
 * - Security questions for password recovery
 *
 * Accessibility Features:
 * -----------------------
 * - Keyboard navigation (Tab, Enter)
 * - Screen reader labels
 * - Error announcements
 * - Focus management
 */

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  /**
   * Handle input changes
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  /**
   * Validate form inputs
   */
  const validateForm = () => {
    const newErrors = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Attempt login
      const result = await login(formData.email, formData.password);

      if (result.success) {
        // Success - navigation handled by useEffect
        console.log('Login successful');
      } else {
        // Login failed
        setErrors({
          general: result.error || 'Login failed. Please try again.',
        });
      }
    } catch (error) {
      setErrors({
        general: 'An unexpected error occurred. Please try again.',
      });
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Quick login helper for demo
   */
  const quickLogin = (email, password) => {
    setFormData({ email, password });
    // Auto-submit after state update
    setTimeout(() => {
      const form = document.querySelector('form');
      if (form) form.requestSubmit();
    }, 100);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="logo-section">
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="48" height="48" rx="8" fill="#0066cc" />
              <path
                d="M24 12L14 18V30L24 36L34 30V18L24 12Z"
                stroke="white"
                strokeWidth="2"
                fill="none"
              />
              <circle cx="24" cy="24" r="4" fill="white" />
            </svg>
          </div>
          <h1>MMAI Platform</h1>
          <p className="subtitle">Multi-Modal AI for Clinical Research</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {/* General Error Message */}
          {errors.general && (
            <div className="alert alert-error" role="alert">
              {errors.general}
            </div>
          )}

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email" className="form-label required">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className={`form-control ${errors.email ? 'error' : ''}`}
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              autoComplete="email"
              autoFocus
              aria-required="true"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <span id="email-error" className="form-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password" className="form-label required">
              Password
            </label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                className={`form-control ${errors.password ? 'error' : ''}`}
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                autoComplete="current-password"
                aria-required="true"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.password && (
              <span id="password-error" className="form-error" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ marginRight: '0.5rem' }} />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>

          {/* Demo Credentials Helper */}
          <div className="demo-credentials">
            <p className="text-muted text-center" style={{ fontSize: '0.875rem', marginTop: '1.5rem' }}>
              <strong>Demo Credentials:</strong>
            </p>
            <div className="demo-buttons">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => quickLogin('admin@example.com', 'admin123')}
                disabled={loading}
              >
                Login as Admin
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => quickLogin('researcher@example.com', 'researcher123')}
                disabled={loading}
              >
                Login as Researcher
              </button>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="login-footer">
          <p className="text-muted" style={{ fontSize: '0.75rem', textAlign: 'center' }}>
            This is a prototype demonstration. All data is mocked.
            <br />
            For production use, implement secure backend authentication.
          </p>
        </div>
      </div>

      {/* Governance Notice */}
      <div className="governance-notice">
        <p>
          <strong>⚠️ Institutional Access Only</strong>
        </p>
        <p>
          This system contains protected health information (PHI) and is subject to
          institutional data governance policies. All access is logged and monitored.
          Unauthorized access is prohibited.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
