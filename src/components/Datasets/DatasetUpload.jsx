import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { datasetApi, FILE_VALIDATION } from '../../services/mockApi';
import './DatasetUpload.css';

/**
 * Dataset Upload Component
 *
 * Multi-modal file upload interface for EHR, DICOM, and histopathology data.
 *
 * PRODUCTION IMPLEMENTATION:
 * ==========================
 * 1. Backend Upload Endpoint:
 *    POST /api/datasets/upload
 *    - Use multipart/form-data
 *    - Implement chunked upload for large files
 *    - Return upload progress via WebSocket or polling
 *
 * 2. Security & Validation:
 *    - Validate file types server-side (NEVER trust client)
 *    - Scan files for malware
 *    - Check file integrity (checksums)
 *    - Enforce institutional size limits
 *
 * 3. Storage:
 *    - Store files in S3 or institutional storage
 *    - Use unique, non-guessable filenames
 *    - Implement access control on storage
 *    - Generate thumbnails/previews asynchronously
 *
 * 4. Processing Pipeline:
 *    - Extract metadata (DICOM tags, CSV headers, etc.)
 *    - De-identify PHI in EHR data
 *    - Generate image pyramids for histopathology
 *    - Update database with file information
 */

const DatasetUpload = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [dataType, setDataType] = useState('');
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState({
    name: '',
    modality: '',
    tags: '',
  });
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const dataTypes = [
    {
      id: 'ehr',
      name: 'Electronic Health Records',
      icon: '📋',
      description: 'Tabular clinical data (CSV, JSON, Excel)',
      formats: FILE_VALIDATION.ALLOWED_TYPES.ehr,
      maxSize: FILE_VALIDATION.MAX_SIZES.ehr,
    },
    {
      id: 'imaging',
      name: 'Radiologic Imaging',
      icon: '🏥',
      description: 'DICOM and medical images',
      formats: FILE_VALIDATION.ALLOWED_TYPES.imaging,
      maxSize: FILE_VALIDATION.MAX_SIZES.imaging,
    },
    {
      id: 'histopathology',
      name: 'Histopathology',
      icon: '🔬',
      description: 'Whole slide images and tissue samples',
      formats: FILE_VALIDATION.ALLOWED_TYPES.histopathology,
      maxSize: FILE_VALIDATION.MAX_SIZES.histopathology,
    },
  ];

  const selectedType = dataTypes.find((t) => t.id === dataType);

  const handleTypeSelect = (type) => {
    setDataType(type);
    setFile(null);
    setErrors({});
    setStep(2);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validate file
    const validation = FILE_VALIDATION.validateFile(selectedFile, dataType);
    if (!validation.valid) {
      setErrors({ file: validation.error });
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setErrors({});

    // Auto-fill name if empty
    if (!metadata.name) {
      setMetadata({
        ...metadata,
        name: selectedFile.name.replace(/\.[^/.]+$/, ''),
      });
    }
  };

  const handleUpload = async () => {
    // Validate metadata
    const newErrors = {};
    if (!metadata.name) newErrors.name = 'Name is required';
    if (!metadata.modality) newErrors.modality = 'Modality is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Parse tags
      const tags = metadata.tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t);

      const result = await datasetApi.upload(
        file,
        {
          name: metadata.name,
          type: dataType,
          modality: metadata.modality,
          tags,
        },
        user.id,
        (progress) => setUploadProgress(progress)
      );

      if (result.success) {
        navigate('/datasets');
      } else {
        setErrors({ general: result.error });
      }
    } catch (error) {
      setErrors({ general: 'Upload failed. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="dataset-upload">
      <div className="upload-header">
        <h1>Upload Dataset</h1>
        <p className="text-muted">Upload multi-modal research data</p>
      </div>

      {/* Step Indicator */}
      <div className="steps-indicator">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>
          <div className="step-number">1</div>
          <div className="step-label">Select Type</div>
        </div>
        <div className="step-divider" />
        <div className={`step ${step >= 2 ? 'active' : ''}`}>
          <div className="step-number">2</div>
          <div className="step-label">Upload File</div>
        </div>
        <div className="step-divider" />
        <div className={`step ${step >= 3 ? 'active' : ''}`}>
          <div className="step-number">3</div>
          <div className="step-label">Add Details</div>
        </div>
      </div>

      {/* Step 1: Select Data Type */}
      {step === 1 && (
        <div className="type-selection">
          <h2>Select Data Type</h2>
          <div className="type-grid">
            {dataTypes.map((type) => (
              <div
                key={type.id}
                className={`type-card ${dataType === type.id ? 'selected' : ''}`}
                onClick={() => handleTypeSelect(type.id)}
              >
                <div className="type-icon">{type.icon}</div>
                <h3>{type.name}</h3>
                <p>{type.description}</p>
                <div className="type-formats">
                  Formats: {type.formats.join(', ')}
                </div>
                <div className="type-size">
                  Max size: {FILE_VALIDATION.formatBytes(type.maxSize)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Upload File */}
      {step === 2 && (
        <div className="file-upload-section">
          <button
            className="btn btn-outline"
            onClick={() => setStep(1)}
            style={{ marginBottom: 'var(--spacing-lg)' }}
          >
            ← Back to Type Selection
          </button>

          <div className="card">
            <div className="card-header">
              <h2>
                {selectedType?.icon} Upload {selectedType?.name}
              </h2>
            </div>
            <div className="card-body">
              {errors.general && (
                <div className="alert alert-error">{errors.general}</div>
              )}

              <div className="file-drop-zone">
                <input
                  type="file"
                  id="file-input"
                  onChange={handleFileChange}
                  accept={selectedType?.formats.join(',')}
                  style={{ display: 'none' }}
                />
                <label htmlFor="file-input" className="file-drop-label">
                  {file ? (
                    <>
                      <div className="file-selected-icon">✓</div>
                      <div className="file-name">{file.name}</div>
                      <div className="file-size">
                        {FILE_VALIDATION.formatBytes(file.size)}
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={(e) => {
                          e.preventDefault();
                          setFile(null);
                          document.getElementById('file-input').value = '';
                        }}
                      >
                        Change File
                      </button>
                    </>
                  ) : (
                    <>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p>Click to select file or drag and drop</p>
                      <p className="text-muted">
                        Accepted formats: {selectedType?.formats.join(', ')}
                      </p>
                      <p className="text-muted">
                        Maximum size: {FILE_VALIDATION.formatBytes(selectedType?.maxSize)}
                      </p>
                    </>
                  )}
                </label>
              </div>

              {errors.file && (
                <div className="alert alert-error">{errors.file}</div>
              )}

              {file && (
                <button
                  className="btn btn-primary"
                  onClick={() => setStep(3)}
                  style={{ marginTop: 'var(--spacing-lg)' }}
                >
                  Continue to Details →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Add Metadata */}
      {step === 3 && (
        <div className="metadata-section">
          <button
            className="btn btn-outline"
            onClick={() => setStep(2)}
            style={{ marginBottom: 'var(--spacing-lg)' }}
          >
            ← Back to File Upload
          </button>

          <div className="card">
            <div className="card-header">
              <h2>Dataset Details</h2>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label required">Dataset Name</label>
                <input
                  type="text"
                  className={`form-control ${errors.name ? 'error' : ''}`}
                  value={metadata.name}
                  onChange={(e) =>
                    setMetadata({ ...metadata, name: e.target.value })
                  }
                  placeholder="e.g., Cardiac MRI Study - Phase 1"
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label required">Modality</label>
                <input
                  type="text"
                  className={`form-control ${errors.modality ? 'error' : ''}`}
                  value={metadata.modality}
                  onChange={(e) =>
                    setMetadata({ ...metadata, modality: e.target.value })
                  }
                  placeholder="e.g., CT, MRI, H&E, CSV"
                />
                {errors.modality && (
                  <span className="form-error">{errors.modality}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Tags</label>
                <input
                  type="text"
                  className="form-control"
                  value={metadata.tags}
                  onChange={(e) =>
                    setMetadata({ ...metadata, tags: e.target.value })
                  }
                  placeholder="cardiac, mri, phase1 (comma-separated)"
                />
                <span className="form-help">
                  Add tags to help organize and search datasets
                </span>
              </div>

              <div className="alert alert-info" style={{ marginTop: 'var(--spacing-lg)' }}>
                <strong>⚠️ Data Governance Notice</strong>
                <p>
                  Ensure all uploaded data complies with institutional IRB approval
                  and contains no identifiable patient information (PHI). All uploads
                  are logged for audit purposes.
                </p>
              </div>

              {uploading ? (
                <div className="upload-progress">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <div className="progress-text">{uploadProgress}% uploaded</div>
                </div>
              ) : (
                <div className="form-actions">
                  <button
                    className="btn btn-outline"
                    onClick={() => navigate('/datasets')}
                  >
                    Cancel
                  </button>
                  <button className="btn btn-primary" onClick={handleUpload}>
                    Upload Dataset
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatasetUpload;
