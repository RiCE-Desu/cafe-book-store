// client/src/App.jsx
import { Routes, Route, useNavigate, Link } from 'react-router-dom';
import UserHome from './pages/UserHome';
import CartPage from './pages/CartPage';
import SupportPage from './pages/SupportPage';
import AdminDashboard from './pages/AdminDashboard';
import UserLogin from './pages/UserLogin';
import UserRegister from './pages/UserRegister';
import AdminLogin from './pages/AdminLogin'; // Pastikan import ini aman
import BookDetail from './pages/BookDetail';
import AboutUs from './pages/AboutUs';
import WishlistPage from './pages/WishlistPage';

export default function App() {
  const navigate = useNavigate();
  const userToken = localStorage.getItem('userToken');
  const adminToken = localStorage.getItem('adminToken');
  const namaUser = localStorage.getItem('namaUser');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-luxury-cream text-luxury-dark">
      {/* HEADER NAVIGASI */}
      <header className="bg-amber-900 text-white px-8 py-4 flex justify-between items-center text-xs shadow-md border-b border-amber-600/30">
        <div className="flex items-center space-x-6">
          <Link to="/" className="text-sm tracking-widest italic font-extrabold text-white uppercase hover:opacity-80 transition">Luxury Books</Link>
          <Link to="/" className="hover:text-luxury-gold transition font-bold text-gray-200">📚 Katalog</Link>
          {userToken && <Link to="/cart" className="hover:text-luxury-gold transition font-bold text-gray-200">🛒 Keranjang</Link>}
          {userToken && <Link to="/wishlist" className="hover:text-luxury-gold transition font-bold text-gray-200">❤️ Wishlist</Link>}
          {userToken && <Link to="/support" className="hover:text-luxury-gold transition font-bold text-gray-200">💬 Hubungi Admin</Link>}
          <Link to="/about" className="hover:text-luxury-gold transition font-bold text-gray-200">ℹ️ Tentang Kami</Link>
        </div>

        <div className="flex items-center space-x-4">
          {/* PANEL ADMIN: Muncul di header kalau admin sudah login */}
          {/* {adminToken && (
            <Link to="/admin" className="bg-luxury-gold text-luxury-dark px-3 py-1.5 rounded-xl font-black hover:bg-yellow-500 transition shadow-sm">
              ⚙️ Panel Admin
            </Link>
          )} */}

          {userToken || adminToken ? (
            <div className="flex items-center space-x-3">
              {(userToken || adminToken) && (
                <span className="text-gray-300">Halo, <b className="text-white">{namaUser || 'Admin'}</b></span>
              )}
              <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-xl font-bold transition cursor-pointer">
                Logout
              </button>
            </div>
          ) : (
            /* LINK LOG IN: Selalu tampil jika belum ada token aktif */
            <div className="space-x-4 font-bold text-xs flex items-center">
              <Link to="/login" className="text-gray-200 hover:text-luxury-gold transition">Masuk User</Link>
              <span className="text-gray-600">|</span>
              <Link to="/admin-login" className="text-luxury-gold hover:text-yellow-400 transition underline decoration-amber-500/50 underline-offset-4">
                🔒 Otoritas Admin
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* STRUKTUR ROUTING UTAMA */}
      <main className="py-6">
        <Routes>
          <Route path="/" element={<UserHome />} />
          <Route path="/book/:id" element={<BookDetail />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/login" element={<UserLogin />} />
          <Route path="/register" element={<UserRegister />} />
          
          {/* JALUR /admin-login YANG DICARI OLEH REACT ROUTER */}
          <Route path="/admin-login" element={<AdminLogin />} />
          
          <Route path="/about" element={<AboutUs />} />
        </Routes>
      </main>
    </div>
  );
}