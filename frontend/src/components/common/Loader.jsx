export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="loader-page">
      <div className="spinner" />
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{text}</p>
    </div>
  );
}
