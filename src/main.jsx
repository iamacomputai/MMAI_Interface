import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/index.css'

/**
 * Main entry point for the MMAI Platform application
 *
 * This React application demonstrates a prototype interface for a
 * Multi-Modal Artificial Intelligence platform used in clinical and
 * biomedical research settings.
 *
 * PRODUCTION INTEGRATION NOTES:
 * - Replace mock authentication with secure backend auth (JWT, OAuth, SAML)
 * - Connect to Flask/Django REST API endpoints
 * - Implement PostgreSQL database integration
 * - Add audit logging for all user actions (required for HIPAA/institutional compliance)
 * - Implement server-side session management
 * - Add CSRF protection and secure headers
 */

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
