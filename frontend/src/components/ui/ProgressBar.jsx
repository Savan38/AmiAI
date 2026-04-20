export function ProgressBar({ value, className = '', trackClassName = '', fillClassName = '' }) {
  const width = Math.max(0, Math.min(100, value));

  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-[#1a2640] ${trackClassName} ${className}`.trim()}>
      <div
        className={`h-full rounded-full bg-[#2fd9d2] transition-all duration-200 ${fillClassName}`.trim()}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
