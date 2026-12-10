const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function getCartForUser(userId) {
  return db.prepare(`
    SELECT ci.id, ci.product_id, ci.size, ci.color, ci.quantity,
           p.name, p.price, p.original_price, p.image_url, p.stock
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
    ORDER BY ci.created_at DESC
  `).all(userId);
}

// GET /api/cart
router.get('/', requireAuth, (req, res) => {
  try {
    const items = getCartForUser(req.user.id);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    res.json({ items, total });
  } catch (err) {
    res.status(500).json({ message: 'Không thể tải giỏ hàng.' });
  }
});

// POST /api/cart
router.post('/', requireAuth, (req, res) => {
  try {
    const { product_id, size = 'M', color = '', quantity = 1 } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    const product = db.prepare('SELECT id, stock FROM products WHERE id = ?').get(product_id);
    if (!product) {
      return res.status(404).json({ message: 'Sản phẩm không tồn tại.' });
    }
    if (product.stock < qty) {
      return res.status(400).json({ message: 'Số lượng sản phẩm trong kho không đủ.' });
    }

    const existing = db.prepare(`
      SELECT id, quantity FROM cart_items
      WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?
    `).get(req.user.id, product_id, size, color);

    if (existing) {
      const newQty = Math.min(product.stock, existing.quantity + qty);
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, existing.id);
    } else {
      db.prepare(`
        INSERT INTO cart_items (user_id, product_id, size, color, quantity)
        VALUES (?, ?, ?, ?, ?)
      `).run(req.user.id, product_id, size, color, qty);
    }

    const items = getCartForUser(req.user.id);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    res.status(201).json({ message: 'Đã thêm vào giỏ hàng.', items, total });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ message: 'Lỗi khi thêm vào giỏ hàng.' });
  }
});

// PUT /api/cart/:id
router.put('/:id', requireAuth, (req, res) => {
  try {
    const qty = Number(req.body.quantity);
    if (!qty || qty < 1) {
      return res.status(400).json({ message: 'Số lượng phải lớn hơn 0.' });
    }

    const item = db.prepare(`
      SELECT ci.id, p.stock FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.id = ? AND ci.user_id = ?
    `).get(req.params.id, req.user.id);

    if (!item) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm trong giỏ.' });
    }
    if (qty > item.stock) {
      return res.status(400).json({ message: `Chỉ còn ${item.stock} sản phẩm trong kho.` });
    }

    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(qty, item.id);
    const items = getCartForUser(req.user.id);
    const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    res.json({ items, total });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi cập nhật giỏ hàng.' });
  }
});

// DELETE /api/cart/:id
router.delete('/:id', requireAuth, (req, res) => {
  try {
    db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    const items = getCartForUser(req.user.id);
    const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    res.json({ message: 'Đã xóa khỏi giỏ hàng.', items, total });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi xóa sản phẩm khỏi giỏ.' });
  }
});

// DELETE /api/cart
router.delete('/', requireAuth, (req, res) => {
  try {
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
    res.json({ message: 'Đã làm trống giỏ hàng.', items: [], total: 0 });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi xóa giỏ hàng.' });
  }
});

module.exports = router;
