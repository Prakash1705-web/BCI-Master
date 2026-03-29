import { AlertTriangle } from 'lucide-react';

export default function ErrorBoundary({ onReset }) {
  return (
    <div className="flex flex-col items-center justify-center h-screen p-5 text-center bg-navy font-sans">
      <AlertTriangle size={48} className="text-amber mb-4" />
      <h2 className="text-[20px] font-bold text-text-primary mb-4">
        Something went wrong or page not found.
      </h2>
      <button
        onClick={onReset}
        className="text-[14px] text-amber font-semibold underline bg-transparent border-none cursor-pointer"
      >
        Return to Dashboard
      </button>
    </div>
  );
}