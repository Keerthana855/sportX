import { Link } from 'react-router-dom';

export default function HeroBanner() {
  return (
    <section className="hero-section">
      <div className="hero-grid-bg" />
      <div className="hero-decoration" />

      <div className="container">
        <div className="hero-content fade-in">
          <div className="hero-badge">
            ⚡ New Season 2026 Collection
          </div>

          <h1 className="hero-title">
            Level Up Your <br />
            <span className="text-gradient">Sports Game</span>
          </h1>

          <p className="hero-desc">
            Discover premium sports equipment, apparel, and accessories for every athlete.
            From beginners to professionals — we've got you covered.
          </p>

          <div className="hero-cta">
            <Link to="/products" className="btn btn-primary btn-lg">
              Shop Now →
            </Link>
            <Link to="/products?category=Football" className="btn btn-secondary btn-lg">
              Explore Categories
            </Link>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '2rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Products', value: '500+' },
              { label: 'Brands',   value: '50+' },
              { label: 'Happy Customers', value: '10K+' },
            ].map((stat) => (
              <div key={stat.label}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-light)' }}>{stat.value}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
