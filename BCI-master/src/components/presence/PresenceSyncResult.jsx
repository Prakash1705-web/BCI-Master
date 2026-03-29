export default function PresenceSyncResult({ isCheckedIn, isNetworkSecure, config }) {
  const isSyncing = isCheckedIn && !isNetworkSecure;

  return (
    <div className="flex flex-col gap-6 w-full mt-auto">
      <div className="grid w-full grid-cols-2 gap-3 mt-6">
        <div className="flex flex-col gap-1 rounded-xl bg-navy-light p-3 border border-border/20">
          <p className="text-[8px] font-bold uppercase tracking-widest text-white/60">Status</p>
          <p className={`text-[12px] font-black ${isNetworkSecure ? 'text-green' : isSyncing ? 'text-amber' : 'text-white'}`}>
            {isNetworkSecure ? 'ACTIVE' : isSyncing ? 'SYNCING...' : 'STANDBY'}
          </p>
        </div>

        <div className={`flex flex-col gap-1 items-end rounded-xl p-3 border ${isNetworkSecure ? 'bg-green/5 border-green/30' : isSyncing ? 'bg-amber/5 border-amber/30' : 'bg-navy-light border-border/20'
          }`}>
          <p className="text-[8px] font-bold uppercase tracking-widest text-white/60">
            Zone ({config?.radius}m)
          </p>
          <p className={`text-[12px] font-black ${isNetworkSecure ? 'text-green animate-pulse' : isSyncing ? 'text-amber animate-pulse' : 'text-white/60'}`}>
            {isNetworkSecure ? 'VERIFIED' : isSyncing ? 'SYNCING...' : 'PENDING'}
          </p>
        </div>
      </div>
    </div>
  );
}