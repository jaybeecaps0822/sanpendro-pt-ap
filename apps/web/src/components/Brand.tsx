import mascot from '../assets/mascot.png';
export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return <div className="flex items-center gap-2.5">
    {!compact && <img src={mascot} alt="APEX mascot" className="h-12 w-12 object-contain" />}
    <div className="leading-none">
      <div className={`font-display font-bold tracking-wide ${compact ? 'text-2xl' : 'text-3xl'} ${light ? 'text-white' : 'text-apex-navy'}`}>apex<span className="text-apex-teal">!</span></div>
      {!compact && <div className={`mt-1 text-[8px] font-bold uppercase tracking-widest ${light ? 'text-white/70' : 'text-apex-blue/70'}`}>Assess. Document. Progress!</div>}
    </div>
  </div>;
}
