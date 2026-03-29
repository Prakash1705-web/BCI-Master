import { useCallback, useMemo } from 'react';
import { useAuthContext } from '../../context/AuthContext'; // Ensure this path is correct
import { Hash, Mail, Phone, User, Calendar } from 'lucide-react';

export function useProfile() {
  // Use useAuthContext to ensure we get the live, shared state
  const { user, logout, isHR } = useAuthContext();

  const confirmLogout = useCallback(() => {
    logout();
  }, [logout]);

  const profileFields = useMemo(() => [
    {
      label: 'Full Name',
      value: user?.name || user?.fullName,
      icon: User
    },
    {
      label: 'Employee ID',
      value: user?.employeeId || 'Not Assigned',
      icon: Hash
    },
    {
      label: 'Phone Number', // This is what you are editing in Settings
      value: user?.phone,
      icon: Phone
    },
    {
      label: 'Email Address',
      value: user?.email,
      icon: Mail
    },
    {
      label: 'Date of Joining',
      value: user?.joinDate ? new Date(user.joinDate).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
      }) : 'Not Set',
      icon: Calendar
    },
  ], [user]); // React will recalculate this as soon as user state changes

  return { user, isHR, profileFields, confirmLogout };
}