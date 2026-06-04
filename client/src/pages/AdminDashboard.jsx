// client/src/pages/AdminDashboard.jsx

import { useEffect, useState } from 'react';

import axios from 'axios';

import ModalAlert from '../components/ModalAlert';


export default function AdminDashboard() {

    const [tab, setTab] = useState('users');

    const [users, setUsers] = useState([]);

    const [books, setBooks] = useState([]);

    const [orders, setOrders] = useState([]);

    const [modal, setModal] = useState({ open: false, msg: '', type: 'success' });


    const [tickets, setTickets] = useState([]);

    const [activeTicket, setActiveTicket] = useState(null);

    const [messages, setMessages] = useState([]);

    const [adminReply, setAdminReply] = useState('');


    const [isEdit, setIsEdit] = useState(false);

    const [targetId, setTargetId] = useState(null);

    const [bookForm, setBookForm] = useState({ judul: '', penulis: '', kategori: '', harga: '', cover_url: '', deskripsi: '' });


    const loadUsers = () => axios.get('http://localhost:3001/api/admin/users').then(res => setUsers(res.data));

    const loadBooks = () => axios.get('http://localhost:3001/api/books').then(res => setBooks(res.data));

    const loadOrders = () => axios.get('http://localhost:3001/api/admin/orders').then(res => setOrders(res.data));


    const loadAdminTickets = () => axios.get('http://localhost:3001/api/admin/tickets').then(res => setTickets(res.data));

    const loadAdminMessages = (id) => axios.get(`http://localhost:3001/api/tickets/${id}/messages`).then(res => setMessages(res.data));


    useEffect(() => {

        loadUsers(); loadBooks(); loadOrders(); loadAdminTickets();

    }, []);


    const handleAdminSendChat = (e) => {

        e.preventDefault();

        if (!adminReply.trim()) return;

        axios.post(`http://localhost:3001/api/tickets/${activeTicket.id}/messages`, { sender_role: 'admin', pesan: adminReply })

            .then(() => {

                setAdminReply('');

                loadAdminMessages(activeTicket.id);

            });

    };


    const closeTicket = (id) => {

        if (window.confirm("Apakah masalah customer sudah beres dan ingin menutup sesi tiket bantuan ini?")) {

            axios.put(`http://localhost:3001/api/admin/tickets/${id}/close`).then(() => {

                loadAdminTickets();

                setActiveTicket(null);

            });

        }

    };


    // FITUR BARU: Hapus User Secara Total & Permanen

    const deleteUserPermanen = (id) => {

        if (window.confirm("PERINGATAN: Menghapus user ini akan melenyapkan seluruh data akun & riwayat keranjangnya secara permanen dari database. Lanjutkan?")) {

            axios.delete(`http://localhost:3001/api/admin/users/${id}`)

                .then(res => {

                    setModal({ open: true, msg: res.data.message, type: 'success' });

                    loadUsers();

                });

        }

    };


    // FITUR BARU: Hapus Riwayat Nota Transaksi Pesanan

    const deleteOrderHistory = (id) => {

        if (window.confirm("Apakah Anda yakin ingin menghapus rekam jejak riwayat pesanan ini dari arsip?")) {

            axios.delete(`http://localhost:3001/api/admin/orders/${id}`)

                .then(res => {

                    setModal({ open: true, msg: res.data.message, type: 'success' });

                    loadOrders();

                });

        }

    };


    const ubahStatusPesanan = (orderId, statusBaru) => {

        axios.put(`http://localhost:3001/api/admin/orders/${orderId}/status`, { status_baru: statusBaru })

            .then(res => {

                setModal({ open: true, msg: res.data.message, type: 'success' });

                loadOrders();

            });

    };


    const handleSaveBook = (e) => {

        e.preventDefault();

        if (isEdit) {

            axios.put(`http://localhost:3001/api/admin/books/${targetId}`, bookForm).then(() => {

                setModal({ open: true, msg: 'Informasi data katalog buku sukses di-update!', type: 'success' });

                resetForm(); loadBooks();

            });

        } else {

            axios.post('http://localhost:3001/api/admin/books', bookForm).then(() => {

                setModal({ open: true, msg: 'Buku baru berhasil diluncurkan ke rak display!', type: 'success' });

                resetForm(); loadBooks();

            });

        }

    };


    const startEdit = (book) => { setIsEdit(true); setTargetId(book.id); setBookForm(book); };


    const deleteBook = (id) => {

        if (window.confirm("Hapus permanen buku ini dari pustaka master?")) {

            axios.delete(`http://localhost:3001/api/admin/books/${id}`).then(() => { loadBooks(); });

        }

    };


    const resetForm = () => {

        setIsEdit(false); setTargetId(null); setBookForm({ judul: '', penulis: '', kategori: '', harga: '', cover_url: '', deskripsi: '' });

    };


    return (

        <div className="p-8 max-w-6xl mx-auto text-xs">


            {/* CONTROLLER TAB NAVIGATION (HIGH CONTRAST) */}

            <div className="flex flex-wrap gap-3 border-b border-gray-100 pb-3 mb-6">

                <button onClick={() => setTab('users')} className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${tab === 'users' ? 'bg-gray-300 text-black shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-300 hover:text-black'}`}>👥 Data Lengkap Pelanggan ({users.length})</button>

                <button onClick={() => setTab('books')} className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${tab === 'books' ? 'bg-gray-300 text-black shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-300 hover:text-black'}`}>📚 Katalog Master Buku ({books.length})</button>

                <button onClick={() => setTab('orders')} className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${tab === 'orders' ? 'bg-gray-300 text-black shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-300 hover:text-black'}`}>📦 Riwayat Pesanan ({orders.length})</button>

                <button onClick={() => setTab('tickets')} className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${tab === 'tickets' ? 'bg-gray-300 text-black shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-300 hover:text-black'}`}>💬 Tiket Customer Support ({tickets.length})</button>

            </div>


            {/* TAB 1: MANAJEMEN & MONITORING SEMUA DATA USER */}

            {tab === 'users' && (

                <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs">

                    <table className="w-full text-left border-collapse">

                        <thead>

                            <tr className="bg-gray-50/80 border-b border-gray-100 font-bold text-gray-500 uppercase text-[10px] tracking-wider">

                                <th className="p-4">ID User</th>

                                <th className="p-4">Nama Pelanggan</th>

                                <th className="p-4">Email Address</th>

                                <th className="p-4">Password</th>

                                <th className="p-4">Tanggal Gabung</th>

                                <th className="p-4 text-center">Opsi Tindakan</th>

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-gray-100">

                            {users.map(u => (

                                <tr key={u.id} className="hover:bg-gray-50/40 transition">

                                    <td className="p-4 font-mono font-bold text-gray-400">#USR-{u.id}</td>

                                    <td className="p-4 font-bold text-gray-800">{u.nama_lengkap}</td>

                                    <td className="p-4 text-gray-600 font-medium">{u.email}</td>

                                    <td className="p-4 font-mono font-bold text-amber-700 bg-amber-50/30 px-2 rounded-sm">{u.password}</td>

                                    <td className="p-4 text-gray-400">{new Date(u.created_at).toLocaleDateString('id-ID')}</td>

                                    <td className="p-4 text-center">

                                        <button

                                            onClick={() => deleteUserPermanen(u.id)}

                                            className="bg-rose-600 text-white hover:bg-rose-800 px-3 py-1.5 rounded-xl font-bold transition shadow-xs cursor-pointer"

                                        >

                                            🗑️ Hapus User

                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}


            {/* TAB 2: KATALOG MASTER BUKU */}

            {tab === 'books' && (

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">

                    <form onSubmit={handleSaveBook} className="bg-white border border-gray-100 p-6 rounded-3xl shadow-xs space-y-3">

                        <h3 className="font-black text-sm border-b border-gray-100 pb-2 text-luxury-dark">{isEdit ? '✏️ Update Buku' : '➕ Tambah Buku Baru'}</h3>

                        <div><label className="font-bold text-gray-600">Judul Buku</label><input type="text" required value={bookForm.judul} onChange={e => setBookForm({ ...bookForm, judul: e.target.value })} className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 bg-gray-50/50 outline-none" /></div>

                        <div className="grid grid-cols-2 gap-2">

                            <div><label className="font-bold text-gray-600">Penulis</label><input type="text" required value={bookForm.penulis} onChange={e => setBookForm({ ...bookForm, penulis: e.target.value })} className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 bg-gray-50/50 outline-none" /></div>

                            <div><label className="font-bold text-gray-600">Kategori</label><input type="text" required value={bookForm.kategori} onChange={e => setBookForm({ ...bookForm, kategori: e.target.value })} className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 bg-gray-50/50 outline-none" /></div>

                        </div>

                        <div><label className="font-bold text-gray-600">Harga (Rp)</label><input type="number" required value={bookForm.harga} onChange={e => setBookForm({ ...bookForm, harga: e.target.value })} className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 bg-gray-50/50 outline-none" /></div>

                        <div><label className="font-bold text-gray-600">Link Cover Gambar</label><input type="text" required value={bookForm.cover_url} onChange={e => setBookForm({ ...bookForm, cover_url: e.target.value })} className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 bg-gray-50/50 outline-none" /></div>

                        <div><label className="font-bold text-gray-600">Sinopsis</label><textarea required rows="3" value={bookForm.deskripsi} onChange={e => setBookForm({ ...bookForm, deskripsi: e.target.value })} className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 bg-gray-50/50 outline-none resize-none"></textarea></div>

                        <div className="flex gap-2 pt-2">

                            <button type="submit" className="flex-1 bg-emerald-600 text-white font-bold py-2.5 rounded-xl hover:bg-emerald-800 cursor-pointer transition">Simpan</button>

                            {isEdit && <button type="button" onClick={resetForm} className="px-4 bg-gray-200 text-gray-700 hover:bg-gray-300 py-2.5 rounded-xl cursor-pointer">Batal</button>}

                        </div>

                    </form>


                    <div className="md:col-span-2 bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs">

                        <table className="w-full text-left border-collapse">

                            <thead>

                                <tr className="bg-gray-50 border-b border-gray-100 font-bold text-gray-500 uppercase text-[10px] tracking-wider"><th className="p-4">Buku</th><th className="p-4">Kategori</th><th className="p-4">Harga</th><th className="p-4 text-center">Tindakan</th></tr>

                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {books.map(b => (

                                    <tr key={b.id} className="hover:bg-gray-50/50 transition">

                                        <td className="p-4 flex items-center space-x-3">

                                            <img src={b.cover_url} className="w-8 h-10 object-cover rounded shadow-xs" alt="cover" />

                                            <div><p className="font-bold text-gray-800">{b.judul}</p><p className="text-[10px] text-gray-400">{b.penulis}</p></div>

                                        </td>

                                        <td className="p-4"><span className="bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded uppercase text-[10px]">{b.kategori}</span></td>

                                        <td className="p-4 font-bold text-gray-700">Rp {b.harga.toLocaleString('id-ID')}</td>

                                        <td className="p-4 text-center space-x-4">

                                            <button onClick={() => startEdit(b)} className="text-blue-600 hover:text-blue-900 font-black hover:underline cursor-pointer">Edit</button>

                                            <button onClick={() => deleteBook(b.id)} className="text-rose-600 hover:text-rose-900 font-black hover:underline cursor-pointer">Hapus</button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}


            {/* TAB 3: MONITORING PESANAN + ALAMAT LENGKAP & HAPUS HISTORI */}

            {tab === 'orders' && (

                <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs">

                    <table className="w-full text-left border-collapse">

                        <thead>

                            <tr className="bg-gray-50 border-b border-gray-100 font-bold text-gray-500 uppercase text-[10px] tracking-wider">

                                <th className="p-4">Invoice</th>

                                <th className="p-4">Pelanggan</th>

                                <th className="p-4">Buku & Alamat Tujuan</th>

                                <th className="p-4">Total Bayar</th>

                                <th className="p-4">Status</th>

                                <th className="p-4 text-center">Aksi Manajemen Ekspedisi</th>

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-gray-100">

                            {orders.map(order => (

                                <tr key={order.id} className="hover:bg-gray-50/50 transition text-gray-700">

                                    <td className="p-4 font-mono font-bold text-luxury-gold">#INV-{order.id}</td>

                                    <td className="p-4">

                                        <p className="font-bold text-gray-800">{order.nama_lengkap}</p>

                                        <p className="text-[10px] text-gray-400">{order.email}</p>

                                    </td>

                                    <td className="p-4 max-w-xs">

                                        <p className="font-bold text-gray-700 truncate" title={order.rincian_buku}>{order.rincian_buku}</p>

                                        {/* Menampilkan Alamat Pengiriman Yang Diinput User */}

                                        <p className="text-[11px] text-amber-800 font-medium bg-amber-50/50 p-1.5 rounded-lg border border-amber-100 mt-1 italic">📍 {order.alamat_pengiriman || 'Alamat tidak terinput'}</p>

                                    </td>

                                    <td className="p-4 font-black text-gray-800">

                                        Rp {order.total_bayar.toLocaleString('id-ID')}

                                        <span className="block text-[10px] text-gray-400 font-normal">Kurir: {order.metode_pengiriman.toUpperCase()}</span>

                                    </td>

                                    <td className="p-4">

                                        <span className={`px-2.5 py-1 rounded-full font-black text-[9px] uppercase tracking-wide

                      ${order.status_pesanan === 'Belum Bayar' ? 'bg-amber-50 text-amber-700 border border-amber-200' : ''}

                      ${order.status_pesanan === 'Dalam Pengiriman' ? 'bg-blue-50 text-blue-700 border border-blue-200' : ''}

                      ${order.status_pesanan === 'Selesai' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : ''}

                    `}>

                                            {order.status_pesanan}

                                        </span>

                                    </td>

                                    <td className="p-4 text-center space-y-1.5 block">

                                        <div className="flex justify-center gap-1.5">

                                            {order.status_pesanan === 'Belum Bayar' && (

                                                <button onClick={() => ubahStatusPesanan(order.id, 'Dalam Pengiriman')} className="bg-blue-600 text-white px-2.5 py-1.5 rounded-xl font-bold hover:bg-blue-800 transition shadow-xs cursor-pointer">🚚 Kirim</button>

                                            )}

                                            {order.status_pesanan === 'Dalam Pengiriman' && (

                                                <button onClick={() => ubahStatusPesanan(order.id, 'Selesai')} className="bg-emerald-600 text-white px-2.5 py-1.5 rounded-xl font-bold hover:bg-emerald-800 transition shadow-xs cursor-pointer">✓ Selesaikan</button>

                                            )}

                                        </div>

                                        {/* TOMBOL BARU: Hapus Nota Transaksi Pesanan */}

                                        <button

                                            onClick={() => deleteOrderHistory(order.id)}

                                            className="text-[10px] text-rose-600 font-bold hover:text-rose-900 hover:underline cursor-pointer block mx-auto pt-1"

                                        >

                                            🗑️ Hapus Histori

                                        </button>

                                    </td>

                                </tr>

                            ))}

                            {orders.length === 0 && (

                                <tr><td colSpan="6" className="p-8 text-center text-gray-400 italic">Belum ada catatan antrean pesanan masuk.</td></tr>

                            )}

                        </tbody>

                    </table>

                </div>

            )}

            {/* ========================================================= */}

            {/* TAB 4: PANEL LIVE CHAT & TICKETING CUSTOMER SUPPORT       */}

            {/* ========================================================= */}

            {tab === 'tickets' && (

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">

                    {/* List Seluruh Tiket Komplain Masuk */}

                    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-xs space-y-2 h-112.5 overflow-y-auto">

                        <h3 className="font-black text-gray-800 text-sm border-b border-gray-100 pb-2 mb-2">Antrean Tiket Masuk</h3>

                        {tickets.map(t => (

                            <div key={t.id} onClick={() => { setActiveTicket(t); loadAdminMessages(t.id); }} className={`p-3 border rounded-xl cursor-pointer transition ${activeTicket?.id === t.id ? 'border-luxury-gold bg-amber-50/20' : 'border-gray-100 hover:bg-gray-50'}`}>

                                <div className="flex justify-between font-bold text-gray-800 mb-1">

                                    <span>{t.nama_lengkap}</span>

                                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-sm ${t.status_tiket === 'Terbuka' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-gray-100 text-gray-500'}`}>{t.status_tiket}</span>

                                </div>

                                <p className="text-gray-600 font-medium text-[11px] truncate">Kasus: {t.judul_masalah}</p>

                                <p className="text-[10px] text-gray-400 mt-1">{t.email}</p>

                            </div>

                        ))}

                    </div>


                    {/* Ruang Sesi Obrolan Balasan Admin */}

                    <div className="md:col-span-2 bg-white border border-gray-100 rounded-2xl shadow-xs flex flex-col h-112.5">

                        {activeTicket ? (

                            <>

                                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-2xl">

                                    <div>

                                        <h3 className="font-black text-gray-800 text-sm">Balas Komplain: {activeTicket.nama_lengkap}</h3>

                                        <p className="text-[11px] text-amber-800 font-bold">Subjek Masalah: {activeTicket.judul_masalah}</p>

                                    </div>

                                    {activeTicket.status_tiket === 'Terbuka' && (

                                        <button onClick={() => closeTicket(activeTicket.id)} className="bg-rose-600 text-white font-bold px-2.5 py-1.5 rounded-xl hover:bg-rose-800 transition cursor-pointer">🚫 Tutup Sesi Tiket</button>

                                    )}

                                </div>


                                {/* Isi Balon Chat Bolak-Balik */}

                                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50/20">

                                    {messages.map(m => (

                                        <div key={m.id} className={`flex ${m.sender_role === 'admin' ? 'justify-end' : 'justify-start'}`}>

                                            <div className={`p-3 rounded-2xl max-w-sm shadow-xs font-medium leading-relaxed

                  ${m.sender_role === 'admin' ? 'bg-luxury-gold text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}

                `}>

                                                <p>{m.pesan}</p>

                                                <span className="block text-[8px] text-right mt-1 opacity-70">{new Date(m.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>

                                            </div>

                                        </div>

                                    ))}

                                </div>


                                {/* Form Admin Mengetik Balasan */}

                                {activeTicket.status_tiket === 'Terbuka' ? (

                                    <form onSubmit={handleAdminSendChat} className="p-3 border-t border-gray-100 flex gap-2">

                                        <input type="text" value={adminReply} onChange={e => setAdminReply(e.target.value)} placeholder="Ketik jawaban solusi resmi admin di sini..." className="flex-1 p-2.5 border border-gray-200 rounded-xl outline-none focus:border-luxury-gold text-xs bg-white" />

                                        <button type="submit" className="bg-luxury-dark text-white font-bold px-4 rounded-xl hover:bg-black transition cursor-pointer">Kirim Solusi</button>

                                    </form>

                                ) : (

                                    <div className="p-4 bg-gray-100 text-center text-gray-400 font-bold italic rounded-b-2xl">Tiket support bantuan ini sudah resmi ditutup dan diarsipkan.</div>

                                )}

                            </>

                        ) : (

                            <div className="m-auto text-center text-gray-400 italic font-medium">Pilih salah satu antrean tiket komplain di sebelah kiri untuk merespon aduan pembeli.</div>

                        )}

                    </div>

                </div>

            )}

            <ModalAlert isOpen={modal.open} message={modal.msg} type={modal.type} onClose={() => setModal({ ...modal, open: false })} />

        </div>

    );

} 