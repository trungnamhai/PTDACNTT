const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, '..', process.env.DB_PATH || 'kymie.db');
const db = new DatabaseSync(dbPath);

// Enable foreign keys & WAL mode for better concurrency
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone TEXT DEFAULT '',
      address TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_id INTEGER DEFAULT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      price REAL NOT NULL CHECK (price >= 0),
      original_price REAL DEFAULT NULL,
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      sizes TEXT NOT NULL DEFAULT '["S","M","L","XL"]',
      colors TEXT NOT NULL DEFAULT '["Đen","Trắng"]',
      image_url TEXT DEFAULT '',
      gallery TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      size TEXT NOT NULL DEFAULT 'M',
      color TEXT NOT NULL DEFAULT '',
      quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id, size, color)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'COD',
      note TEXT DEFAULT '',
      total_amount REAL NOT NULL CHECK (total_amount >= 0),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'shipping', 'delivered', 'cancelled')),
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS support_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER DEFAULT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      order_code TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      product_image TEXT DEFAULT '',
      size TEXT NOT NULL,
      color TEXT DEFAULT '',
      price REAL NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    );
  `);

  // Migrate legacy flat categories table to 2-level hierarchy if needed
  const catCols = db.prepare('PRAGMA table_info(categories)').all();
  const hasParentId = catCols.some((c) => c.name === 'parent_id');
  if (!hasParentId) {
    db.exec('PRAGMA foreign_keys = OFF;');
    db.exec(`
      DELETE FROM order_items;
      DELETE FROM orders;
      DELETE FROM cart_items;
      DELETE FROM products;
      DROP TABLE categories;
      CREATE TABLE categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        parent_id INTEGER DEFAULT NULL,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT DEFAULT '',
        image_url TEXT DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
        FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE
      );
    `);
    db.exec('PRAGMA foreign_keys = ON;');
  }

  // Migrate legacy 'confirmed' orders to 'shipping' to match 4 standard statuses in report
  try {
    db.prepare("UPDATE orders SET status = 'shipping' WHERE status = 'confirmed'").run();
  } catch (_) {}

  seedData();
}

function seedData() {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    const adminHash = bcrypt.hashSync('admin123', 10);
    const userHash = bcrypt.hashSync('123456', 10);

    const insertUser = db.prepare(`
      INSERT INTO users (full_name, email, password_hash, phone, address, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertUser.run('Quản trị viên Kymie', 'admin@kymie.vn', adminHash, '0901234567', '261 – 263 Khánh Hội, Cầu Giấy, Hà Nội', 'admin');
    insertUser.run('Nguyễn Minh Anh', 'minhanh@gmail.com', userHash, '0912345678', '45 Lê Lợi, Quận 1, TP.HCM', 'user');
    insertUser.run('Trần Bảo Châu', 'baochau@gmail.com', userHash, '0987654321', '12 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội', 'user');
  }

  const catCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (parent_id, name, slug, description, image_url, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    // 5 danh mục cấp cao (đặt các danh mục chính ở đầu menu)
    const namId = insertCat.run(null, 'Nam', 'nam', 'Thời trang nam lịch lãm, hiện đại và năng động', 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=80', 1).lastInsertRowid;
    const nuId = insertCat.run(null, 'Nữ', 'nu', 'Thiết kế nữ tính, thanh lịch cho công sở và dạo phố', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80', 2).lastInsertRowid;
    const treEmId = insertCat.run(null, 'Trẻ em', 'tre-em', 'Trang phục mềm mại, an toàn và thoải mái cho bé', 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80', 3).lastInsertRowid;
    const phuKienId = insertCat.run(null, 'Phụ kiện', 'phu-kien', 'Túi xách, mũ và thắt lưng hoàn thiện phong cách', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80', 4).lastInsertRowid;
    const bstId = insertCat.run(null, 'Bộ sưu tập', 'bo-suu-tap', 'Các thiết kế theo mùa Xuân – Hè và Thu – Đông', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80', 5).lastInsertRowid;

    // Danh mục cấp thấp trực tiếp chứa sản phẩm
    // Nam
    insertCat.run(namId, 'Áo', 'nam-ao', 'Áo sơ mi, áo polo và áo thun nam cao cấp', 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80', 1);
    insertCat.run(namId, 'Quần', 'nam-quan', 'Quần âu, quần kaki và quần jeans nam phom chuẩn', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80', 2);
    insertCat.run(namId, 'Áo khoác', 'nam-ao-khoac', 'Áo khoác blazer, bomber và jacket nam', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80', 3);

    // Nữ
    insertCat.run(nuId, 'Váy liền', 'nu-vay-lien', 'Đầm dự tiệc, đầm midi và đầm dạo phố tôn dáng', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80', 1);
    insertCat.run(nuId, 'Áo sơ mi', 'nu-ao-so-mi', 'Áo sơ mi lụa, cotton và linen thanh lịch', 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80', 2);
    insertCat.run(nuId, 'Quần', 'nu-quan', 'Quần âu ống suông, quần culottes hiện đại', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80', 3);

    // Trẻ em
    insertCat.run(treEmId, 'Bé trai', 'tre-em-be-trai', 'Trang phục năng động, thấm hút mồ hôi cho bé trai', 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80', 1);
    insertCat.run(treEmId, 'Bé gái', 'tre-em-be-gai', 'Váy và áo cotton dịu nhẹ cho bé gái', 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80', 2);

    // Phụ kiện
    insertCat.run(phuKienId, 'Túi xách', 'phu-kien-tui-xach', 'Túi xách da, túi tote và túi đeo chéo tối giản', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80', 1);
    insertCat.run(phuKienId, 'Mũ', 'phu-kien-mu', 'Mũ lưỡi trai, mũ cói và mũ beret thời trang', 'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=800&q=80', 2);
    insertCat.run(phuKienId, 'Thắt lưng', 'phu-kien-that-lung', 'Thắt lưng da thật mặt khóa kim loại tinh tế', 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80', 3);

    // Bộ sưu tập
    insertCat.run(bstId, 'Xuân – Hè', 'bst-xuan-he', 'Chất liệu linen, cotton thoáng mát cho mùa nắng', 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80', 1);
    insertCat.run(bstId, 'Thu – Đông', 'bst-thu-dong', 'Áo len, trench coat và blazer giữ ấm thanh lịch', 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80', 2);
  }

  const prodCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (prodCount === 0) {
    const cats = db.prepare('SELECT id, slug FROM categories').all();
    const catMap = Object.fromEntries(cats.map(c => [c.slug, c.id]));

    const insertProd = db.prepare(`
      INSERT INTO products (category_id, name, slug, description, price, original_price, stock, sizes, colors, image_url, gallery, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Tổng 29 sản phẩm: Nam (10), Nữ (10), Trẻ em (3), Phụ kiện (3), Bộ sưu tập (3)
    const products = [
      // === NAM (10 sản phẩm) ===
      [
        catMap['nam-ao'],
        'Áo Sơ Mi Oxford Nam Dài Tay Cổ Điển',
        'nam-ao-so-mi-oxford-dai-tay',
        'Chất liệu vải Oxford dệt dày dặn nhưng thoáng khí, ít nhăn. Phom slim-fit tôn dáng cho môi trường công sở và dạo phố.',
        550000, 650000, 35,
        '["M","L","XL","XXL"]', '["Trắng","Xanh Nhạt","Xám"]',
        'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['nam-ao'],
        'Áo Polo Nam Pique Cotton Phối Cổ',
        'nam-ao-polo-pique-cotton',
        'Áo polo vải cá sấu cotton co giãn 4 chiều, đường dệt bo cổ sắc nét, mang lại vẻ ngoài trẻ trung và lịch sự.',
        420000, 490000, 42,
        '["M","L","XL"]', '["Đen","Xanh Navy","Trắng"]',
        'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nam-ao'],
        'Áo Thun Nam Supima Cotton Cổ Tròn',
        'nam-ao-thun-supima-cotton',
        'Sợi bông Supima siêu mịn, giữ màu bền đẹp sau nhiều lần giặt. Phù hợp mặc đơn hoặc phối layer cùng áo khoác.',
        320000, null, 60,
        '["S","M","L","XL"]', '["Trắng","Đen","Be"]',
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nam-ao'],
        'Áo Sơ Mi Linen Nam Ngắn Tay Mùa Hè',
        'nam-ao-so-mi-linen-ngan-tay',
        'Thiết kế cổ cuba phóng khoáng từ vải linen tự nhiên, thấm hút tốt cho những chuyến du lịch và cuối tuần.',
        480000, 560000, 25,
        '["M","L","XL"]', '["Kem","Xanh Olive","Trắng"]',
        'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nam-quan'],
        'Quần Âu Nam Phom Slim-Fit Co Giãn',
        'nam-quan-au-slim-fit',
        'Vải wool pha polyester cao cấp chống nhăn, giữ ly quần sắc nét. Dễ dàng kết hợp cùng sơ mi và giày tây.',
        690000, 790000, 30,
        '["29","30","31","32","33"]', '["Đen","Xám Than","Xanh Navy"]',
        'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['nam-quan'],
        'Quần Kaki Nam Chinos Dáng Suông',
        'nam-quan-kaki-chinos',
        'Chất liệu kaki cotton mềm mịn, đường may tỉ mỉ, mang lại sự thoải mái tối đa suốt ngày dài năng động.',
        560000, null, 38,
        '["29","30","31","32"]', '["Be","Nâu Đất","Rêu"]',
        'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nam-quan'],
        'Quần Jeans Nam Straight Fit Wash Nhẹ',
        'nam-quan-jeans-straight-fit',
        'Denim 12oz bền bỉ kết hợp 2% elastane giúp vận động linh hoạt, màu xanh wash tự nhiên dễ phối đồ.',
        650000, 750000, 28,
        '["29","30","31","32","33"]', '["Xanh Denim","Đen Wash"]',
        'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nam-ao-khoac'],
        'Áo Khoác Da Lộn Nam Bomber Jacket',
        'nam-ao-khoac-da-lon-bomber',
        'Lớp ngoài da lộn microfiber mềm mịn, lót lụa thoáng khí bên trong, bo tay và gấu áo chắc chắn.',
        1350000, 1590000, 18,
        '["M","L","XL"]', '["Nâu Bò","Đen","Rêu"]',
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['nam-ao-khoac'],
        'Áo Blazer Nam Hai Khuy Kymie Tailored',
        'nam-ao-blazer-hai-khuy',
        'Phom blazer may đo hiện đại, ve áo thanh mảnh, phù hợp cả khi đi làm lẫn dự sự kiện.',
        1490000, 1750000, 15,
        '["M","L","XL"]', '["Xám Ghi","Xanh Navy","Đen"]',
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nam-ao-khoac'],
        'Áo Khoác Denim Nam Phom Rộng Cổ Điển',
        'nam-ao-khoac-denim-co-dien',
        'Thiết kế trucker jacket kinh điển với nút đồng dập nổi, dễ phối cùng áo thun trắng và quần kaki.',
        890000, null, 24,
        '["M","L","XL"]', '["Xanh Chàm","Đen"]',
        'https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?auto=format&fit=crop&w=800&q=80"]',
        0
      ],

      // === NỮ (10 sản phẩm) ===
      [
        catMap['nu-vay-lien'],
        'Đầm Midi Lụa Xếp Ly Eo Kymie Signature',
        'nu-dam-midi-lua-xep-ly-eo',
        'Mẫu đầm signature của Kymie với đường chiết eo tinh tế, tùng váy xòe nhẹ tạo chuyển động uyển chuyển cho mọi buổi tiệc hay dạo phố.',
        1150000, 1390000, 20,
        '["S","M","L"]', '["Rượu Vang","Đen","Kem"]',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['nu-vay-lien'],
        'Đầm Babydoll Cotton Thêu Hoa Nhí',
        'nu-dam-babydoll-cotton-theu-hoa',
        'Đầm dáng suông trẻ trung từ vải cotton thoáng khí, họa tiết thêu hoa tối giản mang lại cảm giác nhẹ nhàng, năng động.',
        640000, null, 40,
        '["S","M","L"]', '["Trắng Hoa","Vàng Nhạt"]',
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['nu-vay-lien'],
        'Đầm Hai Dây Satin Dáng Dài Tối Giản',
        'nu-dam-hai-day-satin-dang-dai',
        'Thiết kế slip dress kinh điển cắt xéo vải (bias cut) ôm nhẹ theo đường cong cơ thể, dễ dàng kết hợp cùng blazer hoặc cardigan.',
        890000, 980000, 18,
        '["S","M","L"]', '["Sâm Panh","Đen","Xanh Rêu"]',
        'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nu-vay-lien'],
        'Đầm Linen Cổ V Cài Cúc Dáng A',
        'nu-dam-linen-co-v-dang-a',
        'Chất liệu linen tự nhiên thoáng mát, hàng cúc bọc vải tinh tế dọc thân váy, phù hợp đi làm hoặc dạo phố cuối tuần.',
        720000, 820000, 26,
        '["S","M","L"]', '["Be","Nâu Nhạt","Trắng"]',
        'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nu-ao-so-mi'],
        'Áo Sơ Mi Lụa Satin Cổ Đức Kymie',
        'nu-ao-so-mi-lua-satin-co-duc',
        'Áo sơ mi lụa satin mềm mịn, độ rủ tự nhiên, thoáng mát cả ngày. Phù hợp phối cùng quần âu công sở hoặc chân váy midi thanh lịch.',
        580000, 690000, 35,
        '["S","M","L","XL"]', '["Trắng Kem","Be","Đen"]',
        'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['nu-ao-so-mi'],
        'Áo Kiểu Linen Tay Bồng Cổ Vuông',
        'nu-ao-kieu-linen-tay-bong',
        'Chất liệu linen tự nhiên thấm hút mồ hôi tốt, thiết kế cổ vuông tôn xương quai xanh và tay bồng nhẹ nhàng nữ tính.',
        460000, 520000, 28,
        '["S","M","L"]', '["Trắng","Nâu Đất","Xanh Olive"]',
        'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nu-ao-so-mi'],
        'Áo Sơ Mi Poplin Phom Rộng Thắt Nơ',
        'nu-ao-so-mi-poplin-phom-rong',
        'Vải cotton poplin đứng phom vừa phải, điểm nhấn tay áo rộng thanh lịch cho phong cách tối giản.',
        510000, null, 30,
        '["S","M","L"]', '["Trắng","Xanh Pastel"]',
        'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nu-quan'],
        'Quần Âu Ống Suông Cạp Cao Kymie',
        'nu-quan-au-ong-suong-cap-cao',
        'Phom quần cạp cao hack dáng cực đỉnh, chất vải tuyết mưa dày dặn ít nhăn, giữ ly quần sắc nét suốt ngày dài làm việc.',
        620000, 720000, 45,
        '["S","M","L","XL"]', '["Đen","Be","Nâu Tây"]',
        'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['nu-quan'],
        'Chân Váy Midi Xếp Ly Tơ Óng',
        'nu-chan-vay-midi-xep-ly-to-ong',
        'Chân váy xếp ly bản nhỏ bay bổng, lót lụa mềm mại bên trong. Dễ phối cùng áo thun ôm hoặc áo len mỏng.',
        540000, null, 30,
        '["S","M","L"]', '["Kem","Xám Khói","Đen"]',
        'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['nu-quan'],
        'Quần Jeans Nữ Ống Đứng Lưng Cao',
        'nu-quan-jeans-ong-dung-lung-cao',
        'Denim cotton mềm không gây bí bách, cạp cao ôm gọn vòng eo và ống đứng che khuyết điểm đôi chân.',
        590000, 680000, 32,
        '["26","27","28","29","30"]', '["Xanh Nhạt","Xanh Đậm"]',
        'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80"]',
        0
      ],

      // === TRẺ EM (3 sản phẩm) ===
      [
        catMap['tre-em-be-trai'],
        'Bộ Áo Polo & Quần Short Kaki Bé Trai',
        'tre-em-bo-polo-be-trai',
        'Chất liệu cotton hữu cơ 100% dịu nhẹ cho làn da bé, thiết kế thoáng mát giúp bé thoải mái chạy nhảy.',
        360000, 420000, 25,
        '["2T","4T","6T","8T"]', '["Xanh Navy","Be"]',
        'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['tre-em-be-trai'],
        'Áo Hoodie Nỉ Bông Ấm Áp Bé Trai',
        'tre-em-ao-hoodie-ni-be-trai',
        'Nỉ cotton mềm mại giữ ấm tốt cho tiết trời se lạnh, mũ trùm đầu vừa vặn và túi kangaroo tiện lợi.',
        390000, null, 20,
        '["4T","6T","8T","10T"]', '["Xám","Xanh Rêu"]',
        'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['tre-em-be-gai'],
        'Váy Xòe Cotton Thêu Hoa Nhí Bé Gái',
        'tre-em-vay-xoe-cotton-be-gai',
        'Váy cotton thô mềm nhẹ, tùng xòe bồng bềnh và đường may tỉ mỉ không cọ xát da bé.',
        380000, 450000, 22,
        '["2T","4T","6T","8T"]', '["Hồng Phấn","Trắng Kem"]',
        'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80"]',
        0
      ],

      // === PHỤ KIỆN (3 sản phẩm) ===
      [
        catMap['phu-kien-tui-xach'],
        'Túi Xách Da Microfiber Dáng Hobo Kymie',
        'phu-kien-tui-xach-da-hobo',
        'Túi kẹp nách dáng hobo tối giản, chất da microfiber bền đẹp, khóa kim loại mạ vàng tinh tế.',
        790000, 890000, 25,
        '["FreeSize"]', '["Đen","Nâu Bò","Kem"]',
        'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['phu-kien-mu'],
        'Mũ Lưỡi Trai Cotton Twill Thêu Logo Kymie',
        'phu-kien-mu-luoi-trai-cotton',
        'Form mũ ôm đầu chuẩn chỉnh với dây điều chỉnh phía sau bằng khóa đồng, chất vải cotton twill thoáng khí.',
        260000, null, 45,
        '["FreeSize"]', '["Be","Đen","Xanh Navy"]',
        'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['phu-kien-that-lung'],
        'Thắt Lưng Da Bò Thật Mặt Khóa Cổ Điển',
        'phu-kien-that-lung-da-bo',
        'Da bò nguyên tấm mềm dẻo bền bỉ theo thời gian, bản rộng 3cm phù hợp cả quần âu lẫn quần jeans.',
        450000, 520000, 30,
        '["S","M","L"]', '["Đen","Nâu Cà Phê"]',
        'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80"]',
        0
      ],

      // === BỘ SƯU TẬP (3 sản phẩm) ===
      [
        catMap['bst-xuan-he'],
        'Set Bộ Linen Xuân – Hè Phóng Khoáng',
        'bst-set-bo-linen-xuan-he',
        'Bộ trang phục thuộc BST Xuân – Hè 2026 gồm áo gile và quần ống rộng từ vải linen tự nhiên thoáng mát.',
        1190000, 1350000, 16,
        '["S","M","L"]', '["Kem Sáng","Xanh Bạc Hà"]',
        'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80"]',
        0
      ],
      [
        catMap['bst-thu-dong'],
        'Áo Khoác Trench Coat Kaki Cao Cấp',
        'bst-ao-khoac-trench-coat-kaki',
        'Áo khoác dáng dài cổ điển thuộc BST Thu – Đông kèm đai thắt eo tôn dáng, chất liệu kaki trượt nước nhẹ.',
        1650000, 1890000, 15,
        '["S","M","L"]', '["Kaki Be","Rêu Đậm"]',
        'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80"]',
        1
      ],
      [
        catMap['bst-thu-dong'],
        'Áo Blazer Hai Hàng Khuy Phom Rộng',
        'bst-ao-blazer-hai-hang-khuy',
        'Blazer may 2 lớp chỉn chu thuộc BST Thu – Đông với đệm vai vừa vặn, tạo phong thái tự tin và hiện đại.',
        1290000, 1490000, 22,
        '["S","M","L"]', '["Be Sáng","Đen","Nâu Mocha"]',
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
        '["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80"]',
        1
      ]
    ];

    for (const p of products) {
      insertProd.run(...p);
    }
  }

  // Seed sample orders for rich dashboard statistics & tracking demo
  const orderCount = db.prepare('SELECT COUNT(*) AS count FROM orders').get().count;
  if (orderCount === 0) {
    const users = db.prepare("SELECT id, full_name, phone, address FROM users WHERE role = 'user'").all();
    const prods = db.prepare('SELECT id, name, price, image_url FROM products LIMIT 5').all();
    if (users.length > 0 && prods.length >= 3) {
      const insertOrder = db.prepare(`
        INSERT INTO orders (order_code, user_id, customer_name, customer_phone, shipping_address, payment_method, note, total_amount, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, product_image, size, color, price, quantity)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const sampleOrders = [
        {
          code: 'KYM-20261201-01',
          user: users[0],
          status: 'delivered',
          payment: 'BANK_TRANSFER',
          date: "datetime('now', '-5 days', 'localtime')",
          items: [
            { prod: prods[0], size: 'M', color: 'Trắng Kem', qty: 1 },
            { prod: prods[2], size: 'M', color: 'Rượu Vang', qty: 1 }
          ]
        },
        {
          code: 'KYM-20261205-02',
          user: users[1] || users[0],
          status: 'shipping',
          payment: 'COD',
          date: "datetime('now', '-2 days', 'localtime')",
          items: [
            { prod: prods[3], size: 'S', color: 'Trắng Hoa', qty: 2 }
          ]
        },
        {
          code: 'KYM-20261208-03',
          user: users[0],
          status: 'pending',
          payment: 'COD',
          date: "datetime('now', '-1 days', 'localtime')",
          items: [
            { prod: prods[1], size: 'M', color: 'Trắng', qty: 1 }
          ]
        }
      ];

      for (const o of sampleOrders) {
        const total = o.items.reduce((sum, it) => sum + it.prod.price * it.qty, 0);
        const res = db.prepare(`
          INSERT INTO orders (order_code, user_id, customer_name, customer_phone, shipping_address, payment_method, note, total_amount, status, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${o.date}, ${o.date})
        `).run(o.code, o.user.id, o.user.full_name, o.user.phone, o.user.address, o.payment, 'Giao giờ hành chính', total, o.status);

        const orderId = res.lastInsertRowid;
        for (const it of o.items) {
          insertOrderItem.run(orderId, it.prod.id, it.prod.name, it.prod.image_url, it.size, it.color, it.prod.price, it.qty);
        }
      }
    }
  }
}

module.exports = { db, initDb };
