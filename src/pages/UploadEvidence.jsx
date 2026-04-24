import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { evidenceAPI } from '../api/axios';
import { HiOutlineUpload, HiOutlineCheckCircle, HiOutlineCube } from 'react-icons/hi';
import toast from 'react-hot-toast';

const EVIDENCE_TYPES = [
  { value: 'image', label: 'Image' },
  { value: 'document', label: 'Document' },
  { value: 'video', label: 'Video' },
  { value: 'audio', label: 'Audio' },
  { value: 'network_log', label: 'Network Log' },
  { value: 'system_log', label: 'System Log' },
  { value: 'other', label: 'Other' },
];

export default function UploadEvidence() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    caseId: '',
    title: '',
    description: '',
    type: '',
    tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.caseId || !formData.title || !formData.type) {
      toast.error('Case ID, Title, and Type are required');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        caseId: formData.caseId,
        title: formData.title,
        description: formData.description,
        type: formData.type,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };

      const res = await evidenceAPI.upload(payload);
      setUploadResult(res.data.evidence);
      toast.success('Evidence uploaded and encrypted successfully!');
    } catch (err) {
      const msg = err.response?.data?.error || 'Upload failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (uploadResult) {
    return (
      <div>
        <div className="page-header">
          <h1>Evidence Uploaded Successfully</h1>
          <p>Your evidence has been encrypted and recorded on the blockchain</p>
        </div>

        <div className="glass-card glass-card--accent animate-fade-in-up" style={{ maxWidth: '640px' }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
            <div style={{ fontSize: '3.5rem', color: 'var(--accent-success)', marginBottom: 'var(--space-3)' }}>
              <HiOutlineCheckCircle />
            </div>
            <h2 style={{ fontSize: 'var(--fs-xl)', fontWeight: 700, color: 'var(--accent-success)', marginBottom: 'var(--space-2)' }}>
              Upload Complete
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)' }}>
              Evidence encrypted with {uploadResult.encryptionMethod}
            </p>
          </div>

          <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
            <div className="detail-field">
              <div className="detail-field__label">Evidence ID</div>
              <div className="hash" style={{ padding: 'var(--space-3)' }}>{uploadResult.evidenceId}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field__label">Case ID</div>
              <div className="detail-field__value">{uploadResult.caseId}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field__label">Title</div>
              <div className="detail-field__value">{uploadResult.title}</div>
            </div>
            <div className="detail-field">
              <div className="detail-field__label">Integrity Hash</div>
              <div className="hash" style={{ padding: 'var(--space-3)' }}>{uploadResult.integrityHash}</div>
            </div>
            {uploadResult.blockchainHash && (
              <div className="detail-field">
                <div className="detail-field__label">
                  <HiOutlineCube style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  Blockchain Hash
                </div>
                <div className="hash" style={{ padding: 'var(--space-3)' }}>{uploadResult.blockchainHash}</div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-8)' }}>
            <button
              className="btn btn-primary"
              onClick={() => navigate(`/evidence/${uploadResult.evidenceId}`)}
              style={{ flex: 1 }}
              id="view-uploaded-evidence"
            >
              View Evidence
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => { setUploadResult(null); setFormData({ caseId: '', title: '', description: '', type: '', tags: '' }); }}
              style={{ flex: 1 }}
              id="upload-another"
            >
              Upload Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Upload Evidence</h1>
        <p>Submit digital forensic evidence for encryption and blockchain recording</p>
      </div>

      <div className="glass-card" style={{ maxWidth: '640px' }}>
        <form onSubmit={handleSubmit} id="upload-evidence-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="upload-caseId">Case ID *</label>
              <input
                type="text"
                id="upload-caseId"
                name="caseId"
                className="form-input"
                placeholder="e.g. CASE-2026-001"
                value={formData.caseId}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="upload-type">Evidence Type *</label>
              <select
                id="upload-type"
                name="type"
                className="form-select"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="">Select type...</option>
                {EVIDENCE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="upload-title">Title *</label>
            <input
              type="text"
              id="upload-title"
              name="title"
              className="form-input"
              placeholder="Evidence title..."
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="upload-description">Description</label>
            <textarea
              id="upload-description"
              name="description"
              className="form-textarea"
              placeholder="Describe the evidence, its origin, and relevance..."
              value={formData.description}
              onChange={handleChange}
              rows={4}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="upload-tags">Tags</label>
            <input
              type="text"
              id="upload-tags"
              name="tags"
              className="form-input"
              placeholder="Comma-separated tags (e.g. malware, disk-image, critical)"
              value={formData.tags}
              onChange={handleChange}
            />
            <span className="form-hint">Separate multiple tags with commas</span>
          </div>

          {/* Encryption Info */}
          <div style={{
            background: 'rgba(0, 245, 212, 0.04)',
            border: '1px solid rgba(0, 245, 212, 0.12)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-4)',
            marginBottom: 'var(--space-6)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
              <span style={{ color: 'var(--accent-primary)' }}>🔐</span>
              <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--accent-primary)' }}>Encryption Notice</span>
            </div>
            <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)', margin: 0 }}>
              Evidence will be encrypted using Multi-Key Homomorphic Encryption (MKHE) with AES-256-GCM 
              and recorded on the blockchain for immutable tracking. Keys are generated using the Enhanced 
              Equilibrium Optimizer (EEO).
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={loading}
            id="upload-submit-btn"
          >
            <HiOutlineUpload />
            {loading ? 'Encrypting & Recording...' : 'Upload & Encrypt Evidence'}
          </button>
        </form>
      </div>
    </div>
  );
}
