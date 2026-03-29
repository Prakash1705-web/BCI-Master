import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import AuthHeader from '../components/auth/common/AuthHeader';
import LoginForm from '../components/auth/login/LoginForm';
import SignupForm from '../components/auth/signup/SignupForm';
import EnrollmentFlow from '../components/auth/enrollment/EnrollmentFlow';
import OtpModal from '../components/modal/OtpModal';
import { toast } from 'react-hot-toast';

export default function Auth() {
  const [view, setView] = useState(() => {
    return localStorage.getItem('pending_auth_view') || 'login';
  });

  const [tempUserData, setTempUserData] = useState(null);

  const [reverifyUser, setReverifyUser] = useState(() => {
    const saved = localStorage.getItem('reverify_user_data');
    return saved ? JSON.parse(saved) : null;
  });

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { login, registerUser, verifyLoginOtp, isLoading, error, setError } = useAuthContext();

  useEffect(() => {
    if (view === 'login') {
      localStorage.removeItem('pending_auth_view');
      localStorage.removeItem('reverify_user_data');
    }
  }, [view, setError]);

  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    setError('');

    const result = await login(identifier, password);

    if (result && result.reason === 'OTP_REQUIRED') {
      const userData = result.user;
      setReverifyUser(userData);
      localStorage.setItem('reverify_user_data', JSON.stringify(userData));
      localStorage.setItem('pending_auth_view', 're-verify');

      setView('re-verify');
      toast("Identity Verification Required", {
        icon: '🔐',
        style: {
          borderRadius: '12px',
          background: '#1A1C2E',
          color: '#fff',
          border: '1px solid rgba(255, 191, 0, 0.2)'
        }
      });
      return;
    }

    if (result.success) {
      localStorage.removeItem('pending_auth_view');
      localStorage.removeItem('reverify_user_data');
      toast.success("Login Successful, Welcome back!");
    } else {
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  const handleRegistrationFinish = (newId) => {
    setIdentifier(newId);
    setPassword('');
    setView('login');
  };

  const handleReverify = (otp) => {
    if (verifyLoginOtp(reverifyUser?.id, otp)) {
      localStorage.removeItem('pending_auth_view');
      localStorage.removeItem('reverify_user_data');
      toast.success("Verified!");
    } else {
      toast.error("Invalid OTP. Please check and try again.");
    }
  };

  const getCardWidth = () => {
    switch (view) {
      case 'signup':
        return 'max-w-[600px]';
      default:
        return 'max-w-[500px]';
    }
  };

  return (
    <div className="min-h-screen bg-navy flex justify-center items-center relative overflow-hidden text-text-primary px-4">
      <div className="hidden md:block absolute rounded-full opacity-[0.06] bg-amber z-0 w-[300px] h-[300px] -top-20 -right-20" />
      <div className="hidden md:block absolute rounded-full opacity-[0.06] bg-amber z-0 w-[200px] h-[200px] bottom-[100px] -left-[60px]" />

      <div className={`w-full max-w-[430px] sm:${getCardWidth()} md:bg-navy-mid/20 md:backdrop-blur-xl md:border md:border-white/5 md:rounded-[48px] px-5 py-7 z-10 flex flex-col transition-all`}>

        <AuthHeader view={view === 're-verify' ? 'login' : view} />

        <div className="relative w-full">
          {view === 'login' && (
            <div className="flex flex-col animate-in fade-in duration-300">
              <LoginForm
                identifier={identifier}      // Change prop name
                setIdentifier={setIdentifier}
                password={password}
                setPassword={setPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                handleLogin={handleLoginSubmit}
                isLoading={isLoading}
                error={error}
              />
              <button
                onClick={() => setView('signup')}
                className="mt-4 bg-transparent text-amber text-xs font-bold hover:underline self-center"
              >
                New Registration? Register here
              </button>
            </div>
          )}

          {view === 'signup' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <SignupForm onNext={(data) => { setTempUserData(data); setView('enrollment'); }} />
              <button onClick={() => setView('login')} className="w-full mt-4 text-white/60 text-xs hover:text-white transition-colors">
                Back to Login
              </button>
            </div>
          )}

          {view === 'enrollment' && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <EnrollmentFlow
                userData={tempUserData}
                onComplete={(finalData, pin, callback) => {
                  const newId = registerUser(finalData, pin);
                  callback(newId);
                }}
                onFinish={handleRegistrationFinish}
              />
            </div>
          )}

          {view === 're-verify' && (
            <div className="animate-in zoom-in-95 fade-in duration-300">
              <OtpModal
                email={reverifyUser?.email}
                onVerify={handleReverify}
              />
              <button
                onClick={() => setView('login')}
                className="w-full mt-6 text-white/60 text-xs hover:text-white transition-colors"
              >
                Cancel & Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}