import { useEffect } from 'react';
import { Link }      from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, clearCart, selectCartTotal } from '../features/cart/cartSlice';
import CartItem    from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import Loader      from '../components/common/Loader';
import { toast }   from 'react-toastify';
import { FiShoppingCart, FiTrash2 } from 'react-icons/fi';

export default function Cart() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleClearCart = () => {
    dispatch(clearCart())
      .unwrap()
      .then(() => toast.info('Cart cleared'));
  };

  if (loading) return <Loader />;

  return (
    <div className="container page-layout">
      <div className="section-header">
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
            Shopping <span className="text-gradient">Cart</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {items.length} item{items.length !== 1 ? 's' : ''} in your cart
          </p>
        </div>
        {items.length > 0 && (
          <button className="btn btn-danger btn-sm" onClick={handleClearCart}>
            <FiTrash2 size={14} /> Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛒</div>
          <h2 style={{ marginBottom: '0.75rem' }}>Your cart is empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Looks like you haven't added any items yet.
          </p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="checkout-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {items.map((item) => (
              <CartItem key={item._id} item={item} />
            ))}
          </div>
          <CartSummary />
        </div>
      )}
    </div>
  );
}
