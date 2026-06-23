import { NavLink } from 'react-router-dom';
import {
  FiGrid, FiPackage, FiUsers, FiShoppingBag,
  FiBarChart2, FiSettings, FiAlertTriangle
} from 'react-icons/fi';

const navItems = [
  { label: 'Dashboard',   icon: FiGrid,         to: '/admin' },
  { label: 'Products',    icon: FiShoppingBag,  to: '/admin/products' },
  { label: 'Orders',      icon: FiPackage,      to: '/admin/orders' },
  { label: 'Users',       icon: FiUsers,        to: '/admin/users' },
];

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div style={{ marginBottom: '1.5rem', padding: '0 0.75rem' }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-light)' }}>
          ⚡ SportX Admin
        </div>
      </div>

      <div className="sidebar-section-title">Main Menu</div>
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/admin'}
          className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
        >
          <item.icon size={17} />
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}
