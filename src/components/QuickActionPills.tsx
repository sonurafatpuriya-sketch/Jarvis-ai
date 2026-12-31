import React from 'react';
import { 
  Flashlight, 
  BatteryCharging, 
  PhoneCall, 
  Video, 
  Laptop, 
  Compass, 
  Youtube, 
  MessageCircle, 
  Camera,
  MapPin
} from 'lucide-react';
import { DeviceTelemetry } from '../types/jarvis';

interface QuickActionPillsProps {
  telemetry: DeviceTelemetry;
  onCommand: (text: string) => void;
  onToggleTorch: () => void;
  onOpenContacts: () => void;
  onTriggerScreenshot: () => void;
}

export const QuickActionPills: React.FC<QuickActionPillsProps> = ({
  telemetry,
  onCommand,
  onToggleTorch,
  onOpenContacts,
  onTriggerScreenshot,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
      {/* 1. Flashlight */}
      <button
        onClick={onToggleTorch}
        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-mono font-medium transition-all ${
          telemetry.isTorchOn
            ? 'bg-amber-400 text-black border-amber-300 font-bold shadow-[0_0_15px_rgba(245,158,11,0.5)]'
            : 'bg-[#081729]/80 text-cyan-200 border-cyan-500/30 hover:border-cyan-400 hover:bg-cyan-950/60'
        }`}
      >
        <Flashlight className={`w-4 h-4 ${telemetry.isTorchOn ? 'text-black' : 'text-amber-400'}`} />
        <div className="text-left">
          <div className="leading-none text-[11px]">{telemetry.isTorchOn ? 'Torch On' : 'Torch Off'}</div>
          <div className="text-[9px] opacity-70">Flashlight</div>
        </div>
      </button>

      {/* 2. Battery */}
      <button
        onClick={() => onCommand('Jarvis, battery kitni hai?')}
        className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-cyan-500/30 bg-[#081729]/80 hover:border-cyan-400 hover:bg-cyan-950/60 text-cyan-200 text-xs font-mono transition-all"
      >
        <BatteryCharging className="w-4 h-4 text-emerald-400" />
        <div className="text-left">
          <div className="leading-none text-[11px]">{telemetry.batteryLevel}% Power</div>
          <div className="text-[9px] opacity-70">Telemetry</div>
        </div>
      </button>

      {/* 3. Call Contacts */}
      <button
        onClick={onOpenContacts}
        className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-cyan-500/30 bg-[#081729]/80 hover:border-cyan-400 hover:bg-cyan-950/60 text-cyan-200 text-xs font-mono transition-all"
      >
        <PhoneCall className="w-4 h-4 text-cyan-400" />
        <div className="text-left">
          <div className="leading-none text-[11px]">Dial Contact</div>
          <div className="text-[9px] opacity-70">Phone Call</div>
        </div>
      </button>

      {/* 4. Video Meet */}
      <button
        onClick={() => onCommand('Start video call')}
        className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-cyan-500/30 bg-[#081729]/80 hover:border-cyan-400 hover:bg-cyan-950/60 text-cyan-200 text-xs font-mono transition-all"
      >
        <Video className="w-4 h-4 text-blue-400" />
        <div className="text-left">
          <div className="leading-none text-[11px]">Google Meet</div>
          <div className="text-[9px] opacity-70">Conference</div>
        </div>
      </button>

      {/* 5. Open YouTube */}
      <button
        onClick={() => onCommand('Open YouTube')}
        className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-cyan-500/30 bg-[#081729]/80 hover:border-cyan-400 hover:bg-cyan-950/60 text-cyan-200 text-xs font-mono transition-all"
      >
        <Youtube className="w-4 h-4 text-red-400" />
        <div className="text-left">
          <div className="leading-none text-[11px]">YouTube</div>
          <div className="text-[9px] opacity-70">App Launch</div>
        </div>
      </button>

      {/* 6. Laptop Screenshot */}
      <button
        onClick={onTriggerScreenshot}
        className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-cyan-500/30 bg-[#081729]/80 hover:border-cyan-400 hover:bg-cyan-950/60 text-cyan-200 text-xs font-mono transition-all"
      >
        <Laptop className="w-4 h-4 text-purple-400" />
        <div className="text-left">
          <div className="leading-none text-[11px]">Laptop Capture</div>
          <div className="text-[9px] opacity-70">Remote Bridge</div>
        </div>
      </button>
    </div>
  );
};
