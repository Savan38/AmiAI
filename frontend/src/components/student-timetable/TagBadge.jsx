export default function TagBadge({ type }) {
  const map = {
    Lecture: 'bg-teal-500/10 text-teal-400 border border-teal-400/30',
    Lab: 'bg-purple-500/10 text-purple-400 border border-purple-400/30',
    Tutorial: 'bg-yellow-500/10 text-yellow-400 border border-yellow-400/30'
  };

  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium leading-snug ${map[type] || map.Lecture}`}>
      {type}
    </span>
  );
}
