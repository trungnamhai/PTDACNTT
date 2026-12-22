import { Link } from 'react-router-dom';
import { formatPrice, FALLBACK_IMAGE } from '../utils/format';

export default function ProductCard({ product, index = 0 }) {
  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <Link
      to={`/products/${product.id}`}
      className="product-card fade-up"
      style={{
        display: 'flex',
        flexDirection: 'column',
        animationDelay: `${Math.min(index, 7) * 45}ms`
      }}
    >
      <div
        style={{
          position: 'relative',
          aspectRatio: '3 / 4',
          background: 'var(--surface-alt)',
          overflow: 'hidden',
          marginBottom: 12
        }}
      >
        <img
          src={product.image_url || FALLBACK_IMAGE}
          alt={product.name}
          className="product-card-img"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        {hasDiscount && (
          <span
            className="price-num"
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              background: 'var(--text)',
              color: '#fff',
              padding: '2px 8px',
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.04em'
            }}
          >
            -{discountPercent}%
          </span>
        )}
        {product.stock === 0 ? (
          <span
            style={{
              position: 'absolute',
              bottom: 10,
              left: 10,
              background: 'rgba(20,20,19,0.85)',
              color: '#fff',
              padding: '3px 9px',
              fontSize: '0.72rem',
              fontWeight: 500,
              letterSpacing: '0.04em',
              textTransform: 'uppercase'
            }}
          >
            Hết hàng
          </span>
        ) : (
          <span className="product-card-cta">Xem chi tiết</span>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
        <span className="eyebrow" style={{ fontSize: '0.68rem' }}>
          {product.category_name}
        </span>
        <h3
          style={{
            fontSize: '0.94rem',
            fontWeight: 500,
            lineHeight: 1.45,
            color: 'var(--text)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {product.name}
        </h3>
        <div className="price-num" style={{ marginTop: 4, display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--text)' }}>
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
              {formatPrice(product.original_price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
