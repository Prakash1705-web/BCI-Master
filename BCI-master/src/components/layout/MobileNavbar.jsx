import { LayoutDashboard, UserRoundKey, Radio, UserCircle, Clock, Trophy } from 'lucide-react';
import { useAuth } from '../../hooks/auth/useAuth';

export default function MobileNavbar({ activeTab, setActiveTab }) {
  const { user } = useAuth();
  const isHR = user?.role === 'HR';

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'attendance', label: 'Check-In', icon: UserRoundKey },
    { id: 'history', label: 'History', icon: Clock },
    ...(!isHR ? [{ id: 'rewards', label: 'Rewards', icon: Trophy }] : []),
    ...(isHR ? [{ id: 'monitor', label: 'Monitor', icon: Radio }] : []),
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-100 flex pt-3 pb-5 items-center justify-around border-t border-border bg-navy-light/95 backdrop-blur-md px-2 md:hidden">
      {navItems.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-1 flex-col items-center justify-center gap-1 transition-all active:scale-90 ${isActive ? 'text-amber' : 'text-white/60'
              }`}
          >
            <item.icon size={isActive ? 24 : 22} strokeWidth={isActive ? 2 : 1.5} />
            <span className={`text-[7.5px] font-black uppercase tracking-wider ${isActive ? 'opacity-100' : 'opacity-70'}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}