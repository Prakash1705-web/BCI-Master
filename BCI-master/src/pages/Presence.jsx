import { Fingerprint, KeyRound } from 'lucide-react';
import { usePresence } from '../hooks/presence/usePresence';
import VerificationCircle from '../components/presence/VerificationCircle';
import PresenceSyncResult from '../components/presence/PresenceSyncResult';
import PresenceHeader from '../components/presence/PresenceHeader';
import PresenceNetworkCard from '../components/presence/PresenceNetworkCard';
import PresencePinModal from '../components/presence/PresencePinModal';

export default function Presence() {
  const {
    isCheckedIn, isVerifying, isNetworkSecure, targetWifi,
    method, setMethod, showPinModal, setShowPinModal,
    pinInput, setPinInput, triggerAction, submitPin, config
  } = usePresence();

  return (
    <div className="max-w-[700px] md:max-w-[650px] mx-auto mt-3 md:mt-5 w-full flex flex-col items-center p-4 md:p-6 pb-24 animate-in fade-in duration-700 relative min-h-screen">

      <PresenceHeader isNetworkSecure={isNetworkSecure} />

      <PresenceNetworkCard
        isNetworkSecure={isNetworkSecure}
        targetWifi={targetWifi}
        isCheckedIn={isCheckedIn}
      />

      {/* Method Switcher */}
      {!isCheckedIn && (
        <div className="mb-8 flex w-full rounded-xl bg-navy-light p-1 border border-border/30">
          <button
            onClick={() => setMethod('biometric')}
            className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-[10px] font-black transition-all ${method === 'biometric'
              ? 'bg-green text-navy shadow-lg shadow-green/20'
              : 'text-white/60 opacity-50 hover:opacity-100'
              }`}
          >
            <Fingerprint className="w-3.5 h-3.5" strokeWidth={2.5} /> BIOMETRIC
          </button>

          <button
            onClick={() => setMethod('pin')}
            className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-[10px] font-black transition-all ${method === 'pin'
              ? 'bg-amber text-navy shadow-lg shadow-amber/20'
              : 'text-white/60 opacity-50 hover:opacity-100'
              }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> PIN
          </button>
        </div>
      )}

      {/* Verification Area */}
      <div className="relative py-2">
        <VerificationCircle
          isCheckedIn={isCheckedIn}
          isVerifying={isVerifying}
          method={method}
          onAction={triggerAction}
        />
      </div>

      <div className="w-full mt-7">
        <PresenceSyncResult
          isCheckedIn={isCheckedIn}
          isNetworkSecure={isNetworkSecure}
          config={config}
        />
      </div>

      <PresencePinModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        pinInput={pinInput}
        setPinInput={setPinInput}
        isVerifying={isVerifying}
        onSubmit={submitPin}
      />
    </div>
  );
}