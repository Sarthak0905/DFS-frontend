import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { evidenceAPI } from '../api/axios';
import EvidenceBadge from '../components/EvidenceBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { HiOutlineSearch, HiOutlineChevronRight, HiOutlineChevronLeft } from 'react-icons/hi';
import toast from 'react-hot-toast';

const EVIDENCE_TYPES = ['image', 'document', 'video', 'audio', 'network_log', 'system_log', 'other'];

export default function EvidenceList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [evidence, setEvidence] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalRecords: 0 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    caseId: searchParams.get('caseId') || '',
    type: searchParams.get('type') || '',
    page: parseInt(searchParams.get('page') || '1'),
  });

  useEffect(() => {
    loadEvidence();
  }, [filters.page]);

  const loadEvidence = async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 10 };
      if (filters.caseId) params.caseId = filters.caseId;
      if (filters.type) params.type = filters.type;

      const res = await evidenceAPI.getList(params);
      setEvidence(res.data.evidence || []);
      setPagination(res.data.pagination || { currentPage: 1, totalPages: 1, totalRecords: 0 });
    } catch (err) {
      toast.error('Failed to load evidence');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    setFilters({ ...filters, page: 1 });
    loadEvidence();
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setFilters({ ...filters, page: newPage });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Evidence Records</h1>
        <p>Browse and manage digital forensic evidence — {pagination.totalRecords} total records</p>
      </div>

      {/* Filters */}
      <form className="filter-bar" onSubmit={handleFilter} id="evidence-filter-form">
        <div className="form-group">
          <label className="form-label">Case ID</label>
          <input
            type="text"
            className="form-input"
            placeholder="Search by Case ID..."
            value={filters.caseId}
            onChange={(e) => setFilters({ ...filters, caseId: e.target.value })}
            id="filter-case-id"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Evidence Type</label>
          <select
            className="form-select"
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            id="filter-type"
          >
            <option value="">All Types</option>
            {EVIDENCE_TYPES.map((t) => (
              <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-secondary" id="filter-apply-btn">
          <HiOutlineSearch /> Filter
        </button>
      </form>

      {/* Evidence Table */}
      {loading ? (
        <LoadingSpinner message="Loading evidence..." />
      ) : evidence.length === 0 ? (
        <div className="glass-card">
          <div className="empty-state">
            <div className="empty-state__icon">🔍</div>
            <div className="empty-state__title">No Evidence Found</div>
            <div className="empty-state__text">
              {filters.caseId || filters.type
                ? 'No records match your filters. Try adjusting your search criteria.'
                : 'No evidence records yet. Upload your first evidence to get started.'}
            </div>
            <Link to="/upload" className="btn btn-primary">Upload Evidence</Link>
          </div>
        </div>
      ) : (
        <div className="glass-card glass-card--static" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-container">
            <table className="data-table" id="evidence-table">
              <thead>
                <tr>
                  <th>Evidence ID</th>
                  <th>Title</th>
                  <th>Case ID</th>
                  <th>Type</th>
                  <th>Encryption</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {evidence.map((ev, idx) => (
                  <tr key={ev.evidenceId} style={{ animationDelay: `${idx * 0.05}s` }}>
                    <td>
                      <span className="hash" title={ev.evidenceId}>
                        {ev.evidenceId.slice(0, 14)}...
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {ev.title}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-xs)' }}>
                      {ev.caseId}
                    </td>
                    <td>
                      <span className="badge badge--type">{ev.type}</span>
                    </td>
                    <td style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>
                      {ev.encryptionMethod || 'AES-256-GCM'}
                    </td>
                    <td><EvidenceBadge status={ev.verificationStatus} /></td>
                    <td style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>
                      {new Date(ev.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <Link to={`/evidence/${ev.evidenceId}`} className="btn btn-ghost btn-sm" id={`view-evidence-${idx}`}>
                        View <HiOutlineChevronRight />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="pagination__btn"
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage <= 1}
              >
                <HiOutlineChevronLeft />
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  className={`pagination__btn ${page === pagination.currentPage ? 'pagination__btn--active' : ''}`}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}
              <button
                className="pagination__btn"
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage >= pagination.totalPages}
              >
                <HiOutlineChevronRight />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
