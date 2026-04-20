export default function ProgressBar({ percentage }) {
  return (
    <div className="h-2 w-full rounded-full bg-gray-800">
      <div
        className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-teal-500 transition-all duration-300"
        style={{ width: `${Math.max(0, Math.min(percentage, 100))}%` }}
      />
    </div>
  );
}
