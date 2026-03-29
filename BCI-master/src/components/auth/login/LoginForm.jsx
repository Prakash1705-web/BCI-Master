import { Shield, Eye, EyeOff, Lock, AlertCircle } from 'lucide-react';
import InputField from '../common/InputField';

export default function LoginForm({
  identifier, setIdentifier,
  password, setPassword,
  showPassword, setShowPassword,
  handleLogin, isLoading, error, shake
}) {
  return (
    <form
      onSubmit={handleLogin}
      className={`flex flex-col gap-2.5 md:gap-[18px] transition-all duration-300 ${shake ? 'animate-shake' : ''}`}
    >
      <div className='w-full max-w-[340px] mx-auto flex flex-col gap-4'>
        {/* Employee ID / Email Field */}
        <div className="relative group">
          <InputField
            label="Employee ID or Email"
            icon={Shield}
            placeholder="Enter ID or Email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            autoComplete="username"
          />
        </div>
        {/* Password Field with Toggle */}
        <div className="relative flex flex-col group">
          <InputField
            label="Password"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            minLength={8}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          {/* Eye Toggle Overlay - Optimized for touch and click */}
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-0 bottom-0 p-3 w-10 flex items-center justify-center bg-transparent border-none cursor-pointer text-white/60 hover:text-amber transition-colors z-20 focus:outline-none"
            tabIndex="-1"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red/10 border border-red/20 p-3 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-500 shadow-lg">
            <div className="w-6 h-6 rounded-full bg-red/20 flex items-center justify-center shrink-0">
              <AlertCircle size={14} className="text-red" />
            </div>
            <span className="text-red text-[11px] font-bold leading-tight">
              {error}
            </span>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full p-3 rounded-lg border-none text-navy text-base font-bold mt-2 transition-all active:scale-[0.98] shadow-lg flex items-center justify-center gap-2 ${isLoading
            ? 'bg-text-muted cursor-not-allowed opacity-80'
            : 'bg-gradient-to-r from-amber to-amber-dark cursor-pointer hover:shadow-amber/20'
            }`}
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-navy border-t-transparent rounded-full animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </div>
    </form>
  );
}