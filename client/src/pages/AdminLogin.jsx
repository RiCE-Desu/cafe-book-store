// client/src/pages/AdminLogin.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminLogin() {
  // DEKLARASI VARIABEL ADMIN AGAR TIDAK NOT DEFINED
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleAdminLogin = (e) => {
    e.preventDefault();

    axios.post('http://localhost:3001/api/auth/login-admin', { username, password })
      .then((res) => {
        localStorage.setItem('adminToken', res.data.token);
        alert(res.data.message || "Otoritas admin dikenali!");
        navigate('/admin');
      })
      .catch((err) => {
        alert(err.response?.data?.message || "Kredensial salah atau akses ditolak");
      });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 text-xs text-luxury-dark">
      <div className="bg-white border-2 border-amber-500/20 p-8 rounded-3xl shadow-md w-full max-w-sm space-y-4">
        <div className="text-center">
          <span className="bg-amber-100 text-amber-800 font-black px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider">Otoritas Internal</span>
          <h2 className="text-lg font-black uppercase tracking-wider text-luxury-dark mt-2">Sistem Log Admin</h2>
          <p className="text-gray-500 mt-1">Gunakan username berkas master Anda</p>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-3">
          <div>
            <label className="font-bold text-gray-700 block mb-1">ID Username Admin</label>
            <input 
              type="text" 
              required 
              value={username} 
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Contoh: admin" 
              className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:border-luxury-gold bg-gray-50/50 text-luxury-dark font-medium"
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Kata Sandi Khusus</label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:border-luxury-gold bg-gray-50/50 text-luxury-dark font-medium"
            />
          </div>

          <button type="submit" className="w-full bg-luxury-gold text-luxury-dark font-black py-3 rounded-xl bg-yellow-500 transition shadow-sm text-sm cursor-pointer mt-2">
            Buka Kunci Panel
          </button>
        </form>
      </div>
    </div>
  );
}