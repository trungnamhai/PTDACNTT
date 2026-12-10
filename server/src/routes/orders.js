const express = require('express');
const { db } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const VALID_STATUSES = ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'];

function attachItemsToOrders(orders) {
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  return orders.map(order => ({
    ...order,
    items: getItems.all(order.id)
  }));
}

// POST /api/orders (Customer checkout)
router.post('/', requireAuth, (req, res) => {
  try {
    const { customer_name, customer_phone, shipping_address, payment_method = 'COD', note = '' } = req.body;

    if (!customer_name || !customer_phone || !shipping_address) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.' });
    }

    const cartItems = db.prepare(`
      SELECT ci.*, p.name, p.price, p.stock, p.image_url
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = ?
    `).all(req.user.id);

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Giỏ hàng của bạn đang trống.' });
    }

    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return res.status(400).json({
          message: `Sản phẩm "${item.name}" chỉ còn ${item.stock} sản phẩm trong kho.`
        });
      }
    }

    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const now = new Date();
    const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randPart = Math.floor(100 + Math.random() * 900);
    const orderCode = `KYM-${datePart}-${randPart}`;

    let createdOrderId;
    db.exec('BEGIN TRANSACTION');
    try {
      const orderRes = db.prepare(`
        INSERT INTO orders (order_code, user_id, customer_name, customer_phone, shipping_address, payment_method, note, total_amount, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
      `).run(
        orderCode,
        req.user.id,
        customer_name.trim(),
        customer_phone.trim(),
        shipping_address.trim(),
        payment_method,
        note.trim(),
        totalAmount
      );

      createdOrderId = orderRes.lastInsertRowid;

      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, product_image, size, color, price, quantity)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

      for (const item of cartItems) {
        insertItem.run(
          createdOrderId,
          item.product_id,
          item.name,
          item.image_url,
          item.size,
          item.color,
          item.price,
          item.quantity
        );
        updateStock.run(item.quantity, item.product_id);
      }

      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
      db.exec('COMMIT');
    } catch (txErr) {
      db.exec('ROLLBACK');
      throw txErr;
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(createdOrderId);
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(createdOrderId);

    res.status(201).json({
      message: 'Đặt hàng thành công!',
      order: { ...order, items }
    });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ message: 'Lỗi khi tạo đơn hàng.' });
  }
});

// GET /api/orders/my (Customer order history & tracking)
router.get('/my', requireAuth, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC
    `).all(req.user.id);

    res.json(attachItemsToOrders(orders));
  } catch (err) {
    res.status(500).json({ message: 'Không thể tải danh sách đơn hàng.' });
  }
});

// PATCH /api/orders/:id/cancel (Customer can cancel if pending)
router.patch('/:id/cancel', requireAuth, (req, res) => {
  try {
    const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!order) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
    }
    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'Chỉ có thể hủy đơn hàng đang ở trạng thái Chờ xác nhận.' });
    }

    db.exec('BEGIN TRANSACTION');
    try {
      db.prepare("UPDATE orders SET status = 'cancelled', updated_at = datetime('now', 'localtime') WHERE id = ?").run(order.id);
      const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id);
      const restoreStock = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
      for (const it of items) {
        if (it.product_id) restoreStock.run(it.quantity, it.product_id);
      }
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }

    res.json({ message: 'Đã hủy đơn hàng thành công.' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi hủy đơn hàng.' });
  }
});

// GET /api/orders (Admin: list all orders with optional status filter)
router.get('/', requireAdmin, (req, res) => {
  try {
    const { status, q } = req.query;
    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      conditions.push('o.status = ?');
      params.push(status);
    }
    if (q && q.trim()) {
      conditions.push('(o.order_code LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)');
      const kw = `%${q.trim()}%`;
      params.push(kw, kw, kw);
    }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
    const orders = db.prepare(`
      SELECT o.*, u.email AS user_email
      FROM orders o
      JOIN users u ON u.id = o.user_id
      ${where}
      ORDER BY o.created_at DESC, o.id DESC
    `).all(...params);

    res.json(attachItemsToOrders(orders));
  } catch (err) {
    res.status(500).json({ message: 'Không thể tải danh sách đơn hàng.' });
  }
});

// PATCH /api/orders/:id/status (Admin update order status)
router.patch('/:id/status', requireAdmin, (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Trạng thái đơn hàng không hợp lệ.' });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
    }

    if (order.status === 'delivered' || order.status === 'cancelled') {
      return res.status(400).json({ message: 'Không thể thay đổi trạng thái của đơn hàng đã hoàn tất hoặc đã hủy.' });
    }

    db.exec('BEGIN TRANSACTION');
    try {
      // Restore stock if cancelling a non-cancelled order
      if (status === 'cancelled' && order.status !== 'cancelled') {
        const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id);
        const restoreStock = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
        for (const it of items) {
          if (it.product_id) restoreStock.run(it.quantity, it.product_id);
        }
      }

      db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now', 'localtime') WHERE id = ?").run(status, order.id);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    res.json({ message: 'Cập nhật trạng thái đơn hàng thành công.', order: { ...updated, items } });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi cập nhật trạng thái đơn hàng.' });
  }
});

module.exports = router;
