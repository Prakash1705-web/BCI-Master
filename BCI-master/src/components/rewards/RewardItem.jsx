import { Gift, Banknote, Clock, AlarmClock, Plane, Palmtree, Unlock, Lock, Sparkles } from 'lucide-react';

const ICON_MAP = {
  banknote: Banknote,
  clock: Clock,
  'alarm-clock': AlarmClock,
  plane: Plane,
  'palm-tree': Palmtree,
  gift: Gift,
};

export default function RewardItem({ item }) {
  const IconComp = ICON_MAP[item.icon] || Gift;

  const isUnlocked = item.isUnlocked;

  return (
    <div className={`relative flex items-center p-2 md:p-4 rounded-xl md:rounded-2xl border transition-all duration-500 overflow-hidden ${isUnlocked
        ? 'bg-navy-light border-amber/30 shadow-[0_0_20px_rgba(255,184,0,0.1)] opacity-100'
          : 'bg-navy-light/20 border-transparent opacity-30 grayscale'
      }`}>

      {/* Background Glow for Unlocked */}
      {isUnlocked && <div className="absolute -left-4 -top-4 w-12 h-12 bg-amber/10 blur-2xl rounded-full" />}

      <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center transition-transform ${isUnlocked
          ? 'bg-amber text-navy scale-110 shadow-lg'
          : 'bg-navy-mid text-white/40'
        }`}>
        <IconComp strokeWidth={2.5} className='w-6 h-6 md:w-8 md:h-8' />
      </div>

      <div className="flex-1 ml-4">
        <div className="flex items-center gap-2">
          <span className={`text-[13px] md:text-[15px] font-black tracking-tight ${isUnlocked ? 'text-white' : 'text-white/40'
            }`}>
            {item.title}
          </span>
          {isUnlocked && <Sparkles size={12} className="text-amber animate-pulse" />}
        </div>
        <p className="text-[10px] md:text-[11px] text-white/40 font-medium mt-0.5 leading-tight">
          {item.description}
        </p>
      </div>

      <div className={`p-2 rounded-full ${isUnlocked ? 'bg-green/10 text-green' : 'bg-white/5 text-white/40'}`}>
        {isUnlocked ? <Unlock size={16} strokeWidth={3} /> : <Lock size={16} />}
      </div>
    </div>
  );
}