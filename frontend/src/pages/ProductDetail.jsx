import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProduct } from '../features/products/productSlice';
import { addToCart }    from '../features/cart/cartSlice';
import { toggleWishlist } from '../features/auth/authSlice';
import Rating  from '../components/common/Rating';
import Loader  from '../components/common/Loader';
import { toast } from 'react-toastify';
import { FiShoppingCart, FiHeart, FiStar, FiChevronLeft, FiShare2 } from 'react-icons/fi';
import api from '../api/axiosInstance';

export default function ProductDetail() {
  const { id }     = useParams();
  const dispatch   = useDispatch();
  const { current: product, loading } = useSelector((s) => s.products);
  const { user, profile } = useSelector((s) => s.auth);

  const [selectedSize,  setSelectedSize]  = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty]                     = useState(1);
  const [activeImg, setActiveImg]         = useState(0);
  const [reviews, setReviews]             = useState([]);
  const [reviewForm, setReviewForm]       = useState({ rating: 5, title: '', comment: '' });
  const [submitting, setSubmitting]       = useState(false);

  const isWishlisted = profile?.wishlist?.some(
    (w) => (w._id || w) === product?._id
  );

  useEffect(() => {
    dispatch(fetchProduct(id));
  }, [id, dispatch]);

  useEffect(() => {
    if (product?._id) {
      api.get(`/products/${product._id}/reviews`)
        .then(({ data }) => setReviews(data))
        .catch(() => {});
    }
  }, [product?._id]);

  const handleAddToCart = () => {
    if (!user) { toast.info('Please login to add to cart'); return; }
    if (product.sizes?.length && !selectedSize) { toast.warn('Please select a size'); return; }
    dispatch(addToCart({ productId: product._id, quantity: qty, size: selectedSize, color: selectedColor }))
      .unwrap()
      .then(() => toast.success(`${product.name} added to cart!`))
      .catch((err) => toast.error(err));
  };

  const handleWishlist = () => {
    if (!user) { toast.info('Please login to use wishlist'); return; }
    dispatch(toggleWishlist(product._id))
      .unwrap()
      .then((data) => toast.success(data.message));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.info('Please login to write a review'); return; }
    if (!reviewForm.comment.trim()) { toast.warn('Please write a comment'); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, reviewForm);
      setReviews((prev) => {
        const idx = prev.findIndex((r) => r.user._id === user._id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = data;
          return updated;
        }
        return [data, ...prev];
      });
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !product) return <Loader />;

  const price        = product.discountPrice && product.discountPrice < product.price ? product.discountPrice : product.price;
  const originalPrice = product.discountPrice && product.discountPrice < product.price ? product.price : null;
  const discountPct   = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const images        = product.images?.length > 0
    ? product.images
    : [{ url: `https://placehold.co/600x600/f3f4f6/6c63ff?text=${encodeURIComponent(product.name.slice(0, 12))}` }];

  return (
    <div className="container page-layout">
      {/* Breadcrumb */}
      <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
        <FiChevronLeft size={15} /> Back to Products
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start' }}>
        {/* Images */}
        <div>
          <div style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', background: 'var(--bg-card)', border: '1px solid var(--border)', marginBottom: '1rem', aspectRatio: '1' }}>
            <img
              src={images[activeImg]?.url}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  style={{
                    width: 70, height: 70, borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: `2px solid ${i === activeImg ? 'var(--primary)' : 'var(--border)'}`, cursor: 'pointer', padding: 0
                  }}
                >
                  <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className="badge badge-primary">{product.category}</span>
            {product.stock === 0 && <span className="badge badge-error">Out of Stock</span>}
            {product.isFeatured && <span className="badge badge-warning">⭐ Featured</span>}
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.3rem' }}>{product.brand}</p>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.3, marginBottom: '0.75rem' }}>{product.name}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <Rating value={product.ratings} count={product.numReviews} size={16} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {product.numReviews} review{product.numReviews !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Price */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary-light)' }}>
                ₹{price.toLocaleString('en-IN')}
              </span>
              {originalPrice && (
                <>
                  <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                    ₹{originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="badge badge-error">{discountPct}% OFF</span>
                </>
              )}
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>Inclusive of all taxes</p>
          </div>

          {/* Description */}
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            {product.description}
          </p>

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.6rem', color: 'var(--text-secondary)' }}>
                SIZE: {selectedSize && <span style={{ color: 'var(--text-primary)' }}>{selectedSize}</span>}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    style={{
                      padding: '0.4rem 0.9rem', borderRadius: 'var(--radius-sm)', border: `1px solid ${selectedSize === s ? 'var(--primary)' : 'var(--border)'}`,
                      background: selectedSize === s ? 'var(--primary)' : 'var(--bg-surface)', color: selectedSize === s ? '#fff' : 'var(--text-secondary)',
                      fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'var(--transition)'
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.6rem', color: 'var(--text-secondary)' }}>
                COLOR: {selectedColor && <span style={{ color: 'var(--text-primary)' }}>{selectedColor}</span>}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    style={{
                      padding: '0.4rem 0.9rem', borderRadius: 'var(--radius-sm)', border: `1px solid ${selectedColor === c ? 'var(--primary)' : 'var(--border)'}`,
                      background: selectedColor === c ? 'rgba(108,99,255,0.1)' : 'var(--bg-surface)', color: selectedColor === c ? 'var(--primary)' : 'var(--text-secondary)',
                      fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'var(--transition)'
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Qty + Add to Cart */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
            <div className="qty-control">
              <button className="qty-btn" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span className="qty-value">{qty}</span>
              <button className="qty-btn" onClick={() => setQty((q) => Math.min(product.stock, q + 1))}>+</button>
            </div>
            <button
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              disabled={product.stock === 0}
              onClick={handleAddToCart}
            >
              <FiShoppingCart size={18} />
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <button
            className={`btn btn-secondary btn-full ${isWishlisted ? '' : ''}`}
            onClick={handleWishlist}
            style={{ color: isWishlisted ? 'var(--secondary)' : 'var(--text-primary)', borderColor: isWishlisted ? 'var(--secondary)' : 'var(--border)' }}
          >
            <FiHeart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
            {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
          </button>

          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <span>📦 {product.stock} in stock</span>
            {product.weight && <span>⚖️ {product.weight}g</span>}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div style={{ marginTop: '4rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>
          Customer Reviews ({reviews.length})
        </h2>

        {/* Write Review Form */}
        {user && (
          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>Write a Review</h3>
            <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Rating</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[1,2,3,4,5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: star <= reviewForm.rating ? '#facc15' : 'var(--border-light)' }}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Title (optional)</label>
                <input
                  className="form-input"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Summarize your experience"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Comment *</label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  placeholder="Share your experience with this product"
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: 'fit-content' }}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <FiStar size={32} style={{ marginBottom: '0.75rem', opacity: 0.4 }} />
            <p>No reviews yet. Be the first to review this product!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reviews.map((review) => (
              <div key={review._id} className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>
                      {review.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{review.user?.name}</p>
                      <Rating value={review.rating} size={12} />
                    </div>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                {review.title && <p style={{ fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.95rem' }}>{review.title}</p>}
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
