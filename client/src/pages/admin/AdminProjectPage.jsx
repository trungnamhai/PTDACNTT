import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Calendar, Users, Layers, DollarSign, MessageSquare } from 'lucide-react';
import api from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import { formatDate } from '../../utils/format';

const TEAM_MEMBERS = [
  { name: 'Trương Đình Đạt', msv: '2024603242', role: 'Scrum Master (SM)', rate: '100.000đ/h' },
  { name: 'Đỗ Thế Anh', msv: '2024603142', role: 'Product Owner (PO)', rate: '120.000đ/h' },
  { name: 'Trần Hoàng Nam', msv: '2024604304', role: 'Development Team', rate: '95.000đ/h' },
  { name: 'Trần Văn Trung', msv: '2024604243', role: 'Development Team', rate: '90.000đ/h' }
];

const RACI_MATRIX = [
  { task: 'Xác định tầm nhìn & mục tiêu sản phẩm', po: 'A, R', sm: 'C', nam: 'C', trung: 'C' },
  { task: 'Thu thập & quản lý yêu cầu (Product Backlog)', po: 'A, R', sm: 'C', nam: 'C', trung: 'C' },
  { task: 'Lập kế hoạch Sprint (Sprint Planning)', po: 'R', sm: 'R', nam: 'R', trung: 'R' },
  { task: 'Phân tích & làm rõ User Story', po: 'A, R', sm: 'C', nam: 'R', trung: 'R' },
  { task: 'Thiết kế & phát triển sản phẩm', po: 'C', sm: 'I', nam: 'R', trung: 'R' },
  { task: 'Kiểm thử & hoàn thiện sản phẩm', po: 'C', sm: 'I', nam: 'R', trung: 'R' },
  { task: 'Đánh giá sản phẩm (Sprint Review)', po: 'R', sm: 'R', nam: 'R', trung: 'R' },
  { task: 'Cải tiến quy trình (Sprint Retrospective)', po: 'C', sm: 'R', nam: 'R', trung: 'R' },
  { task: 'Quản lý tiến độ & loại bỏ trở ngại', po: 'I', sm: 'A, R', nam: 'R', trung: 'R' },
  { task: 'Nghiệm thu & bàn giao sản phẩm', po: 'A, R', sm: 'C', nam: 'R', trung: 'R' }
];

const SPRINTS = [
  {
    id: 1,
    name: 'Sprint 1: Khởi tạo & Chức năng cơ bản',
    period: '05/11/2026 – 14/11/2026 (10 ngày)',
    hours: 102,
    storyPoints: 11,
    budget: '75.500.000 VNĐ',
    tasks: [
      { code: 'C01.1 - RQ01', title: 'Xem theo Quần', owner: 'Trần Hoàng Nam', sp: 2.5, route: '/products?group=quan' },
      { code: 'C01.2 - RQ01', title: 'Xem theo Áo', owner: 'Trần Hoàng Nam', sp: 2.5, route: '/products?group=ao' },
      { code: 'C02.1 - RQ02', title: 'Đăng ký tài khoản (Bcrypt + Validate)', owner: 'Trần Văn Trung', sp: 3, route: '/register' },
      { code: 'C03.1 - RQ03', title: 'Đăng nhập hệ thống (JWT + Ghi nhớ)', owner: 'Trần Văn Trung', sp: 3, route: '/login' }
    ]
  },
  {
    id: 2,
    name: 'Sprint 2: Phát triển chức năng mua sắm',
    period: '15/11/2026 – 24/11/2026 (10 ngày)',
    hours: 123,
    storyPoints: 21,
    budget: '65.000.000 VNĐ',
    tasks: [
      { code: 'C04.1 - RQ04', title: 'Tìm kiếm không dấu & lọc theo danh mục', owner: 'Trần Hoàng Nam', sp: 5, route: '/products' },
      { code: 'C05.1 - RQ05', title: 'Xem chi tiết sản phẩm (Size, Màu, Tồn kho)', owner: 'Trần Hoàng Nam', sp: 3, route: '/products/1' },
      { code: 'C06.1 - RQ06', title: 'Quản lý giỏ hàng (Thêm/Sửa/Xóa/Tổng tiền)', owner: 'Trần Văn Trung', sp: 5, route: '/cart' },
      { code: 'C07.1 - RQ07', title: 'Đặt hàng, trừ tồn kho & theo dõi 4 trạng thái', owner: 'Trần Văn Trung', sp: 8, route: '/orders' }
    ]
  },
  {
    id: 3,
    name: 'Sprint 3: Quản trị, Thống kê & Bàn giao',
    period: '25/11/2026 – 04/12/2026 (10 ngày)',
    hours: 160,
    storyPoints: 18,
    budget: '85.000.000 VNĐ',
    tasks: [
      { code: 'C08.1 - RQ08', title: 'Quản lý danh mục sản phẩm (chặn xóa có SP)', owner: 'Trần Hoàng Nam', sp: 2.5, route: '/admin/products' },
      { code: 'C08.2 - RQ08', title: 'Quản lý sản phẩm (chặn xóa đã có đơn)', owner: 'Trần Hoàng Nam', sp: 2.5, route: '/admin/products' },
      { code: 'C09.1 - RQ09', title: 'Quản lý đơn hàng (4 trạng thái chuẩn)', owner: 'Trần Văn Trung', sp: 4, route: '/admin/orders' },
      { code: 'C09.2 - RQ09', title: 'Quản lý tài khoản (Tìm nhanh, Khóa/Mở khóa)', owner: 'Trần Văn Trung', sp: 4, route: '/admin/users' },
      { code: 'C10.1 - RQ10', title: 'Thống kê đơn hàng & Doanh thu (đơn Đã giao)', owner: 'Trần Hoàng Nam', sp: 5, route: '/admin' }
    ]
  }
];

const BUDGET_ITEMS = [
  { label: 'Sprint 1 (102 giờ)', amount: 75500000, pct: 30.2, color: '#1890ff' },
  { label: 'Sprint 2 (123 giờ)', amount: 65000000, pct: 26.0, color: '#9c5a3c' },
  { label: 'Sprint 3 (160 giờ)', amount: 85000000, pct: 34.0, color: '#52c41a' },
  { label: 'Tên miền & Hosting/VPS (1 năm)', amount: 3950000, pct: 1.6, color: '#722ed1' },
  { label: 'Dự phòng rủi ro', amount: 20550000, pct: 8.2, color: '#faad14' }
];

export default function AdminProjectPage() {
  const [selectedSprint, setSelectedSprint] = useState(0); // 0 = all
  const [supportItems, setSupportItems] = useState([]);

  const loadSupport = () => {
    api.get('/support').then((res) => setSupportItems(res.data)).catch(() => {});
  };

  useEffect(() => {
    loadSupport();
  }, []);

  const toggleSupportStatus = async (item) => {
    const nextStatus = item.status === 'open' ? 'resolved' : 'open';
    await api.patch(`/support/${item.id}`, { status: nextStatus });
    loadSupport();
  };

  const visibleSprints = selectedSprint === 0 ? SPRINTS : SPRINTS.filter((s) => s.id === selectedSprint);

  return (
    <AdminLayout
      title="Hồ sơ Dự án & Mô hình Agile Scrum"
      subtitle="Mã dự án: Kymie_N8_2026 · Nhóm 08 (20261IT6071003 – HaUI) · GVHD: ThS. Nguyễn Đức Lưu"
    >
      {/* Project Charter KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16, marginBottom: 26 }}>
        {[
          { label: 'Thời lượng thực hiện', value: '30 ngày (3 Sprint)', sub: '05/11/2026 – 04/12/2026', icon: Calendar },
          { label: 'Khối lượng & Velocity', value: '50 Story Points', sub: '385 giờ công · Hoàn thành 100%', icon: Layers },
          { label: 'Tổ dự án Agile/Scrum', value: '04 thành viên', sub: '1 SM · 1 PO · 2 Dev', icon: Users },
          { label: 'Tổng mức đầu tư dự kiến', value: '250.000.000 VNĐ', sub: 'Hợp đồng: 225,5tr · Dự phòng: 20,55tr', icon: DollarSign }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 6 }}>
                <Icon size={15} color="var(--accent)" />
                {item.label}
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{item.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>{item.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Agile Scrum / Trello Sprint Backlog Board */}
      <div className="card" style={{ padding: 22, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Bảng ánh xạ Sprint Backlog (Agile Scrum / Trello)</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
              Toàn bộ 10 User Story (RQ01–RQ10) được nghiệm thu qua 3 Sprint liên tiếp — nhấn vào từng hạng mục để kiểm thử trực tiếp.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 0, label: 'Cả 3 Sprint (50 SP)' },
              { id: 1, label: 'Sprint 1 (11 SP)' },
              { id: 2, label: 'Sprint 2 (21 SP)' },
              { id: 3, label: 'Sprint 3 (18 SP)' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedSprint(tab.id)}
                className={`btn btn-sm ${selectedSprint === tab.id ? 'btn-primary' : 'btn-outline'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {visibleSprints.map((sprint) => (
            <div key={sprint.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <div
                style={{
                  background: 'var(--surface-alt)',
                  padding: '12px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  borderBottom: '1px solid var(--border)'
                }}
              >
                <div style={{ fontWeight: 700 }}>{sprint.name}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {sprint.period} · <strong>{sprint.storyPoints} SP</strong> · {sprint.hours} giờ · {sprint.budget}
                </div>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    <th style={{ padding: '9px 14px' }}>Mã Task / RQ</th>
                    <th style={{ padding: '9px 14px' }}>Hạng mục chức năng</th>
                    <th style={{ padding: '9px 14px' }}>Phụ trách</th>
                    <th style={{ padding: '9px 14px', textAlign: 'center' }}>Story Point</th>
                    <th style={{ padding: '9px 14px', textAlign: 'center' }}>Trạng thái Trello</th>
                    <th style={{ padding: '9px 14px', textAlign: 'right' }}>Kiểm thử</th>
                  </tr>
                </thead>
                <tbody>
                  {sprint.tasks.map((t) => (
                    <tr key={t.code} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--accent-dark)' }}>{t.code}</td>
                      <td style={{ padding: '10px 14px' }}>{t.title}</td>
                      <td style={{ padding: '10px 14px', color: 'var(--text-muted)' }}>{t.owner}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 600 }}>{t.sp}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        <span className="badge badge-delivered">
                          <CheckCircle2 size={12} /> Done
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                        <Link to={t.route} className="btn btn-outline btn-sm" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
                          Mở <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>

      {/* RACI Matrix & Budget Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 22, marginBottom: 24 }}>
        {/* RACI */}
        <div className="card" style={{ padding: 22, overflowX: 'auto' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>Ma trận trách nhiệm RACI (Bảng 1.3)</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            A: Accountable · R: Responsible · C: Consulted · I: Informed
          </p>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
            <thead>
              <tr style={{ background: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', textAlign: 'center' }}>
                <th style={{ padding: '8px 10px', textAlign: 'left' }}>Công việc</th>
                <th style={{ padding: '8px 6px' }}>Thế Anh (PO)</th>
                <th style={{ padding: '8px 6px' }}>Đình Đạt (SM)</th>
                <th style={{ padding: '8px 6px' }}>Hoàng Nam</th>
                <th style={{ padding: '8px 6px' }}>Văn Trung</th>
              </tr>
            </thead>
            <tbody>
              {RACI_MATRIX.map((row) => (
                <tr key={row.task} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '8px 10px' }}>{row.task}</td>
                  <td style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 600 }}>{row.po}</td>
                  <td style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 600 }}>{row.sm}</td>
                  <td style={{ padding: '8px 6px', textAlign: 'center' }}>{row.nam}</td>
                  <td style={{ padding: '8px 6px', textAlign: 'center' }}>{row.trung}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Team + Budget */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>Tổ dự án & Định mức nhân công (Bảng 1.2 & 1.4)</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '7px 4px' }}>Họ tên</th>
                  <th style={{ padding: '7px 4px' }}>MSV</th>
                  <th style={{ padding: '7px 4px' }}>Vai trò</th>
                  <th style={{ padding: '7px 4px', textAlign: 'right' }}>Định mức</th>
                </tr>
              </thead>
              <tbody>
                {TEAM_MEMBERS.map((m) => (
                  <tr key={m.msv} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '8px 4px', fontWeight: 600 }}>{m.name}</td>
                    <td style={{ padding: '8px 4px', color: 'var(--text-muted)' }}>{m.msv}</td>
                    <td style={{ padding: '8px 4px' }}>{m.role}</td>
                    <td style={{ padding: '8px 4px', textAlign: 'right', fontWeight: 600 }}>{m.rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>Cơ cấu dự toán 250.000.000 VNĐ (Bảng 1.5)</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {BUDGET_ITEMS.map((b) => (
                <div key={b.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                    <span>{b.label}</span>
                    <strong>{b.amount.toLocaleString('vi-VN')} VNĐ ({b.pct}%)</strong>
                  </div>
                  <div style={{ height: 8, background: 'var(--surface-alt)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${b.pct}%`, height: '100%', background: b.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Support Requests (Product Backlog #12) */}
      <div className="card" style={{ padding: 22 }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageSquare size={18} color="var(--accent)" />
          Yêu cầu hỗ trợ khách hàng ({supportItems.length})
        </h2>
        {supportItems.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Chưa có yêu cầu hỗ trợ nào từ khách hàng. Khách hàng có thể gửi yêu cầu tại trang <Link to="/support" style={{ color: 'var(--accent-dark)', fontWeight: 600 }}>/support</Link>.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {supportItems.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: 14,
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 14,
                  flexWrap: 'wrap'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    {item.subject} {item.order_code && <span style={{ color: 'var(--accent-dark)' }}>({item.order_code})</span>}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 6px' }}>
                    {item.full_name} · {item.email} {item.phone ? `· ${item.phone}` : ''} · {formatDate(item.created_at)}
                  </div>
                  <p style={{ fontSize: '0.88rem' }}>{item.message}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={`badge ${item.status === 'resolved' ? 'badge-delivered' : 'badge-pending'}`}>
                    {item.status === 'resolved' ? 'Đã xử lý' : 'Đang chờ'}
                  </span>
                  <button onClick={() => toggleSupportStatus(item)} className="btn btn-outline btn-sm">
                    {item.status === 'resolved' ? 'Mở lại' : 'Đánh dấu đã xử lý'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
