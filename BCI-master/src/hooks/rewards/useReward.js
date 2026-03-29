import { useState, useEffect, useMemo } from 'react';
import { useAuthContext } from '../../context/AuthContext';
import { useCompanyConfig } from '../useCompanyConfig';

const ATTENDANCE_KEY = 'biocheckin_attendance_logs';

export function useReward() {
  const { user } = useAuthContext();
  const { config } = useCompanyConfig();

  const [rawLogs, setRawLogs] = useState(() => localStorage.getItem(ATTENDANCE_KEY) || '[]');

  useEffect(() => {
    const syncLogs = () => setRawLogs(localStorage.getItem(ATTENDANCE_KEY) || '[]');
    window.addEventListener('storage', syncLogs);
    window.addEventListener('attendanceUpdate', syncLogs);
    return () => {
      window.removeEventListener('storage', syncLogs);
      window.removeEventListener('attendanceUpdate', syncLogs);
    };
  }, []);

  const rewardData = useMemo(() => {
    if (!user) return { percentage: 0, isEligible: false, rewards: [] };

    const logs = JSON.parse(rawLogs);
    const targetDays = parseFloat(config.workingDays) || 22;
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const uniqueDays = new Set(
      logs.filter(log => {
        if (String(log.userId) !== String(user.id)) return false;
        const [day, month, year] = log.date.split('/');
        const logDate = new Date(year, month - 1, day);
        return logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear && log.type === 'IN';
      }).map(log => log.date)
    );

    const percentage = targetDays > 0 ? Math.min(Math.round((uniqueDays.size / targetDays) * 100), 100) : 0;
    const isEligible = percentage >= 100;

    const allRewards = [
      { id: 1, title: 'Salary Bonus', description: '+5% Monthly Incentive', icon: 'banknote' },
      { id: 2, title: 'Early Exit', description: 'Leave 2 hours early', icon: 'clock' },
      { id: 3, title: 'Late Entry Pass', description: '1 hour late arrival permit', icon: 'alarm-clock' },
      { id: 4, title: 'Travel Allowance', description: '3 Days commute coverage', icon: 'plane' },
      { id: 5, title: 'Paid Leave', description: '1 Extra credited leave day', icon: 'palm-tree' },
      { id: 6, title: 'Gift Card', description: 'Shopping voucher worth ₹1000', icon: 'gift' },
    ];

    // Identify which index is the "active" one for this month
    const activeIndex = currentMonth % allRewards.length;

    const processedRewards = allRewards.map((reward, index) => ({
      ...reward,
      // The reward is only "unlocked" if:
      // 1. It is the specific reward for this month (activeIndex)
      // 2. The user has reached 100% attendance (isEligible)
      isUnlocked: index === activeIndex && isEligible,
      // Helper property to tell the UI if this is even the "current" month's target
      isCurrentMonthTarget: index === activeIndex
    }));

    return {
      percentage,
      isEligible,
      rewards: processedRewards
    };
  }, [user, rawLogs, config]);

  return rewardData;
}