import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { formatPrice, formatDate } from '../../utils/format';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadOrders = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search.trim()) params.set('q', search.trim());

    api
      .get(`/orders?${params.toString()}`)
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadOrders();
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setMessage('Đã cập nhật trạng thái đơn hàng.');
      loadOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi cập nhật trạng thái.');
    }
  };

  return (
    <AdminLayout title="Quản lý Đơn hàng" subtitle="Theo dõi, tìm kiếm và cập nhật trạng thái giao hàng cho khách">
      {message && <div className="alert alert-success">{message}</div>}

      {/* Filter bar */}
      <div className="card" style={{ padding: 16, marginBottom: 22, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, flex: '1 1 280px', maxWidth: 420 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              placeholder="Tìm mã đơn, tên khách, SĐT..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 36 }}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            Tìm
          </button>
        </form>

        <select
          className="form-control"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ width: 'auto', minWidth: 190 }}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="shipping">Đang giao hàng</option>
          <option value="delivered">Đã giao thành công</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Đang tải đơn hàng...</p>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Không tìm thấy đơn hàng nào.
        </div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'var(--surface-alt)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '12px 14px' }}>Mã đơn</th>
                <th style={{ padding: '12px 14px' }}>Khách hàng</th>
                <th style={{ padding: '12px 14px' }}>Sản phẩm</th>
                <th style={{ padding: '12px 14px' }}>Tổng tiền</th>
                <th style={{ padding: '12px 14px' }}>Trạng thái</th>
                <th style={{ padding: '12px 14px' }}>Cập nhật</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} style={{ borderBottom: '1px solid var(--border)', verticalAlign: 'top' }}>
                  <td style={{ padding: '14px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--accent-dark)' }}>{order.order_code}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{formatDate(order.created_at)}</div>
                  </td>
                  <td style={{ padding: '14px' }}>
                    <div style={{ fontWeight: 600 }}>{order.customer_name}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{order.customer_phone}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: 220 }}>{order.shipping_address}</div>
                  </td>
                  <td style={{ padding: '14px' }}>
                    {order.items?.map((it) => (
                      <div key={it.id} style={{ fontSize: '0.84rem', marginBottom: 4 }}>
                        • {it.product_name} ({it.size}) × {it.quantity}
                      </div>
                    ))}
                  </td>
                  <td style={{ padding: '14px', fontWeight: 700 }}>{formatPrice(order.total_amount)}</td>
                  <td style={{ padding: '14px' }}>
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td style={{ padding: '14px' }}>
                    <select
                      className="form-control"
                      value={order.status}
                      disabled={order.status === 'delivered' || order.status === 'cancelled'}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      style={{ padding: '6px 10px', fontSize: '0.84rem', minWidth: 150 }}
                      title={
                        order.status === 'delivered' || order.status === 'cancelled'
                          ? 'Không thể thay đổi trạng thái đơn hàng đã hoàn tất hoặc đã hủy'
                          : 'Cập nhật trạng thái'
                      }
                    >
                      <option value="pending">Chờ xác nhận</option>
                      <option value="confirmed">Đã xác nhận</option>
                      <option value="shipping">Đang giao hàng</option>
                      <option value="delivered">Đã giao thành công</option>
                      <option value="cancelled">Đã hủy</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
