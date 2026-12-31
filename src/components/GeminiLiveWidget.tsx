import React from 'react';
import { Radio, Mic, MicOff, Loader2, Sparkles, Volume2, AlertCircle } from 'lucide-react';

interface GeminiLiveWidgetProps {
  isLiveActive: boolean;
  isLiveConnecting: boolean;
  statusMessage: string;
  onStartLive: () => void;
  onStopLive: () => void;
}

export const GeminiLiveWidget: React.FC<GeminiLiveWidgetProps> = ({
  isLiveActive,
  isLiveConnecting,
  statusMessage,
  onStartLive,
  onStopLive,
}) => {
  const isError = statusMessage.toLowerCase().includes('denied') || statusMessage.toLowerCase().includes('failed') || statusMessage.toLowerCase().includes('error');

  return (
    <div className={`rounded-2xl border p-5 shadow-2xl relative overflow-hidden transition-all ${
      isError 
        ? 'border-rose-500/50 bg-gradient-to-br from-[#1a0709] to-[#0d0406]' 
        : 'border-cyan-500/40 bg-gradient-to-br from-[#071324] to-[#040d18]'
    }`}>
      {/* Background ambient pulse */}
      {isLiveActive && (
        <div className="absolute inset-0 bg-cyan-500/5 animate-pulse pointer-events-none" />
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${
            isError
              ? 'bg-rose-950/60 text-rose-400 border-rose-500/50'
              : isLiveActive 
              ? 'bg-cyan-500 text-black border-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.8)]' 
              : 'bg-cyan-950/60 text-cyan-400 border-cyan-500/40'
          }`}>
            {isLiveConnecting ? (
              <Loader2 className="w-6 h-6 animate-spin text-cyan-300" />
            ) : isError ? (
              <AlertCircle className="w-6 h-6 text-rose-400" />
            ) : isLiveActive ? (
              <Radio className="w-6 h-6 animate-pulse" />
            ) : (
              <Sparkles className="w-6 h-6" />
            )}
            {isLiveActive && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#071324] animate-ping" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-mono text-sm font-bold tracking-wide text-cyan-200">
                Gemini Live Voice Conversation (gemini-3.8-live)
              </h3>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                Real-Time API
              </span>
            </div>
            <p className="text-xs text-cyan-400/70 font-mono mt-0.5">
              {isLiveActive ? 'Live audio stream active • Speak freely with Jarvis' : 'Zero-latency bidirectional voice chat powered by gemini-3.8-live'}
            </p>
            <div className={`text-[11px] font-mono mt-1 ${isError ? 'text-rose-400 font-bold' : 'text-emerald-400'}`}>
              Status: {statusMessage}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {isLiveActive ? (
            <button
              onClick={onStopLive}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-rose-500 text-white font-mono text-xs font-bold hover:bg-rose-400 transition-all shadow-[0_0_15px_rgba(244,63,94,0.5)] flex items-center justify-center gap-2"
            >
              <MicOff className="w-4 h-4" />
              <span>Disconnect Live Voice</span>
            </button>
          ) : (
            <button
              onClick={onStartLive}
              disabled={isLiveConnecting}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-cyan-500 text-black font-mono text-xs font-bold hover:bg-cyan-400 disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(6,182,212,0.6)] flex items-center justify-center gap-2"
            >
              {isLiveConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>{isError ? 'Retry Live Voice' : 'Start Gemini Live Voice'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
