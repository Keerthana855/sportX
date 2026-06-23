import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiShoppingCart, FiHeart } from 'react-icons/fi';
import { addToCart } from '../../features/cart/cartSlice';
import { toggleWishlist } from '../../features/auth/authSlice';
import Rating from '../common/Rating';
import { toast } from 'react-toastify';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { user, profile } = useSelector((s) => s.auth);

  const isWishlisted = profile?.wishlist?.some(
    (id) => (id._id || id) === product._id
  );

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!user) { toast.info('Please login to add to cart'); return; }
    dispatch(addToCart({ productId: product._id, quantity: 1 }))
      .unwrap()
      .then(() => toast.success(`${product.name} added to cart!`))
      .catch((err) => toast.error(err));
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    if (!user) { toast.info('Please login to use wishlist'); return; }
    dispatch(toggleWishlist(product._id))
      .unwrap()
      .then((data) => toast.success(data.message))
      .catch((err) => toast.error(err));
  };

  const price        = product.discountPrice && product.discountPrice < product.price
    ? product.discountPrice : product.price;
  const originalPrice = product.discountPrice && product.discountPrice < product.price
    ? product.price : null;
  const discountPct   = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  return (
    <Link to={`/products/${product.slug || product._id}`} className="product-card">
      <div className="product-card-image">
        <img
          src={product.images?.[0]?.url || `https://placehold.co/400x400/f3f4f6/6c63ff?text=${encodeURIComponent(product.name.slice(0, 12))}`}
          alt={product.name}
          loading="lazy"
        />
        {discountPct > 0 && (
          <span className="discount-badge">{discountPct}% OFF</span>
        )}
        <button className={`wishlist-btn ${isWishlisted ? 'active' : ''}`} onClick={handleWishlist} title="Wishlist">
          <FiHeart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-card-body">
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
          {product.brand}
        </p>
        <h3 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '0.5rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.name}
        </h3>
        <Rating value={product.ratings} count={product.numReviews} size={13} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem' }}>
          <div>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              ₹{price.toLocaleString('en-IN')}
            </span>
            {originalPrice && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: '0.4rem' }}>
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            className="btn btn-primary btn-sm"
            title="Add to cart"
          >
            <FiShoppingCart size={15} />
          </button>
        </div>

        {product.stock === 0 && (
          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--error)', fontWeight: 600 }}>
            Out of Stock
          </div>
        )}
      </div>
    </Link>
  );
}
