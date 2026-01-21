import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * Authentication Context for MMAI Platform
 *
 * MOCKED AUTHENTICATION - FOR PROTOTYPE ONLY
 *
 * This context provides authentication state management for the prototype.
 * In production, replace this with secure backend authentication.
 *
 * PRODUCTION IMPLEMENTATION CHECKLIST:
 * =====================================
 * 1. Backend Authentication:
 *    - Implement secure login endpoint (Flask/Django)
 *    - Use JWT tokens or session-based auth
 *    - Store tokens in httpOnly cookies (NOT localStorage for security)
 *    - Implement refresh token mechanism
 *    - Add rate limiting to prevent brute force attacks
 *
 * 2. Password Security:
 *    - Hash passwords with bcrypt or Argon2 on server
 *    - Enforce strong password requirements
 *    - Implement account lockout after failed attempts
 *    - Add password reset functionality
 *
 * 3. Session Management:
 *    - Track active sessions in database
 *    - Implement session timeout
 *    - Allow users to view/revoke active sessions
 *    - Log all authentication events
 *
 * 4. Compliance & Governance:
 *    - Audit log all login attempts (success/failure)
 *    - Implement multi-factor authentication (MFA)
 *    - Add IP-based access controls if required
 *    - Ensure HIPAA compliance for PHI access
 *    - Add user consent tracking
 *
 * 5. Authorization:
 *    - Implement role-based access control (RBAC)
 *    - Define permissions for each role
 *    - Validate permissions server-side for all endpoints
 *    - Never trust client-side authorization
 *
 * Database Schema (PostgreSQL):
 * -----------------------------
 * CREATE TABLE users (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   email VARCHAR(255) UNIQUE NOT NULL,
 *   password_hash VARCHAR(255) NOT NULL,
 *   full_name VARCHAR(255) NOT NULL,
 *   role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'researcher')),
 *   is_active BOOLEAN DEFAULT true,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   last_login TIMESTAMP,
 *   created_by UUID REFERENCES users(id)
 * );
 *
 * CREATE TABLE audit_logs (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   user_id UUID REFERENCES users(id),
 *   action VARCHAR(100) NOT NULL,
 *   resource_type VARCHAR(100),
 *   resource_id VARCHAR(255),
 *   ip_address INET,
 *   user_agent TEXT,
 *   timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   details JSONB
 * );
 *
 * CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
 * CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
 */

const AuthContext = createContext(null);

// Mock user data - Replace with database queries
const MOCK_USERS = [
  {
    id: '1',
    email: 'admin@example.com',
    password: 'admin123', // NEVER store plain text passwords in production!
    fullName: 'Admin User',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    email: 'researcher@example.com',
    password: 'researcher123',
    fullName: 'Dr. Jane Smith',
    role: 'researcher',
    isActive: true,
    createdAt: new Date('2024-01-15'),
  },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, check if user is logged in (from localStorage - NOT SECURE for production)
  useEffect(() => {
    const storedUser = localStorage.getItem('mmai_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('mmai_user');
      }
    }
    setLoading(false);
  }, []);

  /**
   * Mock login function
   *
   * PRODUCTION REPLACEMENT:
   * -----------------------
   * Replace with API call to backend:
   *
   * const login = async (email, password) => {
   *   try {
   *     const response = await fetch('/api/auth/login', {
   *       method: 'POST',
   *       headers: { 'Content-Type': 'application/json' },
   *       credentials: 'include', // Send cookies
   *       body: JSON.stringify({ email, password }),
   *     });
   *
   *     if (!response.ok) {
   *       const error = await response.json();
   *       throw new Error(error.message);
   *     }
   *
   *     const { user } = await response.json();
   *     setUser(user);
   *     // Log audit event
   *     await logAuditEvent('LOGIN_SUCCESS', user.id);
   *     return { success: true };
   *   } catch (error) {
   *     // Log audit event
   *     await logAuditEvent('LOGIN_FAILED', null, { email, error: error.message });
   *     return { success: false, error: error.message };
   *   }
   * };
   */
  const login = async (email, password) => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const mockUser = MOCK_USERS.find(
      (u) => u.email === email && u.password === password
    );

    if (mockUser) {
      // Check if account is active
      if (!mockUser.isActive) {
        return {
          success: false,
          error: 'Account is disabled. Please contact administrator.',
        };
      }

      // Remove password from user object
      const { password: _, ...userWithoutPassword } = mockUser;

      setUser(userWithoutPassword);
      // SECURITY WARNING: localStorage is not secure for sensitive data
      // Use httpOnly cookies in production
      localStorage.setItem('mmai_user', JSON.stringify(userWithoutPassword));

      // In production, log audit event here
      console.log('[AUDIT] Login successful:', {
        userId: mockUser.id,
        email: mockUser.email,
        timestamp: new Date().toISOString(),
      });

      return { success: true };
    }

    // In production, log failed login attempt
    console.log('[AUDIT] Login failed:', {
      email,
      timestamp: new Date().toISOString(),
    });

    return { success: false, error: 'Invalid email or password' };
  };

  /**
   * Logout function
   *
   * PRODUCTION REPLACEMENT:
   * -----------------------
   * const logout = async () => {
   *   await fetch('/api/auth/logout', {
   *     method: 'POST',
   *     credentials: 'include',
   *   });
   *   setUser(null);
   *   // Log audit event
   *   await logAuditEvent('LOGOUT', user.id);
   * };
   */
  const logout = () => {
    console.log('[AUDIT] Logout:', {
      userId: user?.id,
      timestamp: new Date().toISOString(),
    });

    setUser(null);
    localStorage.removeItem('mmai_user');
  };

  /**
   * Check if user has specific role
   */
  const hasRole = (role) => {
    return user?.role === role;
  };

  /**
   * Check if user has any of the specified roles
   */
  const hasAnyRole = (roles) => {
    return roles.includes(user?.role);
  };

  const value = {
    user,
    loading,
    login,
    logout,
    hasRole,
    hasAnyRole,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isResearcher: user?.role === 'researcher',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
