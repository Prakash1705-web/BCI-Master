const StatCard = ({ value, label, color, bg, delay }) => (
  <div
    className={`flex-1 flex flex-col items-center py-2 md:py-4 rounded-xl md:rounded-2xl border border-white/5 shadow-lg ${bg} 
    animate-in zoom-in-95 duration-500 fill-mode-both`}
    style={{ animationDelay: `${delay}ms` }}
  >
    <span className={`text-xl font-black tracking-tighter ${color}`}>{value}</span>
    <span className="text-[9px] text-white/60 mt-1 font-black uppercase tracking-widest text-center px-1">
      {label}
    </span>
  </div>
);

export default function HistoryStats({ stats }) {
  // Color mapping per your request
  const theme = {
    days: { color: 'text-blue-400', bg: 'bg-blue-400/10' },
    biometric: { color: 'text-green', bg: 'bg-green/10' },   
    pin: { color: 'text-amber', bg: 'bg-amber/10' }, 
    missed: { color: 'text-red', bg: 'bg-red/10' }
  };

  return (
    <div className="flex gap-2 px-4 md:px-6 mb-6">
      <StatCard
        value={stats.days}
        label="Days"
        color={theme.days.color}
        bg={theme.days.bg}
        delay={100}
      />
      <StatCard
        value={stats.biometric}
        label="Bio"
        color={theme.biometric.color}
        bg={theme.biometric.bg}
        delay={200}
      />
      <StatCard
        value={stats.pin}
        label="Pin"
        color={theme.pin.color}
        bg={theme.pin.bg}
        delay={300}
      />
      <StatCard
        value={stats.missed}
        label="Missed"
        color={theme.missed.color}
        bg={theme.missed.bg}
        delay={400}
      />
    </div>
  );
}