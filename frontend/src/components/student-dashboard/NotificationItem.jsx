export default function NotificationItem({ title, description, time, unread = true }) {
  return (
    <div className="flex gap-3 py-1">
      <span className={`mt-2 h-2 w-2 rounded-full ${unread ? 'bg-[#2fd9d2]' : 'bg-[#2d3f5f]'}`} />
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-sm text-[#6f86a6]">{description}</p>
        <p className="mt-1 text-xs text-[#5f7594]">{time}</p>
      </div>
    </div>
  );
}
