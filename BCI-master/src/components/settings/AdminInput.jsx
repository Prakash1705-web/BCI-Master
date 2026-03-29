import { MapPin, Calendar, Clock } from 'lucide-react';

const icons = {
  radius: MapPin,
  workingDays: Calendar,
  shiftHours: Clock
};

export const AdminInput = ({ label, type, value, onChange }) => {
  const Icon = icons[type];

  return (
    <div className="bg-navy-light/30 p-4 rounded-2xl border border-white/5">
      <div className="flex items-center gap-3 mb-3">
        <Icon size={16} className="text-amber" />
        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{label}</span>
      </div>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-navy border border-white/5 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-amber/50 transition-all"
        placeholder="Enter value..."
      />
    </div>
  );
};