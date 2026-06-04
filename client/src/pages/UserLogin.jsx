// client/src/pages/UserLogin.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function UserLogin() {
  // DEKLARASI VARIABEL AGAR TIDAK NOT DEFINED
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Menembak rute yang sudah kita buat cocok di backend tadi
    axios.post('http://localhost:3001/api/auth/login-user', { email, password })
      .then((res) => {
        localStorage.setItem('userToken', res.data.token);
        localStorage.setItem('namaUser', res.data.nama_lengkap);
        alert("Login Berhasil!");
        navigate('/');
      })
      .catch((err) => {
        alert(err.response?.data?.message || "Gagal terhubung ke server login");
      });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 text-xs text-luxury-dark">
      <div className="bg-white border border-gray-200 p-8 rounded-3xl shadow-sm w-full max-w-sm space-y-4">
        <div className="text-center">
          <h2 className="text-lg font-black uppercase tracking-wider text-luxury-dark">Masuk Pelanggan</h2>
          <p className="text-gray-500 mt-1">Silakan masuk menggunakan akun Toko Buku Anda</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Alamat Email</label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com" 
              className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:border-luxury-gold bg-gray-50/50 text-luxury-dark font-medium"
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Kata Sandi</label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:border-luxury-gold bg-gray-50/50 text-luxury-dark font-medium"
            />
          </div>

          <button type="submit" className="w-full bg-luxury-dark text-white font-black py-3 rounded-xl bg-gray-800 transition shadow-sm text-sm cursor-pointer mt-2">
            Masuk Sekarang
          </button>
        </form>

        <p className="text-center text-gray-500 font-medium pt-2 border-t border-gray-100">
          Belum punya akun? <Link to="/register" className="text-luxury-gold font-bold hover:underline">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}