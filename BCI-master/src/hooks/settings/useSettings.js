import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useAuthContext } from '../../context/AuthContext';

export function useSettings() {
  const { user, updateProfile } = useAuthContext();
  const [activeSetting, setActiveSetting] = useState(null);
  const [isTwoFactor, setIsTwoFactor] = useState(true);
  const [showOtpFor2FA, setShowOtpFor2FA] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handle2FAToggle = () => setShowOtpFor2FA(true);

  const verifyAndToggle2FA = () => {
    setIsTwoFactor(!isTwoFactor);
    setShowOtpFor2FA(false);
  };

  const handleOpenEdit = (id, currentVal) => {
    setActiveSetting(id);
    setInputValue(currentVal || '');
  };

  const handleConfirmChange = async () => {
    if (activeSetting === 'phone') {
      // Ensure it is exactly 10 digits
      if (inputValue.length !== 10) {
        toast.error("Phone number must be exactly 10 digits");
        return;
      }
    }
    
    try {
      await updateProfile({ [activeSetting]: inputValue });
      toast.success("Profile Updated!");
      setActiveSetting(null);
    } catch (error) {
      toast.error("Update failed", error);
    }
  };

  return {
    user,
    activeSetting,
    setActiveSetting,
    isTwoFactor,
    showOtpFor2FA,
    setShowOtpFor2FA,
    inputValue,
    setInputValue,
    handle2FAToggle,
    verifyAndToggle2FA,
    handleOpenEdit,
    handleConfirmChange,
  };
}