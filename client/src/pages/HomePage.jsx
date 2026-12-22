import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { FALLBACK_IMAGE } from '../utils/format';

function RevealSection({ children, style, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={style}>
      {children}
    </section>
  );
}

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/products?featured=true')])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.data);
        setFeatured(prodRes.data.slice(0, 8));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Editorial Hero */}
      <section style={{ borderBottom: '1px solid var(--border)' }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            alignItems: 'center',
            gap: 48,
            paddingTop: 48,
            paddingBottom: 56
          }}
        >
          <div className="fade-up" style={{ maxWidth: 520 }}>
            <div className="eyebrow" style={{ marginBottom: 18 }}>
              Thu — Đông 2026
            </div>
            <h1
              className="font-serif"
              style={{
                fontSize: 'clamp(2.5rem, 4.8vw, 4rem)',
                lineHeight: 1.06,
                fontWeight: 500,
                marginBottom: 20,
                color: 'var(--text)'
              }}
            >
              Thanh lịch trong từng đường cắt may.
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.75, marginBottom: 32 }}>
              Những thiết kế ứng dụng cao từ lụa satin, linen và cotton tự nhiên — giữ phom chuẩn mực cho ngày làm việc và những buổi tối nhẹ nhàng.
            </p>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-primary">
                Xem bộ sưu tập
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/products?featured=true"
                style={{
                  fontSize: '0.88rem',
                  fontWeight: 500,
                  borderBottom: '1px solid var(--text)',
                  paddingBottom: 3
                }}
              >
                Thiết kế nổi bật
              </Link>
            </div>
          </div>

          <div
            className="fade-up"
            style={{
              aspectRatio: '4 / 5',
              maxHeight: 540,
              width: '100%',
              overflow: 'hidden',
              background: 'var(--surface-alt)',
              animationDelay: '120ms'
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85"
              alt="Kymie Thu Đông 2026"
              className="product-card-img"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <RevealSection className="container" style={{ padding: '72px 24px 36px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 28,
            paddingBottom: 14,
            borderBottom: '1px solid var(--border)'
          }}
        >
          <div>
            <div className="eyebrow">Danh mục</div>
            <h2 className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600, marginTop: 4 }}>
              Chọn theo dòng sản phẩm
            </h2>
          </div>
          <Link to="/products" style={{ fontSize: '0.86rem', fontWeight: 500, color: 'var(--text-muted)' }}>
            Tất cả →
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 18
          }}
        >
          {categories.filter((c) => !c.parent_id).map((cat) => (
            <Link
              key={cat.id}
              to={`/products?categoryId=${cat.id}`}
              className="product-card"
              style={{ position: 'relative', aspectRatio: '3 / 4', overflow: 'hidden', background: 'var(--surface-alt)' }}
            >
              <img
                src={cat.image_url || FALLBACK_IMAGE}
                alt={cat.name}
                className="product-card-img"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(20,20,19,0.72) 0%, rgba(20,20,19,0) 55%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: 18,
                  color: '#fff'
                }}
              >
                <h3 style={{ fontSize: '1.02rem', fontWeight: 500, letterSpacing: '0.02em' }}>{cat.name}</h3>
                <span style={{ fontSize: '0.78rem', opacity: 0.8 }}>{cat.product_count} mẫu</span>
              </div>
            </Link>
          ))}
        </div>
      </RevealSection>

      {/* Featured Products */}
      <RevealSection className="container" style={{ padding: '48px 24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 28,
            paddingBottom: 14,
            borderBottom: '1px solid var(--border)'
          }}
        >
          <div>
            <div className="eyebrow">Chọn lọc</div>
            <h2 className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600, marginTop: 4 }}>
              Thiết kế mới & nổi bật
            </h2>
          </div>
          <Link to="/products" style={{ fontSize: '0.86rem', fontWeight: 500, color: 'var(--text-muted)' }}>
            Xem tất cả →
          </Link>
        </div>

        {loading ? (
          <div className="products-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <div className="skeleton" style={{ aspectRatio: '3 / 4', marginBottom: 12 }} />
                <div className="skeleton" style={{ height: 14, width: '65%', marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 14, width: '40%' }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="products-grid">
            {featured.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </RevealSection>

      {/* Editorial Service Strip */}
      <RevealSection className="container" style={{ padding: '48px 24px 0' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 28,
            borderTop: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)',
            padding: '32px 0'
          }}
        >
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Vận chuyển</div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Giao hàng toàn quốc, miễn phí cho đơn từ 1.000.000₫.
            </p>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Đổi trả</div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Hỗ trợ đổi size trong vòng 7 ngày kể từ khi nhận hàng.
            </p>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Chất liệu</div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Lụa satin, linen và cotton tự nhiên được kiểm định kỹ lưỡng.
            </p>
          </div>
        </div>
      </RevealSection>
    </div>
  );
}
