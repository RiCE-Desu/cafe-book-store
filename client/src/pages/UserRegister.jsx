// client/src/pages/UserRegister.jsx
import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import ModalAlert from '../components/ModalAlert';

export default function UserRegister() {
  const [form, setForm] = useState({ nama_lengkap: '', email: '', password: '' });
  const [modal, setModal] = useState({ open: false, msg: '', type: 'success' });
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    if (!form.nama_lengkap.trim() || form.nama_lengkap.trim().length < 3) {
       setModal({ open: true, msg: 'Gagal! Nama tidak boleh kosong atau sekadar spasi gundal.', type: 'error' });
       return;
    }
    axios.post('http://localhost:3001/api/auth/register', form)
      .then(res => {
         setModal({ open: true, msg: res.data.message, type: 'success' });
         setTimeout(() => navigate('/login'), 2000);
      })
      .catch(err => setModal({ open: true, msg: err.response?.data?.message || 'Error', type: 'error' }));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <form onSubmit={handleRegister} className="bg-white border p-8 rounded-3xl max-w-sm w-full shadow-xl space-y-4 text-xs">
        <h2 className="text-xl font-black text-center text-luxury-dark mb-4">Bergabung Bersama Kami</h2>
        <div>
          <label className="font-bold text-gray-700">Nama Lengkap</label>
          <input type="text" required onChange={e => setForm({...form, nama_lengkap: e.target.value})} className="w-full p-3 border rounded-xl mt-1 text-sm outline-none" placeholder="Masukkan nama..." />
        </div>
        <div>
          <label className="font-bold text-gray-700">Email Address</label>
          <input type="email" required onChange={e => setForm({...form, email: e.target.value})} className="w-full p-3 border rounded-xl mt-1 text-sm outline-none" placeholder="name@email.com" />
        </div>
        <div>
          <label className="font-bold text-gray-700">Password</label>
          <input type="password" required onChange={e => setForm({...form, password: e.target.value})} className="w-full p-3 border rounded-xl mt-1 text-sm outline-none" placeholder="••••••••" />
        </div>
        <button type="submit" className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold hover:opacity-90 transition text-sm">Daftar Akun</button>
        <p className="text-center text-gray-400 mt-2">Sudah punya akun? <Link to="/login" className="text-luxury-dark font-bold underline">Login</Link></p>
      </form>
      <ModalAlert isOpen={modal.open} message={modal.msg} type={modal.type} onClose={() => setModal({...modal, open: false})} />
    </div>
  );
}