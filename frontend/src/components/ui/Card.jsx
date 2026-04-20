export function Card({ className = '', children }) {
  return (
    <article
      className={`rounded-2xl border border-white/10 bg-[#020617]/60 backdrop-blur transition-all duration-200 ${className}`.trim()}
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
