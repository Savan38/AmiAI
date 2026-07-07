'use client';

export default function AIChatbotButton({ onClick, isOpen = false }) {
  return (
    <button
      type="button"
      aria-label={isOpen ? 'Close chatbot' : 'Open chatbot'}
      className="group fixed bottom-6 right-6 z-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400/50 rounded-full"
      onClick={onClick}
    >
      {/* Glow backdrop - subtle animation */}
      <span className="absolute -inset-1 rounded-full bg-gradient-to-br from-cyan-400/30 to-cyan-500/10 blur-md transition-all duration-300 group-hover:blur-lg group-hover:from-cyan-400/40" />
      
      {/* Main button sphere */}
      <span className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-cyan-400/50 bg-black shadow-lg shadow-cyan-500/20 transition-all duration-200 group-hover:scale-110 group-hover:shadow-cyan-500/40">
        <video
          src="/ai-robot.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover"
        />
        
        {/* Overlay shimmer effect */}
        <span className="absolute inset-0 rounded-full bg-gradient-to-t from-cyan-400/20 via-transparent to-cyan-400/10 transition-opacity duration-200 group-hover:opacity-100" />
      </span>
      
      {/* Pulsing indicator when open */}
      {isOpen && (
        <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-400 shadow-lg shadow-green-400/50 animate-pulse" />
      )}
    </button>
  );
}