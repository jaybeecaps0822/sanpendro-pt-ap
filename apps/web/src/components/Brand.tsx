const apexLogo = '/assets/aistudio/1ccdba00-5487-402c-b783-70360b8ae89a_e2ee39b7.png';

export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <div className={compact ? 'flex items-center' : 'flex flex-col items-start'}>
      <div
        className={`inline-flex items-center justify-center overflow-hidden bg-white ${
          compact
            ? 'h-10 w-[98px] rounded-xl px-1.5 shadow-sm ring-1 ring-slate-200/90 dark:ring-white/15'
            : 'h-[52px] w-[128px] rounded-2xl px-2 shadow-[0_10px_28px_-10px_rgba(2,42,75,0.45)] ring-1 ring-white/80'
        }`}
      >
        <img
          src={apexLogo}
          alt="APEX"
          className="h-auto w-full shrink-0 select-none object-contain"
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
