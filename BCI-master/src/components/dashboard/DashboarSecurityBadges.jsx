import { ShieldCheck } from 'lucide-react';

export default function DashboardSecurityBadges() {
  const layers = ['Geofence', 'IP Match'];

  return (
    <div className="flex flex-col w-full bg-navy-light p-4 rounded-3xl border border-white/5 shadow-xl">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4 px-1">
        <ShieldCheck size={14} className="text-white/30" />
        <span className="text-[10px] font-bold text-white/30 uppercase tracking-wider">
          Encryption Layers Active
        </span>
      </div>

      {/* 2 per row grid */}
      <div className="grid grid-cols-2 gap-y-3">
        {layers.map((label) => (
          <div
            key={label}
            className='flex items-center gap-2 px-2'
          >
            <div className="w-1.5 h-1.5 rounded-full bg-green shadow-[0_0_8px_rgba(52,211,153,0.4)] shrink-0" />
            <span className="text-[12px] text-white/50 truncate capitalize">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}