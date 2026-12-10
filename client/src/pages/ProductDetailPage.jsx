import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Check, Minus, Plus } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { formatPrice, FALLBACK_IMAGE } from '../utils/format';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setLoading(true);
    setFeedback(null);
    setQuantity(1);
    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data;
        setProduct(p);
        setSelectedSize(p.sizes?.[0] || 'M');
        setSelectedColor(p.colors?.[0] || '');
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    setAdding(true);
    setFeedback(null);
    try {
      await addToCart(product.id, selectedSize, selectedColor, quantity);
      setFeedback({ type: 'success', text: 'Đã thêm sản phẩm vào giỏ hàng!' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Không thể thêm vào giỏ hàng.'
      });
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Đang tải thông tin sản phẩm...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>Không tìm thấy sản phẩm</h2>
        <Link to="/products" className="btn btn-outline" style={{ marginTop: 16 }}>
          Quay lại danh sách sản phẩm
        </Link>
      </div>
    );
  }

  const hasDiscount = product.original_price && product.original_price > product.price;

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      <Link
        to="/products"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          color: 'var(--text-muted)',
          fontSize: '0.92rem',
          marginBottom: 24
        }}
      >
        <ArrowLeft size={16} />
        Quay lại bộ sưu tập
      </Link>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 44,
          alignItems: 'start'
        }}
      >
        {/* Image */}
        <div className="card" style={{ overflow: 'hidden', aspectRatio: '3 / 4', background: 'var(--surface-alt)' }}>
          <img
            src={product.image_url || FALLBACK_IMAGE}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        {/* Info */}
        <div>
          <span
            style={{
              fontSize: '0.82rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--accent)',
              fontWeight: 700
            }}
          >
            {product.category_name}
          </span>
          <h1 className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 700, marginTop: 6, marginBottom: 14 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 20 }}>
            <span style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--accent-dark)' }}>
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span style={{ fontSize: '1.05rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>

          <p style={{ color: 'var(--text-muted)', lineHeight: 1.75, marginBottom: 28 }}>
            {product.description || 'Thiết kế độc quyền từ Kymie Fashion.'}
          </p>

          {/* Size selector */}
          {product.sizes?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 10 }}>
                Kích thước: <span style={{ color: 'var(--accent-dark)' }}>{selectedSize}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`btn btn-sm ${selectedSize === size ? 'btn-primary' : 'btn-outline'}`}
                    style={{ minWidth: 52 }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color selector */}
          {product.colors?.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 10 }}>
                Màu sắc: <span style={{ color: 'var(--accent-dark)' }}>{selectedColor}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`btn btn-sm ${selectedColor === color ? 'btn-primary' : 'btn-outline'}`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Stock */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--surface)'
              }}
            >
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                style={{ border: 'none', background: 'transparent', padding: '10px 14px', cursor: 'pointer' }}
              >
                <Minus size={16} />
              </button>
              <span style={{ padding: '0 14px', fontWeight: 600 }}>{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                style={{ border: 'none', background: 'transparent', padding: '10px 14px', cursor: 'pointer' }}
              >
                <Plus size={16} />
              </button>
            </div>
            <span style={{ fontSize: '0.88rem', color: product.stock > 0 ? 'var(--success)' : 'var(--danger)' }}>
              {product.stock > 0 ? `Còn ${product.stock} sản phẩm trong kho` : 'Tạm hết hàng'}
            </span>
          </div>

          {feedback && (
            <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
              {feedback.type === 'success' && <Check size={16} style={{ display: 'inline', marginRight: 6 }} />}
              {feedback.text}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              onClick={handleAddToCart}
              disabled={adding || product.stock === 0}
              className="btn btn-primary"
              style={{ flex: 1, minWidth: 220, padding: '14px 24px' }}
            >
              <ShoppingBag size={18} />
              {product.stock === 0 ? 'Hết hàng' : adding ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
            </button>
            <Link to="/cart" className="btn btn-outline" style={{ padding: '14px 24px' }}>
              Xem giỏ hàng
            </Link>
          </div>
        </div>
      </div>

      {/* Related products */}
      {product.related?.length > 0 && (
        <section style={{ marginTop: 72 }}>
          <h2 className="font-serif" style={{ fontSize: '1.7rem', fontWeight: 700, marginBottom: 24 }}>
            Sản phẩm tương tự
          </h2>
          <div className="products-grid">
            {product.related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
