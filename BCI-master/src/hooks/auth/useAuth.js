import { useState, useCallback, useEffect } from 'react';

const USERS_KEY = 'biocheckin_users';
const SESSION_KEY = 'biocheckin_session';

export const useAuth = () => {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === SESSION_KEY && !e.newValue) {
        setUser(null);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const getRoleFromEmail = (email) => {
    return email.toLowerCase().includes('hr') ? 'HR' : 'EMPLOYEE';
  };

  const registerUser = useCallback((formData, pin) => {
    const existingUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const newId = `EMP_${Math.floor(100 + Math.random() * 900)}`;

    const newUser = {
      ...formData,
      id: newId,
      employeeId: newId,
      name: formData.fullName,
      password: formData.password,
      email: formData.email.toLowerCase().trim(),
      pin,
      role: getRoleFromEmail(formData.email),
      joinDate: new Date().toISOString(),
      needsReverification: false
    };

    localStorage.setItem(USERS_KEY, JSON.stringify([...existingUsers, newUser]));
    return newId;
  }, []);

  // Login
  const login = useCallback(async (identifier, password) => {
    setIsLoading(true);
    setError('');

    await new Promise(resolve => setTimeout(resolve, 500));
    const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');

    const input = identifier.trim().toLowerCase();

    const foundUser = allUsers.find(u => {
      const storedEmail = u.email?.toLowerCase().trim();
      const storedId = u.employeeId?.toLowerCase().trim();

      return (storedId === input || storedEmail === input) && u.password === password;
    });

    if (foundUser) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(foundUser));
      setUser(foundUser);
      setIsLoading(false);
      return { success: true, role: foundUser.role };
    }

    const errorMsg = 'Invalid Credentials. Please check ID/Email and Password.';
    setError(errorMsg);
    setIsLoading(false);
    return { success: false, error: errorMsg };
  }, []);

  // Logout
  const logout = useCallback(() => {
    if (user) {
      const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const updatedUsers = allUsers.map(u =>
        u.id === user.id ? { ...u, needsReverification: true } : u
      );
      localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
      sessionStorage.removeItem(SESSION_KEY);
      setUser(null);
    }
  }, [user]);

  // Hard Reset
  const hardReset = useCallback(() => {
    if (!user) return;
    const roleToClear = user.role;

    const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const remainingUsers = allUsers.filter(u => u.role !== roleToClear);
    localStorage.setItem(USERS_KEY, JSON.stringify(remainingUsers));

    const allLogs = JSON.parse(localStorage.getItem('biocheckin_attendance_logs') || '[]');
    const remainingLogs = allLogs.filter(log => {
      const logUser = allUsers.find(u => u.id === log.userId);
      return logUser?.role !== roleToClear;
    });
    localStorage.setItem('biocheckin_attendance_logs', JSON.stringify(remainingLogs));

    localStorage.removeItem('company_config');

    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, [user]);

  // Handle OTP
  const verifyLoginOtp = useCallback((userId, otp) => {
    if (otp === '123456') {
      const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const updatedUsers = allUsers.map(u =>
        u.id === userId ? { ...u, needsReverification: false } : u
      );
      localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
      const verifiedUser = updatedUsers.find(u => u.id === userId);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(verifiedUser));
      setUser(verifiedUser);
      return true;
    }
    return false;
  }, []);

  // Update Profile
  const updateProfile = async (newData) => {
    const updatedUser = { ...user, ...newData };
    const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const updatedList = allUsers.map(u => u.id === user.id ? { ...u, ...newData } : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedList));
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
    setUser(updatedUser);
    return { success: true };
  };

  return {
    user,
    updateProfile,
    login,
    logout,
    hardReset,
    registerUser,
    verifyLoginOtp,
    isLoading,
    error,
    setError,
    isHR: user?.role === 'HR'
  };
};