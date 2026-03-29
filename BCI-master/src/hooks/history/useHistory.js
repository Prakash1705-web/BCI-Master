import { useMemo, useState } from 'react';
import { groupLogsByDate, parseDate } from '../../utils/attendanceUtils';
import { useCompanyConfig } from '../useCompanyConfig';

const ATTENDANCE_KEY = 'biocheckin_attendance_logs';

export function useHistory(currentUser, targetUser = null) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { config } = useCompanyConfig(); // Live config listener

  const selectedMonth = currentDate.getMonth();
  const selectedYear = currentDate.getFullYear();
  const userToView = targetUser || currentUser;

  const joinDate = useMemo(() =>
    userToView?.joinDate ? new Date(userToView.joinDate) : new Date(),
    [userToView]);

  const filteredRecords = useMemo(() => {
    if (!userToView) return [];
    const rawLogs = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || '[]');
    return rawLogs.filter(log => {
      if (String(log.userId) !== String(userToView.id)) return false;
      const logDate = parseDate(log.date);
      return logDate.getMonth() === selectedMonth && logDate.getFullYear() === selectedYear;
    });
  }, [userToView, selectedMonth, selectedYear]);

  const groupedRecords = useMemo(() => {
    const baseGroups = groupLogsByDate(filteredRecords);
    return baseGroups.map(day => {
      const dayLogs = filteredRecords.filter(log => log.date === day.date);

      // FIND THE CHECK-IN LOG SPECIFICALLY
      const checkInLog = dayLogs.find(l => l.type === 'IN');
      const checkInMethod = String(checkInLog?.method || '').toLowerCase();

      const isBiometric = ['biometric', 'fingerprint'].includes(checkInMethod);
      const isPin = ['pin', 'key'].includes(checkInMethod);

      return {
        ...day,
        // Pass the specific check-in method down
        actualMethod: checkInMethod,
        bioCount: isBiometric ? 1 : 0,
        pinCount: isPin ? 1 : 0,
        checkIns: dayLogs.length,
        checkInTime: checkInLog?.time || day.checkInTime
      };
    });
  }, [filteredRecords]);

  const stats = useMemo(() => {
    const adminWorkingDays = parseFloat(config.workingDays) || 0;
    const totalDaysPresent = groupedRecords.length;
    const totalBioUsage = groupedRecords.reduce((sum, day) => sum + day.bioCount, 0);
    const totalPinUsage = groupedRecords.reduce((sum, day) => sum + day.pinCount, 0);

    const today = new Date();
    const startOfMonth = new Date(selectedYear, selectedMonth, 1);
    const endOfMonth = new Date(selectedYear, selectedMonth + 1, 0);

    const calculationStart = joinDate > startOfMonth ? new Date(joinDate) : startOfMonth;
    const calculationEnd = today < endOfMonth ? today : endOfMonth;

    let potentialWorkingDaysPassed = 0;
    if (adminWorkingDays > 0) {
      let tempDate = new Date(calculationStart);
      tempDate.setHours(0, 0, 0, 0);
      const compareEnd = new Date(calculationEnd);
      compareEnd.setHours(0, 0, 0, 0);

      while (tempDate <= compareEnd) {
        if (tempDate.getDay() !== 0 && tempDate.getDay() !== 6) potentialWorkingDaysPassed++;
        tempDate.setDate(tempDate.getDate() + 1);
      }
    }

    return {
      days: totalDaysPresent,
      biometric: totalBioUsage,
      pin: totalPinUsage,
      missed: adminWorkingDays > 0 ? Math.max(0, potentialWorkingDaysPassed - totalDaysPresent) : 0
    };
  }, [groupedRecords, config, selectedMonth, selectedYear, joinDate]);

  return {
    groupedRecords, stats, monthLabel: currentDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    goToPrevMonth: () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)),
    goToNextMonth: () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)),
    isPrevDisabled: selectedYear <= joinDate.getFullYear() && selectedMonth <= joinDate.getMonth(),
    viewingUser: userToView
  };
}