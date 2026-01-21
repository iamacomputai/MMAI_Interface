import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { datasetApi } from '../../services/mockApi';
import { dashboardChartData, sampleActivityLog } from '../../mockData/sampleData';
import './Dashboard.css';

/**
 * Dashboard Component
 *
 * Main landing page showing overview of MMAI platform activity and data.
 *
 * Features:
 * - Dataset statistics by type and status
 * - Upload trends over time
 * - Storage usage visualization
 * - Recent activity log
 * - Quick action buttons
 *
 * PRODUCTION INTEGRATION:
 * =======================
 * Replace mock data with API calls:
 * - GET /api/dashboard/stats - Overall statistics
 * - GET /api/dashboard/trends - Time-series data
 * - GET /api/dashboard/activity - Recent activity log
 * - GET /api/datasets/summary - Dataset summaries
 *
 * Performance Considerations:
 * - Implement caching for dashboard data
 * - Use pagination for activity log
 * - Add real-time updates via WebSocket for active processing
 * - Consider server-side rendering for initial load
 */

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // In production, fetch from API: GET /api/dashboard/stats
      const result = await datasetApi.getStats();
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner" style={{ width: '3rem', height: '3rem' }} />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.fullName?.split(' ')[0]}</h1>
          <p className="text-muted">
            Here's an overview of your multi-modal AI research platform
          </p>
        </div>
        <div className="dashboard-actions">
          <Link to="/upload" className="btn btn-primary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Upload Data
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0066cc">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Datasets</div>
            <div className="stat-value">{stats?.totalDatasets || 0}</div>
            <div className="stat-detail">Across all modalities</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2d6a4f">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Files</div>
            <div className="stat-value">{stats?.totalFiles || 0}</div>
            <div className="stat-detail">Multi-modal data files</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fce4ec' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c2185b">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Storage Used</div>
            <div className="stat-value">{formatBytes(stats?.totalSize || 0)}</div>
            <div className="stat-detail">Across all datasets</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#e65100">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Processing</div>
            <div className="stat-value">{stats?.byStatus?.processing || 0}</div>
            <div className="stat-detail">Currently processing</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Datasets by Type */}
        <div className="card">
          <div className="card-header">
            <h3>Datasets by Type</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dashboardChartData.datasetsByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dashboardChartData.datasetsByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="chart-legend">
              {dashboardChartData.datasetsByType.map((item, index) => (
                <div key={index} className="legend-item">
                  <span
                    className="legend-color"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.name}</span>
                  <span className="legend-value">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upload Trends */}
        <div className="card">
          <div className="card-header">
            <h3>Upload Trends</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dashboardChartData.uploadsOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="ehr" fill="#0066cc" name="EHR" />
                <Bar dataKey="imaging" fill="#2d6a4f" name="Imaging" />
                <Bar dataKey="histopathology" fill="#dc3545" name="Histopathology" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3>Recent Activity</h3>
          <span className="text-muted">Latest actions in the platform</span>
        </div>
        <div className="card-body">
          <div className="activity-log">
            {sampleActivityLog.slice(0, 5).map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className="activity-icon">
                  {activity.action === 'UPLOAD_DATASET' && '📤'}
                  {activity.action === 'RUN_MODEL' && '🤖'}
                  {activity.action === 'VIEW_DATASET' && '👁️'}
                  {activity.action === 'CREATE_USER' && '👤'}
                  {activity.action === 'DELETE_DATASET' && '🗑️'}
                </div>
                <div className="activity-content">
                  <div className="activity-title">
                    <strong>{activity.userName}</strong> {activity.action.toLowerCase().replace(/_/g, ' ')}
                  </div>
                  <div className="activity-resource">{activity.resource}</div>
                </div>
                <div className="activity-time">
                  {formatDate(activity.timestamp)}
                </div>
                <div className={`activity-status status-${activity.status}`}>
                  {activity.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="quick-links">
        <h3>Quick Actions</h3>
        <div className="quick-links-grid">
          <Link to="/datasets" className="quick-link-card">
            <div className="quick-link-icon">📊</div>
            <div className="quick-link-title">Browse Datasets</div>
            <div className="quick-link-description">
              View and manage all datasets
            </div>
          </Link>
          <Link to="/upload" className="quick-link-card">
            <div className="quick-link-icon">⬆️</div>
            <div className="quick-link-title">Upload Data</div>
            <div className="quick-link-description">
              Add new EHR, imaging, or histopathology data
            </div>
          </Link>
          <Link to="/analytics" className="quick-link-card">
            <div className="quick-link-icon">🔬</div>
            <div className="quick-link-title">Run Analytics</div>
            <div className="quick-link-description">
              Execute ML models on your datasets
            </div>
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin/users" className="quick-link-card">
              <div className="quick-link-icon">👥</div>
              <div className="quick-link-title">Manage Users</div>
              <div className="quick-link-description">
                Add and manage user accounts
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
