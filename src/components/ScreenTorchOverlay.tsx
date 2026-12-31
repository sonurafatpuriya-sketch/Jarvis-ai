import React from 'react';
import { X, Sun, FlashlightOff } from 'lucide-react';

interface ScreenTorchOverlayProps {
  isActive: boolean;
  onClose: () => void;
}

export const ScreenTorchOverlay: React.FC<ScreenTorchOverlayProps> = ({
  isActive,
  onClose,
}) => {
  if (!isActive) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-between p-8 select-none animate-fade-in text-neutral-900 cursor-pointer"
      onClick={onClose}
      title="Screen Torch Active • Tap anywhere to turn off"
    >
      <div className="flex items-center justify-between w-full max-w-md">
        <div className="flex items-center gap-2 font-mono text-xs tracking-wider uppercase font-bold text-neutral-700">
          <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" />
          <span>Screen Spotlight • 100% Luminance</span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="p-2 rounded-full bg-neutral-200 hover:bg-neutral-300 text-neutral-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="text-center">
        <Sun className="w-24 h-24 mx-auto text-amber-500/80 mb-4 animate-pulse" />
        <h2 className="text-2xl font-bold font-mono tracking-tight text-neutral-900">
          OPTICAL TORCH ENGAGED
        </h2>
        <p className="text-sm text-neutral-600 font-sans mt-2 max-w-xs mx-auto">
          Providing maximum ambient display illumination for dark environments.
        </p>
      </div>

      <button
        onClick={onClose}
        className="px-6 py-2.5 rounded-full bg-neutral-900 text-white font-mono text-xs font-bold hover:bg-neutral-800 transition-transform active:scale-95 flex items-center gap-2 shadow-lg"
      >
        <FlashlightOff className="w-4 h-4" />
        <span>Tap Screen or Click to Turn Off</span>
      </button>
    </div>
  );
};
