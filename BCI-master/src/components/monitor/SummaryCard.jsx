export default function SummaryCard({ val, label, color, bg }) {
  return (
    <div className={`flex-1 flex flex-col items-center py-2.5 md:py-5 rounded-2xl border border-white/5 ${bg}`}>
      <span className={`text-2xl font-black ${color}`}>{val}</span>
      <span className="text-[9px] font-black text-white/60 uppercase tracking-widest mt-1">
        {label}
      </span>
    </div>
  );
}