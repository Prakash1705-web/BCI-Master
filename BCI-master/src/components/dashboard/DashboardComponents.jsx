import NotificationBell from '../layout/NotificationBell'

// DashboardHeader.jsx
export const DashboardHeader = ({ initials, greeting, displayName, onNotification }) => (
  <div className="flex justify-between items-center mb-8">
    <div className="flex justify-center items-center gap-4">
      <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-2xl bg-gradient-to-br from-amber/20 to-navy-light border border-amber/20 flex items-center justify-center text-lg font-black text-amber shadow-lg text-center leading-none pt-1">
        {initials}
      </div>
      <div>
        <p className="text-[11px] font-bold text-white/60 uppercase tracking-widest">{greeting}</p>
        <h2 className="text-xl font-black text-white leading-tight">{displayName}</h2>
      </div>
    </div>
    <NotificationBell onNavigate={onNotification} />
  </div>
);

// ConfigAlert.jsx
import { AlertCircle, ChevronRight } from 'lucide-react';
export const ConfigAlert = ({ onClick }) => (
  <button
    onClick={onClick}
    className="w-full mb-8 p-5 bg-amber/10 border-2 border-dashed border-amber/30 rounded-3xl flex items-center gap-4 group hover:bg-amber/20 transition-all animate-bounce-subtle"
  >
    <div className="w-12 h-12 rounded-2xl bg-amber flex items-center justify-center text-navy shadow-[0_0_20px_rgba(255,184,0,0.3)]">
      <AlertCircle size={24} strokeWidth={2.5} />
    </div>
    <div className="text-left">
      <p className="text-amber font-black text-sm tracking-tight">Action Required: Setup Rules</p>
      <p className="text-white/60 text-[11px] font-bold uppercase tracking-wider">Tap to set Geofence & Working Days</p>
    </div>
    <ChevronRight size={20} className="ml-auto text-amber group-hover:translate-x-1 transition-transform" />
  </button>
);

// TimeCard.jsx
export const TimeCard = ({ currentTime, currentDate }) => (
  <div className="relative overflow-hidden p-4 md:p-6 bg-gradient-to-br from-navy-light to-navy-mid rounded-[32px] border border-white/5 mb-8 shadow-2xl group text-center">
    <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber/5 blur-3xl rounded-full group-hover:bg-amber/10 transition-colors" />
    <div className="relative z-10">
      <div className="text-3xl md:text-4xl font-black text-white drop-shadow-md">{currentTime}</div>
      <div className="inline-flex items-center gap-2 mt-2 px-4 py-1.5 bg-navy/40 rounded-full border border-white/5">
        <span className="text-[9.5px] md:text-[10.5px] font-black text-white/40 tracking-[2px]">{currentDate}</span>
      </div>
    </div>
  </div>
);