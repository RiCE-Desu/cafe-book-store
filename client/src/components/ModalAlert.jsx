// client/src/components/ModalAlert.jsx
export default function ModalAlert({ isOpen, message, type = "success", onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl border border-gray-100 transform scale-100 transition-all">
        <div className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center text-2xl mb-4 ${type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {type === 'success' ? '✓' : '⚠️'}
        </div>
        <p className="text-sm font-bold text-gray-800 mb-6 leading-relaxed">{message}</p>
        <button onClick={onClose} className="w-full bg-luxury-dark text-white py-2.5 rounded-xl text-xs font-bold bg-black transition-all shadow-md">
          Mengerti
        </button>
      </div>
    </div>
  );
}