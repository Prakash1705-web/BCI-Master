import { CheckCircle2 } from 'lucide-react';

export default function SuccessStep({ userName, empId, onFinish }) {
  const firstName = userName?.split(' ')[0] || 'User';

  return (
    <div className="w-full flex flex-col items-center gap-2 animate-in zoom-in duration-500">
      <div className="w-16 h-16 bg-green/20 rounded-full flex items-center justify-center animate-bounce">
        <CheckCircle2 className="text-green" size={48} />
      </div>
      <div className="text-center">
        <h2 className="text-xl md:text-2xl font-bold text-white">Welcome, {firstName}!</h2>
        <p className="text-text-secondary text-[12px] md:text-sm">Registration Successful</p>
      </div>

      <div className="w-full bg-navy-light border border-amber/30 rounded-2xl p-3 my-1 text-center shadow-xl">
        <span className="text-[10px] text-amber uppercase tracking-[3px] font-black">Your Employee ID</span>
        <div className="text-xl md:text-2xl font-mono font-black text-white mt-2 tracking-widest">
          {empId}
        </div>
      </div>

      <p className="text-[11px] text-white/60 text-center px-4 leading-relaxed">
        Please note down your ID. You will need it along with your password to login.
      </p>

      <button
        onClick={onFinish}
        className="w-[80%] p-3 -mb-4 bg-amber text-navy font-bold rounded-xl active:scale-95 transition-transform shadow-lg shadow-amber/10"
      >
        Return to Login
      </button>
    </div>
  );
}