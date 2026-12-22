import { useEffect, useState } from 'react';
import { DollarSign, Package, ShoppingBag, CheckCircle2, XCircle } from 'lucide-react';
import api from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { formatPrice, FALLBACK_IMAGE } from '../../utils/format';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filterError, setFilterError] = useState('');

  const fetchStats = (sDate = startDate, eDate = endDate) => {
    setFilterError('');
    if (sDate && eDate && sDate > eDate) {
      setFilterError('Khoảng thời gian thống kê không hợp lệ (ngày bắt đầu lớn hơn ngày kết thúc).');
      return;
    }
    setLoading(true);
    const params = new URLSearchParams();
    if (sDate) params.set('startDate', sDate);
    if (eDate) params.set('endDate', eDate);

    api
      .get(`/admin/stats?${params.toString()}`)
      .then((res) => setStats(res.data))
      .catch((err) => setFilterError(err.response?.data?.message || 'Không thể tải thống kê.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStats('', '');
  }, []);

  if (loading || !stats) {
    return (
      <AdminLayout title="Thống kê đơn hàng" subtitle="Tổng quan doanh thu, đơn hàng và sản phẩm bán chạy">
        <p style={{ color: 'var(--text-muted)' }}>Đang tải dữ liệu thống kê...</p>
      </AdminLayout>
    );
  }

  const { summary, ordersByStatus, dailyRevenue, topProducts, categoryStats } = stats;
  const maxDailyRev = Math.max(...dailyRevenue.map((d) => d.revenue), 1);

  // Theo C10.1 & Bảng 3.15 Daily Scrum Sprint 3: Doanh thu chỉ tính đơn Đã giao
  const kpis = [
    {
      label: 'Tổng doanh thu (Đơn Đã giao)',
      value: formatPrice(summary.deliveredRevenue),
      icon: DollarSign,
      color: '#9c5a3c'
    },
    {
      label: 'Tổng số đơn hàng',
      value: `${summary.totalOrders} đơn`,
      icon: Package,
      color: '#1890ff'
    },
    {
      label: 'Đơn thành công (Đã giao)',
      value: `${summary.deliveredOrders ?? 0} đơn (${summary.successRate ?? 0}%)`,
      icon: CheckCircle2,
      color: '#52c41a'
    },
    {
      label: 'Đơn đã hủy',
      value: `${summary.cancelledOrders ?? 0} đơn`,
      icon: XCircle,
      color: '#ff4d4f'
    }
  ];

  return (
    <AdminLayout title="Thống kê đơn hàng" subtitle="Tổng quan doanh thu, trạng thái đơn hàng và sản phẩm bán chạy tại Kymie">
      {/* Date Range Filter (per C10.1 spec) */}
      <div className="card" style={{ padding: 16, marginBottom: 22, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: 4 }}>Từ ngày</label>
          <input
            type="date"
            className="form-control"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{ width: 'auto' }}
          />
        </div>
        <div>
          <label className="form-label" style={{ display: 'block', marginBottom: 4 }}>Đến ngày</label>
          <input
            type="date"
            className="form-control"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={{ width: 'auto' }}
          />
        </div>
        <button onClick={() => fetchStats(startDate, endDate)} className="btn btn-primary btn-sm" style={{ height: 38 }}>
          Thống kê
        </button>
        {(startDate || endDate) && (
          <button
            onClick={() => {
              setStartDate('');
              setEndDate('');
              fetchStats('', '');
            }}
            className="btn btn-outline btn-sm"
            style={{ height: 38 }}
          >
            Đặt lại
          </button>
        )}
      </div>

      {filterError && <div className="alert alert-error">{filterError}</div>}

      {summary.totalOrders === 0 && !filterError && (
        <div className="alert" style={{ background: '#fffbe6', color: '#ad6800', border: '1px solid #ffe58f' }}>
          Chưa có dữ liệu đơn hàng trong khoảng thời gian đã chọn.
        </div>
      )}

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 18,
          marginBottom: 28
        }}
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: `${kpi.color}18`,
                  color: kpi.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Icon size={22} />
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{kpi.label}</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 2 }}>{kpi.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 22, marginBottom: 28 }}>
        {/* Daily Revenue */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 18 }}>Doanh thu theo ngày</h3>
          {dailyRevenue.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Chưa có dữ liệu doanh thu.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {dailyRevenue.map((d) => (
                <div key={d.date}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                    <span>
                      <strong>{d.date}</strong> ({d.orders} đơn)
                    </span>
                    <span style={{ fontWeight: 600, color: 'var(--accent-dark)' }}>{formatPrice(d.revenue)}</span>
                  </div>
                  <div style={{ height: 10, background: 'var(--surface-alt)', borderRadius: 999, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${Math.max(6, (d.revenue / maxDailyRev) * 100)}%`,
                        height: '100%',
                        background: 'var(--accent)',
                        borderRadius: 999
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orders by Status */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 18 }}>Đơn hàng theo trạng thái</h3>
          {ordersByStatus.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Chưa có đơn hàng nào.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ordersByStatus.map((row) => (
                <div
                  key={row.status}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    background: 'var(--surface-alt)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <OrderStatusBadge status={row.status} />
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700 }}>{row.count} đơn</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{formatPrice(row.amount)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Products & Category Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 22 }}>
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingBag size={18} color="var(--accent)" />
            Top sản phẩm bán chạy
          </h3>
          {topProducts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Chưa có dữ liệu bán hàng.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {topProducts.map((p, idx) => (
                <div key={p.product_name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontWeight: 700, width: 22, color: 'var(--text-muted)' }}>#{idx + 1}</span>
                  <img
                    src={p.product_image || FALLBACK_IMAGE}
                    alt={p.product_name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    style={{ width: 44, height: 54, objectFit: 'cover', borderRadius: 6 }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{p.product_name}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Đã bán: {p.total_sold}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--accent-dark)' }}>{formatPrice(p.total_revenue)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 16 }}>Hiệu quả theo danh mục</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)' }}>
                <th style={{ padding: '8px 4px' }}>Danh mục</th>
                <th style={{ padding: '8px 4px', textAlign: 'center' }}>SP</th>
                <th style={{ padding: '8px 4px', textAlign: 'center' }}>Đã bán</th>
                <th style={{ padding: '8px 4px', textAlign: 'right' }}>Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {categoryStats.map((c) => (
                <tr key={c.name} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 4px', fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '10px 4px', textAlign: 'center' }}>{c.product_count}</td>
                  <td style={{ padding: '10px 4px', textAlign: 'center' }}>{c.sold_qty}</td>
                  <td style={{ padding: '10px 4px', textAlign: 'right', fontWeight: 600 }}>{formatPrice(c.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
