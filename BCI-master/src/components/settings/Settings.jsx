import { Phone, ShieldCheck } from 'lucide-react';
import { useSettings } from '../../hooks/settings/useSettings';
import OtpModal from '../modal/OtpModal';
import AdminSettings from './AdminSettings';
import { SettingItem } from './SettingItem';
import { EditOverlay } from './EditOverlay';

export default function Settings() {
  const {
    user, activeSetting, setActiveSetting, isTwoFactor, showOtpFor2FA,
    setShowOtpFor2FA, inputValue, setInputValue, handle2FAToggle,
    verifyAndToggle2FA, handleOpenEdit, handleConfirmChange
  } = useSettings();

  const settingsOptions = [
    { id: 'phone', icon: Phone, label: 'Phone Number', description: 'Primary contact', value: user?.phone },
    { id: '2fa', icon: ShieldCheck, label: 'Security Layer', description: 'Two-Factor Authentication', isToggle: true, value: isTwoFactor ? 'ON' : 'OFF' },
  ];

  return (
    <div className="mb-4">
      <h3 className="text-[11px] font-black text-white/60 uppercase tracking-[3px] mb-4 ml-1">Account Controls</h3>

      <div className="flex flex-col w-full bg-navy-light/50 backdrop-blur-md rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
        {settingsOptions.map((item) => (
          <SettingItem
            key={item.id}
            item={item}
            isTwoFactor={isTwoFactor}
            onToggle={handle2FAToggle}
            onEdit={handleOpenEdit}
          />
        ))}
      </div>

      {user?.role === 'HR' && <AdminSettings />}

      {/* 2FA OTP Overlay */}
      {showOtpFor2FA && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-navy/90 backdrop-blur-xl" onClick={() => setShowOtpFor2FA(false)} />
          <div className="relative w-full max-w-[400px] bg-navy-mid border border-white/10 rounded-[40px] p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <OtpModal email={user?.email} onVerify={verifyAndToggle2FA} />
          </div>
        </div>
      )}

      {/* Profile Edit Overlay */}
      {activeSetting && (
        <EditOverlay
          activeSetting={activeSetting}
          inputValue={inputValue}
          setInputValue={setInputValue}
          onSave={handleConfirmChange}
          onClose={() => setActiveSetting(null)}
        />
      )}
    </div>
  );
}