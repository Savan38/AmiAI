import ClassCard from './ClassCard';

export default function DaySection({ day }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-3">
        <h2 className={`text-3xl leading-none font-semibold tracking-tight ${day.isToday ? 'text-teal-400' : 'text-white'}`}>
          {day.day}
        </h2>
        {day.isToday && (
          <span className="rounded-full bg-teal-500/10 px-2 py-1 text-xs text-teal-400">Today</span>
        )}
        <span className="text-sm text-gray-400">{day.classes.length} classes</span>
      </div>

      {day.classes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {day.classes.map((item, index) => (
            <ClassCard key={`${day.day}-${item.subject}-${item.time}-${index}`} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-[#020617] p-5 text-sm text-gray-400 shadow-sm">
          No classes scheduled
        </div>
      )}
    </section>
  );
}
