import { Search } from 'lucide-react';

export default function MonitorFilters({ searchQuery, setSearchQuery, filter, setFilter, counts }) {
  const categories = ['all', 'active', 'flagged', 'offline'];

  return (
    <div className="space-y-4 mb-6">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60" size={16} />
        <input
          type="text"
          placeholder="Search employee by name..."
          className="w-full bg-navy-light border border-white/5 rounded-xl md:rounded-2xl py-2 md:py-4 pl-12 pr-4 text-[13px] md:text-sm font-bold text-white outline-none focus:border-amber/50 transition-all"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map(key => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`mt-0.5 px-3 py-1.5 md:px-5 md:py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${filter === key ? 'bg-amber text-navy border-amber' : 'bg-navy-mid text-white/60 border-white/5'
              }`}
          >
            {key} ({counts[key] || 0})
          </button>
        ))}
      </div>
    </div>
  );
}