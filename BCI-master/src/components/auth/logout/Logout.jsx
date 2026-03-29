import { AlertTriangle, Trash2, LogOut } from 'lucide-react';
import { useAuthContext } from '../../../context/AuthContext';

export default function Logout({ isOpen, onClose }) {
  const { logout, hardReset, isHR } = useAuthContext();

  if (!isOpen) return null;

  const handleLogout = () => {
    logout();
    onClose();
  };

  const handleHardReset = () => {
    hardReset();
    onClose();
  };

  const resetLabel = isHR ? "Reset All HR Data" : "Reset All Employee Data";
  const resetDescription = isHR
    ? "This will delete all HR accounts and their associated logs from this device."
    : "This will delete all Employee accounts and their attendance history.";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-navy/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-[340px] bg-navy-light border border-border p-6 rounded-3xl shadow-2xl animate-in zoom-in duration-200">
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-danger-bg rounded-full flex items-center justify-center mb-4 border border-red/20">
            <AlertTriangle size={28} className="text-red" />
          </div>

          <h3 className="text-lg font-bold text-text-primary mb-2">Exit Session</h3>
          <p className="text-[11px] text-white/60 mb-6 leading-relaxed px-2">
            {resetDescription}
          </p>

          <div className="flex flex-col w-full gap-3">
            <button
              onClick={handleLogout}
              className="w-full py-4 rounded-xl bg-navy-mid text-text-primary text-sm font-bold border border-border flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <LogOut size={16} /> Sign Out Only
            </button>

            <button
              onClick={handleHardReset}
              className="w-full py-4 rounded-xl bg-red/10 text-red text-sm font-bold border border-red/20 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <Trash2 size={16} /> {resetLabel}
            </button>

            <button
              onClick={onClose}
              className="mt-2 text-[10px] font-black text-white/60 uppercase tracking-[2px] active:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}