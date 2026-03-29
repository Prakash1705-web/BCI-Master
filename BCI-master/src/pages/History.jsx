import { Inbox } from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { useHistory } from '../hooks/history/useHistory';

// Split components from history folder
import HistoryCard from '../components/history/HistoryCard';
import HistoryStats from '../components/history/HistoryStats';
import HistoryHeader from '../components/history/HistoryHeader';
import HistoryNav from '../components/history/HistoryNav';

export default function History({ targetUser, isModal = false, onClose }) {
  const { user: currentUser } = useAuthContext();
  const {
    groupedRecords,
    stats,
    monthLabel,
    goToPrevMonth,
    goToNextMonth,
    isPrevDisabled,
    viewingUser
  } = useHistory(currentUser, targetUser);

  const isCurrentMonth = monthLabel === new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className={`max-w-[700px] md:max-w-[650px] mx-auto mt-3 md:mt-5 w-full bg-navy animate-in fade-in duration-500 
    ${isModal
        ? 'h-[90vh] overflow-y-auto rounded-t-[40px] border-white/10'
        : 'min-h-screen'
      }`}>

      <div className="flex-1 overflow-y-auto custom-scrollbar pb-40">
        {/* Modal History */}
        {isModal && (
          <HistoryHeader
            isModal={true}
            onClose={onClose}
            viewingUser={viewingUser}
            onDownload={handleDownloadPDF}
          />
        )}

        <HistoryNav
          monthLabel={monthLabel}
          onPrev={goToPrevMonth}
          onNext={goToNextMonth}
          prevDisabled={isPrevDisabled}
          nextDisabled={isCurrentMonth}
        />

        <HistoryStats stats={stats} />

        {/* Normal History page*/}
        {!isModal && (
          <HistoryHeader
            isModal={false}
            onClose={onClose}
            viewingUser={viewingUser}
            onDownload={handleDownloadPDF}
          />
        )}

        <div className="px-6 space-y-4 pb-10">
          <h3 className="text-[10px] font-black text-white/60 uppercase tracking-[4px] ml-1">Daily Breakdown</h3>
          {groupedRecords.length > 0 ? (
            groupedRecords.map((item) => (
              <HistoryCard key={item.date} item={item} viewMode="employee" />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 opacity-20 border-2 border-dashed border-white/5 rounded-[32px]">
              <Inbox size={48} strokeWidth={1} />
              <p className="text-[10px] font-black mt-4 uppercase tracking-[3px]">No Activity Found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}