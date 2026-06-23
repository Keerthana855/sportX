import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchFeaturedProducts } from '../features/products/productSlice';
import ProductGrid  from '../components/product/ProductGrid';
import HeroBanner   from '../components/common/HeroBanner';
import CategoryBar  from '../components/common/CategoryBar';
import Loader       from '../components/common/Loader';

export default function Home() {
  const dispatch = useDispatch();
  const { featured, loading } = useSelector((s) => s.products);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
  }, [dispatch]);

  return (
    <>
      <HeroBanner />
      <CategoryBar />

      <div className="container" style={{ padding: '3rem 1.5rem' }}>
        {/* Featured Products */}
        <div className="section-header">
          <div>
            <h2 className="section-title">Featured <span className="text-gradient">Products</span></h2>
            <p className="section-subtitle">Handpicked top picks for you</p>
          </div>
          <Link to="/products" className="btn btn-secondary btn-sm">View All →</Link>
        </div>

        {loading ? <Loader /> : <ProductGrid products={featured} />}

        {/* Why SportX */}
        <section style={{ marginTop: '5rem', textAlign: 'center' }}>
          <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
            Why Choose <span className="text-gradient">SportX?</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', maxWidth: '500px', margin: '0 auto 2.5rem' }}>
            We partner with the world's leading sports brands to bring you the best gear.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', maxWidth: '900px', margin: '0 auto' }}>
            {[
              { icon: '🚀', title: 'Fast Delivery',    desc: 'Free shipping on orders above ₹999' },
              { icon: '🔒', title: 'Secure Payments',  desc: 'SSL encrypted Stripe payments' },
              { icon: '♻️', title: 'Easy Returns',     desc: '30-day hassle-free returns' },
              { icon: '🏆', title: 'Premium Quality',  desc: '100% authentic branded products' },
            ].map((feature) => (
              <div key={feature.title} className="card" style={{ padding: '1.75rem 1.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>{feature.icon}</div>
                <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '1rem' }}>{feature.title}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section style={{
          marginTop: '5rem',
          background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(255,101,132,0.08))',
          border: '1px solid rgba(108,99,255,0.2)',
          borderRadius: 'var(--radius-xl)',
          padding: '3rem',
          textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Ready to <span className="text-gradient">Play Harder?</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Browse 500+ products from 50+ premium sports brands.
          </p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Shop All Products
          </Link>
        </section>
      </div>
    </>
  );
}
