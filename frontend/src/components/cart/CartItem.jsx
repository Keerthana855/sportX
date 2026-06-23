import { useDispatch } from 'react-redux';
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi';
import { updateCartItem, removeFromCart } from '../../features/cart/cartSlice';
import { toast } from 'react-toastify';

export default function CartItem({ item }) {
  const dispatch = useDispatch();

  const product  = item.product;
  const price    = product?.discountPrice || product?.price || 0;

  const handleQtyChange = (delta) => {
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      dispatch(removeFromCart(item._id));
    } else {
      dispatch(updateCartItem({ itemId: item._id, quantity: newQty }));
    }
  };

  const handleRemove = () => {
    dispatch(removeFromCart(item._id))
      .unwrap()
      .then(() => toast.info('Item removed from cart'));
  };

  return (
    <div className="cart-item">
      <img
        src={product?.images?.[0]?.url || `https://placehold.co/80x80/f3f4f6/6c63ff?text=${encodeURIComponent((product?.name || 'P').slice(0,2))}`}
        alt={product?.name}
        className="cart-item-image"
      />

      <div style={{ flex: 1 }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>{product?.brand}</p>
        <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{product?.name}</p>
        <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {item.size  && <span>Size: {item.size}</span>}
          {item.color && <span>Color: {item.color}</span>}
        </div>
      </div>

      {/* Qty Control */}
      <div className="qty-control">
        <button className="qty-btn" onClick={() => handleQtyChange(-1)}><FiMinus size={13} /></button>
        <span className="qty-value">{item.quantity}</span>
        <button className="qty-btn" onClick={() => handleQtyChange(1)}><FiPlus size={13} /></button>
      </div>

      {/* Price */}
      <div style={{ minWidth: '80px', textAlign: 'right' }}>
        <div style={{ fontWeight: 700, fontSize: '1rem' }}>
          ₹{(price * item.quantity).toLocaleString('en-IN')}
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          ₹{price.toLocaleString('en-IN')} each
        </div>
      </div>

      {/* Remove */}
      <button className="btn btn-icon" onClick={handleRemove} style={{ color: 'var(--error)' }} title="Remove">
        <FiTrash2 size={16} />
      </button>
    </div>
  );
}
