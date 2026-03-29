import { LayoutDashboard, UserRoundKey, Radio, UserCircle, Clock, Trophy, Fingerprint } from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, isHR } = useAuthContext();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'Check-In', icon: UserRoundKey },
    { id: 'history', label: 'History', icon: Clock },
    ...(!isHR ? [{ id: 'rewards', label: 'Rewards', icon: Trophy }] : []),
    ...(isHR ? [{ id: 'monitor', label: 'Monitor', icon: Radio }] : []),
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <aside className="hidden md:flex flex-col w-[260px] min-[1025px]:w-[300px] h-screen bg-navy-light border-r border-border p-6 sticky top-0">
      <div className="flex items-center gap-3 mb-12 px-2">
        <div className="w-10 h-10 rounded-xl bg-amber flex items-center justify-center">
          <Fingerprint className="text-navy" size={24} strokeWidth={3} />
        </div>
        <span className="text-xl font-black text-white tracking-tight italic">BioCheckIn</span>
      </div>

      <div className="flex flex-col gap-2 flex-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group ${isActive
                ? 'bg-amber/10 text-amber shadow-[inset_0_0_10px_rgba(245,166,35,0.1)]'
                : 'text-white/60 hover:bg-white/5 hover:text-text-primary'
                }`}
            >
              <item.icon
                size={22}
                className={isActive ? 'text-amber' : 'text-white/60 group-hover:text-text-primary'}
              />
              <span className={`text-sm font-bold tracking-wide ${isActive ? 'text-text-primary' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto p-4 bg-navy-mid/40 rounded-2xl border border-white/5">
        <p className="text-[10px] text-white/60 uppercase font-bold tracking-widest mb-1">Signed in as</p>
        <p className="text-sm font-bold text-white truncate">{user?.fullName || 'Employee'}</p>
        <p className="text-[11px] text-amber/80 font-mono mt-0.5">{user?.id}</p>
      </div>
    </aside>
  );
}