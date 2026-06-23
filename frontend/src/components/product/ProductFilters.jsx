const CATEGORIES = ['Football','Cricket','Basketball','Running','Gym','Swimming','Cycling','Tennis','Apparel','Footwear','Accessories'];
const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating',     label: 'Top Rated' },
  { value: 'popular',    label: 'Most Popular' },
];

export default function ProductFilters({ filters, onChange }) {
  const handleChange = (key, value) => onChange({ ...filters, [key]: value, page: 1 });

  return (
    <aside className="filter-sidebar">
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Filters</h3>
          <button
            onClick={() => onChange({ sort: 'newest', page: 1 })}
            style={{ fontSize: '0.75rem', color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
          >
            Clear All
          </button>
        </div>

        {/* Sort */}
        <div className="filter-group">
          <div className="filter-group-title">Sort By</div>
          {SORT_OPTIONS.map((opt) => (
            <label key={opt.value} className="filter-option">
              <input
                type="radio"
                name="sort"
                value={opt.value}
                checked={filters.sort === opt.value}
                onChange={() => handleChange('sort', opt.value)}
              />
              {opt.label}
            </label>
          ))}
        </div>

        <div className="divider" />

        {/* Category */}
        <div className="filter-group">
          <div className="filter-group-title">Category</div>
          <label className="filter-option">
            <input
              type="radio"
              name="category"
              value=""
              checked={!filters.category}
              onChange={() => handleChange('category', '')}
            />
            All Categories
          </label>
          {CATEGORIES.map((cat) => (
            <label key={cat} className="filter-option">
              <input
                type="radio"
                name="category"
                value={cat}
                checked={filters.category === cat}
                onChange={() => handleChange('category', cat)}
              />
              {cat}
            </label>
          ))}
        </div>

        <div className="divider" />

        {/* Price Range */}
        <div className="filter-group">
          <div className="filter-group-title">Price Range (₹)</div>
          <div className="price-range-inputs">
            <input
              type="number"
              className="price-input"
              placeholder="Min"
              value={filters.minPrice || ''}
              onChange={(e) => handleChange('minPrice', e.target.value)}
            />
            <span style={{ color: 'var(--text-muted)' }}>—</span>
            <input
              type="number"
              className="price-input"
              placeholder="Max"
              value={filters.maxPrice || ''}
              onChange={(e) => handleChange('maxPrice', e.target.value)}
            />
          </div>
        </div>

        <div className="divider" />

        {/* In Stock */}
        <div className="filter-group">
          <label className="filter-option">
            <input
              type="checkbox"
              checked={filters.inStock === 'true'}
              onChange={(e) => handleChange('inStock', e.target.checked ? 'true' : '')}
            />
            In Stock Only
          </label>
        </div>
      </div>
    </aside>
  );
}
