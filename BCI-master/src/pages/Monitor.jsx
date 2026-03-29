import { useState } from 'react';
import { Podcast } from 'lucide-react';
import { useMonitor } from '../hooks/monitor/useMonitor';
import History from './History';
import SummaryCard from '../components/monitor/SummaryCard';
import EmployeeCard from '../components/monitor/EmployeeCard';
import MonitorFilters from '../components/monitor/MonitorFilters';

export default function Monitor() {
  const { filtered, counts, filter, setFilter, searchQuery, setSearchQuery } = useMonitor();
  const [selectedUser, setSelectedUser] = useState(null);

  return (
    <div className="max-w-[700px] md:max-w-[650px] mx-auto mt-3 md:mt-5 w-full bg-navy min-h-screen pb-32 animate-in fade-in duration-500">
      <div className="p-4 md:p-6">
        <header className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-green animate-ping absolute" />
              <div className="w-3 h-3 rounded-full bg-green relative" />
            </div>
            <h2 className="text-md md:text-lg font-black text-white tracking-tight uppercase">Real-time Monitoring</h2>
          </div>
          <Podcast size={20} className="text-amber" />
        </header>

        {/* Updated Summary Section to match History Stats Style */}
        <div className="flex gap-2 mb-6">
          <SummaryCard
            val={counts.active}
            label="Bio"
            color="text-green"
            bg="bg-green/10"
          />
          <SummaryCard
            val={counts.flagged}
            label="Pin"
            color="text-amber"
            bg="bg-amber/10"
          />
          <SummaryCard
            val={counts.offline}
            label="Offline"
            color="text-red"
            bg="bg-red/10"
          />
        </div>

        <MonitorFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filter={filter}
          setFilter={setFilter}
          counts={counts}
        />

        <div className="space-y-4">
          {filtered.length > 0 ? (
            filtered.map(emp => (
              <EmployeeCard
                key={emp.id}
                emp={emp}
                onHistory={() => setSelectedUser(emp)}
              />
            ))
          ) : (
            <div className="text-center py-20 text-white/60 font-bold opacity-30 uppercase tracking-widest border-2 border-dashed border-white/5 rounded-[32px]">
              No matching records
            </div>
          )}
        </div>
      </div>

      {/* History Modal remains the same */}
      {selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-navy/90 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-[700px] md:max-w-[650px] relative bg-navy rounded-t-[40px] shadow-2xl border-t border-white/10 overflow-hidden">
            <History
              targetUser={selectedUser}
              isModal={true}
              onClose={() => setSelectedUser(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}