import { useEffect, useState } from 'react';
import { Shield, Lock, Unlock, Search } from 'lucide-react';
import api from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatDate } from '../../utils/format';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadUsers = () => {
    setLoading(true);
    api
      .get('/admin/users')
      .then((res) => setUsers(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleRole = async (u) => {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Đổi vai trò của "${u.full_name}" thành ${nextRole.toUpperCase()}?`)) return;
    try {
      await api.patch(`/admin/users/${u.id}/role`, { role: nextRole });
      setMessage(`Đã cập nhật vai trò cho ${u.full_name}.`);
      loadUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể đổi vai trò.');
    }
  };

  const handleToggleActive = async (u) => {
    const nextActive = !u.is_active;
    try {
      await api.patch(`/admin/users/${u.id}/status`, { is_active: nextActive });
      setMessage(nextActive ? `Đã mở khóa tài khoản ${u.full_name}.` : `Đã khóa tài khoản ${u.full_name}.`);
      loadUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái.');
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.full_name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout title="Quản lý Tài khoản" subtitle="Phân quyền người dùng / quản trị viên và quản lý trạng thái hoạt động">
      {message && <div className="alert alert-success">{message}</div>}

      {/* Quick search bar (per C09.2 spec) */}
      <div className="card" style={{ padding: 14, marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 400 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-control"
            placeholder="Tìm nhanh theo họ tên, email hoặc SĐT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 36 }}
          />
        </div>
        <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Hiển thị {filteredUsers.length} / {users.length} tài khoản
        </span>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Đang tải danh sách tài khoản...</p>
      ) : filteredUsers.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
          Không tìm thấy tài khoản phù hợp.
        </div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'var(--surface-alt)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '12px 14px' }}>Họ tên & Email</th>
                <th style={{ padding: '12px 14px' }}>Liên hệ</th>
                <th style={{ padding: '12px 14px' }}>Vai trò</th>
                <th style={{ padding: '12px 14px' }}>Đơn hàng / Chi tiêu</th>
                <th style={{ padding: '12px 14px' }}>Trạng thái</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600 }}>
                        {u.full_name} {isSelf && <span style={{ fontSize: '0.78rem', color: 'var(--accent)' }}>(Bạn)</span>}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Tạo: {formatDate(u.created_at)}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div>{u.phone || '—'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: 200 }}>{u.address || '—'}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className={`badge ${u.role === 'admin' ? 'badge-shipping' : 'badge-confirmed'}`}>
                        {u.role === 'admin' ? 'Quản trị (Admin)' : 'Khách hàng'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600 }}>{u.order_count} đơn</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--accent-dark)' }}>{formatPrice(u.total_spent)}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className={`badge ${u.is_active ? 'badge-delivered' : 'badge-cancelled'}`}>
                        {u.is_active ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 8 }}>
                        <button
                          onClick={() => handleToggleRole(u)}
                          disabled={isSelf}
                          className="btn btn-outline btn-sm"
                          title="Đổi vai trò"
                        >
                          <Shield size={14} />
                          {u.role === 'admin' ? 'Hạ User' : 'Lên Admin'}
                        </button>
                        <button
                          onClick={() => handleToggleActive(u)}
                          disabled={isSelf}
                          className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-outline'}`}
                          title={u.is_active ? 'Khóa tài khoản' : 'Mở khóa'}
                        >
                          {u.is_active ? <Lock size={14} /> : <Unlock size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
