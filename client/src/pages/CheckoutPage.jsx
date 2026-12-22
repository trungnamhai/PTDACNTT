import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, FALLBACK_IMAGE } from '../utils/format';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, total, fetchCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_name: user?.full_name || '',
    customer_phone: user?.phone || '',
    shipping_address: user?.address || '',
    payment_method: 'COD',
    note: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 className="font-serif" style={{ fontSize: '1.8rem', marginBottom: 12 }}>
          Không có sản phẩm để thanh toán
        </h2>
        <Link to="/products" className="btn btn-primary">
          Mua sắm ngay
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.customer_name.trim() || !form.customer_phone.trim() || !form.shipping_address.trim()) {
      setError('Vui lòng nhập đầy đủ thông tin nhận hàng.');
      return;
    }
    if (!/^0\d{9,10}$/.test(form.customer_phone.trim())) {
      setError('Số điện thoại không hợp lệ (bắt đầu bằng 0 và gồm 10–11 chữ số).');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/orders', form);
      await fetchCart();
      navigate('/orders', { state: { orderSuccess: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Đặt hàng thất bại. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <Link
        to="/cart"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', marginBottom: 20 }}
      >
        <ArrowLeft size={16} />
        Quay lại giỏ hàng
      </Link>

      <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 28 }}>
        Thông tin đặt hàng
      </h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 32,
          alignItems: 'start'
        }}
      >
        {/* Form */}
        <form onSubmit={handleSubmit} className="card" style={{ padding: 28 }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 18 }}>Địa chỉ nhận hàng</h3>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label className="form-label">Họ tên người nhận *</label>
            <input
              type="text"
              className="form-control"
              value={form.customer_name}
              onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Số điện thoại *</label>
            <input
              type="tel"
              className="form-control"
              value={form.customer_phone}
              onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Địa chỉ giao hàng chi tiết *</label>
            <input
              type="text"
              className="form-control"
              placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành"
              value={form.shipping_address}
              onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phương thức thanh toán</label>
            <select
              className="form-control"
              value={form.payment_method}
              onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
            >
              <option value="COD">Thanh toán khi nhận hàng (COD)</option>
              <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Ghi chú đơn hàng</label>
            <textarea
              rows={3}
              className="form-control"
              placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', padding: 13 }}>
            <CheckCircle2 size={18} />
            {submitting ? 'Đang xử lý đơn hàng...' : `Xác nhận đặt hàng (${formatPrice(total)})`}
          </button>
        </form>

        {/* Order items summary */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 16 }}>
            Sản phẩm ({items.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
            {items.map((item) => (
              <div key={item.id} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <img
                  src={item.image_url || FALLBACK_IMAGE}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  style={{ width: 56, height: 72, objectFit: 'cover', borderRadius: 6 }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Size {item.size} {item.color ? `· ${item.color}` : ''} × {item.quantity}
                  </div>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: 14,
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.15rem',
              fontWeight: 700
            }}
          >
            <span>Tổng thanh toán</span>
            <span style={{ color: 'var(--accent-dark)' }}>{formatPrice(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
