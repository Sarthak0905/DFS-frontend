import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatsCard from '../components/StatsCard';
import EvidenceBadge from '../components/EvidenceBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { evidenceAPI, blockchainAPI, healthAPI } from '../api/axios';
import { HiOutlineCollection, HiOutlineCube, HiOutlineShieldCheck, HiOutlineUpload, HiOutlineCheckCircle, HiOutlineExclamationCircle, HiOutlineChevronRight } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentEvidence, setRecentEvidence] = useState([]);
  const [chainStatus, setChainStatus] = useState(null);
  const [serverHealth, setServerHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, evidenceRes, chainRes, healthRes] = await Promise.allSettled([
        blockchainAPI.getStats(),
        evidenceAPI.getList({ page: 1, limit: 5 }),
        blockchainAPI.verify(),
        healthAPI.check(),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.stats);
      if (evidenceRes.status === 'fulfilled') setRecentEvidence(evidenceRes.value.data.evidence || []);
      if (chainRes.status === 'fulfilled') setChainStatus(chainRes.value.data);
      if (healthRes.status === 'fulfilled') setServerHealth(healthRes.value.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div>
      <div className="page-header">
        <h1>{greeting()}, {user?.firstName || 'Investigator'}</h1>
        <p>Digital Forensic Evidence Management — System Overview</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid stagger">
        <StatsCard
          icon={<HiOutlineCollection />}
          iconColor="cyan"
          label="Total Evidence"
          value={recentEvidence.length > 0 ? '—' : '0'}
          subtext="Tracked records"
        />
        <StatsCard
          icon={<HiOutlineCube />}
          iconColor="blue"
          label="Blockchain Blocks"
          value={stats?.totalBlocks ?? '—'}
          subtext={stats?.lastBlockNumber >= 0 ? `Latest: Block #${stats.lastBlockNumber}` : 'No blocks yet'}
        />
        <StatsCard
          icon={<HiOutlineShieldCheck />}
          iconColor={chainStatus?.valid ? 'green' : 'orange'}
          label="Chain Integrity"
          value={chainStatus?.valid ? 'Verified' : chainStatus ? 'Warning' : '—'}
          subtext={chainStatus?.message || 'Run verification'}
        />
        <StatsCard
          icon={<HiOutlineCheckCircle />}
          iconColor={serverHealth ? 'green' : 'orange'}
          label="Server Status"
          value={serverHealth ? 'Online' : 'Checking...'}
          subtext={serverHealth?.environment || '—'}
        />
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link to="/upload" className="btn btn-primary" id="quick-upload-btn">
          <HiOutlineUpload /> Upload Evidence
        </Link>
        <Link to="/blockchain" className="btn btn-secondary" id="quick-blockchain-btn">
          <HiOutlineCube /> Verify Blockchain
        </Link>
        <Link to="/evidence" className="btn btn-secondary" id="quick-evidence-btn">
          <HiOutlineCollection /> View All Evidence
        </Link>
      </div>

      {/* Recent Evidence */}
      <div className="glass-card" style={{ animation: 'fadeInUp 0.6s ease' }}>
        <div className="section-header">
          <h2>Recent Evidence</h2>
          <Link to="/evidence" className="btn btn-ghost btn-sm">
            View All <HiOutlineChevronRight />
          </Link>
        </div>

        {recentEvidence.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📂</div>
            <div className="empty-state__title">No Evidence Yet</div>
            <div className="empty-state__text">Upload your first piece of digital forensic evidence to get started.</div>
            <Link to="/upload" className="btn btn-primary">
              <HiOutlineUpload /> Upload Evidence
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table" id="recent-evidence-table">
              <thead>
                <tr>
                  <th>Evidence ID</th>
                  <th>Title</th>
                  <th>Case ID</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recentEvidence.map((ev) => (
                  <tr key={ev.evidenceId}>
                    <td>
                      <span className="hash">{ev.evidenceId.slice(0, 16)}...</span>
                    </td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{ev.title}</td>
                    <td>{ev.caseId}</td>
                    <td><span className="badge badge--type">{ev.type}</span></td>
                    <td><EvidenceBadge status={ev.verificationStatus} /></td>
                    <td style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>
                      {new Date(ev.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <Link to={`/evidence/${ev.evidenceId}`} className="btn btn-ghost btn-sm">
                        View <HiOutlineChevronRight />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
