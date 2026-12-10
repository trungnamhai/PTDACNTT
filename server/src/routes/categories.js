const express = require('express');
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

function toSlug(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// GET /api/categories (public)
router.get('/', (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT
        c.*,
        p_cat.name AS parent_name,
        p_cat.slug AS parent_slug,
        (
          SELECT COUNT(*)
          FROM products pr
          WHERE pr.category_id = c.id
             OR pr.category_id IN (SELECT child.id FROM categories child WHERE child.parent_id = c.id)
        ) AS product_count,
        (
          SELECT COUNT(*)
          FROM products pr
          WHERE pr.category_id = c.id
        ) AS direct_product_count
      FROM categories c
      LEFT JOIN categories p_cat ON p_cat.id = c.parent_id
      ORDER BY COALESCE(p_cat.sort_order, c.sort_order) ASC,
               (c.parent_id IS NOT NULL) ASC,
               c.sort_order ASC,
               c.id ASC
    `).all();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Không thể tải danh mục.' });
  }
});

// POST /api/categories (admin)
router.post('/', requireAdmin, (req, res) => {
  try {
    const { name, description = '', image_url = '', parent_id = null, sort_order = 0 } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Tên danh mục không được để trống.' });
    }

    const parsedParentId = parent_id ? Number(parent_id) : null;
    if (parsedParentId) {
      const parent = db.prepare('SELECT id, parent_id FROM categories WHERE id = ?').get(parsedParentId);
      if (!parent) {
        return res.status(400).json({ message: 'Danh mục cha không tồn tại.' });
      }
      if (parent.parent_id !== null) {
        return res.status(400).json({ message: 'Chỉ hỗ trợ phân cấp menu tối đa 2 cấp.' });
      }
    }

    const dup = db.prepare(`
      SELECT id FROM categories WHERE LOWER(name) = LOWER(?) AND COALESCE(parent_id, 0) = COALESCE(?, 0)
    `).get(name.trim(), parsedParentId);
    if (dup) {
      return res.status(409).json({ message: 'Tên danh mục đã tồn tại trong cấp này.' });
    }

    const slug = toSlug(name) + '-' + Date.now().toString().slice(-4);
    const result = db.prepare(`
      INSERT INTO categories (parent_id, name, slug, description, image_url, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(parsedParentId, name.trim(), slug, description.trim(), image_url.trim(), Number(sort_order) || 0);

    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'Thêm danh mục thành công.', category: created });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi tạo danh mục.' });
  }
});

// PUT /api/categories/:id (admin)
router.put('/:id', requireAdmin, (req, res) => {
  try {
    const { name, description = '', image_url = '', parent_id = null, sort_order = 0 } = req.body;
    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục.' });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Tên danh mục không được để trống.' });
    }

    const parsedParentId = parent_id ? Number(parent_id) : null;
    if (parsedParentId === Number(req.params.id)) {
      return res.status(400).json({ message: 'Danh mục không thể làm cha của chính nó.' });
    }
    if (parsedParentId) {
      const parent = db.prepare('SELECT id, parent_id FROM categories WHERE id = ?').get(parsedParentId);
      if (!parent || parent.parent_id !== null) {
        return res.status(400).json({ message: 'Danh mục cha không hợp lệ.' });
      }
      const hasChildren = db.prepare('SELECT COUNT(*) AS count FROM categories WHERE parent_id = ?').get(req.params.id).count;
      if (hasChildren > 0) {
        return res.status(400).json({ message: 'Danh mục này đang chứa danh mục con, không thể chuyển thành danh mục cấp 2.' });
      }
    }

    const dup = db.prepare(`
      SELECT id FROM categories WHERE LOWER(name) = LOWER(?) AND COALESCE(parent_id, 0) = COALESCE(?, 0) AND id != ?
    `).get(name.trim(), parsedParentId, req.params.id);
    if (dup) {
      return res.status(409).json({ message: 'Tên danh mục đã tồn tại trong cấp này.' });
    }

    db.prepare(`
      UPDATE categories SET parent_id = ?, name = ?, description = ?, image_url = ?, sort_order = ? WHERE id = ?
    `).run(parsedParentId, name.trim(), description.trim(), image_url.trim(), Number(sort_order) || 0, req.params.id);

    const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
    res.json({ message: 'Cập nhật danh mục thành công.', category: updated });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi cập nhật danh mục.' });
  }
});

// DELETE /api/categories/:id (admin)
router.delete('/:id', requireAdmin, (req, res) => {
  try {
    const childCount = db.prepare('SELECT COUNT(*) AS count FROM categories WHERE parent_id = ?').get(req.params.id).count;
    if (childCount > 0) {
      return res.status(400).json({ message: `Không thể xóa danh mục đang có ${childCount} danh mục con.` });
    }
    const count = db.prepare('SELECT COUNT(*) AS count FROM products WHERE category_id = ?').get(req.params.id).count;
    if (count > 0) {
      return res.status(400).json({ message: `Không thể xóa danh mục đang có ${count} sản phẩm.` });
    }
    const result = db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục.' });
    }
    res.json({ message: 'Đã xóa danh mục.' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi xóa danh mục.' });
  }
});

module.exports = router;
