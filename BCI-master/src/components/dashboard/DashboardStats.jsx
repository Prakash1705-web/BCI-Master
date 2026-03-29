import { MapPin, Wifi } from 'lucide-react';

export default function DashboardStats({ isInGeofence }) {
  return (
    <div className="flex gap-3 mb-8">
      <div className={`flex-1 flex items-center gap-2.5 p-3.5 rounded-xl border border-border ${isInGeofence ? 'bg-success-bg' : 'bg-danger-bg'}`}>
        <MapPin size={20} className={isInGeofence ? 'text-green' : 'text-red'} />
        <div>
          <div className={`text-[13px] font-semibold ${isInGeofence ? 'text-green' : 'text-red'}`}>
            {isInGeofence ? 'In Geofence' : 'Out of Range'}
          </div>
          <div className="text-[11px] text-white/60 leading-tight">Office • 100m</div>
        </div>
      </div>
      <div className="flex-1 flex items-center gap-2.5 p-3.5 rounded-xl border border-border bg-card-bg">
        <Wifi size={20} className="text-amber" />
        <div>
          <div className="text-[13px] font-semibold text-amber">IP Verified</div>
          <div className="text-[11px] text-white/60 leading-tight">Office WiFi</div>
        </div>
      </div>
    </div>
  );
}