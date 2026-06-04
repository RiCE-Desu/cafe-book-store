// client/src/pages/BookDetail.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ModalAlert from '../components/ModalAlert'; // Pastikan import aman

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [modal, setModal] = useState({ open: false, msg: '' });

  const userToken = localStorage.getItem('userToken');
  const userHeaders = { headers: { Authorization: `Bearer ${userToken}` } };

  useEffect(() => {
    axios.get(`http://localhost:3001/api/books/${id}`).then(res => setBook(res.data));
  }, [id]);

  const addToCart = () => {
    // CEGAT JIKA USER BELUM LOGIN
    if (!userToken) {
      setModal({ 
        open: true, 
        msg: "Silakan login terlebih dahulu untuk memasukkan buku ke keranjang belanja Anda." 
      });
      return;
    }

    // Jalankan jika sudah login
    axios.post('http://localhost:3001/api/cart', { book_id: id }, userHeaders)
      .then(() => {
        setModal({ open: true, msg: 'Buku sukses dimasukkan ke dalam keranjang belanja!' });
      })
      .catch(err => {
        alert(err.response?.data?.message || "Gagal menambahkan buku ke keranjang");
      });
  };

  if (!book) return <p className="p-10 text-center font-bold text-xs text-luxury-dark">Loading detail...</p>;

  return (
    <div className="p-8 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 items-start text-luxury-dark">
      <img src={book.cover_url} className="w-full rounded-2xl shadow-xl border border-gray-200 object-cover aspect-3/4" alt="cover" />
      <div className="md:col-span-2 space-y-4">
        <span className="bg-luxury-gold/10 text-luxury-gold px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">{book.kategori}</span>
        <h1 className="text-3xl font-black text-luxury-dark">{book.judul}</h1>
        <p className="text-sm font-medium text-gray-400">Karya Terbaik: <span className="text-gray-700 font-bold">{book.penulis}</span></p>
        <p className="text-2xl font-black text-luxury-gold">Rp {book.harga.toLocaleString('id-ID')}</p>
        
        <div className="pt-4 border-t border-gray-100">
          <h4 className="font-bold text-xs text-gray-400 uppercase mb-1">Sinopsis Resmi</h4>
          <p className="text-xs text-gray-600 leading-relaxed">{book.deskripsi}</p>
        </div>
        
        <div className="pt-6 flex gap-4">
          <button 
            onClick={addToCart} 
            className="bg-luxury-dark text-white px-6 py-3 rounded-xl text-xs font-bold bg-gray-800 transition cursor-pointer shadow-md"
          >
            🛒 Masukkan Ke Keranjang
          </button>
          <button 
            onClick={() => navigate('/')} 
            className="border border-gray-300 px-6 py-3 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition cursor-pointer"
          >
            Kembali
          </button>
        </div>
      </div>
      
      {/* KONTROL MODAL ALERT CUSTOM YANG JAUH LEBIH BAGUS */}
      <ModalAlert 
        isOpen={modal.open} 
        message={modal.msg} 
        onClose={() => {
          setModal({ open: false, msg: '' });
          // Alur penutupan cerdas berdasarkan token login
          if (!userToken) {
            navigate('/login'); // Belum login? Antarkan ke form login
          } else {
            navigate('/'); // Sudah login sukses belanja? Balik ke katalog utama
          }
        }} 
      />
    </div>
  );
}