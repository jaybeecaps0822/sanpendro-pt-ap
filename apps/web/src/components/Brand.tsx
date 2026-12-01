import apexLogo from '../assets/apex-logo.png';

export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <div className={compact ? 'flex items-center' : 'flex flex-col items-start'}>
      <div
        className={`inline-flex items-center justify-center bg-white ${
          compact
            ? 'rounded-xl px-2.5 py-1.5 shadow-sm ring-1 ring-slate-200/80'
            : 'rounded-2xl px-3.5 py-2 shadow-sm ring-1 ring-black/5'
        }`}
      >
        <img
          src={apexLogo}
          alt="APEX"
          className={compact ? 'h-7 w-auto object-contain' : 'h-10 w-auto object-contain'}
        />
      </div>
      {!compact && (
        <div
          className={`mt-2 text-[9px] font-bold uppercase tracking-widest ${
            light ? 'text-white/75' : 'text-apex-blue/75'
          }`}
        >
          Assess. Document. Progress!
        </div>
      )}
    </div>
  );
}
