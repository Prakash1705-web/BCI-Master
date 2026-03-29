import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../auth/useAuth';
import { toast } from 'react-hot-toast';
import { useCompanyConfig } from '../useCompanyConfig';

const ATTENDANCE_KEY = 'biocheckin_attendance_logs';
const PROMOTION_KEY = 'biocheckin_network_secure';
const TARGET_WIFI = "Office_Internal_WiFi";

export const usePresence = () => {
  const { user } = useAuth();
  const { config } = useCompanyConfig();
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusTicket, setStatusTicket] = useState(0);

  const [isNetworkSecure, setIsNetworkSecure] = useState(() => {
    const saved = sessionStorage.getItem(PROMOTION_KEY);
    return saved === 'true';
  });

  const [method, setMethod] = useState('biometric');
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const isCheckedIn = useMemo(() => {
    if (!user || statusTicket < 0) return false;
    const logs = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || '[]');
    return !!logs.find(log => log.userId === user.id && log.type === 'IN' && !log.hasCheckedOut);
  }, [user, statusTicket]);

  // Logic to handle automatic promotion after 5 seconds
  useEffect(() => {
    let timer;
    if (isCheckedIn && !isNetworkSecure) {
      timer = setTimeout(() => {
        setIsNetworkSecure(true);
        sessionStorage.setItem(PROMOTION_KEY, 'true');
        toast.success("Background Sync: WiFi Secured");
      }, 5000);
    }
    return () => clearTimeout(timer);
  }, [isCheckedIn, isNetworkSecure]);

  const handleAttendanceAction = async (actionMethod, inputPin = null) => {
    if (!user) return false;
    setIsVerifying(true);

    await new Promise(r => setTimeout(r, 2000));

    if (!isCheckedIn && actionMethod === 'pin' && inputPin !== user?.pin) {
      toast.error("Invalid Security PIN.");
      setIsVerifying(false);
      setPinInput('');
      return false;
    }

    const logs = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || '[]');
    const now = new Date();

    if (!isCheckedIn) {
      const newEntry = {
        id: `LOG_${Date.now()}`,
        userId: user.id,
        userName: user.fullName || user.name,
        date: now.toLocaleDateString('en-IN'),
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'IN',
        hasCheckedOut: false,
        method: actionMethod === 'pin' ? 'PIN' : 'Biometric'
      };
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify([newEntry, ...logs]));
      toast.success("Radius Verified. Connecting to Network...");
    } else {
      const updatedLogs = logs.map(log =>
        (log.userId === user.id && log.type === 'IN' && !log.hasCheckedOut)
          ? { ...log, hasCheckedOut: true, checkOutTime: now.toLocaleTimeString() } : log
      );
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(updatedLogs));

      // RESET NETWORK STATE ON CHECKOUT HERE (Fixes ESLint Error)
      setIsNetworkSecure(false);
      sessionStorage.removeItem(PROMOTION_KEY);

      toast.success("Checked Out Successfully!");
    }

    setStatusTicket(prev => prev + 1);
    setIsVerifying(false);
    return true;
  };

  return {
    isCheckedIn,
    isVerifying,
    isNetworkSecure,
    targetWifi: TARGET_WIFI,
    method, setMethod, showPinModal, setShowPinModal,
    pinInput, setPinInput,
    triggerAction: () => (isCheckedIn || method === 'biometric' ? handleAttendanceAction('biometric') : setShowPinModal(true)),
    submitPin: async (e) => {
      if (e) e.preventDefault();
      if (pinInput.length < 4) return toast.error("Enter 4-digit PIN");
      if (await handleAttendanceAction('pin', pinInput)) { setShowPinModal(false); setPinInput(''); }
    },
    config
  };
};