import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiFacebook, FiYoutube, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const footerLinks = {
  Shop: [
    { label: 'Football',   to: '/products?category=Football' },
    { label: 'Cricket',    to: '/products?category=Cricket' },
    { label: 'Running',    to: '/products?category=Running' },
    { label: 'Basketball', to: '/products?category=Basketball' },
    { label: 'Gym',        to: '/products?category=Gym' },
  ],
  Account: [
    { label: 'Login',     to: '/login' },
    { label: 'Register',  to: '/register' },
    { label: 'My Orders', to: '/orders' },
    { label: 'Profile',   to: '/profile' },
    { label: 'Wishlist',  to: '/profile' },
  ],
  Support: [
    { label: 'FAQ',            to: '#' },
    { label: 'Shipping Policy',to: '#' },
    { label: 'Returns',        to: '#' },
    { label: 'Track Order',    to: '#' },
    { label: 'Contact Us',     to: '#' },
  ],
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, background: 'linear-gradient(135deg,#10b981,#0f766e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.75rem' }}>
              ⚡ SportX
            </div>
            <p className="footer-brand-desc">
              Your ultimate destination for premium sports equipment and apparel. Gear up and play harder.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              {[FiInstagram, FiTwitter, FiFacebook, FiYoutube].map((Icon, i) => (
                <a key={i} href="#" style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'var(--bg-surface)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--text-secondary)', transition: 'var(--transition)'
                }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; }}
                onMouseOut={(e)  => { e.currentTarget.style.borderColor = 'var(--border)';  e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="footer-heading">{title}</h4>
              <ul className="footer-links">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="footer-link">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SportX. All rights reserved.</span>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <FiMail size={13} /> support@sportx.com
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <FiPhone size={13} /> +91 98765 43210
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
