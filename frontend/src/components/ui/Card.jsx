export function Card({ className = '', children }) {
  return (
    <article
      className={`rounded-2xl border border-gray-200/70 bg-gray-100/90 backdrop-blur transition-all duration-200 dark:border-white/10 dark:bg-[#020617]/60 ${className}`.trim()}
    >
      {children}
    </article>
  );
}

export function CardHeader({ className = '', children }) {
  return <div className={`flex items-center justify-between ${className}`.trim()}>{children}</div>;
}

export function CardContent({ className = '', children }) {
  return <div className={className}>{children}</div>;
}
