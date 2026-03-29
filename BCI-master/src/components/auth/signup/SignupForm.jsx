import { useState } from 'react';
import { User, Mail, Calendar, Lock, Phone, ArrowRight, Eye, EyeOff } from 'lucide-react';
import InputField from '../common/InputField';

export default function SignupForm({ onNext }) {
  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', dob: '', password: '', confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const validate = () => {
    let newErrors = {};
    if (!formData.fullName) newErrors.fullName = "Enter Name";
    if (!formData.email.includes('@')) newErrors.email = "Invalid email";
    if (formData.phone.length !== 10) newErrors.phone = "Must be 10 digits";

    if (!formData.dob) {
      newErrors.dob = "Enter Date of Birth";
    } else {
      const year = new Date(formData.dob).getFullYear();
      if (year < 1900 || year > new Date().getFullYear()) {
        newErrors.dob = "Enter a valid year";
      }
    }

    if (formData.password.length < 8) newErrors.password = "Min 8 characters";
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onNext(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 md:gap-4 max-w-[500px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div className="flex flex-col gap-1">
          <InputField
            label="Full Name" icon={User} placeholder="Name"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          />
          {errors.fullName && <span className="text-[10px] text-red font-bold ml-1">{errors.fullName}</span>}
        </div>

        <div className="flex flex-col gap-1">
          <InputField
            label="Date of Birth" icon={Calendar} type="date"
            max={today}
            value={formData.dob}
            onChange={(e) => {
              const val = e.target.value;
              const year = val.split('-')[0];
              if (year.length <= 4) {
                setFormData({ ...formData, dob: val });
              }
            }}
          />
          {errors.dob && <span className="text-[10px] text-red font-bold ml-1">{errors.dob}</span>}
        </div>
      </div>

      {/* Email & Phone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div className="flex flex-col gap-1">
          <InputField
            label="Email Address" icon={Mail} placeholder="name@company.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          {errors.email && <span className="text-[10px] text-red font-bold ml-1">{errors.email}</span>}
        </div>
        <div className="flex flex-col gap-1">
          <InputField
            label="Phone Number" icon={Phone} placeholder="9867543210"
            value={formData.phone}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 10);
              setFormData({ ...formData, phone: val });
            }}
          />
          {errors.phone && <span className="text-[10px] text-red font-bold ml-1">{errors.phone}</span>}
        </div>
      </div>

      {/* Passwords */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div className="flex flex-col gap-1">
          <InputField
            label="Password"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          >
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-amber transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </InputField>
          {errors.password && <span className="text-[10px] text-red font-bold ml-1">{errors.password}</span>}
        </div> 

        {/* Confirm Password Field */}
        <div className="flex flex-col gap-1">
          <InputField
            label="Confirm"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          >
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-amber transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </InputField>
          {errors.confirmPassword && <span className="text-[10px] text-red font-bold ml-1">{errors.confirmPassword}</span>}
        </div>
      </div>

      <button type="submit" className="p-3 rounded-xl bg-amber text-navy text-[14px] font-black mt-4 flex items-center justify-center gap-2 active:scale-95 transition-all">
      Continue to Enrollment <ArrowRight size={16 } />
      </button>
    </form>
  );
}