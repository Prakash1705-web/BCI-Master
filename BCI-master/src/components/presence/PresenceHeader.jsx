import { Wifi } from 'lucide-react';

export default function PresenceHeader({ isNetworkSecure }) {
  return (
    <div className="mb-6 md:mb-8 self-start w-full flex justify-between items-center">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-text-primary tracking-tight">Identity Validation</h2>
        <p className="pt-0.5 text-[12px] md:text-sm text-text-secondary">Security shield active</p>
      </div>
      <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-black uppercase border ${isNetworkSecure ? 'bg-green/10 text-green border-green/20' : 'bg-red/10 text-red border-red/20'
        }`}>
        <Wifi className="w-2.5 h-2.5" strokeWidth={3} />
        {isNetworkSecure ? 'Secure' : 'Offline'}
      </div>
    </div>
  );
}