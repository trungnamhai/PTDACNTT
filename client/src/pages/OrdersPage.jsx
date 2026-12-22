import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Package, Truck, Clock, XCircle } from 'lucide-react';
import api from '../services/api';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { formatPrice, formatDate, FALLBACK_IMAGE } from '../utils/format';

// 03 bước tiến trình tương ứng 04 trạng thái chuẩn theo báo cáo (Chờ xác nhận -> Đang giao -> Đã giao | Đã hủy)
const TRACKING_STEPS = [
  { key: 'pending', label: 'Chờ xác nhận', icon: Clock },
  { key: 'shipping', label: 'Đang giao', icon: Truck },
  { key: 'delivered', label: 'Đã giao', icon: Package }
];

export default function OrdersPage() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(location.state?.orderSuccess ? 'Đặt hàng thành công! Bạn có thể theo dõi trạng thái đơn hàng bên dưới.' : '');

  const fetchOrders = () => {
    setLoading(true);
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Bạn có chắc muốn hủy đơn hàng này không?')) return;
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      setBanner('Đã hủy đơn hàng thành công.');
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể hủy đơn hàng.');
    }
  };

  const getStepIndex = (status) => TRACKING_STEPS.findIndex((s) => s.key === status);

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 8 }}>
        Đơn hàng & Theo dõi vận chuyển
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>
        Xem lại lịch sử mua hàng và cập nhật tiến trình giao hàng theo thời gian thực.
      </p>

      {banner && <div className="alert alert-success">{banner}</div>}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Đang tải đơn hàng...</p>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <Package size={44} color="var(--text-muted)" style={{ margin: '0 auto 14px' }} />
          <h3 style={{ marginBottom: 8 }}>Bạn chưa có đơn hàng nào</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Hãy chọn cho mình những bộ trang phục ưng ý tại Kymie!
          </p>
          <Link to="/products" className="btn btn-primary">
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {orders.map((order) => {
            const currentIdx = getStepIndex(order.status);
            return (
              <div key={order.id} className="card" style={{ padding: 24 }}>
                {/* Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 12,
                    paddingBottom: 16,
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                      Mã đơn: <span style={{ color: 'var(--accent-dark)' }}>{order.order_code}</span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      Đặt lúc: {formatDate(order.created_at)} · Thanh toán:{' '}
                      {order.payment_method === 'BANK_TRANSFER' ? 'Chuyển khoản' : 'COD'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <OrderStatusBadge status={order.status} />
                    {order.status === 'pending' && (
                      <button onClick={() => handleCancelOrder(order.id)} className="btn btn-danger btn-sm">
                        Hủy đơn
                      </button>
                    )}
                  </div>
                </div>

                {/* Tracking Timeline */}
                {order.status === 'cancelled' ? (
                  <div
                    style={{
                      margin: '18px 0',
                      padding: 12,
                      borderRadius: 'var(--radius-sm)',
                      background: '#fef2f2',
                      color: '#991b1b',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: '0.9rem',
                      fontWeight: 600
                    }}
                  >
                    <XCircle size={18} />
                    Đơn hàng đã bị hủy
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 10,
                      margin: '22px 0',
                      padding: '14px 16px',
                      background: 'var(--surface-alt)',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    {TRACKING_STEPS.map((step, idx) => {
                      const Icon = step.icon;
                      const active = idx <= currentIdx;
                      return (
                        <div
                          key={step.key}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center',
                            gap: 6,
                            opacity: active ? 1 : 0.4
                          }}
                        >
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: active ? 'var(--accent)' : 'var(--border)',
                              color: active ? '#fff' : 'var(--text-muted)'
                            }}
                          >
                            <Icon size={17} />
                          </div>
                          <span style={{ fontSize: '0.82rem', fontWeight: active ? 700 : 500 }}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {order.items?.map((it) => (
                    <div key={it.id} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <img
                        src={it.product_image || FALLBACK_IMAGE}
                        alt={it.product_name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        style={{ width: 54, height: 68, objectFit: 'cover', borderRadius: 6 }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{it.product_name}</div>
                        <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                          Size: {it.size} {it.color ? `· ${it.color}` : ''} × {it.quantity}
                        </div>
                      </div>
                      <div style={{ fontWeight: 600 }}>{formatPrice(it.price * it.quantity)}</div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div
                  style={{
                    marginTop: 16,
                    paddingTop: 14,
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                    alignItems: 'center'
                  }}
                >
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    Giao đến: <strong>{order.customer_name}</strong> ({order.customer_phone}) — {order.shipping_address}
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                    Tổng tiền: <span style={{ color: 'var(--accent-dark)' }}>{formatPrice(order.total_amount)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
