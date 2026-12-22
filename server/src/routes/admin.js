const express = require('express');
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/stats (Order & Revenue statistics with optional date range)
router.get('/stats', requireAdmin, (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({ message: 'Khoảng thời gian thống kê không hợp lệ.' });
    }

    const dateConditions = [];
    const dateParams = [];
    if (startDate) {
      dateConditions.push('substr(created_at, 1, 10) >= ?');
      dateParams.push(startDate);
    }
    if (endDate) {
      dateConditions.push('substr(created_at, 1, 10) <= ?');
      dateParams.push(endDate);
    }

    const whereDate = dateConditions.length ? 'WHERE ' + dateConditions.join(' AND ') : '';
    const andDate = dateConditions.length ? ' AND ' + dateConditions.join(' AND ') : '';
    const andOrderDate = dateConditions.length
      ? ' AND ' + dateConditions.map((c) => c.replace('created_at', 'o.created_at')).join(' AND ')
      : '';

    // Theo Bảng 3.15 Daily Scrum Sprint 3 (PO Đỗ Thế Anh):
    // Thống nhất công thức tính doanh thu CHỈ tính đơn Đã giao (delivered).
    const deliveredRevenueRow = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) AS revenue
      FROM orders
      WHERE status = 'delivered' ${andDate}
    `).get(...dateParams);

    const totalOrders = db.prepare(`SELECT COUNT(*) AS count FROM orders ${whereDate}`).get(...dateParams).count;
    const deliveredOrders = db.prepare(`SELECT COUNT(*) AS count FROM orders WHERE status = 'delivered' ${andDate}`).get(...dateParams).count;
    const cancelledOrders = db.prepare(`SELECT COUNT(*) AS count FROM orders WHERE status = 'cancelled' ${andDate}`).get(...dateParams).count;
    const pendingOrders = db.prepare(`SELECT COUNT(*) AS count FROM orders WHERE status = 'pending' ${andDate}`).get(...dateParams).count;
    const shippingOrders = db.prepare(`SELECT COUNT(*) AS count FROM orders WHERE status = 'shipping' ${andDate}`).get(...dateParams).count;
    const totalUsers = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'user'").get().count;
    const totalProducts = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
    const totalCategories = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;

    const ordersByStatus = db.prepare(`
      SELECT status, COUNT(*) AS count, COALESCE(SUM(total_amount), 0) AS amount
      FROM orders
      ${whereDate}
      GROUP BY status
    `).all(...dateParams);

    // Revenue by day (chỉ tính đơn Đã giao)
    const dailyRevenue = db.prepare(`
      SELECT substr(created_at, 1, 10) AS date,
             COUNT(*) AS orders,
             COALESCE(SUM(total_amount), 0) AS revenue
      FROM orders
      WHERE status = 'delivered' ${andDate}
      GROUP BY substr(created_at, 1, 10)
      ORDER BY date ASC
      LIMIT 31
    `).all(...dateParams);

    // Top selling products (từ đơn Đã giao)
    const topProducts = db.prepare(`
      SELECT oi.product_id, oi.product_name, oi.product_image,
             SUM(oi.quantity) AS total_sold,
             SUM(oi.price * oi.quantity) AS total_revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE o.status = 'delivered' ${andOrderDate}
      GROUP BY oi.product_id, oi.product_name
      ORDER BY total_sold DESC
      LIMIT 5
    `).all(...dateParams);

    // Revenue by category (từ đơn Đã giao)
    const categoryStats = db.prepare(`
      SELECT c.name, COUNT(DISTINCT p.id) AS product_count,
             COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.quantity ELSE 0 END), 0) AS sold_qty,
             COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.price * oi.quantity ELSE 0 END), 0) AS revenue
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      LEFT JOIN order_items oi ON oi.product_id = p.id
      LEFT JOIN orders o ON o.id = oi.order_id AND o.status = 'delivered' ${andOrderDate}
      GROUP BY c.id
      ORDER BY revenue DESC
    `).all(...dateParams);

    res.json({
      summary: {
        totalRevenue: deliveredRevenueRow.revenue,
        deliveredRevenue: deliveredRevenueRow.revenue,
        totalOrders,
        deliveredOrders,
        cancelledOrders,
        pendingOrders,
        shippingOrders,
        successRate: totalOrders > 0 ? Math.round((deliveredOrders / totalOrders) * 100) : 0,
        totalUsers,
        totalProducts,
        totalCategories
      },
      ordersByStatus,
      dailyRevenue,
      topProducts,
      categoryStats
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ message: 'Lỗi khi tải thống kê.' });
  }
});

// GET /api/admin/users
router.get('/users', requireAdmin, (req, res) => {
  try {
    const users = db.prepare(`
      SELECT u.id, u.full_name, u.email, u.phone, u.address, u.role, u.is_active, u.created_at,
             COUNT(o.id) AS order_count,
             COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `).all();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Không thể tải danh sách tài khoản.' });
  }
});

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', requireAdmin, (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Vai trò không hợp lệ.' });
    }
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'Không thể tự thay đổi vai trò của chính mình.' });
    }

    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
    const updated = db.prepare('SELECT id, full_name, email, phone, address, role, is_active, created_at FROM users WHERE id = ?').get(req.params.id);
    res.json({ message: 'Cập nhật vai trò thành công.', user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi cập nhật vai trò.' });
  }
});

// PATCH /api/admin/users/:id/status
router.patch('/users/:id/status', requireAdmin, (req, res) => {
  try {
    const { is_active } = req.body;
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'Không thể tự khóa tài khoản của chính mình.' });
    }

    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(is_active ? 1 : 0, req.params.id);
    const updated = db.prepare('SELECT id, full_name, email, phone, address, role, is_active, created_at FROM users WHERE id = ?').get(req.params.id);
    res.json({ message: is_active ? 'Đã mở khóa tài khoản.' : 'Đã khóa tài khoản.', user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái tài khoản.' });
  }
});

module.exports = router;
