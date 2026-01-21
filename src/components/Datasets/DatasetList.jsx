import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { datasetApi, FILE_VALIDATION } from '../../services/mockApi';
import { useAuth } from '../../contexts/AuthContext';
import './DatasetList.css';

/**
 * Dataset List Component
 *
 * Displays all datasets with filtering and search capabilities.
 *
 * PRODUCTION INTEGRATION:
 * - GET /api/datasets?type=&status=&search=&page=&limit=
 * - Implement server-side pagination
 * - Add sorting by column
 * - Add export functionality
 * - Cache results for performance
 */

const DatasetList = () => {
  const { user } = useAuth();
  const [datasets, setDatasets] = useState([]);
  const [filteredDatasets, setFilteredDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    search: '',
  });

  useEffect(() => {
    loadDatasets();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [datasets, filters]);

  const loadDatasets = async () => {
    setLoading(true);
    try {
      const result = await datasetApi.getAll();
      if (result.success) {
        setDatasets(result.data);
      }
    } catch (error) {
      console.error('Failed to load datasets:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...datasets];

    if (filters.type) {
      filtered = filtered.filter((ds) => ds.type === filters.type);
    }

    if (filters.status) {
      filtered = filtered.filter((ds) => ds.status === filters.status);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (ds) =>
          ds.name.toLowerCase().includes(searchLower) ||
          ds.tags.some((tag) => tag.toLowerCase().includes(searchLower))
      );
    }

    setFilteredDatasets(filtered);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this dataset?')) {
      return;
    }

    try {
      const result = await datasetApi.delete(id, user.id);
      if (result.success) {
        await loadDatasets();
      }
    } catch (error) {
      console.error('Failed to delete dataset:', error);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'ehr':
        return '📋';
      case 'imaging':
        return '🏥';
      case 'histopathology':
        return '🔬';
      default:
        return '📁';
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      processed: 'badge-success',
      processing: 'badge-warning',
      failed: 'badge-danger',
    };
    return badges[status] || 'badge-secondary';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <p>Loading datasets...</p>
      </div>
    );
  }

  return (
    <div className="dataset-list">
      <div className="page-header">
        <div>
          <h1>Datasets</h1>
          <p className="text-muted">
            Browse and manage your multi-modal research datasets
          </p>
        </div>
        <Link to="/upload" className="btn btn-primary">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Upload Dataset
        </Link>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <input
            type="text"
            className="form-control"
            placeholder="Search datasets..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>

        <div className="filter-group">
          <select
            className="form-control"
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="ehr">EHR</option>
            <option value="imaging">Imaging</option>
            <option value="histopathology">Histopathology</option>
          </select>
        </div>

        <div className="filter-group">
          <select
            className="form-control"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="processed">Processed</option>
            <option value="processing">Processing</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="filter-results">
          Showing {filteredDatasets.length} of {datasets.length} datasets
        </div>
      </div>

      {/* Dataset Grid */}
      <div className="dataset-grid">
        {filteredDatasets.map((dataset) => (
          <div key={dataset.id} className="dataset-card">
            <div className="dataset-card-header">
              <div className="dataset-type-icon">{getTypeIcon(dataset.type)}</div>
              <span className={`badge ${getStatusBadge(dataset.status)}`}>
                {dataset.status}
              </span>
            </div>

            <h3 className="dataset-title">
              <Link to={`/datasets/${dataset.id}`}>{dataset.name}</Link>
            </h3>

            <div className="dataset-meta">
              <div className="meta-item">
                <span className="meta-label">Type:</span>
                <span className="meta-value">{dataset.modality}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Files:</span>
                <span className="meta-value">{dataset.fileCount}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Size:</span>
                <span className="meta-value">
                  {FILE_VALIDATION.formatBytes(dataset.totalSize)}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Uploaded:</span>
                <span className="meta-value">
                  {new Date(dataset.uploadedAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            {dataset.tags.length > 0 && (
              <div className="dataset-tags">
                {dataset.tags.map((tag, idx) => (
                  <span key={idx} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="dataset-actions">
              <Link to={`/datasets/${dataset.id}`} className="btn btn-sm btn-outline">
                View Details
              </Link>
              <button
                className="btn btn-sm btn-danger"
                onClick={() => handleDelete(dataset.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredDatasets.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h3>No datasets found</h3>
          <p>
            {filters.search || filters.type || filters.status
              ? 'Try adjusting your filters'
              : 'Upload your first dataset to get started'}
          </p>
          {!filters.search && !filters.type && !filters.status && (
            <Link to="/upload" className="btn btn-primary">
              Upload Dataset
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default DatasetList;
