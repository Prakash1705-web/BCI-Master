import { Fingerprint } from 'lucide-react';

export default function AuthHeader({ view }) {
  const getSubtext = () => {
    switch (view) {
      case 'login':
        return 'Secure Employee Presence tracker';
      case 'signup':
        return 'Create Employee Account';
      case 'enrollment':
        return 'Security Enrollment';
      case 're-verify':
        return 'Identity Verification';
      default:
        return 'Identity Verification';
    }
  };

  return (
    <div className="text-center mb-8 animate-in fade-in slide-in-from-top-2 duration-500">
      {/* Brand Icon */}
      <div className="w-14 h-14 md:w-16 md:h-16 rounded-[18px] md:rounded-[22px] bg-gradient-to-br from-amber to-amber-dark flex items-center justify-center mx-auto mb-2 md:mb-4 shadow-lg shadow-amber/20 transition-transform hover:scale-105">
        <Fingerprint size={32} className="text-navy" strokeWidth={2.5} />
      </div>

      {/* Brand Name */}
      <h1 className="text-[24px] md:text-[28px] font-bold m-0 text-white">
        BioCheckIn
      </h1>

      {/* Dynamic Subtext */}
      <p className="text-sm text-text-secondary mt-1 font-medium italic opacity-90">
        {getSubtext()}
      </p>
    </div>
  );
}