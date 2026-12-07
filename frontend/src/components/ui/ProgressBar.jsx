export default function ProgressBar({ label, value, max = 100, className = "" }) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Math.min(safeMax, Math.max(0, Number.isFinite(value) ? value : 0));

  return (
    <div
      aria-label={label}
      aria-valuemax={safeMax}
      aria-valuemin={0}
      aria-valuenow={safeValue}
      className={`h-1.5 overflow-hidden rounded-full bg-slate-200 ${className}`}
      role="progressbar"
    >
      <div className="h-full rounded-full bg-green-600 transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(safeValue / safeMax) * 100}%` }} />
    </div>
  );
}
