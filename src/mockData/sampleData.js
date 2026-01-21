/**
 * Mock Data for MMAI Platform Demonstration
 *
 * This file contains sample data to demonstrate UI states and data visualization.
 * In production, this data would come from PostgreSQL database via API endpoints.
 */

/**
 * Sample EHR Data (Electronic Health Records)
 * Demonstrates tabular clinical data
 *
 * PRODUCTION NOTE: Real EHR data must be de-identified before display
 * - Remove direct identifiers (names, SSN, MRN, etc.)
 * - Use study IDs instead of patient identifiers
 * - Implement PHI masking and access controls
 * - Log all access to PHI data
 */
export const sampleEHRData = [
  {
    studyId: 'S001',
    age: 45,
    gender: 'F',
    diagnosis: 'Hypertension',
    systolicBP: 142,
    diastolicBP: 88,
    heartRate: 76,
    temperature: 98.6,
    admissionDate: '2024-01-15',
    dischargeDate: '2024-01-18',
    los: 3, // Length of stay
  },
  {
    studyId: 'S002',
    age: 62,
    gender: 'M',
    diagnosis: 'Type 2 Diabetes',
    systolicBP: 135,
    diastolicBP: 82,
    heartRate: 72,
    temperature: 98.4,
    admissionDate: '2024-01-20',
    dischargeDate: '2024-01-25',
    los: 5,
  },
  {
    studyId: 'S003',
    age: 38,
    gender: 'F',
    diagnosis: 'Pneumonia',
    systolicBP: 128,
    diastolicBP: 78,
    heartRate: 88,
    temperature: 101.2,
    admissionDate: '2024-02-01',
    dischargeDate: '2024-02-07',
    los: 6,
  },
  {
    studyId: 'S004',
    age: 55,
    gender: 'M',
    diagnosis: 'Coronary Artery Disease',
    systolicBP: 148,
    diastolicBP: 92,
    heartRate: 68,
    temperature: 98.3,
    admissionDate: '2024-02-10',
    dischargeDate: '2024-02-15',
    los: 5,
  },
  {
    studyId: 'S005',
    age: 71,
    gender: 'F',
    diagnosis: 'COPD',
    systolicBP: 132,
    diastolicBP: 76,
    heartRate: 92,
    temperature: 98.8,
    admissionDate: '2024-02-18',
    dischargeDate: '2024-02-22',
    los: 4,
  },
];

/**
 * Sample DICOM Metadata
 * Demonstrates radiologic imaging metadata
 *
 * PRODUCTION NOTE: Store full DICOM tags in database
 * - Use PostgreSQL JSONB for flexible metadata storage
 * - Index commonly queried tags (StudyInstanceUID, SeriesInstanceUID, etc.)
 * - Link to actual DICOM files in secure storage
 */
export const sampleDICOMMetadata = [
  {
    studyId: 'S001',
    studyInstanceUID: '1.2.840.113619.2.55.3.123456789.001',
    seriesInstanceUID: '1.2.840.113619.2.55.3.123456789.001.1',
    modality: 'CT',
    studyDate: '2024-01-15',
    studyDescription: 'Chest CT with Contrast',
    seriesDescription: 'Axial 1mm',
    manufacturer: 'Siemens',
    patientAge: '045Y',
    numberOfImages: 256,
    sliceThickness: 1.0,
    pixelSpacing: [0.625, 0.625],
    rows: 512,
    columns: 512,
    fileSize: 134217728, // 128 MB
  },
  {
    studyId: 'S002',
    studyInstanceUID: '1.2.840.113619.2.55.3.123456789.002',
    seriesInstanceUID: '1.2.840.113619.2.55.3.123456789.002.1',
    modality: 'MRI',
    studyDate: '2024-01-20',
    studyDescription: 'Brain MRI',
    seriesDescription: 'T1 Weighted',
    manufacturer: 'GE Healthcare',
    patientAge: '062Y',
    numberOfImages: 180,
    sliceThickness: 1.5,
    pixelSpacing: [0.5, 0.5],
    rows: 256,
    columns: 256,
    fileSize: 94371840, // 90 MB
  },
  {
    studyId: 'S003',
    studyInstanceUID: '1.2.840.113619.2.55.3.123456789.003',
    seriesInstanceUID: '1.2.840.113619.2.55.3.123456789.003.1',
    modality: 'XR',
    studyDate: '2024-02-01',
    studyDescription: 'Chest X-Ray',
    seriesDescription: 'PA View',
    manufacturer: 'Philips',
    patientAge: '038Y',
    numberOfImages: 2,
    sliceThickness: null,
    pixelSpacing: [0.143, 0.143],
    rows: 2048,
    columns: 2048,
    fileSize: 8388608, // 8 MB
  },
];

/**
 * Sample Histopathology Data
 * Demonstrates whole slide imaging metadata
 *
 * PRODUCTION NOTE: Histopathology images can be very large (>1 GB)
 * - Store original files in high-performance storage
 * - Generate multiple resolution levels (pyramid)
 * - Create thumbnail images for quick preview
 * - Extract tissue regions for analysis
 */
export const sampleHistopathologyData = [
  {
    slideId: 'H001',
    studyId: 'S004',
    slideLabel: 'Tumor Sample - Section A1',
    stainType: 'H&E',
    scanDate: '2024-02-12',
    tissueType: 'Cardiac Tissue',
    diagnosis: 'Myocardial Infarction',
    scanner: 'Aperio AT2',
    magnification: '40x',
    width: 92160,
    height: 69120,
    tileSize: 256,
    pyramidLevels: 8,
    fileFormat: 'SVS',
    fileSize: 2147483648, // 2 GB
    thumbnail: '/mock-images/histopath-thumb-1.jpg', // Would be actual thumbnail
  },
  {
    slideId: 'H002',
    studyId: 'S004',
    slideLabel: 'Tumor Sample - Section A2',
    stainType: 'H&E',
    scanDate: '2024-02-12',
    tissueType: 'Cardiac Tissue',
    diagnosis: 'Myocardial Infarction',
    scanner: 'Aperio AT2',
    magnification: '40x',
    width: 88064,
    height: 67584,
    tileSize: 256,
    pyramidLevels: 8,
    fileFormat: 'SVS',
    fileSize: 1932735283, // 1.8 GB
    thumbnail: '/mock-images/histopath-thumb-2.jpg',
  },
  {
    slideId: 'H003',
    studyId: 'S005',
    slideLabel: 'Lung Tissue - Biopsy',
    stainType: 'IHC',
    scanDate: '2024-02-20',
    tissueType: 'Lung Tissue',
    diagnosis: 'Chronic Inflammation',
    scanner: 'Leica Aperio GT450',
    magnification: '20x',
    width: 46080,
    height: 34560,
    tileSize: 256,
    pyramidLevels: 7,
    fileFormat: 'NDPI',
    fileSize: 524288000, // 500 MB
    thumbnail: '/mock-images/histopath-thumb-3.jpg',
  },
];

/**
 * Sample Analysis Results
 * Demonstrates ML model outputs and predictions
 */
export const sampleAnalysisResults = {
  classification: {
    modelName: 'Cardiac Risk Classifier v2.1',
    runDate: '2024-03-10',
    accuracy: 0.89,
    precision: 0.87,
    recall: 0.91,
    f1Score: 0.89,
    rocAuc: 0.93,
    confusionMatrix: [
      [145, 12],
      [15, 178],
    ],
    classLabels: ['Low Risk', 'High Risk'],
    featureImportance: [
      { feature: 'Age', importance: 0.28 },
      { feature: 'Systolic BP', importance: 0.24 },
      { feature: 'Heart Rate', importance: 0.18 },
      { feature: 'Diagnosis', importance: 0.15 },
      { feature: 'Length of Stay', importance: 0.15 },
    ],
  },
  segmentation: {
    modelName: 'Lung Segmentation Model v1.5',
    runDate: '2024-03-12',
    diceScore: 0.91,
    iou: 0.84,
    hausdorffDistance: 2.3,
    volumeAccuracy: 0.96,
    processingTime: 3.2,
    segmentedStructures: [
      { structure: 'Left Lung', volume: 2456, confidence: 0.95 },
      { structure: 'Right Lung', volume: 2789, confidence: 0.93 },
      { structure: 'Abnormality', volume: 124, confidence: 0.87 },
    ],
  },
  timeSeries: {
    modelName: 'Vital Signs Predictor',
    runDate: '2024-03-14',
    predictions: Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      actualBP: 120 + Math.sin(i / 4) * 10 + (Math.random() - 0.5) * 5,
      predictedBP: 120 + Math.sin(i / 4) * 10 + (Math.random() - 0.5) * 3,
      confidence: 0.85 + Math.random() * 0.1,
    })),
    meanAbsoluteError: 3.2,
    rootMeanSquareError: 4.1,
  },
};

/**
 * Chart data for dashboard visualizations
 */
export const dashboardChartData = {
  datasetsByType: [
    { name: 'EHR', value: 45, color: '#0066cc' },
    { name: 'Imaging', value: 78, color: '#2d6a4f' },
    { name: 'Histopathology', value: 32, color: '#dc3545' },
  ],
  uploadsOverTime: [
    { month: 'Jan', ehr: 12, imaging: 18, histopathology: 8 },
    { month: 'Feb', ehr: 15, imaging: 22, histopathology: 10 },
    { month: 'Mar', ehr: 18, imaging: 38, histopathology: 14 },
    { month: 'Apr', ehr: 20, imaging: 28, histopathology: 12 },
    { month: 'May', ehr: 22, imaging: 32, histopathology: 15 },
    { month: 'Jun', ehr: 25, imaging: 35, histopathology: 18 },
  ],
  storageUsage: [
    { category: 'EHR', size: 2.3, percentage: 5 },
    { category: 'Imaging', size: 35.7, percentage: 75 },
    { category: 'Histopathology', size: 9.5, percentage: 20 },
  ],
  modelPerformance: [
    { model: 'Classifier A', accuracy: 0.89 },
    { model: 'Classifier B', accuracy: 0.92 },
    { model: 'Segmentation', accuracy: 0.87 },
    { model: 'Predictor', accuracy: 0.85 },
  ],
};

/**
 * Activity log data
 * In production, fetch from audit_logs table
 */
export const sampleActivityLog = [
  {
    id: 'log-1',
    timestamp: '2024-03-15T14:32:15Z',
    userId: '2',
    userName: 'Dr. Jane Smith',
    action: 'UPLOAD_DATASET',
    resource: 'Cardiac MRI Study',
    status: 'success',
    ipAddress: '192.168.1.100',
  },
  {
    id: 'log-2',
    timestamp: '2024-03-15T13:15:42Z',
    userId: '3',
    userName: 'Dr. John Doe',
    action: 'RUN_MODEL',
    resource: 'Classification Model v2.1',
    status: 'success',
    ipAddress: '192.168.1.105',
  },
  {
    id: 'log-3',
    timestamp: '2024-03-15T11:48:22Z',
    userId: '2',
    userName: 'Dr. Jane Smith',
    action: 'VIEW_DATASET',
    resource: 'Patient Demographics',
    status: 'success',
    ipAddress: '192.168.1.100',
  },
  {
    id: 'log-4',
    timestamp: '2024-03-15T10:22:33Z',
    userId: '1',
    userName: 'Admin User',
    action: 'CREATE_USER',
    resource: 'New Researcher Account',
    status: 'success',
    ipAddress: '192.168.1.50',
  },
  {
    id: 'log-5',
    timestamp: '2024-03-14T16:05:12Z',
    userId: '3',
    userName: 'Dr. John Doe',
    action: 'DELETE_DATASET',
    resource: 'Test Dataset',
    status: 'success',
    ipAddress: '192.168.1.105',
  },
];

export default {
  sampleEHRData,
  sampleDICOMMetadata,
  sampleHistopathologyData,
  sampleAnalysisResults,
  dashboardChartData,
  sampleActivityLog,
};
