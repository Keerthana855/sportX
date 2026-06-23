import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, deleteProduct, createProduct, updateProduct } from '../../features/products/productSlice';
import AdminSidebar from '../../components/admin/Sidebar';
import Loader from '../../components/common/Loader';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';

const CATEGORIES = ['Football','Cricket','Basketball','Running','Gym','Swimming','Cycling','Tennis','Apparel','Footwear','Accessories'];
const EMPTY_FORM = {
  name: '', description: '', price: '', discountPrice: '', category: 'Football',
  brand: '', stock: '', sizes: '', colors: '', isFeatured: false, images: ''
};

export default function ProductManagement() {
  const dispatch = useDispatch();
  const { items: products, loading, pages, total } = useSelector((s) => s.products);
  const [modal, setModal] = useState(null); // null | 'create' | 'edit'
  const [form,  setForm]  = useState(EMPTY_FORM);
  const [page,  setPage]  = useState(1);
  const [keyword, setKeyword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchProducts({ page, keyword, limit: 15 }));
  }, [dispatch, page, keyword]);

  const openCreate = () => { setForm(EMPTY_FORM); setModal('create'); };
  const openEdit   = (product) => {
    setForm({
      ...product,
      sizes:       product.sizes?.join(', ') || '',
      colors:      product.colors?.join(', ') || '',
      images:      product.images?.[0]?.url || '',
      discountPrice: product.discountPrice || '',
    });
    setModal('edit');
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const result = await dispatch(deleteProduct(id));
    if (result.meta.requestStatus === 'fulfilled') toast.success('Product deleted');
    else toast.error(result.payload || 'Delete failed');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category || !form.brand || !form.description) {
      toast.warn('Please fill all required fields');
      return;
    }
    setSubmitting(true);
    const payload = {
      ...form,
      price:        Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : 0,
      stock:        Number(form.stock) || 0,
      sizes:        form.sizes ? form.sizes.split(',').map((s) => s.trim()).filter(Boolean) : [],
      colors:       form.colors ? form.colors.split(',').map((c) => c.trim()).filter(Boolean) : [],
      images:       form.images ? [{ url: form.images, public_id: '' }] : [],
    };

    let result;
    if (modal === 'create') {
      result = await dispatch(createProduct(payload));
    } else {
      result = await dispatch(updateProduct({ id: form._id, ...payload }));
    }

    if (result.meta.requestStatus === 'fulfilled') {
      toast.success(modal === 'create' ? 'Product created!' : 'Product updated!');
      setModal(null);
      dispatch(fetchProducts({ page, keyword, limit: 15 }));
    } else {
      toast.error(result.payload || 'Operation failed');
    }
    setSubmitting(false);
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Product Management</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{total} products total</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>
            <FiPlus size={16} /> Add Product
          </button>
        </div>

        {/* Search */}
        <input
          className="form-input"
          style={{ maxWidth: '350px', marginBottom: '1.5rem' }}
          placeholder="Search products..."
          value={keyword}
          onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
        />

        {/* Table */}
        {loading ? <Loader /> : (
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Rating</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={p.images?.[0]?.url || `https://placehold.co/44x44/f3f4f6/6c63ff?text=P`}
                            alt={p.name}
                            style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', background: 'var(--bg-surface)' }}
                          />
                          <div>
                            <p style={{ fontWeight: 600, fontSize: '0.9rem', maxWidth: '200px' }}>{p.name}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td><span className="badge badge-primary">{p.category}</span></td>
                      <td>
                        <div style={{ fontWeight: 700 }}>₹{(p.discountPrice || p.price).toLocaleString('en-IN')}</div>
                        {p.discountPrice > 0 && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>₹{p.price.toLocaleString('en-IN')}</div>}
                      </td>
                      <td>
                        <span className={`badge ${p.stock === 0 ? 'badge-error' : p.stock <= 5 ? 'badge-warning' : 'badge-success'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td>⭐ {p.ratings} ({p.numReviews})</td>
                      <td>
                        <span className={`badge ${p.isFeatured ? 'badge-warning' : ''}`} style={{ color: p.isFeatured ? undefined : 'var(--text-muted)' }}>
                          {p.isFeatured ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)} title="Edit">
                            <FiEdit2 size={13} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id, p.name)} title="Delete">
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="pagination">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
          </div>
        )}

        {/* Modal */}
        {modal && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)',
            zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
          }}>
            <div className="card" style={{ width: '100%', maxWidth: 620, maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontWeight: 700 }}>{modal === 'create' ? 'Add New Product' : 'Edit Product'}</h2>
                <button className="btn btn-icon" onClick={() => setModal(null)}><FiX size={18} /></button>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Product Name *</label>
                    <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nike Air Zoom..." />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Description *</label>
                    <textarea className="form-input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Product description..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (₹) *</label>
                    <input type="number" className="form-input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="1999" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Discount Price (₹)</label>
                    <input type="number" className="form-input" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} placeholder="1499" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Brand *</label>
                    <input className="form-input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Nike" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stock *</label>
                    <input type="number" className="form-input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="100" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sizes (comma-separated)</label>
                    <input className="form-input" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Colors (comma-separated)</label>
                    <input className="form-input" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Red, Blue, Black" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Image URL</label>
                    <input className="form-input" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} placeholder="https://..." />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} style={{ accentColor: 'var(--primary)', width: 16, height: 16 }} />
                      <span style={{ fontWeight: 600 }}>Mark as Featured</span>
                    </label>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Saving...' : modal === 'create' ? 'Create Product' : 'Save Changes'}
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
