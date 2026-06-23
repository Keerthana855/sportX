import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/Sidebar';
import StatCard from '../../components/admin/StatCard';
import Loader from '../../components/common/Loader';
import { FiUsers, FiShoppingBag, FiPackage, FiDollarSign, FiTrendingUp, FiAlertTriangle } from 'react-icons/fi';
import { useState } from 'react';
import api from '../../api/axiosInstance';

const STATUS_COLORS = {
  Pending:    '#facc15',
  Processing: '#60a5fa',
  Shipped:    '#a78bfa',
  Delivered:  '#4ade80',
  Cancelled:  '#f87171'
};

export default function Dashboard() {
  const { user } = useSelector((s) => s.auth);
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content"><Loader /></div>
    </div>
  );

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Dashboard</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Welcome back, {user?.name.split(' ')[0]}! 👋
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/admin/products" className="btn btn-primary btn-sm">+ Add Product</Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
          <StatCard
            icon={<FiDollarSign size={22} />}
            label="Total Revenue"
            value={`₹${stats?.totalRevenue?.toLocaleString('en-IN') || 0}`}
            color="#10b981"
          />
          <StatCard
            icon={<FiPackage size={22} />}
            label="Total Orders"
            value={stats?.totalOrders || 0}
            color="#60a5fa"
          />
          <StatCard
            icon={<FiUsers size={22} />}
            label="Customers"
            value={stats?.totalUsers || 0}
            color="#4ade80"
          />
          <StatCard
            icon={<FiShoppingBag size={22} />}
            label="Products"
            value={stats?.totalProducts || 0}
            color="#f472b6"
          />
          <StatCard
            icon={<FiAlertTriangle size={22} />}
            label="Pending Orders"
            value={stats?.pendingOrders || 0}
            color="#facc15"
          />
        </div>

        {/* Recent Orders */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <div className="section-header" style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Orders</h2>
            <Link to="/admin/orders" style={{ fontSize: '0.85rem', color: 'var(--primary-light)', fontWeight: 600 }}>
              View All →
            </Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentOrders?.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--primary-light)' }}>
                        {order._id.slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div>
                        <p style={{ fontWeight: 600 }}>{order.user?.name}</p>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{order.user?.email}</p>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>₹{order.totalPrice?.toLocaleString('en-IN')}</td>
                    <td>
                      <span className="badge" style={{
                        background: `${STATUS_COLORS[order.orderStatus]}20`,
                        color: STATUS_COLORS[order.orderStatus]
                      }}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Links */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          {[
            { to: '/admin/products', icon: '📦', label: 'Manage Products', color: '#10b981' },
            { to: '/admin/orders',   icon: '🛍️', label: 'Manage Orders',   color: '#60a5fa' },
            { to: '/admin/users',    icon: '👥', label: 'Manage Users',    color: '#4ade80' },
          ].map((link) => (
            <Link key={link.to} to={link.to} className="card" style={{ padding: '1.5rem', textAlign: 'center', textDecoration: 'none' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{link.icon}</div>
              <div style={{ fontWeight: 700, color: link.color }}>{link.label}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
