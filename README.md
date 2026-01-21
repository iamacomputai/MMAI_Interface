# MMAI Platform - Multi-Modal AI Interface

A React-based prototype web application demonstrating a professional, secure-looking interface for a Multi-Modal Artificial Intelligence (MMAI) platform used by clinical and biomedical research facilities to integrate EHR, radiologic imaging, and histopathology data.

**⚠️ IMPORTANT: This is a PROTOTYPE with mocked authentication and data. All backend integration points are documented but not implemented.**

## 🎯 Overview

This application provides a complete UI/UX demonstration of:

- **Multi-modal Data Management**: Upload, view, and organize EHR (CSV/JSON), radiologic imaging (DICOM), and histopathology (whole slide images)
- **User Management**: Admin interface for creating and managing user accounts with role-based access
- **Data Visualization**: Interactive dashboards with charts showing dataset statistics and trends
- **Analytics Interface**: Mock ML model execution with result visualization
- **Governance Integration**: UI annotations for data governance, audit logging, and compliance requirements

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/iamacomputai/MMAI_Interface.git
cd MMAI_Interface

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will open at `http://localhost:3000`

### Demo Credentials

**Administrator Account:**
- Email: `admin@example.com`
- Password: `admin123`

**Researcher Account:**
- Email: `researcher@example.com`
- Password: `researcher123`

## 📁 Project Structure

```
MMAI_Interface/
├── src/
│   ├── components/          # React components
│   │   ├── Auth/           # Login, ProtectedRoute
│   │   ├── Layout/         # Main layout with navigation
│   │   ├── Dashboard/      # Dashboard with charts
│   │   ├── Admin/          # User management (admin only)
│   │   ├── Datasets/       # Dataset list, upload, detail
│   │   └── Analytics/      # ML model interface
│   ├── contexts/           # React contexts (Auth)
│   ├── services/           # API services (mocked)
│   │   └── mockApi.js      # Mock backend with integration docs
│   ├── mockData/           # Sample data for demonstration
│   ├── styles/             # Global CSS
│   └── utils/              # Utility functions
├── index.html              # Entry HTML
├── vite.config.js          # Vite configuration
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## 🔐 Authentication & Security

### Current Implementation (Prototype)

- **Mocked authentication** using localStorage (NOT SECURE for production)
- Client-side password validation
- Role-based route protection (admin vs researcher)

### Production Integration Required

**Backend Authentication:**
```javascript
// Replace mockApi login with actual backend call:
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ email, password }),
});
```

**Required Security Measures:**
1. Use JWT tokens or session-based auth
2. Store tokens in httpOnly cookies (NOT localStorage)
3. Implement password hashing with bcrypt/Argon2
4. Add CSRF protection
5. Implement rate limiting
6. Add multi-factor authentication (MFA)
7. Audit log all authentication events

**Database Schema (PostgreSQL):**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'researcher')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  created_by UUID REFERENCES users(id)
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id VARCHAR(255),
  ip_address INET,
  user_agent TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  details JSONB
);
```

## 📊 Data Management

### Multi-Modal Data Types

**1. Electronic Health Records (EHR)**
- Formats: CSV, JSON, Excel
- Max size: 100 MB (configurable in `src/services/mockApi.js`)
- Preview: Tabular data viewer

**2. Radiologic Imaging**
- Formats: DICOM, JPEG, PNG, TIFF, NIfTI
- Max size: 10 GB
- Metadata extraction: DICOM tags displayed

**3. Histopathology**
- Formats: SVS, TIFF, NDPI
- Max size: 5 GB
- Features: Whole slide imaging metadata

### File Upload Process

**Client-Side (Current):**
```javascript
// File validation and upload
const validation = FILE_VALIDATION.validateFile(file, dataType);
const result = await datasetApi.upload(file, metadata, userId, onProgress);
```

**Production Backend (Flask/Django):**
```python
# Example Flask endpoint
@app.route('/api/datasets/upload', methods=['POST'])
@require_auth
@audit_log
def upload_dataset():
    file = request.files['file']
    metadata = request.form['metadata']

    # 1. Validate file type server-side
    if not allowed_file(file.filename):
        return error_response('Invalid file type'), 400

    # 2. Scan for malware
    if not scan_file(file):
        return error_response('Security scan failed'), 400

    # 3. Store file securely
    file_path = secure_storage.save(file, user_id)

    # 4. Extract metadata (DICOM tags, etc.)
    extracted_metadata = extract_metadata(file_path, file_type)

    # 5. Store in database
    dataset = Dataset.create(
        name=metadata['name'],
        file_path=file_path,
        metadata=extracted_metadata,
        user_id=current_user.id
    )

    # 6. Queue processing job
    process_dataset.delay(dataset.id)

    return jsonify(dataset), 201
```

### File Validation Configuration

Edit `src/services/mockApi.js` to change limits:

```javascript
export const FILE_VALIDATION = {
  MAX_SIZES: {
    ehr: 100 * 1024 * 1024,        // Change to desired size
    imaging: 10 * 1024 * 1024 * 1024,
    histopathology: 5 * 1024 * 1024 * 1024,
  },
  ALLOWED_TYPES: {
    ehr: ['.csv', '.json', '.xlsx', '.txt'],
    // Add more types as needed
  },
};
```

## 👥 User Management (Admin Only)

### Current Features

- Create, view, edit, disable, and delete users
- Role assignment (admin/researcher)
- User activity tracking (mock)

### Production Integration

**User CRUD Endpoints:**
```javascript
// GET /api/users - List all users (admin only)
// POST /api/users - Create user (admin only)
// PUT /api/users/:id - Update user (admin only)
// DELETE /api/users/:id - Soft delete user (admin only)
```

**Required Features:**
1. Email verification on account creation
2. Password reset workflow
3. Account lockout after failed login attempts
4. Session management (view/revoke active sessions)
5. Permission management beyond basic roles
6. Bulk user import from CSV
7. User activity dashboard

## 📈 Analytics & ML Models

### Current Implementation

Mock model execution with synthetic results for:
- Classification models
- Segmentation models
- Prediction models

### Production Integration

**Backend Processing:**
```python
# Example model execution endpoint
@app.route('/api/models/run', methods=['POST'])
@require_auth
@audit_log
def run_model():
    model_type = request.json['modelType']
    dataset_ids = request.json['datasetIds']
    parameters = request.json['parameters']

    # Queue asynchronous job
    job = run_ml_model.delay(
        model_type=model_type,
        dataset_ids=dataset_ids,
        parameters=parameters,
        user_id=current_user.id
    )

    return jsonify({
        'job_id': job.id,
        'status': 'queued'
    }), 202

# Celery task for model execution
@celery.task
def run_ml_model(model_type, dataset_ids, parameters, user_id):
    # Load datasets from database
    datasets = load_datasets(dataset_ids)

    # Run model
    model = load_model(model_type)
    results = model.predict(datasets, **parameters)

    # Store results
    ModelRun.create(
        model_type=model_type,
        dataset_ids=dataset_ids,
        results=results,
        user_id=user_id
    )

    # Notify user
    send_notification(user_id, 'Model run completed')
```

## 🔒 Data Governance & Compliance

### UI Annotations

The interface includes governance reminders and documentation:
- PHI handling warnings on upload
- Audit logging notifications
- Access control indicators
- Data de-identification notes

### Required Backend Implementation

**1. Audit Logging:**
```javascript
// Log all significant actions
auditLog.create({
  user_id: currentUser.id,
  action: 'UPLOAD_DATASET',
  resource_type: 'dataset',
  resource_id: dataset.id,
  ip_address: request.ip,
  user_agent: request.headers['user-agent'],
  details: { size: file.size, type: file.type }
});
```

**2. Access Control:**
- Implement row-level security in PostgreSQL
- Validate permissions on every API request
- Use role-based access control (RBAC)

**3. PHI Protection:**
- De-identify data at ingestion
- Encrypt sensitive fields in database
- Implement data retention policies
- Add consent tracking

**4. HIPAA Compliance:**
- Encrypt all PHI at rest and in transit
- Implement breach notification procedures
- Ensure business associate agreements
- Regular security audits

## 🚢 Deployment

### GitHub Pages Deployment

1. **Configure repository in `vite.config.js`:**
   ```javascript
   export default defineConfig({
     base: '/MMAI_Interface/', // Update to match your repo name
   });
   ```

2. **Build the project:**
   ```bash
   npm run build
   ```

3. **Deploy to GitHub Pages:**
   ```bash
   npm run deploy
   ```

   Or manually:
   ```bash
   git add dist -f
   git commit -m "Deploy to GitHub Pages"
   git subtree push --prefix dist origin gh-pages
   ```

4. **Configure GitHub Pages:**
   - Go to repository Settings → Pages
   - Select `gh-pages` branch
   - Save

Your site will be available at: `https://<username>.github.io/MMAI_Interface/`

### Production Deployment

For production deployment with a proper backend:

1. **Environment Configuration:**
   ```bash
   # Create .env file
   VITE_API_URL=https://api.yourdomain.com
   VITE_ENVIRONMENT=production
   ```

2. **Build for production:**
   ```bash
   npm run build
   ```

3. **Server Configuration:**
   Configure your web server (nginx, Apache) to serve the `dist` folder and route all paths to `index.html` for client-side routing:

   **Nginx example:**
   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;
     root /var/www/mmai-platform/dist;
     index index.html;

     location / {
       try_files $uri $uri/ /index.html;
     }
   }
   ```

## 🛠️ Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to GitHub Pages
npm run deploy
```

### Adding New Features

1. **New Data Type:**
   - Add validation rules in `src/services/mockApi.js`
   - Create preview component
   - Update upload flow in `DatasetUpload.jsx`

2. **New ML Model:**
   - Add model type to `modelApi` in `mockApi.js`
   - Create results renderer in `AnalyticsPage.jsx`

3. **New User Role:**
   - Update `AuthContext.jsx`
   - Add role checks in `ProtectedRoute.jsx`
   - Create role-specific components

## 📝 API Integration Checklist

When integrating with Flask/Django backend:

- [ ] Replace all `mockApi` calls with actual API endpoints
- [ ] Implement proper error handling and retry logic
- [ ] Add request/response interceptors for auth tokens
- [ ] Implement real-time updates (WebSocket) for long-running tasks
- [ ] Add request caching where appropriate
- [ ] Implement pagination for large datasets
- [ ] Add comprehensive error messages
- [ ] Set up API rate limiting
- [ ] Implement CSRF protection
- [ ] Add API versioning

## 🧪 Testing

### Manual Testing Checklist

- [ ] Login with admin and researcher accounts
- [ ] Navigate all routes
- [ ] Upload files of each data type
- [ ] View dataset details and previews
- [ ] Run analytics models
- [ ] Create, edit, disable, and delete users (admin)
- [ ] Test responsive layout on mobile
- [ ] Test keyboard navigation
- [ ] Verify error messages display correctly

### Future: Automated Testing

Add test frameworks:
```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest
```

## 🔧 Troubleshooting

### Build Errors

**Issue: Module not found**
```bash
npm install
```

**Issue: Vite port already in use**
```bash
# Edit vite.config.js to change port
server: { port: 3001 }
```

### Deployment Issues

**Issue: Blank page after GitHub Pages deployment**
- Verify `base` in `vite.config.js` matches repository name
- Check browser console for 404 errors
- Ensure `gh-pages` branch was created successfully

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [React Router Documentation](https://reactrouter.com)
- [Recharts Documentation](https://recharts.org)
- [HIPAA Compliance Guide](https://www.hhs.gov/hipaa)
- [DICOM Standard](https://www.dicomstandard.org)

## 🤝 Contributing

This is a prototype demonstration. For production use:

1. Fork the repository
2. Implement backend authentication and API endpoints
3. Add comprehensive testing
4. Implement security measures
5. Add actual ML model integration
6. Deploy with proper infrastructure

## ⚠️ Important Notes

1. **This is a PROTOTYPE** - Do not use with real patient data
2. **No real security** - Authentication is mocked, data is in memory
3. **No backend** - All API calls are simulated
4. **No database** - Data is lost on page refresh
5. **For demonstration only** - Not suitable for clinical use without significant additions

## 🎯 Next Steps for Production

1. **Backend Development:**
   - Implement Flask or Django REST API
   - Set up PostgreSQL database with proper schemas
   - Implement file storage (S3, institutional storage)
   - Create processing pipelines for data ingestion

2. **Security:**
   - Implement JWT or OAuth authentication
   - Add multi-factor authentication
   - Set up SSL/TLS certificates
   - Implement comprehensive audit logging
   - Add intrusion detection

3. **Compliance:**
   - Conduct security audit
   - Implement HIPAA compliance measures
   - Set up data backup and recovery
   - Create incident response procedures
   - Establish data retention policies

4. **Infrastructure:**
   - Set up CI/CD pipeline
   - Configure monitoring and alerting
   - Implement load balancing
   - Set up database replication
   - Create disaster recovery plan

5. **Features:**
   - Implement actual DICOM viewer
   - Add whole slide image viewer
   - Integrate real ML models
   - Add collaborative features
   - Implement data export functionality

---

**For questions or support, please open an issue on GitHub.**
