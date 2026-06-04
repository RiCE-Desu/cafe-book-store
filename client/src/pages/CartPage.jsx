// client/src/pages/CartPage.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';
import ModalAlert from '../components/ModalAlert';

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [kurir, setKurir] = useState('reguler');
  const [payment, setPayment] = useState('bca');
  const [alamat, setAlamat] = useState(''); // State alamat baru
  const [modal, setModal] = useState({ open: false, msg: '' });

  const userHeaders = { headers: { Authorization: `Bearer ${localStorage.getItem('userToken')}` } };
  const ongkirMap = { reguler: 12000, kilat: 25000, kargo: 40000 };

  const fetchCart = () => {
    axios.get('http://localhost:3001/api/cart', userHeaders).then(res => setCartItems(res.data));
  };

  useEffect(() => { fetchCart(); }, []);

  const toggleSelect = (cartId) => {
    if (selectedIds.includes(cartId)) setSelectedIds(selectedIds.filter(i => i !== cartId));
    else setSelectedIds([...selectedIds, cartId]);
  };

  const deleteItem = (cartId) => {
    axios.delete(`http://localhost:3001/api/cart/${cartId}`, userHeaders).then(() => fetchCart());
  };

  const itemTerpilih = cartItems.filter(item => selectedIds.includes(item.cart_id));
  const hargaBukuTerpilih = itemTerpilih.reduce((sum, item) => sum + item.harga, 0);
  const totalBayar = hargaBukuTerpilih > 0 ? hargaBukuTerpilih + ongkirMap[kurir] : 0;

  const handleCheckout = () => {
    if (selectedIds.length === 0) {
      alert("Silakan centang minimal satu buku untuk melanjutkan transaksi!");
      return;
    }
    if (!alamat.trim()) {
      alert("Alamat pengiriman wajib diisi secara lengkap demi kelancaran kurir!");
      return;
    }

    const payloadCheckout = {
      cart_ids: selectedIds,
      book_ids: itemTerpilih.map(i => i.id),
      metode_pengiriman: kurir,
      metode_pembayaran: payment,
      alamat_pengiriman: alamat,
      ongkos_kirim: ongkirMap[kurir],
      total_bayar: totalBayar
    };

    axios.post('http://localhost:3001/api/orders/checkout', payloadCheckout, userHeaders)
      .then(() => {
        setModal({ open: true, msg: `Pesanan sukses dibuat! Tagihan sebesar Rp ${totalBayar.toLocaleString('id-ID')} berhasil dikirim.` });
        setSelectedIds([]);
        setAlamat('');
        fetchCart();
      });
  };

  return (
    <div className="p-8 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-4">
        <h2 className="text-xl font-black text-luxury-dark mb-4">Keranjang Belanja Anda</h2>
        {cartItems.map(item => (
          <div key={item.cart_id} className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center justify-between shadow-xs">
            <div className="flex items-center space-x-4">
              <input type="checkbox" checked={selectedIds.includes(item.cart_id)} onChange={() => toggleSelect(item.cart_id)} className="w-4 h-4 accent-luxury-gold cursor-pointer" />
              <img src={item.cover_url} className="w-12 h-16 object-cover rounded shadow-xs" alt="cover" />
              <div className="text-xs">
                <h4 className="font-bold text-gray-800 text-sm">{item.judul}</h4>
                <p className="text-gray-400 mb-1">{item.penulis}</p>
                <p className="font-black text-luxury-dark">Rp {item.harga.toLocaleString('id-ID')}</p>
              </div>
            </div>
            <button onClick={() => deleteItem(item.cart_id)} className="text-xs text-rose-500 font-bold hover:text-rose-800 hover:underline cursor-pointer transition">Hapus</button>
          </div>
        ))}
        {cartItems.length === 0 && <p className="text-xs text-gray-400 italic">Keranjang belanja kosong.</p>}
      </div>

      {/* COMPONENT SIDEBAR CHECKOUT METODE ANTAR & ALAMAT */}
      <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-xs text-xs space-y-4 h-fit">
        <h3 className="font-black text-sm border-b border-gray-100 pb-2">Ringkasan Sesi Order</h3>
        
        {/* Input Alamat Baru */}
        <div>
          <label className="font-bold text-gray-600">Alamat Pengiriman Lengkap</label>
          <textarea 
            value={alamat}
            onChange={e => setAlamat(e.target.value)}
            placeholder="Tuliskan jalan, nomor rumah, RT/RW, dan kota tujuan..."
            rows="3"
            className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 outline-none bg-gray-50/50 font-medium resize-none focus:border-luxury-gold transition"
          />
        </div>

        <div>
          <label className="font-bold text-gray-600">Opsi Metode Pengantaran</label>
          <select value={kurir} onChange={e => setKurir(e.target.value)} className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 outline-none bg-white font-semibold cursor-pointer focus:border-luxury-gold transition">
            <option value="reguler">Reguler Hemat (Rp 12.000)</option>
            <option value="kilat">Ekspedisi Kilat H+1 (Rp 25.000)</option>
            <option value="kargo">Kargo Logistik Berat (Rp 40.000)</option>
          </select>
        </div>
        <div>
          <label className="font-bold text-gray-600">Gerbang Pembayaran (Dummy)</label>
          <select value={payment} onChange={e => setPayment(e.target.value)} className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 outline-none bg-white font-semibold cursor-pointer focus:border-luxury-gold transition">
            <option value="bca">Bank BCA Virtual Account</option>
            <option value="mandiri">Bank Mandiri Transfer</option>
            <option value="gopay">E-Wallet GoPay Instant</option>
          </select>
        </div>
        <div className="pt-2 border-t border-gray-100 space-y-1.5 text-gray-600">
          <div className="flex justify-between"><span>Harga Buku:</span><span className="font-bold text-gray-800">Rp {hargaBukuTerpilih.toLocaleString('id-ID')}</span></div>
          <div className="flex justify-between"><span>Biaya Ongkir:</span><span className="font-bold text-gray-800">Rp {(hargaBukuTerpilih > 0 ? ongkirMap[kurir] : 0).toLocaleString('id-ID')}</span></div>
          <div className="flex justify-between text-sm font-black text-luxury-dark pt-2 border-t border-gray-100"><span>Total Tagihan:</span><span>Rp {totalBayar.toLocaleString('id-ID')}</span></div>
        </div>
        <button onClick={handleCheckout} className="w-full bg-luxury-gold text-white font-bold py-3 rounded-xl bg-amber-900 hover:bg-amber-700 transition shadow-md cursor-pointer text-center">Ajukan Checkout Buku</button>
      </div>
      <ModalAlert isOpen={modal.open} message={modal.msg} onClose={() => setModal({ open: false, msg: '' })} />
    </div>
  );
}