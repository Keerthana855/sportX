import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCartTotal } from '../../features/cart/cartSlice';
import { FiShoppingBag, FiLock } from 'react-icons/fi';

export default function CartSummary({ disabled }) {
  const navigate    = useNavigate();
  const subtotal    = useSelector(selectCartTotal);
  const shippingFee = subtotal >= 999 ? 0 : 99;
  const tax         = Math.round(subtotal * 0.18);
  const total       = subtotal + shippingFee + tax;

  return (
    <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '90px' }}>
      <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', fontSize: '1.1rem' }}>Order Summary</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
          <span>₹{subtotal.toLocaleString('en-IN')}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
          <span style={{ color: shippingFee === 0 ? 'var(--success)' : 'inherit' }}>
            {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Tax (18% GST)</span>
          <span>₹{tax.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {shippingFee > 0 && (
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.75rem', padding: '0.5rem', background: 'var(--bg-surface)', borderRadius: '6px' }}>
          🎁 Add ₹{(999 - subtotal).toLocaleString('en-IN')} more for free shipping!
        </p>
      )}

      <div className="divider" />

      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem' }}>
        <span>Total</span>
        <span style={{ color: 'var(--primary-light)' }}>₹{total.toLocaleString('en-IN')}</span>
      </div>

      <button
        className="btn btn-primary btn-full btn-lg"
        style={{ marginTop: '1.25rem' }}
        disabled={disabled || subtotal === 0}
        onClick={() => navigate('/checkout')}
      >
        <FiLock size={16} />
        Proceed to Checkout
      </button>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <FiShoppingBag size={12} />
        Secure & encrypted checkout
      </div>
    </div>
  );
}
