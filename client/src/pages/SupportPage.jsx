import { useEffect, useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, HelpCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const FAQS = [
  {
    q: 'Chính sách đổi trả sản phẩm tại Kymie như thế nào?',
    a: 'Kymie hỗ trợ đổi size hoặc đổi mẫu trong vòng 7 ngày kể từ khi nhận hàng đối với sản phẩm còn nguyên tem mác, chưa qua sử dụng.'
  },
  {
    q: 'Làm sao để theo dõi trạng thái đơn hàng đã đặt?',
    a: 'Sau khi đăng nhập, bạn vào mục "Đơn hàng" trên thanh điều hướng để theo dõi tiến trình: Chờ xác nhận → Đang giao → Đã giao.'
  },
  {
    q: 'Kymie hỗ trợ những phương thức thanh toán nào?',
    a: 'Hiện tại cửa hàng hỗ trợ thanh toán khi nhận hàng (COD) và chuyển khoản ngân hàng.'
  }
];

export default function SupportPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    order_code: '',
    subject: 'Tư vấn sản phẩm & kích cỡ',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      full_name: prev.full_name || user.full_name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || user.phone || ''
    }));
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await api.post('/support', {
        ...form,
        user_id: user?.id || null
      });
      setSuccess(res.data.message);
      setForm((prev) => ({ ...prev, order_code: '', message: '' }));
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi yêu cầu hỗ trợ.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '44px 24px' }}>
      <div style={{ marginBottom: 28, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <div className="eyebrow">Chăm sóc khách hàng 24/24</div>
        <h1 className="font-serif" style={{ fontSize: '2.2rem', fontWeight: 600, marginTop: 4 }}>
          Hỗ trợ khách hàng Kymie
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 6, maxWidth: 640 }}>
          Gặp vấn đề về kích cỡ, chất liệu hay đơn hàng? Hãy gửi yêu cầu hoặc liên hệ trực tiếp với cửa hàng thời trang Kymie.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 28, alignItems: 'start' }}>
        {/* Contact form */}
        <form onSubmit={handleSubmit} className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 18 }}>Gửi yêu cầu hỗ trợ</h2>

          {error && <div className="alert alert-error">{error}</div>}
          {success && (
            <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} /> {success}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <input
                type="text"
                className="form-control"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại</label>
              <input
                type="tel"
                className="form-control"
                placeholder="0912345678"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mã đơn hàng (nếu có)</label>
              <input
                type="text"
                className="form-control"
                placeholder="VD: KYM-20261201-01"
                value={form.order_code}
                onChange={(e) => setForm({ ...form, order_code: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Chủ đề hỗ trợ *</label>
            <select
              className="form-control"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            >
              <option value="Tư vấn sản phẩm & kích cỡ">Tư vấn sản phẩm & kích cỡ</option>
              <option value="Kiểm tra trạng thái đơn hàng">Kiểm tra trạng thái đơn hàng</option>
              <option value="Đổi trả & bảo hành sản phẩm">Đổi trả & bảo hành sản phẩm</option>
              <option value="Góp ý dịch vụ">Góp ý dịch vụ</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Nội dung chi tiết *</label>
            <textarea
              rows={4}
              className="form-control"
              placeholder="Mô tả câu hỏi hoặc vấn đề bạn đang gặp phải..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
            <Send size={16} />
            {submitting ? 'Đang gửi...' : 'Gửi yêu cầu hỗ trợ'}
          </button>
        </form>

        {/* Store info & FAQ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: 16 }}>Thông tin cửa hàng Kymie</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.92rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <MapPin size={17} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Số 261 – 263 Khánh Hội, Cầu Giấy, Hà Nội</span>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Phone size={17} color="var(--accent)" />
                <span>Hotline: 0912.345.678 (Tư vấn 24/24)</span>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Mail size={17} color="var(--accent)" />
                <span>kymie.fashion@gmail.com</span>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Clock size={17} color="var(--accent)" />
                <span>Mở cửa: 08:30 – 21:30 tất cả các ngày trong tuần</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <HelpCircle size={18} color="var(--accent)" />
              Câu hỏi thường gặp
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {FAQS.map((item) => (
                <div key={item.q} style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 4 }}>{item.q}</div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{item.a}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
