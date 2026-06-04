// client/src/pages/UserHome.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ModalAlert from '../components/ModalAlert'; // Kita pakai komponen ini!

export default function UserHome() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [wishlistIds, setWishlistIds] = useState([]);
  
  // State untuk mengontrol pop-up custom ModalAlert
  const [modal, setModal] = useState({ open: false, msg: '' });

  const navigate = useNavigate();
  const userToken = localStorage.getItem('userToken');
  const userHeaders = { headers: { Authorization: `Bearer ${userToken}` } };

  useEffect(() => {
    axios.get('http://localhost:3001/api/books').then(res => setBooks(res.data));
    axios.get('http://localhost:3001/api/categories').then(res => setCategories(res.data));
    
    if (userToken) {
      axios.get('http://localhost:3001/api/wishlist', userHeaders)
        .then(res => setWishlistIds(res.data.map(b => b.id)))
        .catch(err => console.log("Gagal memuat wishlist:", err));
    }
  }, [userToken]);

  // ❤️ TOGGLE WISHLIST DENGAN CUSTOM MODAL
  const toggleWishlist = (e, id) => {
    e.stopPropagation();

    if (!userToken) {
      setModal({ 
        open: true, 
        msg: "Silakan login terlebih dahulu untuk menyimpan buku ke daftar wishlist impian Anda." 
      });
      return;
    }

    if (wishlistIds.includes(id)) {
      axios.delete(`http://localhost:3001/api/wishlist/${id}`, userHeaders)
        .then(() => setWishlistIds(wishlistIds.filter(wid => wid !== id)));
    } else {
      axios.post(`http://localhost:3001/api/wishlist`, { book_id: id }, userHeaders)
        .then(() => setWishlistIds([...wishlistIds, id]));
    }
  };

  // 🛒 ADD TO CART DENGAN CUSTOM MODAL
  const handleAddToCart = (e, id) => {
    e.stopPropagation();

    if (!userToken) {
      setModal({ 
        open: true, 
        msg: "Silakan login terlebih dahulu untuk memasukkan buku ke keranjang belanja Anda." 
      });
      return;
    }

    axios.post('http://localhost:3001/api/cart', { book_id: id }, userHeaders)
      .then(() => {
        setModal({ open: true, msg: "Buku sukses dimasukkan ke dalam keranjang belanja!" });
      })
      .catch(err => {
        alert(err.response?.data?.message || "Gagal menambahkan buku ke keranjang");
      });
  };

  const filteredBooks = books.filter(b => {
    const matchSearch = b.judul.toLowerCase().includes(search.toLowerCase()) || b.penulis.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCat === '' || b.kategori === selectedCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* FILTER & PENCARIAN */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 justify-between items-center bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
        <input type="text" placeholder="🔍 Cari judul buku atau nama penulis..." value={search} onChange={e => setSearch(e.target.value)} className="w-full md:max-w-md p-3 border border-gray-300 rounded-xl text-xs outline-none focus:border-luxury-gold text-luxury-dark" />
        <select value={selectedCat} onChange={e => setSelectedCat(e.target.value)} className="w-full md:w-48 p-3 border border-gray-300 rounded-xl text-xs outline-none bg-white font-bold cursor-pointer text-luxury-dark">
          <option value="">Semua Kategori</option>
          {categories.map((cat, i) => <option key={i} value={cat}>{cat}</option>)}
        </select>
      </div>

      {/* GRID KATALOG BUKU */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {filteredBooks.map(book => (
          <div key={book.id} onClick={() => navigate(`/book/${book.id}`)} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition duration-200 cursor-pointer flex flex-col justify-between group relative">
            
            <div className="relative overflow-hidden bg-gray-50 aspect-3/4">
              <img src={book.cover_url} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" alt={book.judul} />
              <button onClick={(e) => toggleWishlist(e, book.id)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center border border-gray-100 z-10 transition hover:scale-110 cursor-pointer">
                {wishlistIds.includes(book.id) ? (
                  <span className="text-red-500 text-sm">❤️</span>
                ) : (
                  <span className="text-gray-400 text-sm">🤍</span>
                )}
              </button>
            </div>

            <div className="p-4 text-xs flex flex-col justify-between flex-1 space-y-2">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-black text-luxury-gold block">{book.kategori}</span>
                <h3 className="font-bold text-luxury-dark text-sm line-clamp-1">{book.judul}</h3>
                <p className="text-gray-400 font-medium">{book.penulis}</p>
                <p className="text-sm font-black text-luxury-dark pt-1">Rp {book.harga.toLocaleString('id-ID')}</p>
              </div>

              <button 
                onClick={(e) => handleAddToCart(e, book.id)}
                className="w-full bg-luxury-dark text-white font-bold py-2 rounded-xl mt-2 bg-gray-800 transition cursor-pointer text-center text-[11px] shadow-xs"
              >
                🛒 + Keranjang
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* MODAL CUSTOM ALERT YANG DIGUNAKAN */}
      <ModalAlert 
        isOpen={modal.open} 
        message={modal.msg} 
        onClose={() => {
          setModal({ open: false, msg: '' });
          // Jika ditutup dalam kondisi BELUM login, lempar ke halaman login
          if (!userToken) {
            navigate('/login');
          }
        }} 
      />
    </div>
  );
}