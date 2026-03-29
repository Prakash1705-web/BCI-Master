import { useState, useEffect } from 'react';
import { Mail } from 'lucide-react';

export default function OtpModal({ email, onVerify }) {
  const [otp, setOtp] = useState('');

  // Auto-focus the input when the modal appears
  useEffect(() => {
    const timer = setTimeout(() => {
      const input = document.getElementById('otp-input');
      if (input) input.focus();
    }, 400); // Wait for animation to finish
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (otp.length === 6) {
      onVerify(otp);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 animate-in fade-in zoom-in-95 duration-500 ease-out">
      {/* Icon Container */}
      <div className="w-16 h-16 bg-navy-light rounded-full flex items-center justify-center border border-border shadow-inner relative overflow-hidden">
        <div className="absolute inset-0 bg-amber/5 animate-pulse" />
        <Mail className="text-amber relative z-10" size={28} />
      </div>

      {/* Text Content */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">Verify Identity</h2>
        <p className="text-sm text-text-secondary px-6">
          For your security, please enter the 6-digit code sent to:
          <span className="text-amber pl-1 font-semibold break-all">
            {email || 'your registered email'}
          </span>
        </p>
      </div>

      {/* OTP Input Field */}
      <form onSubmit={handleSubmit} className="w-[85%] md:w-[70%] space-y-6">
        <div className="relative">
          <input
            id="otp-input"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={otp}
            placeholder="000000"
            className="w-full p-2 bg-navy-mid border-2 border-border rounded-xl text-center text-2xl font-bold tracking-[10px] outline-none focus:border-amber transition-colors text-white"
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              setOtp(val);
            }}
          />
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={otp.length < 6}
          className={`w-full p-3 font-bold rounded-xl active:scale-95 transition-all shadow-lg flex items-center justify-center gap-2 ${otp.length === 6
            ? 'bg-amber text-navy hover:shadow-amber/20'
            : 'bg-text-muted/20 text-white/60 cursor-not-allowed border border-white/5'
            }`}
        >
          Verify & Continue
        </button>
      </form>
    </div>
  );
}