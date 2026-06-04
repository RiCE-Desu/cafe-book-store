// client/src/pages/SupportPage.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [activeTicket, setActiveTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newInput, setNewInput] = useState('');
  
  // State Form Tiket Baru
  const [judul, setJudul] = useState('');
  const [pesanAwal, setPesanAwal] = useState('');

  const userHeaders = { headers: { Authorization: `Bearer ${localStorage.getItem('userToken')}` } };

  const loadTickets = () => {
    axios.get('http://localhost:3001/api/tickets/user', userHeaders).then(res => setTickets(res.data));
  };

  const loadMessages = (ticketId) => {
    axios.get(`http://localhost:3001/api/tickets/${ticketId}/messages`).then(res => setMessages(res.data));
  };

  useEffect(() => { loadTickets(); }, []);

  const handleCreateTicket = (e) => {
    e.preventDefault();
    axios.post('http://localhost:3001/api/tickets', { judul_masalah: judul, pesan_awal: pesanAwal }, userHeaders)
      .then(() => {
        setJudul(''); setPesanAwal('');
        loadTickets();
        alert("Tiket pengaduan support berhasil diajukan!");
      });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if(!newInput.trim()) return;
    axios.post(`http://localhost:3001/api/tickets/${activeTicket.id}/messages`, { sender_role: 'user', pesan: newInput })
      .then(() => {
        setNewInput('');
        loadMessages(activeTicket.id);
      });
  };

  return (
    <div className="p-8 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
      {/* Form Buat Tiket */}
      <div className="space-y-4">
        <form onSubmit={handleCreateTicket} className="bg-white border border-gray-100 p-5 rounded-2xl shadow-xs space-y-3">
          <h3 className="font-black text-sm text-luxury-dark border-b border-gray-100 pb-2">💬 Ajukan Bantuan Komplain</h3>
          <div>
            <label className="font-bold text-gray-600">Subjek Masalah</label>
            <input type="text" required value={judul} onChange={e => setJudul(e.target.value)} placeholder="Contoh: Salah kirim buku / Masalah Bayar" className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 outline-none bg-gray-50/50" />
          </div>
          <div>
            <label className="font-bold text-gray-600">Detail Pertanyaan / Pesan</label>
            <textarea required rows="3" value={pesanAwal} onChange={e => setPesanAwal(e.target.value)} placeholder="Tulis rincian kendala Anda di sini..." className="w-full p-2.5 border border-gray-200 rounded-xl mt-1 outline-none bg-gray-50/50 resize-none" />
          </div>
          <button type="submit" className="w-full bg-luxury-dark text-white font-bold py-2 rounded-xl hover:bg-black transition cursor-pointer">Kirim Tiket Pengaduan</button>
        </form>

        {/* List Tiket Anda */}
        <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xs">
          <h4 className="font-bold text-gray-700 mb-2">Riwayat Tiket Anda</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {tickets.map(t => (
              <div key={t.id} onClick={() => { setActiveTicket(t); loadMessages(t.id); }} className={`p-3 border rounded-xl cursor-pointer transition ${activeTicket?.id === t.id ? 'border-luxury-gold bg-amber-50/20' : 'border-gray-100 hover:bg-gray-50'}`}>
                <div className="flex justify-between font-bold text-gray-800">
                  <span className="truncate max-w-30">{t.judul_masalah}</span>
                  <span className={`text-[10px] px-1.5 rounded-sm ${t.status_tiket === 'Terbuka' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{t.status_tiket}</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">{new Date(t.created_at).toLocaleDateString('id-ID')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Box Sesi Chat Live */}
      <div className="md:col-span-2 bg-white border border-gray-100 rounded-2xl shadow-xs flex flex-col h-112.5">
        {activeTicket ? (
          <>
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-2xl">
              <div>
                <h3 className="font-black text-gray-800 text-sm">Sesi Chat: {activeTicket.judul_masalah}</h3>
                <p className="text-[10px] text-gray-400">Status Sesi: <span className="font-bold text-luxury-gold">{activeTicket.status_tiket}</span></p>
              </div>
              <button onClick={() => loadMessages(activeTicket.id)} className="text-blue-600 hover:underline font-bold cursor-pointer">🔄 Refresh Chat</button>
            </div>

            {/* Balon Pesan */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50/20">
              {messages.map(m => (
                <div key={m.id} className={`flex ${m.sender_role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-sm shadow-xs font-medium leading-relaxed
                    ${m.sender_role === 'user' ? 'bg-luxury-dark text-white rounded-br-none' : 'bg-amber-100 text-amber-900 rounded-bl-none'}
                  `}>
                    <p>{m.pesan}</p>
                    <span className="block text-[8px] text-right mt-1 opacity-70">{new Date(m.created_at).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Kirim Pesan */}
            {activeTicket.status_tiket === 'Terbuka' ? (
              <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 flex gap-2">
                <input type="text" value={newInput} onChange={e => setNewInput(e.target.value)} placeholder="Tulis balasan pesan support Anda..." className="flex-1 p-2.5 border border-gray-200 rounded-xl outline-none focus:border-luxury-gold text-xs bg-white" />
                <button type="submit" className="bg-luxury-gold text-white font-bold px-4 rounded-xl hover:bg-amber-700 transition cursor-pointer">Kirim</button>
              </form>
            ) : (
              <div className="p-4 bg-gray-100 text-center text-gray-400 font-bold italic rounded-b-2xl">Sesi pengaduan ini telah ditutup resmi oleh Admin.</div>
            )}
          </>
        ) : (
          <div className="m-auto text-center text-gray-400 italic font-medium">Silakan klik atau pilih salah satu riwayat tiket bantuan di sebelah kiri untuk membuka ruang obrolan chat.</div>
        )}
      </div>
    </div>
  );
}