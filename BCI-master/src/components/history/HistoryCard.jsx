import { Fingerprint, KeyRound, CheckCircle2, Clock } from 'lucide-react';

export default function HistoryCard({ item, viewMode = 'employee' }) {
  const methodUsed = String(item?.actualMethod || '').toLowerCase().trim();

  const isBioActive = methodUsed === 'biometric' || methodUsed === 'fingerprint';
  const isPinActive = methodUsed === 'pin' || methodUsed === 'key';

  const isHRView = viewMode === 'hr';

  return (
    <div className={`flex items-center bg-navy-light/40 backdrop-blur-md rounded-2xl p-3 md:p-4 border border-white/5 
    ${isHRView ? 'mb-2' : 'shadow-xl mb-3'} transition-all active:scale-[0.98]`}>

      {/* 1. Left: Date Block */}
      <div className="flex flex-col items-center w-12 md:w-14 mr-3 md:mr-4 border-r border-white/10 pr-3 md:pr-4">
        <div className="text-[8px] md:text-[9px] text-amber font-black uppercase tracking-wider mb-0.5">
          {item?.monthName || "Mon"}
        </div>
        <div className="text-lg md:text-xl font-black text-white leading-none">
          {item?.dayNum || "00"}
        </div>
        <div className="text-[9px] md:text-[10px] text-white/40 font-bold uppercase mt-1">
          {item?.dayName || "Day"}
        </div>
      </div>

      {/* 2. Middle Section */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            {isHRView ? <Clock size={10} className="text-amber" /> : <CheckCircle2 size={10} className="text-green" />}
            <span className={`${isHRView ? 'text-amber' : 'text-green'} text-[9px] md:text-[10px] font-black uppercase tracking-wider`}>
              {isHRView ? 'Shift Start' : 'Daily Activity'}
            </span>
          </div>
          <div className="text-[9px] md:text-[11px] mt-0.5 font-black text-white uppercase tracking-tight truncate">
            {item?.checkInTime || '00:00 PM'}
          </div>
        </div>
      </div>

      {/* 3. Right: Icon Row (Now stays lit even after checkout) */}
      <div className="flex items-center gap-2 md:gap-3">
        <div className="flex flex-col items-center gap-1">
          <div className={`p-1.5 md:p-2 rounded-lg bg-navy-mid border transition-all duration-500 
            ${isBioActive
              ? 'text-green border-green/40 bg-green/5 shadow-[0_0_12px_rgba(34,197,94,0.2)] opacity-100'
              : 'text-white/10 border-white/5 opacity-40 shadow-none'}`}>
            <Fingerprint className="w-[14px] h-[14px] md:w-4 md:h-4" strokeWidth={2.5} />
          </div>
          <span className={`text-[7px] md:text-[8px] font-black ${isBioActive ? 'text-green' : 'text-white/20'}`}>
            BIO
          </span>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className={`p-1.5 md:p-2 rounded-lg bg-navy-mid border transition-all duration-500 
            ${isPinActive
              ? 'text-amber border-amber/40 bg-amber/5 shadow-[0_0_12px_rgba(245,158,11,0.2)] opacity-100'
              : 'text-white/10 border-white/5 opacity-40 shadow-none'}`}>
            <KeyRound className="w-[14px] h-[14px] md:w-4 md:h-4" strokeWidth={2.5} />
          </div>
          <span className={`text-[7px] md:text-[8px] font-black ${isPinActive ? 'text-amber' : 'text-white/20'}`}>
            PIN
          </span>
        </div>
      </div>
    </div>
  );
}