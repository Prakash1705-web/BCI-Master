// import { MapPin, Calendar, Clock, Save, ChevronDown, Settings as SettingsIcon } from 'lucide-react';
// import { useState } from 'react';
// import { toast } from 'react-hot-toast';

// export default function AdminSettings() {
//   const [isOpen, setIsOpen] = useState(false);

//   const [config, setConfig] = useState(() => {
//     const saved = localStorage.getItem('company_config');
//     return saved ? JSON.parse(saved) : { radius: '', workingDays: '', shiftHours: '' };
//   });

//   const handleSave = () => {
//     toast.dismiss();
//     // Convert to numbers for validation
//     const r = parseFloat(config.radius);
//     const w = parseFloat(config.workingDays);
//     const s = parseFloat(config.shiftHours);

//     // Check for empty or non-positive values
//     if (!config.radius || !config.workingDays || !config.shiftHours) {
//       toast.error('Please fill all fields');
//       return;
//     }

//     if (r <= 0 || w <= 0 || s <= 0) {
//       toast.error('Values must be greater than 0');
//       return;
//     }

//     localStorage.setItem('company_config', JSON.stringify(config));
//     window.dispatchEvent(new Event('configUpdated'));
//     toast.success('Company settings updated!');
//     setIsOpen(false); // Close after saving
//   };

//   return (
//     <div className="mt-4 animate-in fade-in duration-500">
//       {/* Trigger Button */}
//       <button
//         onClick={() => setIsOpen(!isOpen)}
//         className={`w-full flex items-center justify-between p-4 rounded-3xl border transition-all duration-300 ${isOpen ? 'bg-amber/10 border-amber/30 mb-4' : 'bg-navy-light/50 border-white/5'
//           }`}
//       >
//         <div className="flex items-center gap-4">
//           <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isOpen ? 'bg-amber text-navy' : 'bg-navy-mid text-amber'}`}>
//             <SettingsIcon size={20} strokeWidth={2.5} />
//           </div>
//           <div className="text-left">
//             <div className="text-[12px] font-bold text-white tracking-wide">Admin Control Panel</div>
//             <div className="text-[10px] text-white/60 uppercase tracking-widest">Company Rules & Radius</div>
//           </div>
//         </div>
//         <ChevronDown size={20} className={`text-white/40 transition-transform duration-300 ${isOpen ? 'rotate-180 text-amber' : ''}`} />
//       </button>

//       {/* Collapsible Content */}
//       {isOpen && (
//         <div className="space-y-4 animate-in slide-in-from-top-4 duration-300 pb-6 px-1">
//           {/* Radius Input */}
//           <div className="bg-navy-light/30 p-4 rounded-2xl border border-white/5">
//             <div className="flex items-center gap-3 mb-3">
//               <MapPin size={16} className="text-amber" />
//               <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Geofence Radius (Meters)</span>
//             </div>
//             <input
//               type="number"
//               min={1}
//               value={config.radius}
//               onChange={(e) => setConfig({ ...config, radius: e.target.value })}
//               className="w-full bg-navy border border-white/5 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-amber/50"
//               placeholder="e.g. 100"
//             />
//           </div>

//           {/* Working Days */}
//           <div className="bg-navy-light/30 p-4 rounded-2xl border border-white/5">
//             <div className="flex items-center gap-3 mb-3">
//               <Calendar size={16} className="text-amber" />
//               <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Monthly Working Days</span>
//             </div>
//             <input
//               type="number"
//               min={1}
//               value={config.workingDays}
//               onChange={(e) => setConfig({ ...config, workingDays: e.target.value })}
//               className="w-full bg-navy border border-white/5 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-amber/50"
//               placeholder="e.g. 22"
//             />
//           </div>

//           {/* Shift Hours */}
//           <div className="bg-navy-light/30 p-4 rounded-2xl border border-white/5">
//             <div className="flex items-center gap-3 mb-3">
//               <Clock size={16} className="text-amber" />
//               <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Standard Shift Hours</span>
//             </div>
//             <input
//               type="number"
//               min={1}
//               value={config.shiftHours}
//               onChange={(e) => setConfig({ ...config, shiftHours: e.target.value })}
//               className="w-full bg-navy border border-white/5 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-amber/50"
//               placeholder="e.g. 9"
//             />
//           </div>

//           <button
//             onClick={handleSave}
//             className="w-full bg-amber text-navy font-black py-4 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg"
//           >
//             <Save
//               className="w-3.5 h-3.5 md:w-4 md:h-4"
//               strokeWidth={2.5}
//             />
//             <span className="text-[11px]">SAVE CONFIG</span>
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

import { Settings as SettingsIcon, ChevronDown, Save } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useCompanyConfig } from '../../hooks/useCompanyConfig';
import { AdminInput } from './AdminInput'; // Sub-component below

export default function AdminSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const { config, setConfig, updateConfig } = useCompanyConfig();

  const handleSave = () => {
    const { radius, workingDays, shiftHours } = config;

    if (!radius || !workingDays || !shiftHours) {
      return toast.error('Please fill all fields');
    }

    if (parseFloat(radius) <= 0 || parseFloat(workingDays) <= 0 || parseFloat(shiftHours) <= 0) {
      return toast.error('Values must be greater than 0');
    }

    updateConfig(config);
    toast.success('Company settings updated!');
    setIsOpen(false);
  };

  return (
    <div className="mt-4 animate-in fade-in duration-500">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between p-4 rounded-3xl border transition-all duration-300 ${isOpen ? 'bg-amber/10 border-amber/30 mb-4' : 'bg-navy-light/50 border-white/5'
          }`}
      >
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isOpen ? 'bg-amber text-navy' : 'bg-navy-mid text-amber'}`}>
            <SettingsIcon size={20} strokeWidth={2.5} />
          </div>
          <div className="text-left">
            <div className="text-[12px] font-bold text-white tracking-wide">Admin Control Panel</div>
            <div className="text-[10px] text-white/60 uppercase tracking-widest">Company Rules & Radius</div>
          </div>
        </div>
        <ChevronDown size={20} className={`text-white/40 transition-transform duration-300 ${isOpen ? 'rotate-180 text-amber' : ''}`} />
      </button>

      {isOpen && (
        <div className="space-y-4 animate-in slide-in-from-top-4 duration-300 pb-6 px-1">
          <AdminInput
            label="Geofence Radius (Meters)"
            type="radius"
            value={config.radius}
            onChange={(val) => setConfig({ ...config, radius: val })}
          />
          <AdminInput
            label="Monthly Working Days"
            type="workingDays"
            value={config.workingDays}
            onChange={(val) => setConfig({ ...config, workingDays: val })}
          />
          <AdminInput
            label="Standard Shift Hours"
            type="shiftHours"
            value={config.shiftHours}
            onChange={(val) => setConfig({ ...config, shiftHours: val })}
          />

          <button
            onClick={handleSave}
            className="w-full bg-amber text-navy font-black py-4 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-amber/10"
          >
            <Save size={16} strokeWidth={2.5} />
            <span className="text-[11px] uppercase tracking-widest">Save Config</span>
          </button>
        </div>
      )}
    </div>
  );
}