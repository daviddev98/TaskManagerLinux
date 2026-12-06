// Paleta determinística de colores para procesos (PID) en Gantt y Mapa de Memoria

const PALETA = [
  { bg: 'bg-sky-500/85', border: 'border-sky-400', text: 'text-sky-950', pill: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  { bg: 'bg-emerald-500/85', border: 'border-emerald-400', text: 'text-emerald-950', pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { bg: 'bg-violet-500/85', border: 'border-violet-400', text: 'text-violet-950', pill: 'bg-violet-500/15 text-violet-300 border-violet-500/30' },
  { bg: 'bg-amber-500/85', border: 'border-amber-400', text: 'text-amber-950', pill: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  { bg: 'bg-rose-500/85', border: 'border-rose-400', text: 'text-rose-950', pill: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  { bg: 'bg-cyan-500/85', border: 'border-cyan-400', text: 'text-cyan-950', pill: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
  { bg: 'bg-fuchsia-500/85', border: 'border-fuchsia-400', text: 'text-fuchsia-950', pill: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30' },
  { bg: 'bg-lime-500/85', border: 'border-lime-400', text: 'text-lime-950', pill: 'bg-lime-500/15 text-lime-300 border-lime-500/30' },
];

export function colorPorPid(pid: number | null) {
  if (pid === null || pid === undefined) {
    return {
      bg: 'bg-muted/40',
      border: 'border-border',
      text: 'text-muted-foreground',
      pill: 'bg-muted text-muted-foreground border-border',
    };
  }
  return PALETA[Math.abs(pid) % PALETA.length];
}
