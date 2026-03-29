import { MapPin } from 'lucide-react';

export default function PresenceNetworkCard({ isNetworkSecure, targetWifi, isCheckedIn }) {
  const isSyncing = isCheckedIn && !isNetworkSecure;

  return (
    <div className="mb-6 flex items-center gap-3 rounded-xl bg-navy-mid border border-border/40 px-4 py-3 w-full shadow-lg">
      <div className={`rounded-full p-2 ${isNetworkSecure ? 'bg-green/10 text-green' : isSyncing ? 'bg-amber/10 text-amber' : 'bg-red/10 text-red'}`}>
        <MapPin className={`w-4.5 h-4.5 ${isNetworkSecure ? "animate-bounce" : isSyncing ? "animate-pulse" : ""}`} />
      </div>
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[1px] text-white/60">Office Zone</p>
        <p className="text-xs font-bold text-text-primary mt-0.5">
          {isNetworkSecure ? targetWifi : isSyncing ? "Syncing Network..." : "Disconnected"}
        </p>
      </div>
    </div>
  );
}