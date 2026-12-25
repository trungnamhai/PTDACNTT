import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [loginMode, setLoginMode] = useState('user'); // 'user' | 'admin'
  const [email, setEmail] = useState(() => localStorage.getItem('kymie_remember_email') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('kymie_remember_email')));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (rememberMe) {
        localStorage.setItem('kymie_remember_email', email);
      } else {
        localStorage.removeItem('kymie_remember_email');
      }
      if (loginMode === 'admin' && user.role !== 'admin') {
        logout();
        setError('Tài khoản này không có quyền Quản trị viên (Admin).');
        setLoading(false);
        return;
      }
      if (user.role === 'admin') {
        navigate(from && from.startsWith('/admin') ? from : '/admin', { replace: true });
      } else {
        navigate(from || '/', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    setLoginMode(role);
    setError('');
    if (role === 'admin') {
      setEmail('admin@kymie.vn');
      setPassword('admin123');
    } else {
      setEmail('minhanh@gmail.com');
      setPassword('123456');
    }
  };

  return (
    <div className="container" style={{ padding: '60px 20px', display: 'flex', justifyContent: 'center' }}>
      <div className="card" style={{ width: '100%', maxWidth: 460, padding: 36 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 className="font-serif" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
            Đăng nhập Kymie
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: 6 }}>
            Chọn vai trò đăng nhập dành cho Khách hàng hoặc Quản trị viên
          </p>
        </div>

        {/* Role switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            padding: 5,
            background: 'var(--surface-alt)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: 22
          }}
        >
          <button
            type="button"
            onClick={() => setLoginMode('user')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '9px 12px',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.88rem',
              background: loginMode === 'user' ? 'var(--surface)' : 'transparent',
              color: loginMode === 'user' ? 'var(--text)' : 'var(--text-muted)',
              boxShadow: loginMode === 'user' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <User size={16} />
            Khách hàng
          </button>
          <button
            type="button"
            onClick={() => setLoginMode('admin')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '9px 12px',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.88rem',
              background: loginMode === 'admin' ? 'var(--surface)' : 'transparent',
              color: loginMode === 'admin' ? 'var(--accent-dark)' : 'var(--text-muted)',
              boxShadow: loginMode === 'admin' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <ShieldCheck size={16} />
            Quản trị viên (Admin)
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={17}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                type="email"
                className="form-control"
                placeholder={loginMode === 'admin' ? 'admin@kymie.vn' : 'email@example.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: 38 }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={17}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                type="password"
                className="form-control"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: 38 }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Ghi nhớ đăng nhập
            </label>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: 12 }}>
            {loading
              ? 'Đang đăng nhập...'
              : loginMode === 'admin'
              ? 'Đăng nhập Quản trị viên'
              : 'Đăng nhập'}
          </button>
        </form>

        {/* Quick demo credentials */}
        <div
          style={{
            marginTop: 20,
            padding: 14,
            borderRadius: 'var(--radius-sm)',
            background: 'var(--surface-alt)',
            fontSize: '0.83rem'
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Tài khoản demo nhanh:</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('user')}>
              Điền tài khoản Khách
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin')}>
              Điền tài khoản Admin
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Chưa có tài khoản?{' '}
          <Link to="/register" style={{ color: 'var(--accent-dark)', fontWeight: 600 }}>
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
