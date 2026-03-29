import { Key, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

export default function PinStep({ onComplete }) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  const handlePinChange = (e) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    if (val.length <= 4) setPin(val);
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 animate-in fade-in duration-500">
      <div className="w-16 h-16 bg-navy-light rounded-full flex items-center justify-center border border-border">
        <Key className="text-amber" size={28} />
      </div>

      <div className="text-center">
        <h2 className="text-xl font-bold text-white">Backup PIN</h2>
        <p className="text-sm text-text-secondary px-6">Create a 4-digit PIN for fallback presence</p>
      </div>

      <div className="flex items-center justify-center w-full gap-2">
        <div className="w-10 h-10" aria-hidden="true" />

        <input
          type={showPin ? "text" : "password"}
          inputMode="numeric"
          value={pin}
          placeholder="••••"
          className="w-40 md:w-50 py-3 bg-navy-mid border-2 border-border rounded-xl text-center text-2xl font-black tracking-[14px] md:tracking-[19px] outline-none focus:border-amber text-white hide-password-toggle"
          style={{
            fontFamily: showPin ? 'inherit' : 'Arial, sans-serif',
            textIndent: '15px'
          }}
          onChange={handlePinChange}
        />

        <button
          type="button"
          onClick={() => setShowPin(!showPin)}
          className="w-10 h-10 flex items-center justify-center text-white/60 hover:text-amber transition-colors"
        >
          {showPin ? <EyeOff size={22} /> : <Eye size={22} />}
        </button>
      </div>

      <button
        disabled={pin.length < 4}
        onClick={() => onComplete(pin)}
        className={`w-full md:w-[85%] p-3 font-bold rounded-xl active:scale-95 transition-all ${pin.length === 4
          ? 'bg-amber text-navy shadow-lg shadow-amber/20'
          : 'bg-text-muted/20 text-white/60 cursor-not-allowed'
          }`}
      >
        Complete Registration
      </button>
    </div>
  );
}