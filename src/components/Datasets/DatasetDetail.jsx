import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { datasetApi, FILE_VALIDATION } from '../../services/mockApi';
import { sampleEHRData, sampleDICOMMetadata, sampleHistopathologyData } from '../../mockData/sampleData';

/**
 * Dataset Detail Component
 *
 * Displays detailed information about a dataset with previews.
 *
 * PRODUCTION IMPLEMENTATION:
 * - GET /api/datasets/:id - Get dataset details
 * - GET /api/datasets/:id/files - Get file list
 * - GET /api/datasets/:id/preview - Generate preview
 * - Implement actual file viewers (DICOM viewer, image viewer, etc.)
 */

const DatasetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dataset, setDataset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDataset();
  }, [id]);

  const loadDataset = async () => {
    setLoading(true);
    try {
      const result = await datasetApi.getById(id);
      if (result.success) {
        setDataset(result.data);
      } else {
        navigate('/datasets');
      }
    } catch (error) {
      console.error('Failed to load dataset:', error);
      navigate('/datasets');
    } finally {
      setLoading(false);
    }
  };

  const renderPreview = () => {
    if (!dataset) return null;

    switch (dataset.type) {
      case 'ehr':
        return (
          <div className="preview-section">
            <h3>EHR Data Preview</h3>
            <p className="text-muted">Sample of tabular clinical data</p>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    {Object.keys(sampleEHRData[0]).map((key) => (
                      <th key={key}>{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sampleEHRData.slice(0, 5).map((row, idx) => (
                    <tr key={idx}>
                      {Object.values(row).map((value, i) => (
                        <td key={i}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-muted" style={{ marginTop: 'var(--spacing-md)' }}>
              Showing 5 of {sampleEHRData.length} rows
            </p>
          </div>
        );

      case 'imaging':
        return (
          <div className="preview-section">
            <h3>DICOM Metadata</h3>
            <p className="text-muted">Sample imaging metadata</p>
            {sampleDICOMMetadata.slice(0, 1).map((meta, idx) => (
              <div key={idx} className="metadata-grid">
                <div className="metadata-item">
                  <span className="meta-label">Study UID:</span>
                  <span className="meta-value">{meta.studyInstanceUID}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Modality:</span>
                  <span className="meta-value">{meta.modality}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Study Date:</span>
                  <span className="meta-value">{meta.studyDate}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Description:</span>
                  <span className="meta-value">{meta.studyDescription}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Images:</span>
                  <span className="meta-value">{meta.numberOfImages}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Dimensions:</span>
                  <span className="meta-value">{meta.rows} × {meta.columns}</span>
                </div>
              </div>
            ))}
          </div>
        );

      case 'histopathology':
        return (
          <div className="preview-section">
            <h3>Histopathology Slide Information</h3>
            <p className="text-muted">Whole slide imaging metadata</p>
            {sampleHistopathologyData.slice(0, 1).map((slide, idx) => (
              <div key={idx} className="metadata-grid">
                <div className="metadata-item">
                  <span className="meta-label">Slide ID:</span>
                  <span className="meta-value">{slide.slideId}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Stain Type:</span>
                  <span className="meta-value">{slide.stainType}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Tissue Type:</span>
                  <span className="meta-value">{slide.tissueType}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Magnification:</span>
                  <span className="meta-value">{slide.magnification}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Dimensions:</span>
                  <span className="meta-value">{slide.width} × {slide.height}</span>
                </div>
                <div className="metadata-item">
                  <span className="meta-label">Format:</span>
                  <span className="meta-value">{slide.fileFormat}</span>
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return <p>No preview available</p>;
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <p>Loading dataset...</p>
      </div>
    );
  }

  if (!dataset) {
    return null;
  }

  return (
    <div className="dataset-detail">
      <div className="page-header">
        <div>
          <Link to="/datasets" className="back-link">
            ← Back to Datasets
          </Link>
          <h1>{dataset.name}</h1>
          <div className="dataset-meta-header">
            <span className={`badge badge-${dataset.status === 'processed' ? 'success' : 'warning'}`}>
              {dataset.status}
            </span>
            <span className="text-muted">•</span>
            <span>{dataset.modality}</span>
            <span className="text-muted">•</span>
            <span>{FILE_VALIDATION.formatBytes(dataset.totalSize)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab ${activeTab === 'preview' ? 'active' : ''}`}
          onClick={() => setActiveTab('preview')}
        >
          Data Preview
        </button>
        <button
          className={`tab ${activeTab === 'metadata' ? 'active' : ''}`}
          onClick={() => setActiveTab('metadata')}
        >
          Metadata
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="card">
            <div className="card-body">
              <div className="info-grid">
                <div className="info-item">
                  <div className="info-label">Dataset Type</div>
                  <div className="info-value">{dataset.type}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">Modality</div>
                  <div className="info-value">{dataset.modality}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">File Count</div>
                  <div className="info-value">{dataset.fileCount}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">Total Size</div>
                  <div className="info-value">
                    {FILE_VALIDATION.formatBytes(dataset.totalSize)}
                  </div>
                </div>
                <div className="info-item">
                  <div className="info-label">Uploaded</div>
                  <div className="info-value">
                    {new Date(dataset.uploadedAt).toLocaleString()}
                  </div>
                </div>
                <div className="info-item">
                  <div className="info-label">Status</div>
                  <div className="info-value">
                    <span className={`badge badge-${dataset.status === 'processed' ? 'success' : 'warning'}`}>
                      {dataset.status}
                    </span>
                  </div>
                </div>
              </div>

              {dataset.tags.length > 0 && (
                <div style={{ marginTop: 'var(--spacing-lg)' }}>
                  <div className="info-label">Tags</div>
                  <div className="dataset-tags">
                    {dataset.tags.map((tag, idx) => (
                      <span key={idx} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'preview' && (
          <div className="card">
            <div className="card-body">{renderPreview()}</div>
          </div>
        )}

        {activeTab === 'metadata' && (
          <div className="card">
            <div className="card-body">
              <h3>Technical Metadata</h3>
              <div className="metadata-section">
                <pre style={{ background: 'var(--background-color)', padding: 'var(--spacing-lg)', borderRadius: 'var(--border-radius)', overflow: 'auto' }}>
                  {JSON.stringify(dataset, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DatasetDetail;
