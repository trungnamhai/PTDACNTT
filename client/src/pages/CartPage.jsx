import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice, FALLBACK_IMAGE } from '../utils/format';

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const { items, total, loading, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <ShoppingBag size={44} color="var(--text-muted)" strokeWidth={1.5} style={{ margin: '0 auto 16px' }} />
        <h2 className="font-serif" style={{ fontSize: '1.9rem', marginBottom: 10 }}>
          Đăng nhập để xem giỏ hàng
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Giỏ hàng của bạn được đồng bộ theo tài khoản.
        </p>
        <Link to="/login" state={{ from: '/cart' }} className="btn btn-primary">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Đang tải giỏ hàng...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <ShoppingBag size={44} color="var(--text-muted)" strokeWidth={1.5} style={{ margin: '0 auto 16px' }} />
        <h2 className="font-serif" style={{ fontSize: '1.9rem', marginBottom: 10 }}>
          Giỏ hàng hiện chưa có sản phẩm
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Hãy khám phá các thiết kế mới nhất tại Kymie và thêm vào giỏ nhé!
        </p>
        <Link to="/products" className="btn btn-primary">
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '44px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div className="eyebrow">Mua sắm</div>
          <h1 className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600, marginTop: 4 }}>
            Giỏ hàng của bạn ({items.length})
          </h1>
        </div>
        <button onClick={clearCart} className="btn btn-outline btn-sm">
          Xóa toàn bộ giỏ
        </button>
      </div>

      {/* Cart Table (per C06.1 spec) */}
      <div className="card" style={{ overflowX: 'auto', marginBottom: 24 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem', minWidth: 640 }}>
          <thead>
            <tr style={{ background: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '14px 16px', fontWeight: 600 }}>Sản phẩm</th>
              <th style={{ padding: '14px 16px', fontWeight: 600 }}>Đơn giá</th>
              <th style={{ padding: '14px 16px', fontWeight: 600 }}>Số lượng</th>
              <th style={{ padding: '14px 16px', fontWeight: 600, textAlign: 'right' }}>Thành tiền</th>
              <th style={{ padding: '14px 16px', fontWeight: 600, textAlign: 'center' }}>Xóa</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <Link to={`/products/${item.product_id}`}>
                      <img
                        src={item.image_url || FALLBACK_IMAGE}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        style={{ width: 64, height: 84, objectFit: 'cover' }}
                      />
                    </Link>
                    <div>
                      <Link to={`/products/${item.product_id}`} style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>
                        {item.name}
                      </Link>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        Size: <strong>{item.size}</strong>
                        {item.color && (
                          <>
                            {' · '}Màu: <strong>{item.color}</strong>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="price-num" style={{ padding: '16px', fontWeight: 500 }}>
                  {formatPrice(item.price)}
                </td>
                <td style={{ padding: '16px' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '1px solid var(--border)',
                      background: 'var(--surface)'
                    }}
                  >
                    <button
                      onClick={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      style={{ border: 'none', background: 'transparent', padding: '7px 10px', cursor: 'pointer' }}
                    >
                      <Minus size={13} />
                    </button>
                    <span className="price-num" style={{ padding: '0 10px', fontWeight: 600 }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => item.quantity < item.stock && updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      style={{ border: 'none', background: 'transparent', padding: '7px 10px', cursor: 'pointer' }}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </td>
                <td className="price-num" style={{ padding: '16px', textAlign: 'right', fontWeight: 600 }}>
                  {formatPrice(item.price * item.quantity)}
                </td>
                <td style={{ padding: '16px', textAlign: 'center' }}>
                  <button onClick={() => removeItem(item.id)} className="btn btn-danger btn-sm" title="Xóa sản phẩm">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Total & Checkout CTA */}
      <div
        className="card"
        style={{
          padding: 24,
          maxWidth: 420,
          marginLeft: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 14
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Tạm tính</span>
          <span className="price-num">{formatPrice(total)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Phí vận chuyển</span>
          <span>{total >= 1000000 ? 'Miễn phí' : 'Tính khi đặt hàng'}</span>
        </div>
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: 14,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '1.12rem',
            fontWeight: 700
          }}
        >
          <span>Tổng tiền</span>
          <span className="price-num" style={{ color: 'var(--accent-dark)' }}>{formatPrice(total)}</span>
        </div>
        <button onClick={() => navigate('/checkout')} className="btn btn-primary" style={{ width: '100%', padding: '13px 20px' }}>
          Tiến hành đặt hàng
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
