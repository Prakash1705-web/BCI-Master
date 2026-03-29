import { ShieldAlert, History as HistoryIcon } from 'lucide-react';
import { useHistory } from '../../hooks/history/useHistory';
import HistoryCard from '../history/HistoryCard';

export default function EmployeeCard({ emp, onHistory }) {
  // 1. Fetch history for this specific employee
  const { groupedRecords } = useHistory(null, emp);
  const latestActivity = groupedRecords[0];

  // 2. Get the last method from our hook (biometric, pin, or checkout)
  const lastMethod = latestActivity?.lastMethod?.toLowerCase();

  // 3. Status Logic: Default to Red/Offline
  let dotColor = 'bg-red';
  let statusText = 'Offline';

  // If last action was a check-in, set Green or Amber
  if (lastMethod === 'biometric' || lastMethod === 'fingerprint') {
    dotColor = 'bg-green';
    statusText = 'Active';
  }
  else if (lastMethod === 'pin' || lastMethod === 'key') {
    dotColor = 'bg-amber';
    statusText = 'Flagged';
  }
  // If last action was 'OUT', force Red/Out
  else if (lastMethod === 'checkout') {
    dotColor = 'bg-red';
    statusText = 'Offline';
  }

  const name = emp?.fullName || emp?.name || 'User';
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const isAdmin = emp?.role?.toLowerCase() === 'admin' || emp?.role?.toLowerCase() === 'hr';
  const displayRole = isAdmin ? 'System Admin' : (emp?.role || 'Staff Member');

  return (
    <div className="bg-navy-light/50 backdrop-blur-md rounded-2xl p-4 border border-white/5 transition-all mb-4 hover:border-white/10">

      {/* Header Section */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl border bg-navy-mid border-white/10 text-white/60 flex items-center justify-center text-lg font-black">
              {initials}
            </div>
            {/* Status Dot: Red if checked out, Green if Bio, Amber if PIN */}
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-[4px] border-navy-light ${dotColor}`} />
          </div>

          <div className="min-w-0">
            <h4 className="text-base font-black text-white truncate max-w-[150px]">{name}</h4>
            <p className={`text-[10px] font-black uppercase tracking-widest mt-0.5 ${isAdmin ? 'text-amber' : 'text-white/40'}`}>
              {displayRole}
            </p>
          </div>
        </div>

        {/* Status Label */}
        <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${dotColor === 'bg-green' ? 'text-green bg-green/10' :
            dotColor === 'bg-amber' ? 'text-amber bg-amber/10' : 'text-red bg-red/10'
          }`}>
          {statusText}
        </div>
      </div>

      {/* Compact History Section */}
      <div className="my-4 overflow-hidden">
        <div className="origin-left scale-[0.85] w-[117.5%] -ml-[0%] -my-2">
          {latestActivity ? (
            <HistoryCard item={latestActivity} viewMode="hr" />
          ) : (
            <div className="bg-navy-mid/30 rounded-xl py-6 text-center border border-dashed border-white/5">
              <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">No Activity Records</p>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onHistory}
          className="flex-1 bg-navy-mid/50 hover:bg-navy-mid text-white border border-white/10 py-2 min-[374px]:py-3.5 rounded-lg min-[374px]:rounded-xl font-black text-[10px] uppercase tracking-[2px] transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <HistoryIcon className="w-4 h-4" />
          <span className="hidden min-[374px]:inline">View</span> Records
        </button>

        {statusText === 'Flagged' && (
          <button className="flex-1 bg-amber text-navy py-2 min-[374px]:py-3.5 rounded-lg min-[374px]:rounded-xl font-black text-[10px] uppercase tracking-[2px] transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber/10 active:scale-95">
            <ShieldAlert className="w-4 h-4" /> Alert Staff
          </button>
        )}
      </div>
    </div>
  );
}