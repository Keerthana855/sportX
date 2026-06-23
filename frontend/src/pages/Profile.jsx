import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updateProfile } from '../features/auth/authSlice';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiPhone, FiSave, FiHeart } from 'react-icons/fi';
import Loader from '../components/common/Loader';

export default function Profile() {
  const dispatch = useDispatch();
  const { user, profile, loading } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setForm({ name: profile.name, email: profile.email, phone: profile.phone || '', password: '', confirmPassword: '' });
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    const data = { name: form.name, email: form.email, phone: form.phone };
    if (form.password) data.password = form.password;
    const result = await dispatch(updateProfile(data));
    if (result.meta.requestStatus === 'fulfilled') toast.success('Profile updated!');
    else toast.error(result.payload || 'Update failed');
  };

  if (loading || !profile) return <Loader />;

  return (
    <div className="container page-layout">
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem' }}>
        My <span className="text-gradient">Profile</span>
      </h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '0' }}>
        {[
          { id: 'profile',  label: '👤 Profile' },
          { id: 'wishlist', label: '❤️ Wishlist' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.6rem 1.25rem', background: 'none', border: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.9rem', borderBottom: `2px solid ${activeTab === tab.id ? 'var(--primary)' : 'transparent'}`,
              color: activeTab === tab.id ? 'var(--primary-light)' : 'var(--text-secondary)', transition: 'var(--transition)', marginBottom: '-1px'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '2rem', alignItems: 'start' }}>
          {/* Avatar Card */}
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            <div style={{
              width: 90, height: 90, borderRadius: '50%', background: 'linear-gradient(135deg,var(--primary),var(--secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem', fontWeight: 800, color: '#fff', margin: '0 auto 1rem'
            }}>
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <h3 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{profile.name}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{profile.email}</p>
            <span className={`badge ${profile.role === 'admin' ? 'badge-warning' : 'badge-primary'}`}>
              {profile.role}
            </span>
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', textAlign: 'left' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>MEMBER SINCE</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                {new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>

          {/* Edit Form */}
          <div className="card" style={{ padding: '2rem' }}>
            <h2 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>Edit Profile</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <FiUser size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input className="form-input" style={{ paddingLeft: '2.5rem' }} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <div style={{ position: 'relative' }}>
                    <FiMail size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="email" className="form-input" style={{ paddingLeft: '2.5rem' }} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <div style={{ position: 'relative' }}>
                    <FiPhone size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input className="form-input" style={{ paddingLeft: '2.5rem' }} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input type="password" className="form-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Leave blank to keep current" />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input type="password" className="form-input" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat new password" />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', marginTop: '0.5rem' }} disabled={loading}>
                <FiSave size={16} /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Wishlist Tab */}
      {activeTab === 'wishlist' && (
        <div>
          {profile.wishlist?.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
              <FiHeart size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
              <p style={{ marginBottom: '1rem' }}>Your wishlist is empty</p>
              <Link to="/products" className="btn btn-primary">Browse Products</Link>
            </div>
          ) : (
            <div className="product-grid">
              {profile.wishlist.map((item) => (
                <Link
                  key={item._id}
                  to={`/products/${item.slug || item._id}`}
                  className="card"
                  style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}
                >
                  <img
                    src={item.images?.[0]?.url || `https://placehold.co/60x60/f3f4f6/6c63ff?text=P`}
                    alt={item.name}
                    style={{ width: 60, height: 60, borderRadius: 8, objectFit: 'cover', background: 'var(--bg-surface)' }}
                  />
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{item.name}</p>
                    <p style={{ color: 'var(--primary-light)', fontWeight: 700 }}>₹{(item.discountPrice || item.price)?.toLocaleString('en-IN')}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
