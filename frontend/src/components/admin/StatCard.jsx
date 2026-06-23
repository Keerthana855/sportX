export default function StatCard({ icon, label, value, color = '#10b981', trend }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: `${color}20`, color }}>
        {icon}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {trend && (
        <div style={{ fontSize: '0.78rem', color: trend > 0 ? 'var(--success)' : 'var(--error)', marginTop: '0.4rem', fontWeight: 600 }}>
          {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last month
        </div>
      )}
    </div>
  );
}
