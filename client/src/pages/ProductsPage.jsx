import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialQ = searchParams.get('q') || '';
  const initialCat = searchParams.get('categoryId') || 'all';
  const initialGroup = searchParams.get('group') || '';
  const initialFeatured = searchParams.get('featured') === 'true';
  const initialSort = searchParams.get('sort') || 'newest';

  const [query, setQuery] = useState(initialQ);
  const [categoryId, setCategoryId] = useState(initialCat);
  const [group, setGroup] = useState(initialGroup);
  const [featuredOnly, setFeaturedOnly] = useState(initialFeatured);
  const [sort, setSort] = useState(initialSort);
  const [searchNotice, setSearchNotice] = useState('');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setCategoryId(searchParams.get('categoryId') || 'all');
    setGroup(searchParams.get('group') || '');
    setFeaturedOnly(searchParams.get('featured') === 'true');
  }, [searchParams]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (categoryId && categoryId !== 'all') params.set('categoryId', categoryId);
    if (group) params.set('group', group);
    if (featuredOnly) params.set('featured', 'true');
    if (sort) params.set('sort', sort);

    api
      .get(`/products?${params.toString()}`)
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false));
  }, [query, categoryId, group, featuredOnly, sort]);

  const handleCategoryChange = (catId) => {
    setCategoryId(catId);
    setGroup('');
    setFeaturedOnly(false);
    setSearchNotice('');
    const next = new URLSearchParams(searchParams);
    next.delete('group');
    next.delete('featured');
    if (catId === 'all') next.delete('categoryId');
    else next.set('categoryId', catId);
    setSearchParams(next);
  };

  const handleGroupChange = (nextGroup) => {
    setGroup(nextGroup);
    setCategoryId('all');
    setFeaturedOnly(false);
    setSearchNotice('');
    const next = new URLSearchParams(searchParams);
    next.delete('categoryId');
    next.delete('featured');
    if (!nextGroup) next.delete('group');
    else next.set('group', nextGroup);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setSearchNotice('Vui lòng nhập từ khóa tìm kiếm.');
      return;
    }
    setSearchNotice('');
    const next = new URLSearchParams(searchParams);
    next.set('q', query.trim());
    setSearchParams(next);
  };

  return (
    <div className="container" style={{ padding: '44px 24px' }}>
      <div style={{ marginBottom: 22, paddingBottom: 18, borderBottom: '1px solid var(--border)' }}>
        <div className="eyebrow">Cửa hàng</div>
        <h1 className="font-serif" style={{ fontSize: '2.4rem', fontWeight: 600, marginTop: 4 }}>
          {featuredOnly
            ? 'Thiết kế nổi bật'
            : group === 'ao'
            ? 'Xem theo Áo'
            : group === 'quan'
            ? 'Xem theo Quần'
            : group === 'vay'
            ? 'Váy & Đầm'
            : 'Bộ sưu tập Kymie'}
        </h1>
      </div>

      {/* Quick Filter Pills matching Sprint 1 C01.1 (Xem theo Quần) & C01.2 (Xem theo Áo) */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
        {[
          { key: '', label: 'Tất cả sản phẩm' },
          { key: 'ao', label: 'Xem theo Áo' },
          { key: 'quan', label: 'Xem theo Quần' },
          { key: 'vay', label: 'Váy & Đầm' }
        ].map((tab) => {
          const isActive = !featuredOnly && group === tab.key && (tab.key !== '' || categoryId === 'all');
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleGroupChange(tab.key)}
              className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-outline'}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {searchNotice && <div className="alert alert-error">{searchNotice}</div>}

      {/* Top search & sort bar */}
      <div
        style={{
          marginBottom: 28,
          display: 'flex',
          gap: 14,
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <form onSubmit={handleSearchSubmit} style={{ position: 'relative', flex: '1 1 280px', maxWidth: 420 }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            className="form-control"
            placeholder="Tìm tên sản phẩm, chất liệu..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: 36 }}
          />
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="price-num" style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {products.length} sản phẩm
          </span>
          <select
            className="form-control"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{ width: 'auto', minWidth: 175 }}
          >
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá: Thấp đến cao</option>
            <option value="price_desc">Giá: Cao đến thấp</option>
            <option value="name_asc">Tên: A → Z</option>
          </select>
        </div>
      </div>

      {/* Layout: Left Category Sidebar + Right Product Grid */}
      <div className="products-layout">
        <aside className="products-sidebar">
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            Danh mục sản phẩm
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button
              onClick={() => handleCategoryChange('all')}
              style={{
                textAlign: 'left',
                border: 'none',
                background: categoryId === 'all' ? 'var(--surface-alt)' : 'transparent',
                padding: '9px 12px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: categoryId === 'all' ? 600 : 400,
                color: categoryId === 'all' ? 'var(--text)' : 'var(--text-muted)',
                borderLeft: categoryId === 'all' ? '2px solid var(--text)' : '2px solid transparent'
              }}
            >
              Tất cả sản phẩm
            </button>
            {categories.map((cat) => {
              const active = String(categoryId) === String(cat.id);
              const isChild = Boolean(cat.parent_id);
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(String(cat.id))}
                  style={{
                    textAlign: 'left',
                    border: 'none',
                    background: active ? 'var(--surface-alt)' : 'transparent',
                    padding: isChild ? '7px 12px 7px 26px' : '9px 12px',
                    cursor: 'pointer',
                    fontSize: isChild ? '0.84rem' : '0.9rem',
                    fontWeight: active ? 600 : isChild ? 400 : 600,
                    color: active ? 'var(--text)' : 'var(--text-muted)',
                    borderLeft: active ? '2px solid var(--text)' : '2px solid transparent',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span>{isChild ? `↳ ${cat.name}` : cat.name}</span>
                  <span className="price-num" style={{ fontSize: '0.78rem', opacity: 0.7 }}>
                    {cat.product_count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <div style={{ minWidth: 0 }}>
          {loading ? (
            <div className="products-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))' }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i}>
                  <div className="skeleton" style={{ aspectRatio: '3 / 4', marginBottom: 12 }} />
                  <div className="skeleton" style={{ height: 14, width: '70%', marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 14, width: '42%' }} />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
              <h3 style={{ marginBottom: 8 }}>Không tìm thấy sản phẩm phù hợp</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
                Thử thay đổi từ khóa tìm kiếm hoặc chọn danh mục khác.
              </p>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setQuery('');
                  setCategoryId('all');
                  setGroup('');
                  setFeaturedOnly(false);
                  setSearchNotice('');
                  setSearchParams({});
                }}
              >
                Xem tất cả sản phẩm
              </button>
            </div>
          ) : (
            <div className="products-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))' }}>
              {products.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
