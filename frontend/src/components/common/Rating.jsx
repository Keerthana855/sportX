import { FiStar } from 'react-icons/fi';

export default function Rating({ value = 0, count, size = 14 }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
      {stars.map((star) => (
        <FiStar
          key={star}
          size={size}
          fill={star <= Math.round(value) ? '#facc15' : 'none'}
          color={star <= Math.round(value) ? '#facc15' : 'var(--border-light)'}
        />
      ))}
      {count !== undefined && (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '4px' }}>
          ({count})
        </span>
      )}
    </div>
  );
}
