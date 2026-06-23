import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyOrders, cancelOrder } from '../features/orders/orderSlice';
import Loader from '../components/common/Loader';
import { toast } from 'react-toastify';
import { FiPackage, FiXCircle, FiEye } from 'react-icons/fi';

const STATUS_COLORS = {
  Pending:    'badge-warning',
  Processing: 'badge-info',
  Shipped:    'badge-primary',
  Delivered:  'badge-success',
  Cancelled:  'badge-error'
};

export default function OrderHistory() {
  const dispatch = useDispatch();
  const { myOrders, loading } = useSelector((s) => s.orders);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    const result = await dispatch(cancelOrder(id));
    if (result.meta.requestStatus === 'fulfilled') toast.success('Order cancelled');
    else toast.error(result.payload || 'Failed to cancel');
  };

  if (loading) return <Loader />;

  return (
    <div className="container page-layout">
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem' }}>
        My <span className="text-gradient">Orders</span>
      </h1>

      {myOrders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
          <FiPackage size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h2 style={{ marginBottom: '0.75rem' }}>No orders yet</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            You haven't placed any orders.
          </p>
          <Link to="/products" className="btn btn-primary btn-lg">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {myOrders.map((order) => (
            <div key={order._id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>ORDER ID</p>
                  <p style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--primary-light)' }}>{order._id}</p>
                </div>
                <span className={`badge ${STATUS_COLORS[order.orderStatus] || 'badge-primary'}`}>
                  {order.orderStatus}
                </span>
              </div>

              {/* Items preview */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {order.orderItems?.slice(0, 4).map((item, i) => (
                  <img
                    key={i}
                    src={item.image || `https://placehold.co/56x56/f3f4f6/6c63ff?text=P`}
                    alt={item.name}
                    style={{ width: 52, height: 52, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border)', background: 'var(--bg-surface)' }}
                    title={item.name}
                  />
                ))}
                {order.orderItems?.length > 4 && (
                  <div style={{ width: 52, height: 52, borderRadius: 8, background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                    +{order.orderItems.length - 4}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '2rem', fontSize: '0.85rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Total: </span>
                    <span style={{ fontWeight: 700, color: 'var(--primary-light)' }}>₹{order.totalPrice?.toLocaleString('en-IN')}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Date: </span>
                    <span>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Payment: </span>
                    <span>{order.isPaid ? '✅ Paid' : order.paymentMethod === 'cod' ? '💵 COD' : '⏳ Pending'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['Pending', 'Processing'].includes(order.orderStatus) && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(order._id)}
                    >
                      <FiXCircle size={14} /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
