import React, { useState, useEffect } from 'react';
import { datasetApi, modelApi } from '../../services/mockApi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import './AnalyticsPage.css';

/**
 * Analytics Page Component
 *
 * Interface for running ML models and viewing results.
 *
 * PRODUCTION IMPLEMENTATION:
 * - POST /api/models/run - Queue model execution
 * - GET /api/models/runs/:id - Get run status and results
 * - Implement job queue (Celery, RQ, etc.)
 * - Store results in database
 * - Add model versioning
 * - Implement result caching
 */

const AnalyticsPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasets, setSelectedDatasets] = useState([]);
  const [modelType, setModelType] = useState('classification');
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    loadDatasets();
  }, []);

  const loadDatasets = async () => {
    try {
      const result = await datasetApi.getAll({ status: 'processed' });
      if (result.success) {
        setDatasets(result.data);
      }
    } catch (error) {
      console.error('Failed to load datasets:', error);
    }
  };

  const toggleDataset = (id) => {
    setSelectedDatasets((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const runModel = async () => {
    if (selectedDatasets.length === 0) {
      alert('Please select at least one dataset');
      return;
    }

    setRunning(true);
    setResults(null);

    try {
      const result = await modelApi.runModel(modelType, selectedDatasets, {});
      if (result.success) {
        setResults(result.data.results);
      }
    } catch (error) {
      console.error('Failed to run model:', error);
    } finally {
      setRunning(false);
    }
  };

  const renderResults = () => {
    if (!results) return null;

    switch (modelType) {
      case 'classification':
        return (
          <div className="results-section">
            <h3>Classification Results</h3>
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-label">Accuracy</div>
                <div className="metric-value">
                  {(results.accuracy * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Precision</div>
                <div className="metric-value">
                  {(results.precision * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Recall</div>
                <div className="metric-value">
                  {(results.recall * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">F1 Score</div>
                <div className="metric-value">
                  {(results.f1Score * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            <h4 style={{ marginTop: 'var(--spacing-xl)' }}>Confusion Matrix</h4>
            <div className="confusion-matrix">
              <table className="table">
                <thead>
                  <tr>
                    <th></th>
                    {results.classLabels.map((label, idx) => (
                      <th key={idx}>Predicted {label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.confusionMatrix.map((row, idx) => (
                    <tr key={idx}>
                      <th>Actual {results.classLabels[idx]}</th>
                      {row.map((value, i) => (
                        <td key={i}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'segmentation':
        return (
          <div className="results-section">
            <h3>Segmentation Results</h3>
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-label">Dice Score</div>
                <div className="metric-value">
                  {(results.diceScore * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">IoU</div>
                <div className="metric-value">
                  {(results.iou * 100).toFixed(1)}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Processing Time</div>
                <div className="metric-value">{results.processingTime}s</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Segmented Regions</div>
                <div className="metric-value">{results.segmentedRegions}</div>
              </div>
            </div>
          </div>
        );

      case 'prediction':
        const chartData = results.predictions.slice(0, 10).map((p) => ({
          id: p.id,
          predicted: Math.round(p.predictedValue),
          confidence: Math.round(p.confidence * 100),
        }));

        return (
          <div className="results-section">
            <h3>Prediction Results</h3>
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-label">Mean Error</div>
                <div className="metric-value">{results.meanError.toFixed(2)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Std Error</div>
                <div className="metric-value">{results.stdError.toFixed(2)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Predictions</div>
                <div className="metric-value">{results.predictions.length}</div>
              </div>
            </div>

            <h4 style={{ marginTop: 'var(--spacing-xl)' }}>Predictions</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="id" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="predicted" fill="#0066cc" name="Predicted Value" />
                <Bar dataKey="confidence" fill="#2d6a4f" name="Confidence %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="analytics-page">
      <div className="page-header">
        <div>
          <h1>Analytics & Models</h1>
          <p className="text-muted">
            Run AI models on your multi-modal datasets
          </p>
        </div>
      </div>

      <div className="analytics-layout">
        {/* Configuration Panel */}
        <div className="config-panel">
          <div className="card">
            <div className="card-header">
              <h3>Model Configuration</h3>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Model Type</label>
                <select
                  className="form-control"
                  value={modelType}
                  onChange={(e) => setModelType(e.target.value)}
                  disabled={running}
                >
                  <option value="classification">Classification</option>
                  <option value="segmentation">Segmentation</option>
                  <option value="prediction">Prediction</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Select Datasets</label>
                <div className="dataset-checklist">
                  {datasets.map((dataset) => (
                    <label key={dataset.id} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={selectedDatasets.includes(dataset.id)}
                        onChange={() => toggleDataset(dataset.id)}
                        disabled={running}
                      />
                      <span>{dataset.name}</span>
                      <span className="badge badge-secondary badge-sm">
                        {dataset.type}
                      </span>
                    </label>
                  ))}
                </div>
                {datasets.length === 0 && (
                  <p className="text-muted">No processed datasets available</p>
                )}
              </div>

              <div className="alert alert-info">
                <strong>🔬 Mock Analysis</strong>
                <p>
                  This is a demonstration. In production, this would queue a job
                  to run actual ML models on your data.
                </p>
              </div>

              <button
                className="btn btn-primary"
                onClick={runModel}
                disabled={running || selectedDatasets.length === 0}
                style={{ width: '100%' }}
              >
                {running ? (
                  <>
                    <span className="spinner" />
                    Running Model...
                  </>
                ) : (
                  'Run Model'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="results-panel">
          {results ? (
            <div className="card">
              <div className="card-header">
                <h3>Results</h3>
              </div>
              <div className="card-body">{renderResults()}</div>
            </div>
          ) : (
            <div className="empty-results">
              <div className="empty-icon">📊</div>
              <h3>No Results Yet</h3>
              <p>Select datasets and run a model to see results here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
