import { useState } from 'react';
import OtpModal from '../../modal/OtpModal';
import BiometricStep from './BiometricStep';
import PinStep from './PinStep';
import SuccessStep from './SuccessStep';

// Added onFinish to the props list here
export default function EnrollmentFlow({ userData, onComplete, onFinish }) {
  const [step, setStep] = useState(1);
  const [isScanning, setIsScanning] = useState(false);
  const [generatedId, setGeneratedId] = useState('');

  const handleNextStep = () => setStep(prev => prev + 1);

  const startBiometricScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      handleNextStep();
    }, 3500);
  };

  const finalizeRegistration = (pin) => {
    if (!userData) return;

    onComplete(userData, pin, (newId) => {
      setGeneratedId(newId);
      handleNextStep();
    });
  };

  return (
    <div className="flex flex-col items-center w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      {step === 1 && (
        <OtpModal
          email={userData?.email}
          onVerify={(otp) => {
            if (otp === '123456') handleNextStep();
            else alert("Invalid OTP. Try 123456");
          }}
        />
      )}

      {step === 2 && (
        <BiometricStep
          isScanning={isScanning}
          onStartScan={startBiometricScan}
        />
      )}

      {step === 3 && (
        <PinStep onComplete={finalizeRegistration} />
      )}

      {step === 4 && (
        <SuccessStep
          userName={userData?.fullName}
          empId={generatedId}
          onFinish={() => onFinish(generatedId)}
        />
      )}
    </div>
  );
}