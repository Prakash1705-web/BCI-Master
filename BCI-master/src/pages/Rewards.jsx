import { Trophy, Star } from 'lucide-react';
import { useReward } from '../hooks/rewards/useReward';
import RewardItem from '../components/rewards/RewardItem';

export default function Rewards() {
  const { percentage, isEligible, rewards } = useReward();

  return (
    <div className="max-w-[700px] md:max-w-[650px] mx-auto mt-3 md:mt-5 w-full bg-navy min-h-screen pb-24 animate-in fade-in duration-700">
      <div className="p-6 pt-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tighter">Rewards</h2>
            <p className="text-[12px] md:text-sm font-bold text-white/60 mt-1">Monthly Performance</p>
          </div>
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-2xl flex justify-center items-center bg-amber/10 border border-amber/20">
            <Trophy size={24} className='text-amber' />
          </div>
        </div>

        <div className="bg-navy-light p-6 rounded-[32px] border border-white/5 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2.5 opacity-10 group-hover:opacity-20 transition-opacity">
            <Star size={80} className="text-amber" />
          </div>

          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-[10px] font-black text-amber uppercase tracking-[3px]">Current Status</p>
              <h4 className="text-2xl md:text-3xl font-black text-white mt-1">{percentage}%</h4>
            </div>
            <div className={`px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${isEligible ? 'bg-green/20 text-green border border-green/30' : 'bg-amber/10 text-amber border border-amber/20'}`}>
              {isEligible ? 'Claim Ready' : 'In Progress'}
            </div>
          </div>

          <div className="relative h-3 bg-navy-mid rounded-full overflow-hidden border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-amber to-amber-light shadow-[0_0_15px_rgba(255,184,0,0.4)] transition-all duration-1000 ease-out"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="text-[10px] text-white/60 font-bold mt-4 uppercase tracking-tighter">
            {percentage < 100 ? `Need ${100 - percentage}% more to unlock this month's perks` : 'Rewards are now active!'}
          </p>
        </div>
      </div>

      <div className="px-6 mt-4">
        <h3 className="text-[11px] font-black text-white/60 uppercase tracking-[2px] mb-4 md:mb-5">Available Perks</h3>
        <div className="space-y-4">
          {rewards.map(reward => (
            <RewardItem key={reward.id} item={reward} isEligible={isEligible} />
          ))}
        </div>
      </div>
    </div>
  );
}