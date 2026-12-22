import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer
      style={{
        marginTop: 96,
        background: '#141413',
        color: '#e5e0d8',
        padding: '64px 0 32px'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 40,
            paddingBottom: 44,
            borderBottom: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <div>
            <h3 className="font-serif" style={{ fontSize: '1.7rem', letterSpacing: '0.2em', fontWeight: 600, marginBottom: 14 }}>
              KYMIE
            </h3>
            <p style={{ color: '#9c968d', fontSize: '0.88rem', lineHeight: 1.75, maxWidth: 280 }}>
              Thời trang nữ thiết kế tối giản, chú trọng phom dáng và chất liệu tự nhiên cho nhịp sống hiện đại.
            </p>
          </div>

          <div>
            <h4 className="eyebrow" style={{ color: '#e5e0d8', marginBottom: 16 }}>Cửa hàng</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem', color: '#9c968d' }}>
              <Link to="/products">Bộ sưu tập</Link>
              <Link to="/products?group=ao">Xem theo Áo</Link>
              <Link to="/products?group=quan">Xem theo Quần</Link>
              <Link to="/cart">Giỏ hàng</Link>
              <Link to="/orders">Theo dõi đơn hàng</Link>
              <Link to="/support">Hỗ trợ khách hàng</Link>
            </div>
          </div>

          <div>
            <h4 className="eyebrow" style={{ color: '#e5e0d8', marginBottom: 16 }}>Liên hệ</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem', color: '#9c968d' }}>
              <span>Số 261 – 263 Khánh Hội, Cầu Giấy, Hà Nội</span>
              <span>Hotline: 0912.345.678 (Hỗ trợ 24/24)</span>
              <span>kymie.fashion@gmail.com</span>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: 24,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.8rem',
            color: '#78736b'
          }}
        >
          <span>© 2026 KYMIE — Dự án Kymie_N8_2026 (Nhóm 08 · HaUI).</span>
          <span>261 – 263 Khánh Hội, Cầu Giấy, Hà Nội</span>
        </div>
      </div>
    </footer>
  );
}
