import { useState, useEffect, useMemo } from 'react';
import { useAuthContext } from '../../context/AuthContext';

const USERS_KEY = 'biocheckin_users';
const ATTENDANCE_KEY = 'biocheckin_attendance_logs';

export const useMonitor = () => {
  const { user: currentUser } = useAuthContext();
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);

  const todayStr = new Date().toLocaleDateString('en-IN');

  const usersWithLiveStatus = useMemo(() => {
    const rawLogs = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || '[]');

    return users.map(u => {
      const userTodayLogs = rawLogs.filter(l => l.userId === u.id && l.date === todayStr);

      // 1. Latest Log for Offline Check
      const lastLog = [...userTodayLogs].sort((a, b) =>
        new Date(`2000/01/01 ${b.time}`) - new Date(`2000/01/01 ${a.time}`)
      )[0];

      // 2. Find THE Check-In Log (Just like History hook)
      const checkInLog = userTodayLogs.find(l => l.type === 'IN');
      const checkInMethod = String(checkInLog?.method || '').toLowerCase().trim();

      const isBiometric = ['biometric', 'fingerprint'].includes(checkInMethod);
      const isPin = ['pin', 'key'].includes(checkInMethod);

      // 3. Status Assignment Logic (Direct Sync with your UI Colors)
      let status = 'offline';

      // If user has an active session (Not Checked Out)
      if (lastLog && lastLog.type !== 'OUT' && lastLog.hasCheckedOut !== true) {
        if (isPin) {
          status = 'flagged'; // This maps to PIN count
        } else if (isBiometric) {
          status = 'active';  // This maps to BIO count
        }
      }

      return {
        ...u,
        liveStatus: status, // This controls the Filter and Dot Color
        actualMethod: checkInMethod, // Pass this to EmployeeCard
        checkInTime: checkInLog?.time || 'Not In'
      };
    });
  }, [users, todayStr]);

  // Filter logic remains same but now depends on the accurate liveStatus
  const filtered = useMemo(() => usersWithLiveStatus.filter(e => {
    const matchesFilter = filter === 'all' || e.liveStatus === filter;
    const name = (e.fullName || e.name || '').toLowerCase();
    return matchesFilter && name.includes(searchQuery.toLowerCase());
  }), [usersWithLiveStatus, filter, searchQuery]);

  const counts = useMemo(() => ({
    all: usersWithLiveStatus.length,
    active: usersWithLiveStatus.filter(e => e.liveStatus === 'active').length, // BIO Count
    flagged: usersWithLiveStatus.filter(e => e.liveStatus === 'flagged').length, // PIN Count
    offline: usersWithLiveStatus.filter(e => e.liveStatus === 'offline').length,
  }), [usersWithLiveStatus]);

  useEffect(() => {
    const loadData = () => {
      const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      setUsers(allUsers.filter(user => String(user.id) !== String(currentUser?.id)));
    };
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, [currentUser]);

  return { filtered, counts, filter, setFilter, searchQuery, setSearchQuery };
};