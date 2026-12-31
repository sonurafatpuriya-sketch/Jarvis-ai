import React from 'react';
import { X, Sliders, Volume2, Laptop, ShieldCheck, Play } from 'lucide-react';
import { LaptopConfig } from '../types/jarvis';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  voiceConfig: {
    pitch: number;
    rate: number;
    wakeWordEnabled: boolean;
    voiceGender: 'british-butler' | 'hindi' | 'default';
  };
  setVoiceConfig: React.Dispatch<React.SetStateAction<any>>;
  laptopConfig: LaptopConfig;
  setLaptopConfig: React.Dispatch<React.SetStateAction<LaptopConfig>>;
  onTestVoice: (text: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  voiceConfig,
  setVoiceConfig,
  laptopConfig,
  setLaptopConfig,
  onTestVoice,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-cyan-500/40 bg-[#071324] p-6 shadow-2xl text-cyan-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h3 className="font-mono text-sm font-bold tracking-wide text-cyan-200">
              J.A.R.V.I.S. Neural Core &amp; Hardware Settings
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-cyan-400/60 hover:text-cyan-200 hover:bg-cyan-950/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-6">
          {/* Section 1: Vocal Synthesis Parameters */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-1.5 uppercase tracking-wider">
              <Volume2 className="w-4 h-4 text-cyan-400" />
              Vocal Synthesis Parameters (Android TTS Parity)
            </h4>

            {/* Pitch */}
            <div>
              <div className="flex justify-between text-xs font-mono text-cyan-300/80 mb-1">
                <span>Vocal Pitch (Deep British Butler: 0.75)</span>
                <span className="font-bold text-cyan-300">{voiceConfig.pitch.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={voiceConfig.pitch}
                onChange={(e) =>
                  setVoiceConfig((prev: any) => ({ ...prev, pitch: parseFloat(e.target.value) }))
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Rate */}
            <div>
              <div className="flex justify-between text-xs font-mono text-cyan-300/80 mb-1">
                <span>Speech Cadence / Rate (Measured: 0.95)</span>
                <span className="font-bold text-cyan-300">{voiceConfig.rate.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.5"
                step="0.05"
                value={voiceConfig.rate}
                onChange={(e) =>
                  setVoiceConfig((prev: any) => ({ ...prev, rate: parseFloat(e.target.value) }))
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Test Voice Button */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onTestVoice('All systems online and functioning within normal parameters, sir.')}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500 hover:text-black font-mono text-xs flex items-center gap-1.5 transition-all"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Test British Voice</span>
              </button>

              <button
                type="button"
                onClick={() => onTestVoice('Main taiyyar hoon sir. Aapka aadesh kya hai?')}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-black font-mono text-xs flex items-center gap-1.5 transition-all"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Test Hindi Voice</span>
              </button>
            </div>
          </div>

          {/* Section 2: Laptop Companion Server */}
          <div className="space-y-3 pt-3 border-t border-cyan-500/20">
            <h4 className="text-xs font-mono font-bold text-purple-300 flex items-center gap-1.5 uppercase tracking-wider">
              <Laptop className="w-4 h-4 text-purple-400" />
              Laptop Server Bridge Configuration
            </h4>

            <div>
              <label className="block text-xs font-mono text-cyan-300 mb-1">
                Laptop Base URL (e.g. http://192.168.1.10:5000)
              </label>
              <input
                type="text"
                value={laptopConfig.baseUrl}
                onChange={(e) => setLaptopConfig(prev => ({ ...prev, baseUrl: e.target.value }))}
                className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-cyan-300 mb-1">
                Companion Auth Token (X-Token)
              </label>
              <input
                type="password"
                value={laptopConfig.token}
                onChange={(e) => setLaptopConfig(prev => ({ ...prev, token: e.target.value }))}
                className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-cyan-500 text-black font-mono text-xs font-bold hover:bg-cyan-400 transition-all shadow-[0_0_12px_rgba(6,182,212,0.4)]"
            >
              Done &amp; Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
