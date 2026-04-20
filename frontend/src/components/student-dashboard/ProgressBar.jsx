export default function ProgressBar({ label, progress }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-xs font-medium text-[#5f7a9d]">{progress}%</p>
      </div>
      <div className="h-2 w-full rounded-full bg-[#18233a]">
        <div className="h-2 rounded-full bg-[#2fd9d2] transition-all" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
