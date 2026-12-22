const express = require('express');
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

function normalizeVietnamese(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function toSlug(str) {
  return normalizeVietnamese(str)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function formatProduct(row) {
  if (!row) return null;
  return {
    ...row,
    sizes: JSON.parse(row.sizes || '[]'),
    colors: JSON.parse(row.colors || '[]'),
    gallery: JSON.parse(row.gallery || '[]'),
    is_featured: Boolean(row.is_featured)
  };
}

// GET /api/products (public, supports accent-insensitive search, category, group ao/quan, sort, featured)
router.get('/', (req, res) => {
  try {
    const { q, categoryId, group, sort, featured, minPrice, maxPrice } = req.query;
    const conditions = [];
    const params = [];

    if (categoryId && categoryId !== 'all') {
      const catIdNum = Number(categoryId);
      const childIds = db
        .prepare('SELECT id FROM categories WHERE parent_id = ?')
        .all(catIdNum)
        .map((c) => c.id);
      const targetIds = [catIdNum, ...childIds];
      const placeholders = targetIds.map(() => '?').join(',');
      conditions.push(`p.category_id IN (${placeholders})`);
      params.push(...targetIds);
    }

    if (featured === 'true' || featured === '1') {
      conditions.push('p.is_featured = 1');
    }

    if (minPrice) {
      conditions.push('p.price >= ?');
      params.push(Number(minPrice));
    }

    if (maxPrice) {
      conditions.push('p.price <= ?');
      params.push(Number(maxPrice));
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    let orderBy = 'ORDER BY p.created_at DESC, p.id DESC';
    if (sort === 'price_asc') orderBy = 'ORDER BY p.price ASC';
    else if (sort === 'price_desc') orderBy = 'ORDER BY p.price DESC';
    else if (sort === 'name_asc') orderBy = 'ORDER BY p.name ASC';

    let rows = db.prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug,
             c.parent_id AS parent_category_id, pc.name AS parent_category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN categories pc ON pc.id = c.parent_id
      ${whereClause}
      ${orderBy}
    `).all(...params);

    // Quick group filter: C01.1 (Xem theo Quần) & C01.2 (Xem theo Áo)
    if (group === 'ao') {
      rows = rows.filter((r) => {
        const hay = normalizeVietnamese(`${r.name} ${r.category_name} ${r.category_slug}`);
        return hay.includes('ao') || hay.includes('blazer') || hay.includes('coat') || hay.includes('hoodie') || hay.includes('polo');
      });
    } else if (group === 'quan') {
      rows = rows.filter((r) => {
        const hay = normalizeVietnamese(`${r.name} ${r.category_name} ${r.category_slug}`);
        return hay.includes('quan');
      });
    } else if (group === 'vay') {
      rows = rows.filter((r) => {
        const hay = normalizeVietnamese(`${r.name} ${r.category_name} ${r.category_slug}`);
        return hay.includes('vay') || hay.includes('dam');
      });
    }

    // Accent-insensitive Vietnamese search (Bảng 3.10 Daily Scrum Sprint 2 & C04.1)
    if (q && q.trim()) {
      const normQuery = normalizeVietnamese(q);
      rows = rows.filter((r) => {
        const hay = normalizeVietnamese(`${r.name} ${r.description} ${r.category_name} ${r.parent_category_name || ''}`);
        return hay.includes(normQuery);
      });
    }

    res.json(rows.map(formatProduct));
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ message: 'Lỗi kết nối dữ liệu. Không thể tải danh sách sản phẩm.' });
  }
});

// GET /api/products/:id (public)
router.get('/:id', (req, res) => {
  try {
    const row = db.prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug,
             c.parent_id AS parent_category_id, pc.name AS parent_category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN categories pc ON pc.id = c.parent_id
      WHERE p.id = ?
    `).get(req.params.id);

    if (!row) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
    }

    const related = db.prepare(`
      SELECT p.*, c.name AS category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.category_id = ? AND p.id != ?
      ORDER BY p.is_featured DESC, p.id DESC
      LIMIT 4
    `).all(row.category_id, row.id);

    res.json({
      ...formatProduct(row),
      related: related.map(formatProduct)
    });
  } catch (err) {
    res.status(500).json({ message: 'Không thể tải chi tiết sản phẩm.' });
  }
});

// POST /api/products (admin)
router.post('/', requireAdmin, (req, res) => {
  try {
    const {
      category_id,
      name,
      description = '',
      price,
      original_price = null,
      stock = 0,
      sizes = ['S', 'M', 'L', 'XL'],
      colors = ['Đen', 'Trắng'],
      image_url = '',
      is_featured = false
    } = req.body;

    if (!category_id || !name || !name.trim() || price === undefined || Number(price) <= 0 || Number(stock) < 0) {
      return res.status(400).json({ code: 'MSG03', message: 'Dữ liệu sản phẩm không hợp lệ (tên không trống, giá bán > 0, tồn kho >= 0).' });
    }

    const slug = toSlug(name) + '-' + Date.now().toString().slice(-5);
    const sizesArr = Array.isArray(sizes) ? sizes : String(sizes).split(',').map(s => s.trim()).filter(Boolean);
    const colorsArr = Array.isArray(colors) ? colors : String(colors).split(',').map(s => s.trim()).filter(Boolean);
    const galleryArr = image_url ? [image_url] : [];

    const result = db.prepare(`
      INSERT INTO products (category_id, name, slug, description, price, original_price, stock, sizes, colors, image_url, gallery, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      Number(category_id),
      name.trim(),
      slug,
      description.trim(),
      Number(price),
      original_price ? Number(original_price) : null,
      Number(stock),
      JSON.stringify(sizesArr),
      JSON.stringify(colorsArr),
      image_url.trim(),
      JSON.stringify(galleryArr),
      is_featured ? 1 : 0
    );

    const created = db.prepare(`
      SELECT p.*, c.name AS category_name FROM products p
      JOIN categories c ON c.id = p.category_id WHERE p.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ message: 'Thêm sản phẩm thành công.', product: formatProduct(created) });
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ message: 'Lỗi khi thêm sản phẩm.' });
  }
});

// PUT /api/products/:id (admin)
router.put('/:id', requireAdmin, (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
    }

    const {
      category_id,
      name,
      description = '',
      price,
      original_price = null,
      stock = 0,
      sizes = ['S', 'M', 'L', 'XL'],
      colors = ['Đen', 'Trắng'],
      image_url = '',
      is_featured = false
    } = req.body;

    if (!category_id || !name || !name.trim() || price === undefined || Number(price) <= 0 || Number(stock) < 0) {
      return res.status(400).json({ code: 'MSG03', message: 'Dữ liệu sản phẩm không hợp lệ (tên không trống, giá bán > 0, tồn kho >= 0).' });
    }

    const sizesArr = Array.isArray(sizes) ? sizes : String(sizes).split(',').map(s => s.trim()).filter(Boolean);
    const colorsArr = Array.isArray(colors) ? colors : String(colors).split(',').map(s => s.trim()).filter(Boolean);
    const galleryArr = image_url ? [image_url] : [];

    db.prepare(`
      UPDATE products
      SET category_id = ?, name = ?, description = ?, price = ?, original_price = ?, stock = ?,
          sizes = ?, colors = ?, image_url = ?, gallery = ?, is_featured = ?
      WHERE id = ?
    `).run(
      Number(category_id),
      name.trim(),
      description.trim(),
      Number(price),
      original_price ? Number(original_price) : null,
      Number(stock),
      JSON.stringify(sizesArr),
      JSON.stringify(colorsArr),
      image_url.trim(),
      JSON.stringify(galleryArr),
      is_featured ? 1 : 0,
      req.params.id
    );

    const updated = db.prepare(`
      SELECT p.*, c.name AS category_name FROM products p
      JOIN categories c ON c.id = p.category_id WHERE p.id = ?
    `).get(req.params.id);

    res.json({ message: 'Cập nhật sản phẩm thành công.', product: formatProduct(updated) });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ message: 'Lỗi khi cập nhật sản phẩm.' });
  }
});

// DELETE /api/products/:id (admin - C08.2: block deleting products referenced in orders)
router.delete('/:id', requireAdmin, (req, res) => {
  try {
    const orderRef = db.prepare('SELECT COUNT(*) AS count FROM order_items WHERE product_id = ?').get(req.params.id).count;
    if (orderRef > 0) {
      return res.status(400).json({
        code: 'MSG04',
        message: 'Không thể xóa sản phẩm đã có trong đơn hàng.'
      });
    }

    const result = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
    }
    res.json({ code: 'MSG02', message: 'Xóa sản phẩm thành công.' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi xóa sản phẩm.' });
  }
});

module.exports = router;
