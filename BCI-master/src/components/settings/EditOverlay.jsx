import { Sparkles, X } from 'lucide-react';

export const EditOverlay = ({ activeSetting, inputValue, setInputValue, onSave, onClose }) => (
  <div className="fixed inset-0 z-[200] flex items-end justify-center p-4 sm:items-center">
    <div className="absolute inset-0 bg-navy/80 backdrop-blur-xl animate-in fade-in duration-300" onClick={onClose} />
    <div className="relative w-full max-w-[400px] bg-navy-mid border border-white/10 rounded-[32px] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
      <div className="flex justify-between items-start mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={14} className="text-amber" />
            <span className="text-[10px] font-black text-amber uppercase tracking-widest">Personal Details</span>
          </div>
          <h4 className="text-xl font-black text-white capitalize">Update {activeSetting}</h4>
        </div>
        <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
          <X size={20} className="text-white" />
        </button>
      </div>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-white/60 uppercase ml-1 tracking-widest">New {activeSetting}</label>
          <input
            autoFocus
            type="tel"
            maxLength={10}
            value={inputValue}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g);
              setInputValue(val);
            }}
            placeholder="Enter 10 digit number"
            className="w-full bg-navy border border-white/5 rounded-2xl p-4 text-sm font-bold text-white focus:border-amber/50 outline-none transition-all shadow-inner"
          />
        </div>
        <button onClick={onSave} className="w-full bg-amber text-navy font-black py-4 rounded-2xl shadow-lg active:scale-[0.97] transition-all uppercase tracking-widest text-sm">
          Save Changes
        </button>
      </div>
    </div>
  </div>
);