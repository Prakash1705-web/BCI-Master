import { useState, useEffect, useCallback } from 'react';

const CONFIG_KEY = 'company_config';

export function useCompanyConfig() {
  const getConfig = () => {
    const saved = localStorage.getItem(CONFIG_KEY);
    return saved ? JSON.parse(saved) : { radius: '', workingDays: '', shiftHours: '' };
  };

  const [config, setConfig] = useState(getConfig);

  useEffect(() => {
    const handleSync = () => setConfig(getConfig());

    // Listen for events within the same tab
    window.addEventListener('configUpdated', handleSync);
    // Listen for changes from other tabs/windows
    window.addEventListener('storage', (e) => {
      if (e.key === CONFIG_KEY) handleSync();
    });

    return () => {
      window.removeEventListener('configUpdated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const updateConfig = useCallback((newConfig) => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(newConfig));
    window.dispatchEvent(new Event('configUpdated'));
    setConfig(newConfig);
  }, []);

  return { config, setConfig, updateConfig };
}