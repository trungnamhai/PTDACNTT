import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import api from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import { formatPrice, FALLBACK_IMAGE } from '../../utils/format';

const EMPTY_PRODUCT = {
  category_id: '',
  name: '',
  description: '',
  price: '',
  original_price: '',
  stock: 10,
  sizes: 'S, M, L, XL',
  colors: 'Đen, Trắng',
  image_url: '',
  is_featured: false
};

const EMPTY_CATEGORY = {
  name: '',
  parent_id: '',
  description: '',
  image_url: ''
};

export default function AdminProductsPage() {
  const [tab, setTab] = useState('products'); // 'products' | 'categories'
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCatId, setFilterCatId] = useState('all');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // Product modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);

  // Category modal
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catForm, setCatForm] = useState(EMPTY_CATEGORY);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([api.get('/products'), api.get('/categories')]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Product handlers
  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm({ ...EMPTY_PRODUCT, category_id: categories[0]?.id || '' });
    setShowProductModal(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      category_id: p.category_id,
      name: p.name,
      description: p.description || '',
      price: p.price,
      original_price: p.original_price || '',
      stock: p.stock,
      sizes: (p.sizes || []).join(', '),
      colors: (p.colors || []).join(', '),
      image_url: p.image_url || '',
      is_featured: Boolean(p.is_featured)
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, productForm);
        setMessage('Cập nhật sản phẩm thành công.');
      } else {
        await api.post('/products', productForm);
        setMessage('Thêm sản phẩm mới thành công.');
      }
      setShowProductModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi lưu sản phẩm.');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
    try {
      await api.delete(`/products/${id}`);
      setMessage('Đã xóa sản phẩm.');
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa sản phẩm.');
    }
  };

  // Category handlers
  const openCreateCat = () => {
    setEditingCatId(null);
    setCatForm(EMPTY_CATEGORY);
    setShowCatModal(true);
  };

  const openEditCat = (c) => {
    setEditingCatId(c.id);
    setCatForm({
      name: c.name,
      parent_id: c.parent_id ? String(c.parent_id) : '',
      description: c.description || '',
      image_url: c.image_url || ''
    });
    setShowCatModal(true);
  };

  const handleSaveCat = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...catForm,
        parent_id: catForm.parent_id ? Number(catForm.parent_id) : null
      };
      if (editingCatId) {
        await api.put(`/categories/${editingCatId}`, payload);
        setMessage('Cập nhật danh mục thành công.');
      } else {
        await api.post('/categories', payload);
        setMessage('Thêm danh mục mới thành công.');
      }
      setShowCatModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi lưu danh mục.');
    }
  };

  const handleDeleteCat = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa danh mục này?')) return;
    try {
      await api.delete(`/categories/${id}`);
      setMessage('Đã xóa danh mục.');
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa danh mục.');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchCat =
      filterCatId === 'all' ||
      String(p.category_id) === String(filterCatId) ||
      String(p.parent_category_id) === String(filterCatId);
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.category_name || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <AdminLayout title="Quản lý Sản phẩm & Danh mục" subtitle="Thêm, sửa, xóa sản phẩm và danh mục thời trang Kymie">
      {message && <div className="alert alert-success">{message}</div>}

      {/* Tabs + Action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => setTab('products')}
            className={`btn btn-sm ${tab === 'products' ? 'btn-primary' : 'btn-outline'}`}
          >
            Sản phẩm ({products.length})
          </button>
          <button
            onClick={() => setTab('categories')}
            className={`btn btn-sm ${tab === 'categories' ? 'btn-primary' : 'btn-outline'}`}
          >
            Danh mục ({categories.length})
          </button>
        </div>

        <button onClick={tab === 'products' ? openCreateProduct : openCreateCat} className="btn btn-accent">
          <Plus size={17} />
          {tab === 'products' ? 'Thêm sản phẩm' : 'Thêm danh mục'}
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Đang tải dữ liệu...</p>
      ) : tab === 'products' ? (
        <>
          {/* Thanh tìm kiếm & bộ lọc danh mục theo C08.2 - RQ08 */}
          <div className="card" style={{ padding: 14, marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 380 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-control"
                placeholder="Tìm tên sản phẩm..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: 34 }}
              />
            </div>
            <select
              className="form-control"
              value={filterCatId}
              onChange={(e) => setFilterCatId(e.target.value)}
              style={{ width: 'auto', minWidth: 200 }}
            >
              <option value="all">Tất cả danh mục</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.parent_id ? `↳ ${c.name}` : c.name}
                </option>
              ))}
            </select>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
              Hiển thị {filteredProducts.length} / {products.length} sản phẩm
            </span>
          </div>

          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: 'var(--surface-alt)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 14px' }}>Sản phẩm</th>
                  <th style={{ padding: '12px 14px' }}>Danh mục</th>
                  <th style={{ padding: '12px 14px' }}>Giá bán</th>
                  <th style={{ padding: '12px 14px' }}>Tồn kho</th>
                  <th style={{ padding: '12px 14px' }}>Nổi bật</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={p.image_url || FALLBACK_IMAGE}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      style={{ width: 46, height: 58, objectFit: 'cover', borderRadius: 6 }}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Size: {(p.sizes || []).join(', ')}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px' }}>{p.category_name}</td>
                  <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--accent-dark)' }}>
                    {formatPrice(p.price)}
                  </td>
                  <td style={{ padding: '12px 14px' }}>{p.stock}</td>
                  <td style={{ padding: '12px 14px' }}>
                    {p.is_featured ? (
                      <span className="badge badge-delivered">Nổi bật</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 8 }}>
                      <button onClick={() => openEditProduct(p)} className="btn btn-outline btn-sm" title="Sửa">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDeleteProduct(p.id)} className="btn btn-danger btn-sm" title="Xóa">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'var(--surface-alt)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '12px 14px' }}>Danh mục</th>
                <th style={{ padding: '12px 14px' }}>Mô tả</th>
                <th style={{ padding: '12px 14px' }}>Số sản phẩm</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={c.image_url || FALLBACK_IMAGE}
                      alt={c.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 6 }}
                    />
                    <span style={{ fontWeight: 600 }}>{c.name}</span>
                  </td>
                  <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{c.description}</td>
                  <td style={{ padding: '12px 14px', fontWeight: 600 }}>{c.product_count}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 8 }}>
                      <button onClick={() => openEditCat(c)} className="btn btn-outline btn-sm" title="Sửa">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDeleteCat(c.id)} className="btn btn-danger btn-sm" title="Xóa">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowProductModal(false);
            }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: 16
            }}
          >
            <div className="card" style={{ width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                {editingProductId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h3>
              <button onClick={() => setShowProductModal(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              <div className="form-group">
                <label className="form-label">Tên sản phẩm *</label>
                <input
                  type="text"
                  className="form-control"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Danh mục *</label>
                  <select
                    className="form-control"
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.parent_id ? `↳ ${c.name}` : c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Số lượng tồn kho *</label>
                  <input
                    type="number"
                    min={0}
                    className="form-control"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Giá bán (VNĐ) *</label>
                  <input
                    type="number"
                    min={1}
                    className="form-control"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Giá gốc (nếu giảm giá)</label>
                  <input
                    type="number"
                    min={0}
                    className="form-control"
                    value={productForm.original_price}
                    onChange={(e) => setProductForm({ ...productForm, original_price: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Kích thước (cách nhau dấu phẩy)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={productForm.sizes}
                    onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Màu sắc (cách nhau dấu phẩy)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={productForm.colors}
                    onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">URL hình ảnh</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://..."
                  value={productForm.image_url}
                  onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả sản phẩm</label>
                <textarea
                  rows={3}
                  className="form-control"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={productForm.is_featured}
                  onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })}
                />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Hiển thị ở mục Sản phẩm nổi bật</span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" onClick={() => setShowProductModal(false)} className="btn btn-outline">
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProductId ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
                </button>
              </div>
            </form>
            </div>
          </div>,
          document.body
        )}

      {/* Category Modal */}
      {showCatModal &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowCatModal(false);
            }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: 16
            }}
          >
            <div className="card" style={{ width: '100%', maxWidth: 460, maxHeight: '90vh', overflowY: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                {editingCatId ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
              </h3>
              <button onClick={() => setShowCatModal(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveCat}>
              <div className="form-group">
                <label className="form-label">Tên danh mục *</label>
                <input
                  type="text"
                  className="form-control"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Danh mục cha (để trống nếu là danh mục cấp 1)</label>
                <select
                  className="form-control"
                  value={catForm.parent_id}
                  onChange={(e) => setCatForm({ ...catForm, parent_id: e.target.value })}
                >
                  <option value="">— Danh mục gốc (cấp 1) —</option>
                  {categories
                    .filter((c) => !c.parent_id && c.id !== editingCatId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Mô tả</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">URL hình ảnh đại diện</label>
                <input
                  type="url"
                  className="form-control"
                  value={catForm.image_url}
                  onChange={(e) => setCatForm({ ...catForm, image_url: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" onClick={() => setShowCatModal(false)} className="btn btn-outline">
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCatId ? 'Lưu thay đổi' : 'Thêm danh mục'}
                </button>
              </div>
            </form>
            </div>
          </div>,
          document.body
        )}
    </AdminLayout>
  );
}
