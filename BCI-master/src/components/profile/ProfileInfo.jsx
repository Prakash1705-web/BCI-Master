export default function ProfileInfo({ fields }) {
  return (
    <div className="mb-8">
      <h3 className="text-[10px] font-black text-white/60 uppercase tracking-[3px] mb-3 ml-1">
        Personal Details
      </h3>
      <div className="bg-navy-light rounded-2xl border border-white/5 overflow-hidden shadow-xl">
        {fields.map((field, index) => (
          <div
            key={field.label}
            className={`flex items-center p-3 gap-4 md:p-4 ${index !== fields.length - 1 ? 'border-b border-white/5' : ''
              }`}
          >
            <div className=" w-8 h-8 md:w-10 md:h-10 rounded-xl bg-navy-mid flex items-center justify-center text-amber shadow-inner">
              <field.icon size={20} strokeWidth={2} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-white/60 uppercase tracking-wider leading-none mb-1">
                {field.label}
              </span>
              <span className="text-[12px] md:text-[14px] text-white/80 font-black tracking-tight">
                {field.value || 'Not Set'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}