import { useState, useEffect, useMemo, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useCompanyConfig } from '../useCompanyConfig'; // Adjust path as needed

export function useDashboard(user, setActiveTab) {
  const [now, setNow] = useState(new Date());
  const { config } = useCompanyConfig();

  // Automatically derived from the live config
  const isConfigRequired = useMemo(() => {
    return !config.radius || !config.workingDays || !config.shiftHours;
  }, [config]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleNotification = useCallback(() => {
    const isHR = user?.role?.toUpperCase() === 'HR' || user?.isHR === true;
    if (isHR) {
      if (isConfigRequired) {
        setActiveTab('profile');
        toast.error("Please complete setup first");
      } else {
        toast.success("All configurations are set!");
      }
    } else {
      setActiveTab('rewards');
    }
  }, [user, setActiveTab, isConfigRequired]);

  const stats = useMemo(() => {
    const hour = now.getHours();
    return {
      currentTime: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      currentDate: now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }),
      greeting: hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening',
    };
  }, [now]);

  return { stats, handleNotification, isConfigRequired };
}