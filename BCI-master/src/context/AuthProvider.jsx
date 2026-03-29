import { AuthContext } from './AuthContext';
import { useAuth } from '../hooks/auth/useAuth';

export const AuthProvider = ({ children }) => {
  const authValue = useAuth();

  return (
    <AuthContext.Provider value={authValue}>
      {children}
    </AuthContext.Provider>
  );
};