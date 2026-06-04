// server/index.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'TOKEN_RAHASIA_TOKO_BUKU_123';

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'tokobuku_db'
});

db.connect(err => {
    if (err) console.error("Gagal koneksi MySQL:", err);
    else console.log("Database Toko Buku Terkoneksi dengan Fitur Ekspedisi Order!");
});

// MIDDLEWARE PROTEKSI RUTE JWT
const verifyUserToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(403).json({ message: "Akses ditolak, token tidak ada." });
    try {
        const token = authHeader.split(' ')[1];
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch (err) {
        return res.status(401).json({ message: "Sesi habis atau token tidak valid." });
    }
};

// ==========================================
// API AUTENTIKASI (LOGIN & REGISTER)
// ==========================================

app.post('/api/auth/register', (req, res) => {
    const { nama_lengkap, email, password } = req.body;
    const query = "INSERT INTO users (nama_lengkap, email, password, status_akun) VALUES (?, ?, ?, 'Aktif')";
    db.query(query, [nama_lengkap, email, password], (err, result) => {
        if (err) return res.status(500).json(err);
        res.status(201).json({ message: "Registrasi akun berhasil!" });
    });
});

app.post('/api/auth/login-admin', (req, res) => {
    const { username, password } = req.body;
    
    // Sesuaikan kredensial statis ini atau ganti dengan query ke tabel admin Anda
    if (username === 'admin' && password === 'admin123') {
        const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '5h' });
        return res.json({ token, message: "Selamat datang Admin!" });
    } else {
        return res.status(401).json({ message: "Kredensial Admin Salah!" });
    }
});

app.post('/api/auth/login-user', (req, res) => {
    const { email, password } = req.body;
    const query = "SELECT * FROM users WHERE email = ? AND password = ?";
    
    db.query(query, [email, password], (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length === 0) return res.status(401).json({ message: "Email atau password salah!" });
        
        const user = results[0];
        if (user.status_akun !== 'Aktif') return res.status(403).json({ message: "Akun Anda dinonaktifkan!" });

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '2h' });
        res.json({ token, nama_lengkap: user.nama_lengkap });
    });
});

// ==========================================
// API MASTER KATALOG BUKU
// ==========================================
app.get('/api/books', (req, res) => {
    db.query("SELECT * FROM books", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.get('/api/categories', (req, res) => {
    db.query("SELECT DISTINCT kategori FROM books WHERE kategori IS NOT NULL AND kategori != ''", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results.map(r => r.kategori));
    });
});

app.get('/api/books/:id', (req, res) => {
    db.query("SELECT * FROM books WHERE id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result[0]);
    });
});

// ==========================================
// API WISHLIST & CART SYSTEM
// ==========================================
app.get('/api/wishlist', verifyUserToken, (req, res) => {
    db.query("SELECT b.* FROM wishlists w JOIN books b ON w.book_id = b.id WHERE w.user_id = ?", [req.user.id], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/api/wishlist', verifyUserToken, (req, res) => {
    db.query("INSERT INTO wishlists (user_id, book_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE book_id=book_id", [req.user.id, req.body.book_id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Buku berhasil masuk ke wishlist Anda!" });
    });
});

app.delete('/api/wishlist/:book_id', verifyUserToken, (req, res) => {
    db.query("DELETE FROM wishlists WHERE user_id = ? AND book_id = ?", [req.user.id, req.params.book_id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Dihapus dari wishlist!" });
    });
});

app.get('/api/cart', verifyUserToken, (req, res) => {
    db.query("SELECT c.id AS cart_id, b.* FROM carts c JOIN books b ON c.book_id = b.id WHERE c.user_id = ?", [req.user.id], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/api/cart', verifyUserToken, (req, res) => {
    db.query("INSERT INTO carts (user_id, book_id) VALUES (?, ?)", [req.user.id, req.body.book_id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Berhasil ditambahkan ke keranjang belanja!" });
    });
});

app.delete('/api/cart/:cart_id', verifyUserToken, (req, res) => {
    db.query("DELETE FROM carts WHERE id = ?", [req.params.cart_id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Buku berhasil disingkirkan dari keranjang!" });
    });
});

// ==========================================
// API TRANSACTION CHECKOUT ORDER (UPDATE ALAMAT)
// ==========================================
app.post('/api/orders/checkout', verifyUserToken, (req, res) => {
    const { cart_ids, book_ids, metode_pengiriman, metode_pembayaran, alamat_pengiriman, ongkos_kirim, total_bayar } = req.body;
    
    if(!book_ids || book_ids.length === 0) return res.status(400).json({ message: "Tidak ada buku yang dipilih." });
    if(!alamat_pengiriman || alamat_pengiriman.trim() === "") return res.status(400).json({ message: "Alamat pengiriman wajib diisi!" });

    const orderQuery = "INSERT INTO orders (user_id, metode_pengiriman, metode_pembayaran, alamat_pengiriman, ongkos_kirim, total_bayar, status_pesanan) VALUES (?, ?, ?, ?, ?, ?, 'Belum Bayar')";
    db.query(orderQuery, [req.user.id, metode_pengiriman, metode_pembayaran, alamat_pengiriman, ongkos_kirim, total_bayar], (err, orderResult) => {
        if (err) return res.status(500).json(err);
        const newOrderId = orderResult.insertId;

        book_ids.forEach(bId => {
            db.query("INSERT INTO order_items (order_id, book_id, harga_saat_beli) VALUES (?, ?, 0)", [newOrderId, bId]);
        });

        db.query("DELETE FROM carts WHERE id IN (?)", [cart_ids], (errClean) => {
            res.status(201).json({ message: "Checkout Berhasil!", order_id: newOrderId });
        });
    });
});

// ==========================================
// API BACKOFFICE MANAGEMENT (UPDATE AMBIL & HAPUS DATA)
// ==========================================

// 1. Ambil SEMUA data user tanpa terkecuali untuk transparansi data admin
app.get('/api/admin/users', (req, res) => {
    db.query("SELECT id, nama_lengkap, email, password, status_akun, created_at FROM users", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 2. HAPUS USER SECARA PERMANEN dari database (Cascades otomatis menghapus data cart/wishlist terkait)
app.delete('/api/admin/users/:id', (req, res) => {
    db.query("DELETE FROM users WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Data akun pengguna telah berhasil dihapus secara permanen dari sistem!" });
    });
});

// 3. HAPUS HISTORI PESANAN SECARA PERMANEN oleh Admin
app.delete('/api/admin/orders/:id', (req, res) => {
    db.query("DELETE FROM orders WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: `Rekam jejak pesanan #INV-${req.params.id} berhasil dihapus dari history!` });
    });
});

// ==========================================
// API BACKOFFICE ADMINISTRATOR MANAGEMENT
// ==========================================
app.get('/api/admin/users', (req, res) => {
    db.query("SELECT id, nama_lengkap, email, status_akun FROM users", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.delete('/api/admin/users/:id', (req, res) => {
    db.query("UPDATE users SET status_akun = 'Diblokir' WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "User anda telah di blokir karena melanggar term of service kami silahkan hubungi lebih lanjut untuk mengetahui detailnya." });
    });
});

// NEW: GET ALL ORDERS UNTUK PANEL MONITORING ADMIN
app.get('/api/admin/orders', (req, res) => {
    const query = `
        SELECT o.*, u.nama_lengkap, u.email, GROUP_CONCAT(b.judul SEPARATOR ', ') AS rincian_buku 
        FROM orders o 
        JOIN users u ON o.user_id = u.id 
        JOIN order_items oi ON o.id = oi.order_id
        JOIN books b ON oi.book_id = b.id
        GROUP BY o.id ORDER BY o.id DESC`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// NEW: UPDATE STATUS MANAJEMEN EXPEDISI PESANAN OLEH ADMIN (TERMASUK TOMBOL SELESAIKAN)
app.put('/api/admin/orders/:id/status', (req, res) => {
    const { status_baru } = req.body; // 'Dalam Pengiriman' atau 'Selesai'
    db.query("UPDATE orders SET status_pesanan = ? WHERE id = ?", [status_baru, req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: `Status pesanan #${req.params.id} berhasil diubah menjadi: ${status_baru}` });
    });
});

// CRUD Buku Master Admin
app.post('/api/admin/books', (req, res) => {
    const { judul, penulis, kategori, harga, cover_url, deskripsi } = req.body;
    db.query("INSERT INTO books (judul, penulis, kategori, harga, cover_url, deskripsi) VALUES (?,?,?,?,?,?)",
    [judul, penulis, kategori, harga, cover_url, deskripsi], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Buku baru sukses diterbitkan ke katalog!" });
    });
});

app.put('/api/admin/books/:id', (req, res) => {
    const { judul, penulis, kategori, harga, cover_url, deskripsi } = req.body;
    db.query("UPDATE books SET judul=?, penulis=?, kategori=?, harga=?, cover_url=?, deskripsi=? WHERE id=?",
    [judul, penulis, kategori, harga, cover_url, deskripsi, req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Katalog buku berhasil diperbarui!" });
    });
});

app.delete('/api/admin/books/:id', (req, res) => {
    db.query("DELETE FROM books WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Buku dihapus dari katalog master!" });
    });
});

// ==========================================
// API TICKETING SUPPORT CHAT SYSTEM
// ==========================================

// 1. User membuat tiket baru
app.post('/api/tickets', verifyUserToken, (req, res) => {
    const { judul_masalah, pesan_awal } = req.body;
    if(!judul_masalah || !pesan_awal) return res.status(400).json({ message: "Semua form wajib diisi!" });

    db.query("INSERT INTO tickets (user_id, judul_masalah) VALUES (?, ?)", [req.user.id, judul_masalah], (err, result) => {
        if (err) return res.status(500).json(err);
        const ticketId = result.insertId;

        db.query("INSERT INTO ticket_messages (ticket_id, sender_role, pesan) VALUES (?, 'user', ?)", [ticketId, pesan_awal], (errMsg) => {
            res.status(201).json({ message: "Tiket pengaduan berhasil dibuat!", ticket_id: ticketId });
        });
    });
});

// 2. Ambil semua tiket milik user yang sedang login (untuk halaman Client)
app.get('/api/tickets/user', verifyUserToken, (req, res) => {
    db.query("SELECT * FROM tickets WHERE user_id = ? ORDER BY id DESC", [req.user.id], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 3. Ambil isi chat berdasarkan ID Tiket (Bisa diakses User & Admin)
app.get('/api/tickets/:id/messages', (req, res) => {
    db.query("SELECT * FROM ticket_messages WHERE ticket_id = ? ORDER BY id ASC", [req.params.id], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 4. Mengirim balas pesan di dalam tiket (Bisa diakses User & Admin)
app.post('/api/tickets/:id/messages', (req, res) => {
    const { sender_role, pesan } = req.body; // sender_role: 'user' atau 'admin'
    db.query("INSERT INTO ticket_messages (ticket_id, sender_role, pesan) VALUES (?, ?, ?)", [req.params.id, sender_role, pesan], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Pesan terkirim!" });
    });
});

// 5. Admin: Mengubah status tiket menjadi ditutup / selesai
app.put('/api/admin/tickets/:id/close', (req, res) => {
    db.query("UPDATE tickets SET status_tiket = 'Ditutup' WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Tiket komplain berhasil ditutup!" });
    });
});

// 6. Admin: Mengambil SEMUA tiket masuk dari seluruh user untuk dashboard admin
app.get('/api/admin/tickets', (req, res) => {
    const query = `
        SELECT t.*, u.nama_lengkap, u.email 
        FROM tickets t 
        JOIN users u ON t.user_id = u.id 
        ORDER BY t.status_tiket ASC, t.id DESC`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
}); 

app.listen(3001, () => console.log("Backend server running smoothly on port 3001"));