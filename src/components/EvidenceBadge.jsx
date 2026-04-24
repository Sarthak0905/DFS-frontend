export default function EvidenceBadge({ status }) {
  const statusMap = {
    verified: { className: 'badge--verified', label: 'Verified' },
    unverified: { className: 'badge--unverified', label: 'Unverified' },
    compromised: { className: 'badge--compromised', label: 'Compromised' },
  };

  const config = statusMap[status] || statusMap.unverified;

  return (
    <span className={`badge ${config.className}`}>
      <span className="badge-dot"></span>
      {config.label}
    </span>
  );
}
