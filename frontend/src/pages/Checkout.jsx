import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCartTotal } from '../features/cart/cartSlice';
import { createOrder } from '../features/orders/orderSlice';
import { clearCart } from '../features/cart/cartSlice';
import { toast } from 'react-toastify';
import { FiMapPin, FiCreditCard, FiPackage, FiChevronRight } from 'react-icons/fi';

const STEPS = ['Shipping', 'Review', 'Payment'];

export default function Checkout() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { items } = useSelector((s) => s.cart);
  const { loading } = useSelector((s) => s.orders);
  const subtotal  = useSelector(selectCartTotal);
  const shipping  = subtotal >= 999 ? 0 : 99;
  const tax       = Math.round(subtotal * 0.18);
  const total     = subtotal + shipping + tax;

  const [step, setStep] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [address, setAddress] = useState({
    name: '', street: '', city: '', state: '',
    pincode: '', country: 'India', phone: ''
  });

  const handleAddressChange = (e) =>
    setAddress({ ...address, [e.target.name]: e.target.value });

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    const required = ['name', 'street', 'city', 'state', 'pincode', 'phone'];
    const missing = required.filter((f) => !address[f].trim());
    if (missing.length) {
      toast.warn(`Please fill: ${missing.join(', ')}`);
      return;
    }
    setStep(1);
  };

  const handlePlaceOrder = async () => {
    try {
      const orderItems = items.map((item) => ({
        product:  item.product._id,
        name:     item.product.name,
        image:    item.product.images?.[0]?.url || '',
        price:    item.product.discountPrice || item.product.price,
        quantity: item.quantity,
        size:     item.size,
        color:    item.color
      }));

      const result = await dispatch(createOrder({
        orderItems,
        shippingAddress: address,
        paymentMethod,
        itemsPrice:    subtotal,
        shippingPrice: shipping,
        taxPrice:      tax,
        totalPrice:    total
      })).unwrap();

      await dispatch(clearCart());
      navigate(`/order-success/${result._id}`);
    } catch (err) {
      toast.error(err || 'Failed to place order');
    }
  };

  return (
    <div className="container page-layout">
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem' }}>
        Checkout
      </h1>

      {/* Step Indicators */}
      <div className="checkout-steps" style={{ marginBottom: '2rem' }}>
        {STEPS.map((s, i) => (
          <div key={s} className={`step-indicator ${i === step ? 'active' : i < step ? 'done' : ''}`}>
            {i < step ? '✓ ' : `${i + 1}. `}{s}
          </div>
        ))}
      </div>

      <div className="checkout-layout">
        {/* Main Panel */}
        <div>
          {/* Step 0: Shipping */}
          {step === 0 && (
            <div className="card" style={{ padding: '2rem' }}>
              <h2 style={{ fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiMapPin /> Shipping Address
              </h2>
              <form onSubmit={handleAddressSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {[
                    { name: 'name',    label: 'Full Name',    placeholder: 'John Doe',         span: 2 },
                    { name: 'phone',   label: 'Phone',        placeholder: '+91 98765 43210',  span: 2 },
                    { name: 'street',  label: 'Street Address', placeholder: '123 MG Road',    span: 2 },
                    { name: 'city',    label: 'City',         placeholder: 'Mumbai',           span: 1 },
                    { name: 'state',   label: 'State',        placeholder: 'Maharashtra',      span: 1 },
                    { name: 'pincode', label: 'Pincode',      placeholder: '400001',           span: 1 },
                    { name: 'country', label: 'Country',      placeholder: 'India',            span: 1 },
                  ].map((field) => (
                    <div key={field.name} className="form-group" style={{ gridColumn: `span ${field.span}` }}>
                      <label className="form-label">{field.label}</label>
                      <input
                        className="form-input"
                        name={field.name}
                        value={address[field.name]}
                        onChange={handleAddressChange}
                        placeholder={field.placeholder}
                      />
                    </div>
                  ))}
                </div>
                <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: '1.5rem' }}>
                  Continue to Review <FiChevronRight size={18} />
                </button>
              </form>
            </div>
          )}

          {/* Step 1: Review Order */}
          {step === 1 && (
            <div>
              <div className="card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                <h2 style={{ fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FiPackage /> Order Review
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {items.map((item) => (
                    <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <img
                        src={item.product?.images?.[0]?.url || `https://placehold.co/56x56/f3f4f6/6c63ff?text=P`}
                        alt={item.product?.name}
                        style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover', background: 'var(--bg-surface)' }}
                      />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 600 }}>{item.product?.name}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Qty: {item.quantity}{item.size ? ` · Size: ${item.size}` : ''}{item.color ? ` · Color: ${item.color}` : ''}
                        </p>
                      </div>
                      <span style={{ fontWeight: 700 }}>
                        ₹{((item.product?.discountPrice || item.product?.price || 0) * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Address Summary */}
              <div className="card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>SHIPPING TO</p>
                <p style={{ fontWeight: 600 }}>{address.name}</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {address.street}, {address.city}, {address.state} - {address.pincode}
                </p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{address.phone}</p>
              </div>

              {/* Payment Method */}
              <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
                <h3 style={{ fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FiCreditCard /> Payment Method
                </h3>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  {[
                    { value: 'cod',    label: '💵 Cash on Delivery' },
                    { value: 'stripe', label: '💳 Credit / Debit Card' },
                  ].map((opt) => (
                    <label key={opt.value} style={{
                      flex: 1, padding: '0.9rem', borderRadius: 'var(--radius-md)', border: `1px solid ${paymentMethod === opt.value ? 'var(--primary)' : 'var(--border)'}`,
                      background: paymentMethod === opt.value ? 'rgba(108,99,255,0.08)' : 'var(--bg-surface)',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 500, fontSize: '0.9rem', transition: 'var(--transition)'
                    }}>
                      <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value} onChange={() => setPaymentMethod(opt.value)} style={{ accentColor: 'var(--primary)' }} />
                      {opt.label}
                    </label>
                  ))}
                </div>

                {paymentMethod === 'stripe' && (
                  <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    ℹ️ Stripe payment integration requires your Stripe API keys to be configured in the backend .env file.
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-secondary" onClick={() => setStep(0)}>← Back</button>
                <button
                  className="btn btn-primary btn-lg"
                  style={{ flex: 1 }}
                  onClick={handlePlaceOrder}
                  disabled={loading}
                >
                  {loading ? 'Placing Order...' : `Place Order — ₹${total.toLocaleString('en-IN')}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary (sticky sidebar) */}
        <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '90px' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Order Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Items ({items.length})</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
              <span style={{ color: shipping === 0 ? 'var(--success)' : 'inherit' }}>
                {shipping === 0 ? 'FREE' : `₹${shipping}`}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Tax (18%)</span>
              <span>₹{tax.toLocaleString('en-IN')}</span>
            </div>
            <div className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem' }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary-light)' }}>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
