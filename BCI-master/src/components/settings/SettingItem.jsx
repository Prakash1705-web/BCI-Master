import { Pencil } from 'lucide-react';

export const SettingItem = ({ item, isTwoFactor, onToggle, onEdit }) => (
  <div className="w-full flex items-center justify-between p-3 transition-all border-b border-white/5 last:border-b-0">
    <div className="flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.id === '2fa' && isTwoFactor ? 'bg-green/10 text-green' : 'bg-navy-mid text-amber'
        }`}>
        <item.icon size={20} strokeWidth={2.5} />
      </div>
      <div className="text-left">
        <div className="text-[12px] md:text-[14px] font-bold text-white tracking-wide">{item.label}</div>
        <div className="text-[10px] md:text-[11px] text-white/60">{item.description}</div>
        {item.value && (
          <div className="text-[12px] text-amber font-mono mt-1">{item.value}</div>
        )}
      </div>
    </div>

    <div className="flex items-center gap-3">
      {item.isToggle ? (
        <button
          onClick={onToggle}
          className={`w-10 md:w-12 h-6 rounded-full p-1 transition-colors duration-300 ${isTwoFactor ? 'bg-green' : 'bg-red'}`}
        >
          <div className={`bg-white w-4 h-4 rounded-full transition-transform duration-300 shadow-sm ${isTwoFactor ? 'translate-x-4 md:translate-x-6' : 'translate-x-0'
            }`} />
        </button>
      ) : (
        <button
          onClick={() => onEdit(item.id, item.value)}
          className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-white/60 transition-all active:scale-90"
        >
          <Pencil size={16} />
        </button>
      )}
    </div>
  </div>
);