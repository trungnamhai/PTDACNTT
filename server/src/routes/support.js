const express = require('express');
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/support (Product Backlog #12 - Hỗ trợ khách hàng)
router.post('/', (req, res) => {
  try {
    const { user_id = null, full_name, email, phone = '', order_code = '', subject, message } = req.body;
    if (!full_name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ họ tên, email, chủ đề và nội dung cần hỗ trợ.' });
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'Định dạng email không hợp lệ.' });
    }

    const result = db.prepare(`
      INSERT INTO support_requests (user_id, full_name, email, phone, order_code, subject, message)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      user_id ? Number(user_id) : null,
      full_name.trim(),
      email.trim().toLowerCase(),
      phone.trim(),
      order_code.trim(),
      subject.trim(),
      message.trim()
    );

    const created = db.prepare('SELECT * FROM support_requests WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({
      message: 'Gửi yêu cầu hỗ trợ thành công! Đội ngũ Kymie sẽ phản hồi trong thời gian sớm nhất.',
      request: created
    });
  } catch (err) {
    console.error('Create support request error:', err);
    res.status(500).json({ message: 'Lỗi khi gửi yêu cầu hỗ trợ.' });
  }
});

// GET /api/support (Admin: list support requests)
router.get('/', requireAdmin, (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM support_requests ORDER BY created_at DESC, id DESC').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Không thể tải danh sách yêu cầu hỗ trợ.' });
  }
});

// PATCH /api/support/:id (Admin: mark resolved/open)
router.patch('/:id', requireAdmin, (req, res) => {
  try {
    const { status } = req.body;
    if (!['open', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
    }
    db.prepare('UPDATE support_requests SET status = ? WHERE id = ?').run(status, req.params.id);
    const updated = db.prepare('SELECT * FROM support_requests WHERE id = ?').get(req.params.id);
    res.json({ message: 'Đã cập nhật trạng thái hỗ trợ.', request: updated });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi cập nhật yêu cầu hỗ trợ.' });
  }
});

module.exports = router;
