import { X, KeyRound } from 'lucide-react';
import InputField from '../auth/common/InputField';

export default function PresencePinModal({ isOpen, onClose, pinInput, setPinInput, isVerifying, onSubmit }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-navy-dark/90 backdrop-blur-md animate-in fade-in">
      <div className="max-w-[400px] md:w-full flex flex-col gap-4 bg-navy-mid border border-white/10 rounded-[32px] p-6 shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="flex justify-between items-center">
          <h3 className="text-xl md:text-2xl font-bold text-white leading-0">Security PIN</h3>
          <button onClick={onClose} className="hover:bg-white/5 rounded-full text-white/60">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <InputField
            label="Enter 4-Digit PIN"
            icon={KeyRound}
            type="password"
            placeholder="••••"
            maxLength={4}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
            autoFocus
          />
          <button
            type="submit"
            disabled={pinInput.length < 4 || isVerifying}
            className="w-full p-2 md:p-4 bg-amber text-navy font-black rounded-xl active:scale-95 transition-all disabled:opacity-50"
          >
            {isVerifying ? "VALIDATING..." : "CONFIRM PIN"}
          </button>
        </form>
      </div>
    </div>
  );
}