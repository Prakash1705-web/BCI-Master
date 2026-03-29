import { Fingerprint, KeyRound, ShieldAlert } from 'lucide-react';

export default function VerificationCircle({ isCheckedIn, isVerifying, method = 'biometric', onAction }) {

  const getStyles = () => {
    if (isCheckedIn) {
      return {
        color: 'border-red text-red',
        bg: 'bg-red/10 shadow-[0_0_30px_rgba(239,68,68,0.2)]',
        ring: 'border-red',
        label: 'CHECK OUT'
      };
    }
    if (method === 'biometric') {
      return {
        color: 'border-green text-green',
        bg: 'bg-green/10 shadow-[0_0_30px_rgba(34,197,94,0.3)]',
        ring: 'border-green',
        label: 'VERIFY FINGERPRINT'
      };
    }
    return {
      color: 'border-amber text-amber',
      bg: 'bg-amber/10 shadow-[0_0_30px_rgba(255,184,0,0.3)]',
      ring: 'border-amber',
      label: 'ENTER PIN'
    };
  };

  const styles = getStyles();

  return (
    <div className="relative flex h-50 w-50 md:h-60 md:w-60 items-center justify-center">
      <div className={`absolute inset-6 rounded-full animate-ping opacity-20 ${styles.bg}`} />

      <div className={`absolute inset-0 rounded-full border border-dashed opacity-10 ${styles.ring} animate-[spin_15s_linear_infinite]`} />

      <button
        onClick={onAction}
        disabled={isVerifying}
        className={`relative z-10 flex h-44 w-44 md:h-52 md:w-52 flex-col items-center justify-center rounded-full transition-all active:scale-95 border-4 shadow-2xl ${styles.color} ${styles.bg}`}
      >
        {isVerifying ? (
          <div className="flex flex-col items-center gap-2">
            <div className={`h-10 w-10 md:h-12 md:w-12 animate-spin rounded-full border-4 border-t-transparent ${styles.color}`} />
          </div>
        ) : (
          <>
            {isCheckedIn ? (
              <ShieldAlert className="w-11 h-11 md:w-14 md:h-14" strokeWidth={2} />
            ) : method === 'biometric' ? (
              <Fingerprint className="w-11 h-11 md:w-14 md:h-14" strokeWidth={2} />
            ) : (
              <KeyRound className="w-11 h-11 md:w-14 md:h-14" strokeWidth={2} />
            )}

            <span className="mt-3 md:mt-4 px-4 text-[9px] md:text-[11px] font-black uppercase tracking-[1px] md:tracking-[2px] text-center leading-tight">
              {styles.label}
            </span>
          </>
        )}
      </button>
    </div>
  );
}