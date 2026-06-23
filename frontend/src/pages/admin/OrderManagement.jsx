import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllOrders, updateOrderStatus } from '../../features/orders/orderSlice';
import AdminSidebar from '../../components/admin/Sidebar';
import Loader from '../../components/common/Loader';
import { toast } from 'react-toastify';
import { FiEdit2, FiX } from 'react-icons/fi';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const STATUS_COLORS = {
  Pending:    { bg: 'rgba(250,204,21,0.1)',  color: '#facc15' },
  Processing: { bg: 'rgba(96,165,250,0.1)',  color: '#60a5fa' },
  Shipped:    { bg: 'rgba(167,139,250,0.1)', color: '#a78bfa' },
  Delivered:  { bg: 'rgba(74,222,128,0.1)',  color: '#4ade80' },
  Cancelled:  { bg: 'rgba(248,113,113,0.1)', color: '#f87171' },
};

export default function OrderManagement() {
  const dispatch = useDispatch();
  const { allOrders, loading, pages, total } = useSelector((s) => s.orders);
  const [page,         setPage]        = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [editing,      setEditing]      = useState(null);
  const [editForm,     setEditForm]     = useState({ orderStatus: '', trackingNumber: '' });
  const [submitting,   setSubmitting]   = useState(false);

  useEffect(() => {
    dispatch(fetchAllOrders({ page, limit: 15, status: statusFilter }));
  }, [dispatch, page, statusFilter]);

  const openEdit = (order) => {
    setEditing(order);
    setEditForm({ orderStatus: order.orderStatus, trackingNumber: order.trackingNumber || '' });
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await dispatch(updateOrderStatus({ id: editing._id, ...editForm }));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Order status updated!');
      setEditing(null);
    } else {
      toast.error(result.payload || 'Failed to update');
    }
    setSubmitting(false);
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div className="section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Order Management</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{total} orders total</p>
          </div>
          <select
            className="form-input"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {loading ? <Loader /> : (
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allOrders.map((order) => {
                    const sc = STATUS_COLORS[order.orderStatus] || {};
                    return (
                      <tr key={order._id}>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--primary-light)' }}>
                            {order._id.slice(-8).toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <div>
                            <p style={{ fontWeight: 600 }}>{order.user?.name}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.user?.email}</p>
                          </div>
                        </td>
                        <td>{order.orderItems?.length}</td>
                        <td style={{ fontWeight: 700 }}>₹{order.totalPrice?.toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`}>
                            {order.isPaid ? 'Paid' : order.paymentMethod === 'cod' ? 'COD' : 'Pending'}
                          </span>
                        </td>
                        <td>
                          <span className="badge" style={{ background: sc.bg, color: sc.color }}>
                            {order.orderStatus}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(order)} title="Update Status">
                            <FiEdit2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {pages > 1 && (
          <div className="pagination">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
          </div>
        )}

        {/* Edit Modal */}
        {editing && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div className="card" style={{ width: '100%', maxWidth: 440, padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontWeight: 700 }}>Update Order Status</h2>
                <button className="btn btn-icon" onClick={() => setEditing(null)}><FiX size={18} /></button>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Order: <span style={{ fontFamily: 'monospace', color: 'var(--primary-light)' }}>{editing._id.slice(-8).toUpperCase()}</span>
              </p>
              <form onSubmit={handleUpdateStatus} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Order Status</label>
                  <select className="form-input" value={editForm.orderStatus} onChange={(e) => setEditForm({ ...editForm, orderStatus: e.target.value })}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Tracking Number</label>
                  <input className="form-input" value={editForm.trackingNumber} onChange={(e) => setEditForm({ ...editForm, trackingNumber: e.target.value })} placeholder="AWB123456789" />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Update Status'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
