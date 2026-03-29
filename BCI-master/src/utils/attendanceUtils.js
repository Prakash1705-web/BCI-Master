export const parseDate = (dateStr) => {
  const [d, m, y] = dateStr.split('/');
  return new Date(y, m - 1, d);
};

const timeToDate = (timeStr) => new Date(`2000/01/01 ${timeStr}`);

export const processDayStats = (dayDate, allLogs) => {
  const dayLogs = allLogs.filter(l => l.date === dayDate);

  const sortedAll = [...dayLogs].sort((a, b) => {
    const timeDiff = timeToDate(a.time) - timeToDate(b.time);
    if (timeDiff !== 0) return timeDiff;
    return a.type === 'OUT' ? 1 : -1;
  });

  const lastLog = sortedAll[sortedAll.length - 1];

  const isCurrentlyOut =
    lastLog?.type?.toUpperCase() === 'OUT' ||
    lastLog?.hasCheckedOut === true; 

  const finalLastMethod = isCurrentlyOut
    ? 'checkout'
    : (lastLog?.method?.toLowerCase() || 'biometric');

  const inLogs = dayLogs.filter(l => l.type === 'IN');
  const outLogs = dayLogs.filter(l => l.type === 'OUT');
  const sortedIn = [...inLogs].sort((a, b) => timeToDate(a.time) - timeToDate(b.time));
  const sortedOut = [...outLogs].sort((a, b) => timeToDate(a.time) - timeToDate(b.time));

  const firstIn = sortedIn[0];
  const lastOut = sortedOut[sortedOut.length - 1];
  const d = parseDate(dayDate);

  return {
    date: dayDate,
    monthName: d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
    dayNum: d.getDate().toString().padStart(2, '0'),
    dayName: d.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase(),
    checkInTime: firstIn?.time || 'Not In',
    checkOutTime: lastLog?.checkOutTime || lastOut?.time || 'Not Out',
    lastMethod: finalLastMethod
  };
};

export const groupLogsByDate = (logs) => {
  const uniqueDates = [...new Set(logs.map(l => l.date))];
  return uniqueDates
    .map(date => processDayStats(date, logs))
    .sort((a, b) => parseDate(b.date) - parseDate(a.date));
};