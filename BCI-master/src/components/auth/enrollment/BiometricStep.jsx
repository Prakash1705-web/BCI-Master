import { Fingerprint, Loader2 } from 'lucide-react';

export default function BiometricStep({ isScanning, onStartScan }) {
  return (
    <div className="w-full flex flex-col items-center gap-8 animate-in fade-in duration-500">
      <div className="text-center">
        <h2 className="text-xl font-bold text-white">Biometric Enrollment</h2>
        <p className="text-sm text-text-secondary">Place your finger on the sensor</p>
      </div>

      <div className="relative w-25 h-25 md:w-30 md:h-30 flex items-center justify-center">
        <div className={`absolute inset-0 rounded-full border-2 border-amber/20 ${isScanning ? 'animate-ping' : ''}`} />
        <div className="relative z-10 p-3 md:p-5 bg-navy-mid rounded-3xl border border-amber/30">
          <Fingerprint className={`w-16 h-16 ${isScanning ? 'text-amber' : 'text-white/60'} transition-colors duration-500`} />
          {isScanning && (
            <div className="absolute left-0 top-0 w-full h-1 bg-amber shadow-[0_0_15px_#FFBF00] animate-[scan_2s_ease-in-out_infinite]" />
          )}
        </div>
      </div>

      {!isScanning ? (
        <button
          onClick={onStartScan}
          className="w-[85%] md:w-[70%] p-3 bg-navy-light border border-amber/50 text-amber font-bold rounded-xl active:scale-95 transition-transform"
        >
          Start Fingerprint Scan
        </button>
      ) : (
        <div className="flex items-center gap-3 text-amber font-medium animate-pulse">
          <Loader2 className="animate-spin" size={18} />
          Scanning Fingerprint...
        </div>
      )}
    </div>
  );
}