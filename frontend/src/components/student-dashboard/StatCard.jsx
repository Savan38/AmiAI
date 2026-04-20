export default function StatCard({ title, value, subtitle, icon: Icon, iconClassName = 'bg-primary/15 text-primary' }) {
  return (
    <article className="rounded-lg border border-border bg-card p-4 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.7)] transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-gray-400">{title}</p>
          <p className="mt-2 text-[35px] leading-none font-display font-bold text-foreground md:text-[36px]">{value}</p>
          <p className="mt-2 text-xs text-gray-400">{subtitle}</p>
        </div>
        {Icon && (
          <div className={`grid h-9 w-9 place-items-center rounded-xl ${iconClassName}`}>
            <Icon size={16} />
          </div>
        )}
      </div>
    </article>
  );
}
