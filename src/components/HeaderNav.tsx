import React from 'react';
import { 
  Zap, 
  Terminal, 
  Smartphone, 
  Cpu, 
  Battery, 
  BatteryCharging, 
  Flashlight, 
  FlashlightOff, 
  Settings, 
  VolumeX,
  Brain
} from 'lucide-react';
import { DeviceTelemetry } from '../types/jarvis';

interface HeaderNavProps {
  activeTab: 'hud' | 'termux' | 'android' | 'tools' | 'memory';
  setActiveTab: (tab: 'hud' | 'termux' | 'android' | 'tools' | 'memory') => void;
  telemetry: DeviceTelemetry;
  onToggleTorch: () => void;
  onOpenSettings: () => void;
  isSpeaking: boolean;
  onStopSpeaking: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  setActiveTab,
  telemetry,
  onToggleTorch,
  onOpenSettings,
  isSpeaking,
  onStopSpeaking,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-cyan-500/30 bg-[#050b14]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Left: Branding & Core Pulse */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full border border-cyan-400/60 bg-cyan-950/40 glow-box-cyan">
            <div className="w-5 h-5 rounded-full border-2 border-cyan-300 animate-spin-slow flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#38bdf8]" />
            </div>
            <div className="absolute -inset-1 rounded-full border border-cyan-500/20 animate-ping opacity-30 pointer-events-none" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-widest text-lg font-['Chakra_Petch'] text-cyan-400 glow-cyan">
                JARVIS
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono tracking-wider">
                MK-85 OS
              </span>
            </div>
            <p className="text-[11px] text-cyan-300/60 font-mono hidden sm:block">
              TACTICAL MOBILE INTELLIGENCE &bull; ONLINE
            </p>
          </div>
        </div>

        {/* Center: Main Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-cyan-950/50 p-1 rounded-xl border border-cyan-500/30 overflow-x-auto">
          <button
            onClick={() => setActiveTab('hud')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'hud'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                : 'text-cyan-200/70 hover:text-cyan-100 hover:bg-cyan-900/40'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">HUD Assistant</span>
          </button>

          <button
            onClick={() => setActiveTab('memory')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'memory'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                : 'text-cyan-200/70 hover:text-cyan-100 hover:bg-cyan-900/40'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Memory & Tasks</span>
          </button>

          <button
            onClick={() => setActiveTab('tools')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'tools'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                : 'text-cyan-200/70 hover:text-cyan-100 hover:bg-cyan-900/40'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Device Hub</span>
          </button>

          <button
            onClick={() => setActiveTab('termux')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'termux'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                : 'text-cyan-200/70 hover:text-cyan-100 hover:bg-cyan-900/40'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Termux</span>
          </button>

          <button
            onClick={() => setActiveTab('android')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeTab === 'android'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                : 'text-cyan-200/70 hover:text-cyan-100 hover:bg-cyan-900/40'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Android</span>
          </button>
        </nav>

        {/* Right: Quick Telemetry Status & Controls */}
        <div className="flex items-center gap-2">
          {/* Speaking Audio Toggle */}
          {isSpeaking && (
            <button
              onClick={onStopSpeaking}
              className="flex items-center gap-1.5 px-2 py-1 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs animate-pulse"
              title="Silence Jarvis audio"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span className="hidden md:inline font-mono text-[10px]">MUTE</span>
            </button>
          )}

          {/* Quick Torch Toggle */}
          <button
            onClick={onToggleTorch}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all ${
              telemetry.isTorchOn
                ? 'bg-amber-400 text-black border-amber-300 font-bold glow-box-amber'
                : 'bg-cyan-950/40 text-cyan-300 border-cyan-800 hover:border-cyan-500'
            }`}
            title="Toggle Flashlight / Torch"
          >
            {telemetry.isTorchOn ? (
              <Flashlight className="w-3.5 h-3.5" />
            ) : (
              <FlashlightOff className="w-3.5 h-3.5 text-cyan-400/70" />
            )}
            <span className="hidden sm:inline">
              {telemetry.isTorchOn ? 'TORCH ON' : 'TORCH'}
            </span>
          </button>

          {/* Battery Telemetry */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-950/40 border border-cyan-800/80 text-cyan-300 font-mono text-xs"
            title={telemetry.isCharging ? 'Battery Charging' : 'Battery Discharging'}
          >
            {telemetry.isCharging ? (
              <BatteryCharging className="w-4 h-4 text-emerald-400 animate-pulse" />
            ) : (
              <Battery className="w-4 h-4 text-cyan-400" />
            )}
            <span>{telemetry.batteryLevel}%</span>
          </div>

          {/* Settings Modal Button */}
          <button
            onClick={onOpenSettings}
            className="p-1.5 rounded-lg bg-cyan-950/40 border border-cyan-800 text-cyan-400 hover:border-cyan-400 hover:text-cyan-200 transition-colors"
            title="System Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
