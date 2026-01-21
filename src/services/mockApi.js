/**
 * Mock API Service for MMAI Platform
 *
 * This module simulates backend API endpoints for prototype demonstration.
 * All data is stored in memory and will be lost on page refresh.
 *
 * PRODUCTION INTEGRATION GUIDE:
 * =============================
 *
 * Replace these mock functions with actual API calls to Flask/Django backend:
 *
 * Technology Stack:
 * - Backend: Flask or Django REST Framework
 * - Database: PostgreSQL with PostGIS for spatial data
 * - File Storage: S3-compatible storage or institutional file server
 * - Authentication: JWT or session-based auth
 *
 * Example Flask Endpoint:
 * -----------------------
 * @app.route('/api/users', methods=['POST'])
 * @require_auth
 * @require_role('admin')
 * @audit_log
 * def create_user():
 *     data = request.get_json()
 *     # Validate input
 *     # Hash password
 *     # Store in PostgreSQL
 *     # Log audit event
 *     # Return user (without password)
 *
 * PostgreSQL Schema Notes:
 * ------------------------
 * - Use UUIDs for primary keys for better security
 * - Add created_at, updated_at timestamps
 * - Implement soft deletes (is_deleted flag) for audit trail
 * - Add foreign key constraints for data integrity
 * - Create indexes on frequently queried fields
 *
 * Data Governance & Compliance:
 * -----------------------------
 * 1. Access Control:
 *    - Implement row-level security in PostgreSQL
 *    - Validate user permissions for every request
 *    - Log all data access attempts
 *
 * 2. PHI/PII Handling:
 *    - De-identify data at ingestion
 *    - Encrypt sensitive fields in database
 *    - Implement data retention policies
 *    - Add consent tracking
 *
 * 3. Audit Logging:
 *    - Log all CRUD operations
 *    - Include user ID, IP, timestamp, action
 *    - Store audit logs separately for integrity
 *    - Implement log retention per institutional policy
 *
 * 4. File Security:
 *    - Scan uploaded files for malware
 *    - Validate file types and sizes server-side
 *    - Store files with encrypted names
 *    - Implement access-controlled download URLs
 *    - Add virus scanning pipeline
 *
 * 5. HIPAA Compliance:
 *    - Ensure all PHI is encrypted at rest and in transit
 *    - Implement audit controls
 *    - Add breach notification procedures
 *    - Ensure business associate agreements are in place
 */

// Mock data storage (in-memory - will be lost on refresh)
let mockUsers = [
  {
    id: '1',
    email: 'admin@example.com',
    fullName: 'Admin User',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2024-01-01').toISOString(),
    createdBy: null,
    lastLogin: new Date('2024-03-15').toISOString(),
  },
  {
    id: '2',
    email: 'researcher@example.com',
    fullName: 'Dr. Jane Smith',
    role: 'researcher',
    isActive: true,
    createdAt: new Date('2024-01-15').toISOString(),
    createdBy: '1',
    lastLogin: new Date('2024-03-14').toISOString(),
  },
  {
    id: '3',
    email: 'researcher2@example.com',
    fullName: 'Dr. John Doe',
    role: 'researcher',
    isActive: true,
    createdAt: new Date('2024-02-01').toISOString(),
    createdBy: '1',
    lastLogin: null,
  },
];

let mockDatasets = [
  {
    id: 'ds1',
    name: 'Cardiac MRI Study - Phase 1',
    type: 'imaging',
    modality: 'DICOM',
    fileCount: 45,
    totalSize: 2.3 * 1024 * 1024 * 1024, // 2.3 GB
    uploadedBy: '2',
    uploadedAt: new Date('2024-02-10').toISOString(),
    status: 'processed',
    tags: ['cardiac', 'mri', 'phase1'],
  },
  {
    id: 'ds2',
    name: 'Patient Demographics - Cohort A',
    type: 'ehr',
    modality: 'CSV',
    fileCount: 1,
    totalSize: 524288, // 512 KB
    uploadedBy: '2',
    uploadedAt: new Date('2024-02-15').toISOString(),
    status: 'processed',
    tags: ['demographics', 'cohort-a'],
  },
  {
    id: 'ds3',
    name: 'Histopathology - Tumor Samples',
    type: 'histopathology',
    modality: 'SVS',
    fileCount: 23,
    totalSize: 5.7 * 1024 * 1024 * 1024, // 5.7 GB
    uploadedBy: '3',
    uploadedAt: new Date('2024-03-01').toISOString(),
    status: 'processing',
    tags: ['histopathology', 'tumor', 'oncology'],
  },
];

let nextUserId = 4;
let nextDatasetId = 4;

/**
 * Simulate network delay
 */
const simulateDelay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * USER MANAGEMENT API
 * ===================
 * Production endpoint: /api/users
 */

export const userApi = {
  /**
   * Get all users
   * Production: GET /api/users
   * Authorization: Admin only
   */
  async getAll() {
    await simulateDelay(300);
    // In production, this would query PostgreSQL:
    // SELECT id, email, full_name, role, is_active, created_at, last_login
    // FROM users WHERE is_deleted = false ORDER BY created_at DESC
    return { success: true, data: [...mockUsers] };
  },

  /**
   * Get user by ID
   * Production: GET /api/users/:id
   * Authorization: Admin or self
   */
  async getById(id) {
    await simulateDelay(200);
    const user = mockUsers.find((u) => u.id === id);
    if (!user) {
      return { success: false, error: 'User not found' };
    }
    return { success: true, data: user };
  },

  /**
   * Create new user
   * Production: POST /api/users
   * Authorization: Admin only
   *
   * Backend implementation should:
   * 1. Validate email format and uniqueness
   * 2. Enforce password complexity requirements
   * 3. Hash password with bcrypt/Argon2
   * 4. Store in PostgreSQL
   * 5. Send welcome email with password reset link
   * 6. Log audit event
   */
  async create(userData) {
    await simulateDelay(600);

    // Validate email uniqueness
    if (mockUsers.find((u) => u.email === userData.email)) {
      return { success: false, error: 'Email already exists' };
    }

    const newUser = {
      id: String(nextUserId++),
      email: userData.email,
      fullName: userData.fullName,
      role: userData.role,
      isActive: true,
      createdAt: new Date().toISOString(),
      createdBy: userData.createdBy,
      lastLogin: null,
    };

    mockUsers.push(newUser);

    // In production, log audit event:
    console.log('[AUDIT] User created:', {
      userId: newUser.id,
      createdBy: userData.createdBy,
      timestamp: new Date().toISOString(),
    });

    return { success: true, data: newUser };
  },

  /**
   * Update user
   * Production: PUT /api/users/:id
   * Authorization: Admin only
   */
  async update(id, updates) {
    await simulateDelay(500);

    const userIndex = mockUsers.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      return { success: false, error: 'User not found' };
    }

    // Check email uniqueness if email is being updated
    if (updates.email && updates.email !== mockUsers[userIndex].email) {
      if (mockUsers.find((u) => u.email === updates.email)) {
        return { success: false, error: 'Email already exists' };
      }
    }

    mockUsers[userIndex] = {
      ...mockUsers[userIndex],
      ...updates,
      id, // Prevent ID change
    };

    console.log('[AUDIT] User updated:', {
      userId: id,
      updates: Object.keys(updates),
      timestamp: new Date().toISOString(),
    });

    return { success: true, data: mockUsers[userIndex] };
  },

  /**
   * Delete user (soft delete in production)
   * Production: DELETE /api/users/:id
   * Authorization: Admin only
   *
   * Production should use soft delete:
   * UPDATE users SET is_deleted = true, deleted_at = NOW(), deleted_by = :admin_id
   * WHERE id = :user_id
   */
  async delete(id) {
    await simulateDelay(400);

    const userIndex = mockUsers.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      return { success: false, error: 'User not found' };
    }

    // Prevent deleting the last admin
    const remainingAdmins = mockUsers.filter(
      (u) => u.role === 'admin' && u.id !== id
    );
    if (remainingAdmins.length === 0) {
      return { success: false, error: 'Cannot delete the last admin user' };
    }

    const deletedUser = mockUsers[userIndex];
    mockUsers.splice(userIndex, 1);

    console.log('[AUDIT] User deleted:', {
      userId: id,
      timestamp: new Date().toISOString(),
    });

    return { success: true, data: deletedUser };
  },
};

/**
 * DATASET MANAGEMENT API
 * ======================
 * Production endpoint: /api/datasets
 */

export const datasetApi = {
  /**
   * Get all datasets
   * Production: GET /api/datasets
   * Authorization: All authenticated users
   *
   * Should implement filtering and pagination:
   * GET /api/datasets?type=imaging&page=1&limit=20&sort=uploadedAt:desc
   */
  async getAll(filters = {}) {
    await simulateDelay(400);

    let filtered = [...mockDatasets];

    // Apply filters
    if (filters.type) {
      filtered = filtered.filter((ds) => ds.type === filters.type);
    }
    if (filters.uploadedBy) {
      filtered = filtered.filter((ds) => ds.uploadedBy === filters.uploadedBy);
    }
    if (filters.status) {
      filtered = filtered.filter((ds) => ds.status === filters.status);
    }

    return { success: true, data: filtered };
  },

  /**
   * Get dataset by ID
   * Production: GET /api/datasets/:id
   * Authorization: Check user has access to dataset
   */
  async getById(id) {
    await simulateDelay(300);
    const dataset = mockDatasets.find((ds) => ds.id === id);
    if (!dataset) {
      return { success: false, error: 'Dataset not found' };
    }
    return { success: true, data: dataset };
  },

  /**
   * Get dataset statistics
   * Production: GET /api/datasets/stats
   */
  async getStats() {
    await simulateDelay(500);

    const stats = {
      totalDatasets: mockDatasets.length,
      byType: {
        ehr: mockDatasets.filter((ds) => ds.type === 'ehr').length,
        imaging: mockDatasets.filter((ds) => ds.type === 'imaging').length,
        histopathology: mockDatasets.filter((ds) => ds.type === 'histopathology').length,
      },
      byStatus: {
        processed: mockDatasets.filter((ds) => ds.status === 'processed').length,
        processing: mockDatasets.filter((ds) => ds.status === 'processing').length,
        failed: mockDatasets.filter((ds) => ds.status === 'failed').length,
      },
      totalSize: mockDatasets.reduce((sum, ds) => sum + ds.totalSize, 0),
      totalFiles: mockDatasets.reduce((sum, ds) => sum + ds.fileCount, 0),
    };

    return { success: true, data: stats };
  },

  /**
   * Upload dataset
   * Production: POST /api/datasets/upload
   * Authorization: Authenticated users
   *
   * Backend implementation should:
   * 1. Validate file types and sizes
   * 2. Scan for malware
   * 3. Store files in secure storage (S3/institutional storage)
   * 4. Extract metadata (DICOM tags, CSV headers, etc.)
   * 5. Update database with file information
   * 6. Trigger processing pipeline
   * 7. Log audit event
   */
  async upload(file, metadata, userId, onProgress) {
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await simulateDelay(100);
      if (onProgress) onProgress(i);
    }

    const newDataset = {
      id: `ds${nextDatasetId++}`,
      name: metadata.name || file.name,
      type: metadata.type,
      modality: metadata.modality,
      fileCount: 1,
      totalSize: file.size,
      uploadedBy: userId,
      uploadedAt: new Date().toISOString(),
      status: 'processing',
      tags: metadata.tags || [],
    };

    mockDatasets.push(newDataset);

    console.log('[AUDIT] Dataset uploaded:', {
      datasetId: newDataset.id,
      userId,
      size: file.size,
      type: metadata.type,
      timestamp: new Date().toISOString(),
    });

    // Simulate processing completion after 2 seconds
    setTimeout(() => {
      const ds = mockDatasets.find((d) => d.id === newDataset.id);
      if (ds) ds.status = 'processed';
    }, 2000);

    return { success: true, data: newDataset };
  },

  /**
   * Delete dataset
   * Production: DELETE /api/datasets/:id
   * Authorization: Admin or dataset owner
   */
  async delete(id, userId) {
    await simulateDelay(400);

    const datasetIndex = mockDatasets.findIndex((ds) => ds.id === id);
    if (datasetIndex === -1) {
      return { success: false, error: 'Dataset not found' };
    }

    const deletedDataset = mockDatasets[datasetIndex];
    mockDatasets.splice(datasetIndex, 1);

    console.log('[AUDIT] Dataset deleted:', {
      datasetId: id,
      userId,
      timestamp: new Date().toISOString(),
    });

    return { success: true, data: deletedDataset };
  },
};

/**
 * FILE VALIDATION
 * ===============
 * Client-side validation for file uploads
 * MUST be validated server-side as well - never trust client validation
 */

export const FILE_VALIDATION = {
  // Maximum file sizes (in bytes)
  MAX_SIZES: {
    ehr: 100 * 1024 * 1024, // 100 MB for EHR files
    imaging: 10 * 1024 * 1024 * 1024, // 10 GB for imaging
    histopathology: 5 * 1024 * 1024 * 1024, // 5 GB for histopathology
  },

  // Allowed file types
  ALLOWED_TYPES: {
    ehr: ['.csv', '.json', '.xlsx', '.txt'],
    imaging: ['.dcm', '.dicom', '.jpg', '.jpeg', '.png', '.tiff', '.nii', '.nii.gz'],
    histopathology: ['.svs', '.tiff', '.tif', '.ndpi', '.jpg', '.jpeg', '.png'],
  },

  // Allowed MIME types
  ALLOWED_MIMES: {
    ehr: ['text/csv', 'application/json', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/plain'],
    imaging: ['application/dicom', 'image/jpeg', 'image/png', 'image/tiff'],
    histopathology: ['image/tiff', 'image/jpeg', 'image/png'],
  },

  /**
   * Validate file for upload
   */
  validateFile(file, type) {
    const maxSize = this.MAX_SIZES[type];
    const allowedTypes = this.ALLOWED_TYPES[type];
    const allowedMimes = this.ALLOWED_MIMES[type];

    // Check file size
    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed size of ${this.formatBytes(maxSize)}`,
      };
    }

    // Check file extension
    const extension = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowedTypes.includes(extension)) {
      return {
        valid: false,
        error: `File type ${extension} not allowed. Allowed types: ${allowedTypes.join(', ')}`,
      };
    }

    // Check MIME type (can be spoofed, must validate server-side)
    if (file.type && !allowedMimes.includes(file.type)) {
      // Be lenient on MIME type check as it's not always reliable
      console.warn('MIME type mismatch:', file.type);
    }

    return { valid: true };
  },

  /**
   * Format bytes to human-readable string
   */
  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  },
};

/**
 * ANALYTICS & ML MODEL API
 * =========================
 * Production endpoint: /api/models
 */

export const modelApi = {
  /**
   * Run predictive model
   * Production: POST /api/models/run
   *
   * Backend should:
   * 1. Validate user has access to datasets
   * 2. Queue job in processing pipeline (Celery, RQ, etc.)
   * 3. Run model on specified datasets
   * 4. Store results in database
   * 5. Notify user when complete
   */
  async runModel(modelType, datasetIds, parameters) {
    await simulateDelay(1500);

    // Generate mock results
    const results = {
      id: `run-${Date.now()}`,
      modelType,
      datasetIds,
      parameters,
      status: 'completed',
      startedAt: new Date(Date.now() - 1500).toISOString(),
      completedAt: new Date().toISOString(),
      results: this.generateMockResults(modelType),
    };

    console.log('[AUDIT] Model run:', {
      runId: results.id,
      modelType,
      datasetCount: datasetIds.length,
      timestamp: new Date().toISOString(),
    });

    return { success: true, data: results };
  },

  /**
   * Generate mock results based on model type
   */
  generateMockResults(modelType) {
    switch (modelType) {
      case 'classification':
        return {
          accuracy: 0.92,
          precision: 0.89,
          recall: 0.91,
          f1Score: 0.90,
          confusionMatrix: [
            [85, 5],
            [8, 92],
          ],
          classLabels: ['Negative', 'Positive'],
        };

      case 'segmentation':
        return {
          diceScore: 0.87,
          iou: 0.78,
          processingTime: 145.3,
          segmentedRegions: 23,
        };

      case 'prediction':
        return {
          predictions: Array.from({ length: 10 }, (_, i) => ({
            id: `sample-${i + 1}`,
            predictedValue: Math.random() * 100,
            confidence: 0.75 + Math.random() * 0.2,
          })),
          meanError: 4.2,
          stdError: 2.1,
        };

      default:
        return { status: 'completed' };
    }
  },
};

export default {
  userApi,
  datasetApi,
  modelApi,
  FILE_VALIDATION,
};
