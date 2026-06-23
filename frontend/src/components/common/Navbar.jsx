import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiShoppingCart, FiUser, FiSearch, FiMenu, FiX,
  FiLogOut, FiPackage, FiSettings, FiGrid
} from 'react-icons/fi';
import { logout } from '../../features/auth/authSlice';
import { fetchCart, selectCartCount } from '../../features/cart/cartSlice';
import { toast } from 'react-toastify';

export default function Navbar() {
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { user }   = useSelector((s) => s.auth);
  const cartCount  = useSelector(selectCartCount);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen]     = useState(false);
  const [searchVal, setSearchVal]       = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [user, dispatch]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/');
    setDropdownOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal('');
    }
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="nav-logo">⚡ SportX</Link>

        {/* Nav Links */}
        <div className="nav-links">
          <NavLink to="/"        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Home</NavLink>
          <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Shop</NavLink>
        </div>

        {/* Search */}
        <form className="search-bar" onSubmit={handleSearch} style={{ flex: 1, maxWidth: '340px' }}>
          <FiSearch size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            className="search-input"
            placeholder="Search products..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
        </form>

        {/* Actions */}
        <div className="nav-actions">
          {/* Cart */}
          <Link to={user ? '/cart' : '/login'} className="nav-icon-btn">
            <FiShoppingCart size={18} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </Link>

          {/* User Dropdown */}
          {user ? (
            <div className="nav-dropdown" ref={dropdownRef}>
              <button
                className="nav-icon-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', width: 'auto', padding: '0.4rem 0.75rem' }}
              >
                <FiUser size={18} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name.split(' ')[0]}
                </span>
              </button>

              {dropdownOpen && (
                <div className="nav-dropdown-menu">
                  <div style={{ padding: '0.5rem 0.8rem 0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {user.email}
                  </div>
                  <div className="dropdown-divider" />

                  {user.role === 'admin' && (
                    <>
                      <Link to="/admin" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                        <FiGrid size={15} /> Dashboard
                      </Link>
                      <div className="dropdown-divider" />
                    </>
                  )}

                  <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <FiSettings size={15} /> Profile
                  </Link>
                  <Link to="/orders" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <FiPackage size={15} /> My Orders
                  </Link>

                  <div className="dropdown-divider" />
                  <button className="dropdown-item" onClick={handleLogout} style={{ color: 'var(--error)' }}>
                    <FiLogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
