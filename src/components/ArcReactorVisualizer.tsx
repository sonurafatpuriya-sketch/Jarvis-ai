import React from 'react';
import { Mic, MicOff, Volume2, Sparkles, Activity } from 'lucide-react';

interface ArcReactorProps {
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  audioLevel: number; // 0 to 1
  interimText: string;
  onToggleMic: () => void;
  accentColor?: string; // default cyan
}

export const ArcReactorVisualizer: React.FC<ArcReactorProps> = ({
  isListening,
  isSpeaking,
  isProcessing,
  audioLevel,
  interimText,
  onToggleMic,
}) => {
  const activeLevel = Math.max(0.15, audioLevel);
  const pulseScale = 1 + activeLevel * 0.35;

  let statusLabel = 'JARVIS PROTOCOL ACTIVE • READY';
  let statusColor = 'text-cyan-400 border-cyan-500/50 bg-cyan-950/80';
  let badgeColor = 'bg-cyan-400';

  if (isListening) {
    statusLabel = 'LISTENING TO SIR... SPEAK NOW';
    statusColor = 'text-amber-300 border-amber-500/60 bg-amber-950/80 animate-pulse';
    badgeColor = 'bg-amber-400';
  } else if (isProcessing) {
    statusLabel = 'ANALYZING NEURAL TELEMETRY...';
    statusColor = 'text-blue-300 border-blue-500/60 bg-blue-950/80 animate-pulse';
    badgeColor = 'bg-blue-400';
  } else if (isSpeaking) {
    statusLabel = 'JARVIS SPEAKING ALOUD (BUTLER VOICE)';
    statusColor = 'text-emerald-300 border-emerald-500/60 bg-emerald-950/80';
    badgeColor = 'bg-emerald-400';
  }

  return (
    <div className="relative flex flex-col items-center justify-center py-4 select-none w-full">
      {/* Background futuristic Stark HUD radar glow */}
      <div 
        className="absolute w-80 h-80 rounded-full pointer-events-none transition-all duration-300 ease-out"
        style={{
          background: isListening 
            ? 'radial-gradient(circle, rgba(245,158,11,0.3) 0%, rgba(217,119,6,0.1) 50%, transparent 75%)'
            : isSpeaking
            ? 'radial-gradient(circle, rgba(16,185,129,0.3) 0%, rgba(5,150,105,0.1) 50%, transparent 75%)'
            : 'radial-gradient(circle, rgba(6,182,212,0.3) 0%, rgba(2,132,199,0.1) 50%, transparent 75%)',
          transform: `scale(${pulseScale})`,
        }}
      />

      {/* Main Original Jarvis HUD Hologram Interface */}
      <div 
        onClick={onToggleMic}
        className="relative group cursor-pointer w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center transition-transform active:scale-95"
        title={isListening ? 'Tap to pause listening' : 'Tap to talk to Jarvis'}
      >
        {/* Outer Rotating HUD Scope Ring 1 */}
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/40 border-dashed animate-spin-slow pointer-events-none" />

        {/* Outer Rotating HUD Scope Ring 2 */}
        <div className="absolute inset-2 rounded-full border border-cyan-400/60 border-t-transparent border-b-cyan-300 animate-spin-reverse pointer-events-none" style={{ animationDuration: '15s' }} />

        {/* Concentric Pulse Ring 3 */}
        <div 
          className="absolute inset-6 rounded-full border-2 border-cyan-400/70 transition-all duration-150 pointer-events-none"
          style={{
            transform: `scale(${1 + activeLevel * 0.18})`,
            borderColor: isListening ? '#f59e0b' : isSpeaking ? '#10b981' : '#06b6d4',
            boxShadow: isListening ? '0 0 25px rgba(245,158,11,0.6)' : isSpeaking ? '0 0 25px rgba(16,185,129,0.6)' : '0 0 25px rgba(6,182,212,0.6)',
          }}
        />

        {/* Inner Tech Target Grid Circle */}
        <div className="absolute inset-12 rounded-full border border-cyan-500/30 bg-[#040d1a]/95 backdrop-blur-md shadow-[inset_0_0_25px_rgba(6,182,212,0.5)] flex items-center justify-center">
          {/* Iron Man HUD Reticle SVG */}
          <svg className="absolute inset-0 w-full h-full opacity-70" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="70" fill="none" stroke="rgba(6,182,212,0.3)" strokeWidth="1" strokeDasharray="6 3" />
            <line x1="100" y1="10" x2="100" y2="190" stroke="rgba(6,182,212,0.2)" strokeWidth="1" />
            <line x1="10" y1="100" x2="190" y2="100" stroke="rgba(6,182,212,0.2)" strokeWidth="1" />
            <path d="M 50,50 L 70,50 M 150,50 L 130,50 M 50,150 L 70,150 M 150,150 L 130,150" stroke="rgba(56,189,248,0.7)" strokeWidth="2" />
          </svg>

          {/* Central Reactor Core Button */}
          <div 
            className="relative z-10 w-28 h-28 rounded-full flex flex-col items-center justify-center transition-all duration-200"
            style={{
              background: isListening
                ? 'radial-gradient(circle, #fbbf24 0%, #d97706 60%, #78350f 100%)'
                : isSpeaking
                ? 'radial-gradient(circle, #34d399 0%, #059669 60%, #064e3b 100%)'
                : 'radial-gradient(circle, #38bdf8 0%, #0284c7 60%, #0c4a6e 100%)',
              boxShadow: isListening
                ? '0 0 45px rgba(245,158,11,0.9), inset 0 0 20px rgba(254,243,199,0.9)'
                : isSpeaking
                ? '0 0 45px rgba(16,185,129,0.9), inset 0 0 20px rgba(209,250,229,0.9)'
                : '0 0 45px rgba(56,189,248,0.9), inset 0 0 20px rgba(224,242,254,0.9)',
              transform: `scale(${1 + activeLevel * 0.22})`,
            }}
          >
            {isListening ? (
              <Mic className="w-10 h-10 text-black animate-pulse" />
            ) : isSpeaking ? (
              <Volume2 className="w-10 h-10 text-white animate-bounce" />
            ) : isProcessing ? (
              <Sparkles className="w-9 h-9 text-black animate-spin" />
            ) : (
              <Mic className="w-9 h-9 text-black group-hover:scale-110 transition-transform" />
            )}
            <span className="text-[10px] font-bold tracking-widest uppercase font-mono mt-1 text-black">
              {isListening ? 'LISTENING' : isSpeaking ? 'SPEAKING' : isProcessing ? 'THINKING' : 'JARVIS'}
            </span>
          </div>
        </div>

        {/* Ambient Frequency Spectrum Wave Bars */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {Array.from({ length: 32 }).map((_, i) => {
            const rot = i * (360 / 32);
            const barHeight = 6 + Math.sin(i + activeLevel * 12) * 16 * activeLevel;
            return (
              <div
                key={i}
                className="absolute w-[2.5px] rounded-full transition-all duration-75"
                style={{
                  transform: `rotate(${rot}deg) translateY(-130px)`,
                  height: `${barHeight}px`,
                  backgroundColor: isListening ? '#fbbf24' : isSpeaking ? '#34d399' : '#38bdf8',
                  opacity: 0.4 + activeLevel * 0.6,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Status Badge */}
      <div className={`mt-5 px-4 py-1.5 rounded-full border text-xs font-mono tracking-wider flex items-center gap-2 ${statusColor} shadow-lg`}>
        <span className={`w-2.5 h-2.5 rounded-full ${badgeColor} animate-ping`} />
        <span>{statusLabel}</span>
      </div>

      {/* Live Interim Transcript Bubble */}
      {interimText && (
        <div className="mt-3 max-w-md px-4 py-2 rounded-xl bg-amber-950/60 border border-amber-500/50 text-amber-200 text-xs font-mono text-center animate-fade-in shadow-md">
          &ldquo;{interimText}...&rdquo;
        </div>
      )}

      {/* Interaction Helper */}
      <p className="mt-2 text-[11px] text-cyan-300/70 font-mono text-center">
        Tap the HUD core to speak &bull; Say &ldquo;Jarvis, battery kitni hai&rdquo; or &ldquo;Torch chalu karo&rdquo;
      </p>
    </div>
  );
};
