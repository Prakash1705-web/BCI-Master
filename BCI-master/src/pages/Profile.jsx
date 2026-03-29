import { useState } from 'react';
import { LogOut, Shield, User, Phone, Mail, Hash, Calendar } from 'lucide-react';
import { useProfile } from '../hooks/profile/useProfile';
import { useAuthContext } from '../context/AuthContext';
import ProfileInfo from '../components/profile/ProfileInfo';
import Settings from '../components/settings/Settings';
import Logout from '../components/auth/logout/Logout';

export default function Profile() {
  const { user } = useAuthContext();
  const { isHR, confirmLogout, profileFields } = useProfile();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);


  if (!user) return null;

  const displayName = user.name || user.fullName || 'User';
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  return (
    <div className="max-w-[700px] md:max-w-[650px] mx-auto mt-3 md:mt-5 w-full bg-navy p-4 md:p-6 min-h-screen animate-in fade-in duration-500">
      {/* Profile Header */}
      <div className="flex flex-col items-center py-10 gap-4">
        <div className="relative group cursor-pointer">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber/20 to-navy-light border-2 border-amber/30 flex items-center justify-center text-3xl font-black text-amber shadow-[0_0_20px_rgba(255,184,0,0.1)]">
            {initials}
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-black text-white tracking-tight">{displayName}</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <div className="flex items-center gap-1.5 bg-navy-mid px-3 py-1 rounded-full border border-white/5 shadow-inner">
              <Shield size={12} className="text-amber" />
              <span className="text-[10px] font-black text-amber uppercase tracking-[2px]">
                {isHR ? 'Admin Access' : 'Staff Member'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <ProfileInfo fields={profileFields} />

        <Settings />

        <button
          onClick={() => setIsLogoutOpen(true)}
          className="w-full flex items-center justify-center gap-3 bg-red/5 p-4 rounded-2xl border border-red/20 text-red font-black uppercase tracking-widest text-xs hover:bg-red/10 active:scale-[0.98] transition-all mb-4"
        >
          <LogOut size={18} /> Sign Out Account
        </button>
      </div>

      <Logout
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
        onConfirm={confirmLogout}
      />
    </div>
  );
}