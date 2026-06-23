import { useNavigate, useSearchParams } from 'react-router-dom';

const CATEGORIES = [
  { label: 'All',        icon: '🏆', value: '' },
  { label: 'Football',   icon: '⚽', value: 'Football' },
  { label: 'Cricket',    icon: '🏏', value: 'Cricket' },
  { label: 'Basketball', icon: '🏀', value: 'Basketball' },
  { label: 'Running',    icon: '🏃', value: 'Running' },
  { label: 'Gym',        icon: '🏋️', value: 'Gym' },
  { label: 'Swimming',   icon: '🏊', value: 'Swimming' },
  { label: 'Tennis',     icon: '🎾', value: 'Tennis' },
  { label: 'Cycling',    icon: '🚴', value: 'Cycling' },
  { label: 'Apparel',    icon: '👕', value: 'Apparel' },
  { label: 'Footwear',   icon: '👟', value: 'Footwear' },
  { label: 'Accessories',icon: '⌚', value: 'Accessories' },
];

export default function CategoryBar() {
  const navigate       = useNavigate();
  const [params]       = useSearchParams();
  const activeCategory = params.get('category') || '';

  const handleCategoryClick = (value) => {
    if (value) {
      navigate(`/products?category=${value}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <div className="category-bar">
      <div className="container">
        <div className="category-list">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              className={`category-chip ${activeCategory === cat.value ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat.value)}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
