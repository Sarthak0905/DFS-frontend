export default function StatsCard({ icon, iconColor = 'cyan', label, value, subtext }) {
  return (
    <div className="stat-card animate-fade-in-up">
      <div className={`stat-card__icon stat-card__icon--${iconColor}`}>
        {icon}
      </div>
      <div className="stat-card__content">
        <div className="stat-card__label">{label}</div>
        <div className="stat-card__value">{value}</div>
        {subtext && <div className="stat-card__sub">{subtext}</div>}
      </div>
    </div>
  );
}
