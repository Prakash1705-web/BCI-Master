import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { sendOTP, verifyOTP } from '../utils/api';

export default function EmailVerification({ onSuccess, email: emailProp }) {
  const [step, setStep] = useState('email'); // email, otp, loading
  const [email, setEmail] = useState(emailProp || '');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);
  const [otpError, setOtpError] = useState('');

  // Auto-send OTP when component loads with email
  useEffect(() => {
    if (emailProp && email) {
      console.log('📤 Auto-sending OTP for:', emailProp);
      handleSendOTP({ preventDefault: () => {} });
    }
  }, [emailProp]);

  // Timer for OTP expiry
  useEffect(() => {
    let timer;
    if (step === 'otp' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error('Please enter your email');
      return;
    }

    try {
      setIsLoading(true);
      console.log('📧 Sending OTP to:', email);

      const response = await sendOTP(email);

      if (response.success) {
        toast.success('OTP sent to your email!');
        setStep('otp');
        setTimeLeft(300); // Reset timer
        setCanResend(false);
        setOtp('');
        setOtpError('');
        console.log('✅ OTP sent successfully');
      } else {
        throw new Error(response.error?.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('❌ Send OTP error:', error);
      toast.error(`Failed to send OTP: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      setOtpError('Please enter a valid 6-digit code');
      return;
    }

    try {
      setIsLoading(true);
      console.log('✅ Verifying OTP...');

      const response = await verifyOTP(email, otp);

      if (response.success) {
        // Store token if provided
        if (response.data?.token) {
          localStorage.setItem('authToken', response.data.token);
          console.log('🔑 Auth token stored');
        }

        toast.success('✅ Email verified successfully!');
        console.log('Email verification data:', response.data);

        // Call success callback
        if (onSuccess) {
          onSuccess(response.data);
        }
      } else {
        throw new Error(response.error?.message || 'OTP verification failed');
      }
    } catch (error) {
      console.error('❌ Verify OTP error:', error);
      
      if (error.message.includes('Too many failed attempts')) {
        setOtpError('Too many failed attempts. Please request a new OTP.');
        toast.error('Too many failed attempts');
      } else {
        setOtpError(error.message);
        toast.error(`Invalid OTP: ${error.message}`);
      }
      
      setOtp('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setIsLoading(true);
      await handleSendOTP({ preventDefault: () => {} });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy via-slate-900 to-navy flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber to-orange mb-4">
            <svg className="w-8 h-8 text-navy" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Verify Your Email</h1>
          <p className="text-gray-400">Enter the code sent to your email address</p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={step === 'email' ? handleSendOTP : handleVerifyOTP}
          className="bg-white bg-opacity-5 backdrop-blur-lg border border-white border-opacity-10 rounded-2xl p-8 space-y-6"
        >
          {/* Step 1: Email Input */}
          {step === 'email' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  disabled={isLoading}
                  className="w-full px-4 py-3 rounded-lg bg-white bg-opacity-5 border border-white border-opacity-10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber disabled:opacity-50 transition"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-amber to-orange text-navy font-bold rounded-lg hover:shadow-lg hover:shadow-amber/50 disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:scale-105 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    <span>Send OTP</span>
                  </>
                )}
              </button>
            </>
          )}

          {/* Step 2: OTP Input */}
          {step === 'otp' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Verification Code
                  </label>
                  <span className={`text-xs font-medium ${timeLeft > 60 ? 'text-amber' : 'text-red-400'}`}>
                    ⏱️ {formatTime(timeLeft)}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mb-3">Enter the 6-digit code sent to {email}</p>
                
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setOtp(value);
                    setOtpError('');
                  }}
                  placeholder="000000"
                  disabled={isLoading}
                  maxLength="6"
                  className="w-full px-4 py-4 rounded-lg bg-white bg-opacity-5 border border-white border-opacity-10 text-white placeholder-gray-500 text-center text-2xl tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-amber disabled:opacity-50 transition"
                  required
                />

                {otpError && (
                  <p className="text-red-400 text-sm mt-2">⚠️ {otpError}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="w-full py-3 px-4 bg-gradient-to-r from-amber to-orange text-navy font-bold rounded-lg hover:shadow-lg hover:shadow-amber/50 disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:scale-105 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>Verify & Continue</span>
                  </>
                )}
              </button>

              {/* Resend OTP Button */}
              <div className="text-center pt-4 border-t border-white border-opacity-10">
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={isLoading}
                    className="text-amber hover:text-orange transition font-medium text-sm"
                  >
                    Resend OTP →
                  </button>
                ) : (
                  <p className="text-gray-400 text-sm">
                    Didn't receive code? Try again in {formatTime(timeLeft)}
                  </p>
                )}
              </div>

              {/* Change Email Button */}
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setOtp('');
                  setOtpError('');
                }}
                className="w-full py-2 text-gray-300 hover:text-white text-sm transition"
              >
                ← Change Email
              </button>
            </>
          )}
        </form>

        {/* Security Info */}
        <div className="mt-8 p-4 rounded-lg bg-white bg-opacity-5 border border-white border-opacity-10">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-amber flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
            </svg>
            <div className="text-sm text-gray-300">
              <p className="font-medium text-white mb-1">🔒 Your data is secure</p>
              <p>We'll never ask for sensitive information via email. Code expires in 5 minutes.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
