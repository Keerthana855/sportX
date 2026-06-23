import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../features/products/productSlice';
import ProductGrid   from '../components/product/ProductGrid';
import ProductFilters from '../components/product/ProductFilters';
import Loader        from '../components/common/Loader';
import { FiSearch }  from 'react-icons/fi';
import useDebounce   from '../hooks/useDebounce';

export default function ProductList() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, loading, pages, total } = useSelector((s) => s.products);

  const [filters, setFilters] = useState({
    keyword:  searchParams.get('keyword')  || '',
    category: searchParams.get('category') || '',
    sort:     searchParams.get('sort')     || 'newest',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    inStock:  searchParams.get('inStock')  || '',
    page:     Number(searchParams.get('page')) || 1,
  });

  const debouncedKeyword = useDebounce(filters.keyword, 400);

  const loadProducts = useCallback(() => {
    const params = { ...filters, keyword: debouncedKeyword };
    // Remove empty params
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    dispatch(fetchProducts(params));
    setSearchParams(params);
  }, [dispatch, filters, debouncedKeyword, setSearchParams]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleFiltersChange = (newFilters) => {
    setFilters({ ...newFilters, page: 1 });
  };

  const handlePageChange = (p) => {
    setFilters((prev) => ({ ...prev, page: p }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container page-layout">
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
          {filters.category ? `${filters.category} Products` : 'All Products'}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          {total} product{total !== 1 ? 's' : ''} found
        </p>
      </div>

      {/* Search Bar */}
      <div className="search-bar" style={{ maxWidth: '100%', marginBottom: '1.5rem' }}>
        <FiSearch size={16} style={{ color: 'var(--text-muted)' }} />
        <input
          className="search-input"
          placeholder="Search products..."
          value={filters.keyword}
          onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value, page: 1 }))}
        />
      </div>

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        <ProductFilters filters={filters} onChange={handleFiltersChange} />

        <div style={{ flex: 1 }}>
          {loading ? (
            <Loader />
          ) : (
            <>
              <ProductGrid products={items} />

              {/* Pagination */}
              {pages > 1 && (
                <div className="pagination">
                  <button
                    className="page-btn"
                    disabled={filters.page <= 1}
                    onClick={() => handlePageChange(filters.page - 1)}
                  >
                    ‹
                  </button>

                  {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      className={`page-btn ${p === filters.page ? 'active' : ''}`}
                      onClick={() => handlePageChange(p)}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    className="page-btn"
                    disabled={filters.page >= pages}
                    onClick={() => handlePageChange(filters.page + 1)}
                  >
                    ›
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
