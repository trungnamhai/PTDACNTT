import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, LogOut, ShieldCheck, Package, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(250, 249, 246, 0.96)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid var(--border)'
      }}
    >
      <div
        className="container"
        style={{
          height: 68,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          className="font-serif"
          style={{
            fontSize: '1.85rem',
            fontWeight: 600,
            letterSpacing: '0.22em',
            color: 'var(--text)'
          }}
        >
          KYMIE
        </Link>

        {/* Desktop Nav */}
        <nav
          className="desktop-nav"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            fontSize: '0.84rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase'
          }}
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link-smooth${isActive ? ' active' : ''}`}
            style={({ isActive }) => ({
              color: isActive ? 'var(--text)' : 'var(--text-muted)',
              fontWeight: isActive ? 600 : 500
            })}
          >
            Trang chủ
          </NavLink>
          <NavLink
            to="/products"
            end
            className={({ isActive }) => `nav-link-smooth${isActive ? ' active' : ''}`}
            style={({ isActive }) => ({
              color: isActive ? 'var(--text)' : 'var(--text-muted)',
              fontWeight: isActive ? 600 : 500
            })}
          >
            Bộ sưu tập
          </NavLink>
          <Link
            to="/products?group=ao"
            className="nav-link-smooth"
            style={{ color: 'var(--text-muted)', fontWeight: 500 }}
          >
            Áo
          </Link>
          <Link
            to="/products?group=quan"
            className="nav-link-smooth"
            style={{ color: 'var(--text-muted)', fontWeight: 500 }}
          >
            Quần
          </Link>
          <NavLink
            to="/support"
            className={({ isActive }) => `nav-link-smooth${isActive ? ' active' : ''}`}
            style={({ isActive }) => ({
              color: isActive ? 'var(--text)' : 'var(--text-muted)',
              fontWeight: isActive ? 600 : 500
            })}
          >
            Hỗ trợ
          </NavLink>
          {isAuthenticated && (
            <NavLink
              to="/orders"
              className={({ isActive }) => `nav-link-smooth${isActive ? ' active' : ''}`}
              style={({ isActive }) => ({
                color: isActive ? 'var(--text)' : 'var(--text-muted)',
                fontWeight: isActive ? 600 : 500
              })}
            >
              Đơn hàng
            </NavLink>
          )}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link-smooth${isActive ? ' active' : ''}`}
              style={({ isActive }) => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                color: isActive ? 'var(--accent-dark)' : 'var(--accent)',
                fontWeight: 600
              })}
            >
              <ShieldCheck size={14} />
              Quản trị
            </NavLink>
          )}
        </nav>

        {/* Search + Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <form
            onSubmit={handleSearch}
            className="desktop-nav"
            style={{
              display: 'flex',
              alignItems: 'center',
              borderBottom: '1px solid var(--border)',
              padding: '4px 2px',
              width: 190
            }}
          >
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: '100%',
                fontSize: '0.84rem',
                color: 'var(--text)'
              }}
            />
            <button
              type="submit"
              aria-label="Tìm kiếm"
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                display: 'flex'
              }}
            >
              <Search size={15} />
            </button>
          </form>

          <Link
            to="/cart"
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 10px',
              fontSize: '0.84rem',
              fontWeight: 500
            }}
            title="Giỏ hàng"
          >
            <ShoppingBag size={18} strokeWidth={1.7} />
            <span className="price-num">({itemCount})</span>
          </Link>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Link
                to="/profile"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  color: 'var(--text)'
                }}
                title="Thông tin tài khoản"
              >
                <User size={16} strokeWidth={1.7} />
                <span>{user.full_name.split(' ').slice(-1)[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  display: 'inline-flex',
                  padding: 4
                }}
                title="Đăng xuất"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.84rem' }}>
              <Link to="/login" style={{ fontWeight: 500, color: 'var(--text)' }}>
                Đăng nhập
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Đăng ký
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
            style={{
              display: 'none',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer'
            }}
            className="mobile-menu-btn"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="drawer-enter"
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border)',
            background: 'var(--surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            fontSize: '0.92rem'
          }}
        >
          <Link to="/" onClick={() => setMobileOpen(false)}>Trang chủ</Link>
          <Link to="/products" onClick={() => setMobileOpen(false)}>Bộ sưu tập</Link>
          <Link to="/products?group=ao" onClick={() => setMobileOpen(false)}>Xem theo Áo</Link>
          <Link to="/products?group=quan" onClick={() => setMobileOpen(false)}>Xem theo Quần</Link>
          <Link to="/support" onClick={() => setMobileOpen(false)}>Hỗ trợ khách hàng</Link>
          {isAuthenticated && (
            <>
              <Link to="/profile" onClick={() => setMobileOpen(false)}>
                <User size={15} style={{ display: 'inline', marginRight: 6 }} />
                Thông tin tài khoản
              </Link>
              <Link to="/orders" onClick={() => setMobileOpen(false)}>
                <Package size={15} style={{ display: 'inline', marginRight: 6 }} />
                Đơn hàng của tôi
              </Link>
            </>
          )}
          {isAdmin && (
            <Link to="/admin" onClick={() => setMobileOpen(false)} style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Trang Quản Trị
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
