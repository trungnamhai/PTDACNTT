const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^0\d{9,10}$/;

// POST /api/auth/register (C02.1 - RQ02)
router.post('/register', (req, res) => {
  try {
    const { full_name, email, password, phone = '', address = '' } = req.body;
    const cleanName = (full_name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPhone = (phone || '').trim();
    const cleanAddress = (address || '').trim();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ code: 'MSG03', message: 'Dữ liệu nhập vào không hợp lệ. Vui lòng nhập đầy đủ họ tên, email và mật khẩu.' });
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ code: 'MSG03', message: 'Dữ liệu nhập vào không hợp lệ. Định dạng Email không đúng.' });
    }
    if (cleanPhone && !PHONE_REGEX.test(cleanPhone)) {
      return res.status(400).json({ code: 'MSG03', message: 'Dữ liệu nhập vào không hợp lệ. Số điện thoại phải bắt đầu bằng 0 và gồm 10–11 chữ số.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ code: 'MSG03', message: 'Dữ liệu nhập vào không hợp lệ. Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    const existingPhone = cleanPhone
      ? db.prepare('SELECT id FROM users WHERE phone = ?').get(cleanPhone)
      : null;
    if (existingEmail || existingPhone) {
      return res.status(409).json({ code: 'MSG02', message: 'Email hoặc Số điện thoại đã tồn tại.' });
    }

    const password_hash = bcrypt.hashSync(password, 10);
    const result = db.prepare(`
      INSERT INTO users (full_name, email, password_hash, phone, address, role)
      VALUES (?, ?, ?, ?, ?, 'user')
    `).run(cleanName, cleanEmail, password_hash, cleanPhone, cleanAddress);

    const user = db.prepare('SELECT id, full_name, email, phone, address, role, is_active, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      code: 'MSG01',
      message: 'Đăng ký tài khoản thành công.',
      token,
      user
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Lỗi hệ thống khi đăng ký.' });
  }
});

// POST /api/auth/login (C03.1 - RQ03, for both User & Admin)
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ code: 'MSG02', message: 'Vui lòng nhập đầy đủ Email và mật khẩu.' });
    }

    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
    if (!userRow) {
      return res.status(401).json({ code: 'MSG02', message: 'Sai tài khoản hoặc mật khẩu.' });
    }

    if (!userRow.is_active) {
      return res.status(403).json({ code: 'MSG03', message: 'Tài khoản đang bị khóa. Vui lòng liên hệ quản trị viên.' });
    }

    const isMatch = bcrypt.compareSync(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({ code: 'MSG02', message: 'Sai tài khoản hoặc mật khẩu.' });
    }

    const token = jwt.sign({ id: userRow.id, role: userRow.role }, JWT_SECRET, { expiresIn: '7d' });
    const { password_hash, ...user } = userRow;

    res.json({
      code: 'MSG01',
      message: 'Đăng nhập thành công.',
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

// PUT /api/auth/profile (Product Backlog #11 - Sửa thông tin tài khoản)
router.put('/profile', requireAuth, (req, res) => {
  try {
    const { full_name, phone, address } = req.body;
    const cleanName = (full_name || '').trim();
    const cleanPhone = (phone || '').trim();
    const cleanAddress = (address || '').trim();

    if (!cleanName) {
      return res.status(400).json({ message: 'Họ tên không được để trống.' });
    }
    if (cleanPhone && !PHONE_REGEX.test(cleanPhone)) {
      return res.status(400).json({ message: 'Số điện thoại không hợp lệ (bắt đầu bằng 0, gồm 10–11 chữ số).' });
    }
    if (cleanPhone) {
      const dupPhone = db.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').get(cleanPhone, req.user.id);
      if (dupPhone) {
        return res.status(409).json({ message: 'Số điện thoại này đã được sử dụng bởi tài khoản khác.' });
      }
    }

    db.prepare(`
      UPDATE users SET full_name = ?, phone = ?, address = ? WHERE id = ?
    `).run(cleanName, cleanPhone, cleanAddress, req.user.id);

    const updated = db.prepare('SELECT id, full_name, email, phone, address, role, is_active, created_at FROM users WHERE id = ?').get(req.user.id);
    res.json({ message: 'Cập nhật thông tin tài khoản thành công.', user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi cập nhật hồ sơ.' });
  }
});

module.exports = router;
