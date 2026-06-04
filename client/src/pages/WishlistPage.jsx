// client/src/pages/WishlistPage.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function WishlistPage() {
  const [wishItems, setWishItems] = useState([]);
  const navigate = useNavigate();
  const userHeaders = { headers: { Authorization: `Bearer ${localStorage.getItem('userToken')}` } };

  const fetchWishlist = () => {
    axios.get('http://localhost:3001/api/wishlist', userHeaders).then(res => setWishItems(res.data));
  };

  useEffect(() => { fetchWishlist(); }, []);

  const moveDirectToCart = (bookId) => {
    axios.post('http://localhost:3001/api/cart', { book_id: bookId }, userHeaders).then(() => {
      axios.delete(`http://localhost:3001/api/wishlist/${bookId}`, userHeaders).then(() => fetchWishlist());
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h2 className="text-xl font-black mb-6">❤️ Daftar Wishlist Favorit Saya</h2>
      <div className="space-y-4">
        {wishItems.map(item => (
          <div key={item.id} className="bg-white border p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between shadow-sm gap-4">
            <div className="flex items-center space-x-4 w-full sm:w-auto">
              <img src={item.cover_url} className="w-14 h-20 object-cover rounded shadow" alt="cover" />
              <div className="text-xs">
                <span className="text-[10px] uppercase bg-luxury-gold/10 text-luxury-gold font-bold px-2 py-0.5 rounded">{item.kategori}</span>
                <h4 className="font-bold text-gray-800 text-sm mt-1">{item.judul}</h4>
                <p className="text-gray-400">{item.penulis}</p>
                <p className="font-black text-luxury-dark mt-1">Rp {item.harga.toLocaleString('id-ID')}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
              <button onClick={() => navigate(`/book/${item.id}`)} className="text-xs border px-3 py-2 rounded-xl text-gray-600 hover:bg-gray-50">Detail</button>
              <button onClick={() => moveDirectToCart(item.id)} className="text-xs bg-luxury-dark text-white px-4 py-2 rounded-xl font-bold bg-black transition shadow">🛒 Masukkan Keranjang</button>
            </div>
          </div>
        ))}
        {wishItems.length === 0 && <p className="text-xs text-gray-400 italic">Belum ada buku di wishlist.</p>}
      </div>
    </div>
  );
}