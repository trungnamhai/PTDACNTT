import { NavLink, Link } from 'react-router-dom';
import { BarChart3, Package, ShoppingBag, Users, ArrowLeft, Kanban } from 'lucide-react';

export default function AdminLayout({ title, subtitle, children }) {
  const navItems = [
    { to: '/admin', label: 'Thống kê đơn hàng', icon: BarChart3, end: true },
    { to: '/admin/products', label: 'Sản phẩm & Danh mục', icon: ShoppingBag },
    { to: '/admin/orders', label: 'Quản lý đơn hàng', icon: Package },
    { to: '/admin/users', label: 'Quản lý tài khoản', icon: Users },
    { to: '/admin/project', label: 'Mô hình Agile/Scrum', icon: Kanban }
  ];

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 72px)', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 260,
          background: 'var(--surface)',
          borderRight: '1px solid var(--border)',
          padding: '28px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          flexShrink: 0
        }}
      >
        <div style={{ padding: '0 12px 16px', borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontWeight: 700 }}>
            Kymie Admin
          </span>
          <div className="font-serif" style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: 2 }}>
            Quản trị hệ thống
          </div>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '11px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.92rem',
                fontWeight: isActive ? 600 : 500,
                background: isActive ? 'var(--accent-light)' : 'transparent',
                color: isActive ? 'var(--accent-dark)' : 'var(--text)'
              })}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              fontSize: '0.88rem',
              color: 'var(--text-muted)'
            }}
          >
            <ArrowLeft size={16} />
            Về trang cửa hàng
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '32px 36px', overflowX: 'auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 className="font-serif" style={{ fontSize: '1.85rem', fontWeight: 700 }}>
            {title}
          </h1>
          {subtitle && (
            <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: '0.94rem' }}>
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </main>
    </div>
  );
}
