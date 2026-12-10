const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { full_name, email, password, phone = '', address = '' } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim().toLowerCase());
    if (existing) {
      return res.status(409).json({ message: 'Email này đã được đăng ký.' });
    }

    const password_hash = bcrypt.hashSync(password, 10);
    const result = db.prepare(`
      INSERT INTO users (full_name, email, password_hash, phone, address, role)
      VALUES (?, ?, ?, ?, ?, 'user')
    `).run(full_name.trim(), email.trim().toLowerCase(), password_hash, phone.trim(), address.trim());

    const user = db.prepare('SELECT id, full_name, email, phone, address, role, is_active, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Đăng ký tài khoản thành công!',
      token,
      user
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Lỗi hệ thống khi đăng ký.' });
  }
});

// POST /api/auth/login (for both User & Admin)
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu.' });
    }

    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
    if (!userRow) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác.' });
    }

    if (!userRow.is_active) {
      return res.status(403).json({ message: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.' });
    }

    const isMatch = bcrypt.compareSync(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác.' });
    }

    const token = jwt.sign({ id: userRow.id, role: userRow.role }, JWT_SECRET, { expiresIn: '7d' });
    const { password_hash, ...user } = userRow;

    res.json({
      message: 'Đăng nhập thành công!',
      token,
      user
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Lỗi hệ thống khi đăng nhập.' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// PUT /api/auth/profile
router.put('/profile', requireAuth, (req, res) => {
  try {
    const { full_name, phone, address } = req.body;
    if (!full_name || !full_name.trim()) {
      return res.status(400).json({ message: 'Họ tên không được để trống.' });
    }

    db.prepare(`
      UPDATE users SET full_name = ?, phone = ?, address = ? WHERE id = ?
    `).run(full_name.trim(), (phone || '').trim(), (address || '').trim(), req.user.id);

    const updated = db.prepare('SELECT id, full_name, email, phone, address, role, is_active, created_at FROM users WHERE id = ?').get(req.user.id);
    res.json({ message: 'Cập nhật thông tin thành công.', user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi cập nhật hồ sơ.' });
  }
});

module.exports = router;
