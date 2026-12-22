import { useState } from 'react';
import { User, CheckCircle2, Mail, Phone, MapPin, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.address || ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.full_name.trim()) {
      setError('Họ tên không được để trống.');
      return;
    }
    if (form.phone.trim() && !/^0\d{9,10}$/.test(form.phone.trim())) {
      setError('Số điện thoại không hợp lệ (bắt đầu bằng 0 và gồm 10–11 chữ số).');
      return;
    }

    setSaving(true);
    try {
      await updateProfile(form);
      setSuccess('Cập nhật thông tin tài khoản thành công.');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật thông tin.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ padding: '44px 24px', maxWidth: 720 }}>
      <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <div className="eyebrow">Tài khoản thành viên</div>
        <h1 className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600, marginTop: 4 }}>
          Thông tin cá nhân
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: 4 }}>
          Cập nhật họ tên, số điện thoại và địa chỉ nhận hàng mặc định của bạn tại Kymie.
        </p>
      </div>

      <div className="card" style={{ padding: 28 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            paddingBottom: 20,
            marginBottom: 22,
            borderBottom: '1px solid var(--border)'
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'var(--surface-alt)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-dark)'
            }}
          >
            <User size={24} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.08rem' }}>{user?.full_name}</div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Mail size={14} /> {user?.email}
              </span>
              <span className={`badge ${user?.role === 'admin' ? 'badge-shipping' : 'badge-delivered'}`}>
                <Shield size={12} /> {user?.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
              </span>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && (
          <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} /> {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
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
            <label className="form-label">Email đăng nhập</label>
            <input type="email" className="form-control" value={user?.email || ''} disabled style={{ background: 'var(--surface-alt)' }} />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Phone size={14} /> Số điện thoại
            </label>
            <input
              type="tel"
              className="form-control"
              placeholder="0912345678"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={14} /> Địa chỉ nhận hàng mặc định
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <button type="submit" disabled={saving} className="btn btn-primary" style={{ marginTop: 8 }}>
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </div>
  );
}
