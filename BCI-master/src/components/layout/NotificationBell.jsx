import { Bell } from 'lucide-react';

export default function NotificationBell({ onNavigate }) {

  return (
    <button
      onClick={onNavigate}
      className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-2xl relative flex justify-center items-center bg-navy-light border border-white/5 text-white/60 active:scale-90 transition-all hover:bg-white/10 group"
    >
      <Bell
        size={20}
        className="text-white/40 group-hover:text-amber transition-colors"
      />
    </button>
  );
}