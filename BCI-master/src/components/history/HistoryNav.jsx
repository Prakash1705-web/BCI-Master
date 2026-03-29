import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export default function HistoryNav({ monthLabel, onPrev, onNext, prevDisabled, nextDisabled }) {
  return (
    <div className="flex items-center justify-between px-6 py-4">
      <NavButton onClick={onPrev} disabled={prevDisabled} icon={<ChevronLeft size={20} />} />
      <div className="flex items-center gap-2">
        <Calendar size={14} className="text-amber" />
        <span className="text-sm font-black uppercase tracking-[2px]">{monthLabel}</span>
      </div>
      <NavButton onClick={onNext} disabled={nextDisabled} icon={<ChevronRight size={20} />} />
    </div>
  );
}

const NavButton = ({ onClick, disabled, icon }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="p-3 rounded-xl bg-navy-mid border border-white active:scale-90 transition-all disabled:opacity-5 disabled:grayscale"
  >
    {icon}
  </button>
);