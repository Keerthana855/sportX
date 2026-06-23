import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderById } from '../features/orders/orderSlice';
import Loader from '../components/common/Loader';
import { FiCheckCircle, FiPackage, FiHome, FiShoppingBag } from 'react-icons/fi';

export default function OrderSuccess() {
  const { id }     = useParams();
  const dispatch   = useDispatch();
  const { current: order, loading } = useSelector((s) => s.orders);

  useEffect(() => {
    if (id) dispatch(fetchOrderById(id));
  }, [id, dispatch]);

  if (loading || !order) return <Loader />;

  return (
    <div className="success-page">
      <div className="success-card fade-in">
        <div className="success-icon">
          <FiCheckCircle color="var(--success)" />
        </div>

        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Order Placed! 🎉
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
          Thank you for shopping with SportX
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Order ID: <span style={{ fontFamily: 'monospace', color: 'var(--primary-light)' }}>{order._id}</span>
        </p>

        <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Total Amount</span>
            <span style={{ fontWeight: 700, color: 'var(--primary-light)' }}>₹{order.totalPrice?.toLocaleString('en-IN')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Payment</span>
            <span style={{ fontWeight: 600 }}>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Status</span>
            <span className="badge badge-warning">{order.orderStatus}</span>
          </div>
        </div>

        {/* Ordered Items */}
        <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>ITEMS ORDERED</p>
          {order.orderItems?.slice(0, 3).map((item) => (
            <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <img
                src={item.image || `https://placehold.co/40x40/f3f4f6/6c63ff?text=P`}
                alt={item.name}
                style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }}
              />
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Qty: {item.quantity}</p>
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>₹{item.price?.toLocaleString('en-IN')}</span>
            </div>
          ))}
          {order.orderItems?.length > 3 && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              +{order.orderItems.length - 3} more item(s)
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexDirection: 'column' }}>
          <Link to="/orders" className="btn btn-primary btn-full">
            <FiPackage size={16} /> Track My Order
          </Link>
          <Link to="/" className="btn btn-secondary btn-full">
            <FiHome size={16} /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
