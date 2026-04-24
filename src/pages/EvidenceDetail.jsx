import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { evidenceAPI } from '../api/axios';
import EvidenceBadge from '../components/EvidenceBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { HiOutlineShieldCheck, HiOutlineLockOpen, HiOutlineChevronLeft, HiOutlineCheckCircle, HiOutlineExclamationCircle } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function EvidenceDetail() {
  const { evidenceId } = useParams();
  const [evidence, setEvidence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [decrypting, setDecrypting] = useState(false);
  const [decryptResult, setDecryptResult] = useState(null);

  useEffect(() => {
    loadEvidence();
  }, [evidenceId]);

  const loadEvidence = async () => {
    try {
      const res = await evidenceAPI.getById(evidenceId);
      setEvidence(res.data.evidence);
    } catch (err) {
      toast.error('Failed to load evidence details');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await evidenceAPI.verify(evidenceId);
      setVerifyResult(res.data);
      if (res.data.verified) {
        toast.success('Evidence integrity verified!');
      } else {
        toast.error('Evidence integrity check failed!');
      }
    } catch (err) {
      toast.error('Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  const handleDecrypt = async () => {
    setDecrypting(true);
    try {
      const res = await evidenceAPI.decrypt(evidenceId);
      setDecryptResult(res.data);
      toast.success('Evidence decrypted successfully');
    } catch (err) {
      const msg = err.response?.data?.error || 'Decryption failed';
      toast.error(msg);
    } finally {
      setDecrypting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading evidence details..." />;

  if (!evidence) {
    return (
      <div className="glass-card">
        <div className="empty-state">
          <div className="empty-state__icon">❌</div>
          <div className="empty-state__title">Evidence Not Found</div>
          <div className="empty-state__text">The requested evidence record could not be found.</div>
          <Link to="/evidence" className="btn btn-secondary">Back to Evidence List</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <Link to="/evidence" className="btn btn-ghost btn-sm" id="back-to-list">
          <HiOutlineChevronLeft /> Back to Evidence List
        </Link>
      </div>

      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0 }}>{evidence.title}</h1>
          <EvidenceBadge status={evidence.verificationStatus || 'unverified'} />
        </div>
        <p>Evidence ID: {evidence.evidenceId}</p>
      </div>

      <div className="detail-grid">
        {/* Main Info */}
        <div>
          <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, marginBottom: 'var(--space-5)', color: 'var(--text-primary)' }}>
              Evidence Details
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="detail-field">
                <div className="detail-field__label">Case ID</div>
                <div className="detail-field__value" style={{ fontFamily: 'var(--font-mono)' }}>{evidence.caseId}</div>
              </div>
              <div className="detail-field">
                <div className="detail-field__label">Type</div>
                <div className="detail-field__value">
                  <span className="badge badge--type">{evidence.type}</span>
                </div>
              </div>
              <div className="detail-field">
                <div className="detail-field__label">Investigator</div>
                <div className="detail-field__value">
                  {evidence.investigator?.firstName} {evidence.investigator?.lastName}
                </div>
              </div>
              <div className="detail-field">
                <div className="detail-field__label">Created</div>
                <div className="detail-field__value">
                  {new Date(evidence.createdAt).toLocaleString()}
                </div>
              </div>
            </div>

            {evidence.description && (
              <div className="detail-field" style={{ marginTop: 'var(--space-4)' }}>
                <div className="detail-field__label">Description</div>
                <div className="detail-field__value">{evidence.description}</div>
              </div>
            )}

            <div className="detail-field" style={{ marginTop: 'var(--space-4)' }}>
              <div className="detail-field__label">Encryption Method</div>
              <div className="detail-field__value" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-secondary)' }}>
                {evidence.encryptionMethod || 'AES-256-GCM-MKHE'}
              </div>
            </div>
          </div>

          {/* Hashes */}
          <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, marginBottom: 'var(--space-5)', color: 'var(--text-primary)' }}>
              Cryptographic Hashes
            </h3>

            <div className="detail-field">
              <div className="detail-field__label">Integrity Hash (SHA-256)</div>
              <div className="hash" style={{ padding: 'var(--space-3)', marginTop: 'var(--space-1)' }}>
                {evidence.integrityHash || '—'}
              </div>
            </div>

            <div className="detail-field" style={{ marginTop: 'var(--space-4)' }}>
              <div className="detail-field__label">Blockchain Hash</div>
              <div className="hash" style={{ padding: 'var(--space-3)', marginTop: 'var(--space-1)' }}>
                {evidence.blockchainHash || 'Not yet recorded'}
              </div>
            </div>

            {evidence.fileInfo?.hash && (
              <div className="detail-field" style={{ marginTop: 'var(--space-4)' }}>
                <div className="detail-field__label">File Hash</div>
                <div className="hash" style={{ padding: 'var(--space-3)', marginTop: 'var(--space-1)' }}>
                  {evidence.fileInfo.hash}
                </div>
              </div>
            )}
          </div>

          {/* Verification Result */}
          {verifyResult && (
            <div className="glass-card animate-fade-in-up" style={{ marginBottom: 'var(--space-6)' }}>
              <div className="verify-panel" style={{ padding: 'var(--space-4)' }}>
                <div className={`verify-panel__icon ${verifyResult.verified ? 'verify-panel__icon--valid' : 'verify-panel__icon--invalid'}`}>
                  {verifyResult.verified ? <HiOutlineCheckCircle /> : <HiOutlineExclamationCircle />}
                </div>
                <div className="verify-panel__title" style={{ color: verifyResult.verified ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                  {verifyResult.verified ? 'Integrity Verified' : 'Integrity Compromised'}
                </div>
                <div className="verify-panel__subtitle">
                  {verifyResult.details?.blockchainMessage || 'Verification complete'}
                </div>
              </div>
            </div>
          )}

          {/* Decryption Result */}
          {decryptResult && (
            <div className="glass-card animate-fade-in-up" style={{ marginBottom: 'var(--space-6)' }}>
              <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, marginBottom: 'var(--space-4)', color: 'var(--accent-success)' }}>
                Decrypted Data
              </h3>
              <pre style={{
                background: 'var(--bg-primary)',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--fs-xs)',
                color: 'var(--text-secondary)',
                overflow: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}>
                {typeof decryptResult.data === 'string' ? decryptResult.data : JSON.stringify(decryptResult.data, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          {/* Actions */}
          <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, marginBottom: 'var(--space-5)', color: 'var(--text-primary)' }}>
              Actions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <button
                className="btn btn-primary"
                onClick={handleVerify}
                disabled={verifying}
                style={{ width: '100%' }}
                id="verify-evidence-btn"
              >
                <HiOutlineShieldCheck />
                {verifying ? 'Verifying...' : 'Verify Integrity'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleDecrypt}
                disabled={decrypting}
                style={{ width: '100%' }}
                id="decrypt-evidence-btn"
              >
                <HiOutlineLockOpen />
                {decrypting ? 'Decrypting...' : 'Decrypt Evidence'}
              </button>
            </div>
          </div>

          {/* File Info */}
          {evidence.fileInfo && (
            <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
              <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, marginBottom: 'var(--space-5)', color: 'var(--text-primary)' }}>
                File Information
              </h3>
              <div className="detail-field">
                <div className="detail-field__label">Original Name</div>
                <div className="detail-field__value">{evidence.fileInfo.originalName || '—'}</div>
              </div>
              <div className="detail-field">
                <div className="detail-field__label">MIME Type</div>
                <div className="detail-field__value">{evidence.fileInfo.mimeType || '—'}</div>
              </div>
              <div className="detail-field">
                <div className="detail-field__label">Size</div>
                <div className="detail-field__value">
                  {evidence.fileInfo.size ? `${(evidence.fileInfo.size / 1024).toFixed(2)} KB` : '—'}
                </div>
              </div>
            </div>
          )}

          {/* Chain of Custody */}
          <div className="glass-card">
            <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, marginBottom: 'var(--space-5)', color: 'var(--text-primary)' }}>
              Chain of Custody
            </h3>
            {evidence.chainOfCustody?.length > 0 ? (
              <div className="custody-timeline">
                {evidence.chainOfCustody.map((item, idx) => (
                  <div key={idx} className="custody-item" style={{ animationDelay: `${idx * 0.1}s` }}>
                    <div className="custody-item__dot"></div>
                    <div className="custody-item__time">
                      {item.timestamp ? new Date(item.timestamp).toLocaleString() : '—'}
                    </div>
                    <div className="custody-item__action">{item.action}</div>
                    {item.details && (
                      <div className="custody-item__details">{item.details}</div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-sm)' }}>No custody records available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
