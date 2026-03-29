export default function InputField({ label, icon: Icon, children, type, ...props }) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-[12px] font-semibold text-text-secondary ml-1">
          {label}
        </label>
      )}
      <div className="relative flex items-center bg-navy-light rounded-lg border border-border px-3.5 gap-2.5">
        {Icon && <Icon className="w-4 h-5 text-white/60 shrink-0" />}

        <input
          {...props}
          type={type}
          className={`flex-1 bg-transparent border-none outline-none text-text-primary text-[13.5px] [color-scheme:dark] py-3 z-0 ${type === 'date' ? '-pr-2' : 'pr-10'
            }`}
        />

        {children}
      </div>
    </div>
  );
}