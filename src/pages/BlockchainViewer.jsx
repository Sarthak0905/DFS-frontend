import { useState, useEffect } from 'react';
import { blockchainAPI } from '../api/axios';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { HiOutlineCube, HiOutlineShieldCheck, HiOutlineChevronRight, HiOutlineCheckCircle, HiOutlineExclamationCircle, HiOutlineRefresh } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function BlockchainViewer() {
  const [stats, setStats] = useState(null);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    loadBlockchainData();
  }, []);

  const loadBlockchainData = async () => {
    try {
      const [statsRes, verifyRes] = await Promise.allSettled([
        blockchainAPI.getStats(),
        blockchainAPI.verify(),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.stats);
      if (verifyRes.status === 'fulfilled') setVerification(verifyRes.value.data);
    } catch (err) {
      toast.error('Failed to load blockchain data');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const res = await blockchainAPI.verify();
      setVerification(res.data);
      if (res.data.valid) {
        toast.success('Blockchain integrity verified!');
      } else {
        toast.error('Blockchain integrity check failed!');
      }
    } catch (err) {
      toast.error('Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading blockchain data..." />;

  return (
    <div>
      <div className="page-header">
        <h1>Blockchain Viewer</h1>
        <p>Inspect and verify the digital evidence blockchain integrity</p>
      </div>

      {/* Stats */}
      <div className="stats-grid stagger">
        <StatsCard
          icon={<HiOutlineCube />}
          iconColor="blue"
          label="Total Blocks"
          value={stats?.totalBlocks ?? '—'}
          subtext="In the chain"
        />
        <StatsCard
          icon={<HiOutlineShieldCheck />}
          iconColor="cyan"
          label="Evidence Tracked"
          value={stats?.totalEvidenceTracked ?? '—'}
          subtext="Unique evidence records"
        />
        <StatsCard
          icon={<HiOutlineCube />}
          iconColor="purple"
          label="Latest Block"
          value={stats?.lastBlockNumber >= 0 ? `#${stats.lastBlockNumber}` : '—'}
          subtext={stats?.lastBlockTime ? new Date(stats.lastBlockTime).toLocaleString() : 'No blocks yet'}
        />
      </div>

      {/* Verification Panel */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="section-header">
          <h2>Chain Integrity Verification</h2>
          <button
            className="btn btn-primary"
            onClick={handleVerify}
            disabled={verifying}
            id="verify-blockchain-btn"
          >
            <HiOutlineRefresh className={verifying ? 'animate-spin' : ''} />
            {verifying ? 'Verifying...' : 'Run Verification'}
          </button>
        </div>

        {verification ? (
          <div className="verify-panel animate-fade-in-up">
            <div
              className={`verify-panel__icon ${verification.valid ? 'verify-panel__icon--valid' : 'verify-panel__icon--invalid'}`}
              style={{ animation: 'glow 2s ease-in-out infinite' }}
            >
              {verification.valid ? <HiOutlineCheckCircle /> : <HiOutlineExclamationCircle />}
            </div>
            <div
              className="verify-panel__title"
              style={{ color: verification.valid ? 'var(--accent-success)' : 'var(--accent-danger)' }}
            >
              {verification.valid ? 'Blockchain Verified' : 'Integrity Issue Detected'}
            </div>
            <div className="verify-panel__subtitle">
              {verification.message}
            </div>

            {verification.valid && (
              <div style={{
                display: 'inline-flex',
                gap: 'var(--space-6)',
                marginTop: 'var(--space-6)',
                background: 'rgba(34, 197, 94, 0.06)',
                padding: 'var(--space-4) var(--space-6)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(34, 197, 94, 0.15)',
              }}>
                <div>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', marginBottom: '2px' }}>Total Blocks</div>
                  <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {verification.totalBlocks}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', marginBottom: '2px' }}>Last Block Hash</div>
                  <div className="hash">{verification.lastBlockHash?.slice(0, 24)}...</div>
                </div>
              </div>
            )}

            {!verification.valid && verification.failedBlock !== undefined && (
              <div style={{
                marginTop: 'var(--space-6)',
                background: 'rgba(239, 68, 68, 0.06)',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(239, 68, 68, 0.15)',
              }}>
                <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--accent-danger)' }}>
                  ⚠ Chain broken at Block #{verification.failedBlock}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
            <div className="empty-state__icon">🔗</div>
            <div className="empty-state__title">Run Verification</div>
            <div className="empty-state__text">Click the button above to verify blockchain integrity.</div>
          </div>
        )}
      </div>

      {/* Chain Visual */}
      <div className="glass-card">
        <div className="section-header">
          <h2>Blockchain Architecture</h2>
        </div>

        <div style={{
          background: 'var(--bg-primary)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-6)',
          border: '1px solid var(--border-subtle)',
        }}>
          {/* DFA-AOKGE Architecture */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
            {[
              {
                icon: '🔐',
                title: 'MKHE Encryption',
                desc: 'Multi-Key Homomorphic Encryption for layered data protection',
                color: 'var(--accent-primary)',
              },
              {
                icon: '⚡',
                title: 'EEO Key Generation',
                desc: 'Enhanced Equilibrium Optimizer for optimal cryptographic keys',
                color: 'var(--accent-secondary)',
              },
              {
                icon: '🛡️',
                title: 'SBVM Authentication',
                desc: 'Secure Block Verification Mechanism with geometric validation',
                color: 'var(--accent-tertiary)',
              },
              {
                icon: '⛓️',
                title: 'Blockchain Ledger',
                desc: 'Immutable chain of evidence records with hash linking',
                color: 'var(--accent-success)',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--bg-glass)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-5)',
                  transition: 'all var(--transition-base)',
                  cursor: 'default',
                }}
                className="animate-fade-in-up"
              >
                <div style={{ fontSize: '1.8rem', marginBottom: 'var(--space-3)' }}>{item.icon}</div>
                <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: item.color, marginBottom: 'var(--space-2)' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
