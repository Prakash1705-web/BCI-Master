import { Database, Download, X } from 'lucide-react';

export default function HistoryHeader({ isModal, onClose, onDownload }) {
  return (
    <>
      {/* 1. TOP STICKY BAR (Only shows in Modal) */}
      {isModal && (
        <div className="sticky top-0 z-20 bg-navy/90 backdrop-blur-xl px-6 pt-2 pb-4 border-b border-white/5 flex justify-between items-center">
          <button
            onClick={onClose}
            className="p-2.5 bg-white/5 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-all active:scale-90"
          >
            <X size={20} />
          </button>

          <div className="text-center">
            <span className="text-[10px] font-black uppercase tracking-[4px] text-white/80">
              Employee History
            </span>
          </div>

          <button
            onClick={onDownload}
            className="p-2.5 bg-amber/10 rounded-xl text-amber hover:bg-amber/20 transition-all active:scale-90"
          >
            <Download size={20} />
          </button>
        </div>
      )}

      {/* 2. ALL-TIME STATS CARD (Hidden if isModal is true) */}
      {!isModal && (
        <div className="m-6 p-4 bg-amber/5 border border-amber/20 rounded-2xl flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber/10 rounded-xl text-amber shadow-[0_0_15px_rgba(255,191,0,0.05)]">
              <Database size={20} />
            </div>
            <div>
              <p className="text-[11px] font-black text-amber uppercase tracking-[2px]">
                All-Time Stats
              </p>
              <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest mt-0.5">
                Master Record
              </p>
            </div>
          </div>

          <button
            onClick={onDownload}
            className="group flex items-center gap-2 px-3 md:px-5 py-3 bg-amber text-navy rounded-xl font-black text-[10px] uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-amber/10"
          >
            <Download size={16} strokeWidth={3} className="group-hover:translate-y-0.5 transition-transform" />
            <span className="hidden md:block">Export Data</span>
          </button>
        </div>
      )}
    </>
  );
}