import React, { useState } from 'react';
import { 
  Battery, 
  BatteryCharging, 
  Flashlight, 
  FlashlightOff, 
  Smartphone, 
  Phone, 
  Video, 
  Compass, 
  Youtube, 
  MessageCircle, 
  Camera, 
  Settings, 
  Terminal, 
  Laptop, 
  Search, 
  ExternalLink,
  ShieldCheck,
  Activity,
  Plus
} from 'lucide-react';
import { DeviceTelemetry, ContactItem, MobileAppItem, LaptopConfig } from '../types/jarvis';
import { MOBILE_APPS } from '../hooks/useDeviceActions';
import { WeatherCard } from './WeatherCard';

interface HudDashboardProps {
  telemetry: DeviceTelemetry;
  contacts: ContactItem[];
  laptopConfig: LaptopConfig;
  onToggleTorch: () => void;
  onOpenApp: (app: string) => void;
  onCallContact: (target: string) => void;
  onStartVideoCall: () => void;
  onTriggerScreenshot: () => void;
  onOpenAddContact: () => void;
}

export const HudDashboard: React.FC<HudDashboardProps> = ({
  telemetry,
  contacts,
  laptopConfig,
  onToggleTorch,
  onOpenApp,
  onCallContact,
  onStartVideoCall,
  onTriggerScreenshot,
  onOpenAddContact,
}) => {
  const [contactSearch, setContactSearch] = useState('');
  const [appFilter, setAppFilter] = useState<'all' | 'social' | 'tools' | 'media'>('all');

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
    c.phone.includes(contactSearch)
  );

  const filteredApps = MOBILE_APPS.filter(a => 
    appFilter === 'all' ? true : a.category === appFilter
  );

  return (
    <div className="space-y-6">
      {/* Top 4 Diagnostic Cards (including Weather Card) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Power & Battery Telemetry */}
        <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400/80 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                Power Core
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                telemetry.isCharging ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-cyan-500/20 text-cyan-300'
              }`}>
                {telemetry.isCharging ? 'CHARGING' : 'DISCHARGING'}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-bold font-mono tracking-tight text-white glow-cyan">
                {telemetry.batteryLevel}%
              </span>
              <span className="text-xs font-mono text-cyan-400/70">Capacity</span>
            </div>

            {/* Gauge bar */}
            <div className="mt-3 w-full h-2 rounded-full bg-cyan-950 border border-cyan-800/80 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${
                  telemetry.batteryLevel > 50 ? 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]' :
                  telemetry.batteryLevel > 20 ? 'bg-amber-400 shadow-[0_0_10px_#fbbf24]' : 'bg-rose-500 shadow-[0_0_10px_#f43f5e]'
                }`}
                style={{ width: `${telemetry.batteryLevel}%` }}
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cyan-500/20 flex items-center justify-between text-[11px] font-mono text-cyan-400/60">
            <span>Health: 99.4% Nominal</span>
            <span>Voltage: 4.18V</span>
          </div>
        </div>

        {/* Card 2: Optical Illuminator (Flashlight & Screen Torch) */}
        <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400/80 flex items-center gap-1.5">
                <Flashlight className="w-3.5 h-3.5 text-amber-400" />
                Optical Illuminator
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                telemetry.isTorchOn ? 'bg-amber-400 text-black font-bold' : 'bg-cyan-950 text-cyan-400 border border-cyan-800'
              }`}>
                {telemetry.isTorchOn ? 'ACTIVE' : 'STANDBY'}
              </span>
            </div>

            <div className="mt-4">
              <div className="text-xl font-bold font-mono text-cyan-100">
                {telemetry.isTorchOn ? 'Flashlight Illuminated' : 'Hardware Torch Inactive'}
              </div>
              <p className="text-xs text-cyan-400/60 mt-1">
                Supports real rear camera flash LED & screen spotlight overlay mode.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cyan-500/20 flex gap-2">
            <button
              onClick={onToggleTorch}
              className={`flex-1 py-2 px-3 rounded-xl font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                telemetry.isTorchOn
                  ? 'bg-amber-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.6)]'
                  : 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)]'
              }`}
            >
              {telemetry.isTorchOn ? <FlashlightOff className="w-4 h-4" /> : <Flashlight className="w-4 h-4" />}
              <span>{telemetry.isTorchOn ? 'Turn Off Flashlight' : 'Engage Flashlight'}</span>
            </button>
          </div>
        </div>

        {/* Card 3: Weather Telemetry Card */}
        <WeatherCard />

        {/* Card 4: Laptop Remote Terminal Bridge */}
        <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400/80 flex items-center gap-1.5">
                <Laptop className="w-3.5 h-3.5 text-purple-400" />
                Laptop Remote Bridge
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-mono">
                {laptopConfig.isConnected ? 'LAN CONNECTED' : 'SIMULATED LINK'}
              </span>
            </div>

            <div className="mt-4">
              <div className="text-xs font-mono text-cyan-300">Target: {laptopConfig.baseUrl}</div>
              <p className="text-xs text-cyan-400/60 mt-1">
                Captures remote desktop screenshots & executes command payloads.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cyan-500/20 flex gap-2">
            <button
              onClick={onTriggerScreenshot}
              className="flex-1 py-2 px-3 rounded-xl bg-purple-600/30 border border-purple-500/40 hover:bg-purple-600/50 text-purple-200 font-mono text-xs font-medium flex items-center justify-center gap-2 transition-all"
            >
              <Laptop className="w-4 h-4" />
              <span>Capture Screenshot</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Section: App Launcher & Contact Communicator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: App Launcher Module */}
        <div className="lg:col-span-7 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-cyan-400" />
              <h3 className="font-mono text-sm font-semibold tracking-wide text-cyan-200">
                Application Launcher Grid
              </h3>
            </div>

            {/* Filter pills */}
            <div className="flex gap-1 bg-cyan-950/60 p-1 rounded-lg border border-cyan-500/30 text-[11px] font-mono">
              {(['all', 'social', 'media', 'tools'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setAppFilter(cat)}
                  className={`px-2 py-0.5 rounded uppercase ${
                    appFilter === cat ? 'bg-cyan-500 text-black font-semibold' : 'text-cyan-300 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-cyan-400/60 font-mono mb-4">
            Directly launches Android launcher packages or opens verified web targets.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredApps.map((app) => (
              <div
                key={app.id}
                className="group p-3.5 rounded-xl border border-cyan-500/20 bg-cyan-950/30 hover:border-cyan-400 hover:bg-cyan-900/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                      {app.id === 'youtube' && <Youtube className="w-4 h-4 text-red-400" />}
                      {app.id === 'whatsapp' && <MessageCircle className="w-4 h-4 text-emerald-400" />}
                      {app.id === 'chrome' && <Compass className="w-4 h-4 text-blue-400" />}
                      {app.id === 'maps' && <Compass className="w-4 h-4 text-amber-400" />}
                      {app.id === 'meet' && <Video className="w-4 h-4 text-cyan-400" />}
                      {app.id === 'camera' && <Camera className="w-4 h-4 text-purple-400" />}
                      {app.id === 'settings' && <Settings className="w-4 h-4 text-slate-400" />}
                      {app.id === 'termux' && <Terminal className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400/40 uppercase">
                      {app.category}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="font-semibold text-xs text-cyan-100 flex items-center gap-1.5">
                      <span>{app.name}</span>
                      {app.hindiName && (
                        <span className="text-[10px] text-cyan-400/60 font-mono">({app.hindiName})</span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-cyan-400/50 truncate mt-0.5" title={app.packageName}>
                      {app.packageName}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onOpenApp(app.name)}
                  className="mt-3 w-full py-1.5 px-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 hover:text-black text-cyan-300 font-mono text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>Launch</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Tactical Contacts Communicator */}
        <div className="lg:col-span-5 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-cyan-400" />
                <h3 className="font-mono text-sm font-semibold tracking-wide text-cyan-200">
                  Tactical Contacts Book
                </h3>
              </div>
              <button
                onClick={onOpenAddContact}
                className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500 hover:text-black transition-all"
                title="Add new contact"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Search input */}
            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-cyan-400/50" />
              <input
                type="text"
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                placeholder="Search contact by name or number..."
                className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl pl-8 pr-3 py-1.5 text-xs text-cyan-100 placeholder-cyan-400/40 font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Contact list */}
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-cyan-500/20 bg-cyan-950/30 hover:border-cyan-400/60 transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${contact.avatarColor} flex items-center justify-center font-bold text-xs text-white shadow-sm`}>
                      {contact.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-cyan-100">{contact.name}</div>
                      <div className="text-[10px] font-mono text-cyan-400/60">{contact.phone}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onCallContact(contact.name)}
                      className="p-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-black transition-all"
                      title={`Call ${contact.name}`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={onStartVideoCall}
                      className="p-2 rounded-lg bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-black transition-all"
                      title="Google Meet Video Call"
                    >
                      <Video className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cyan-500/20 flex items-center justify-between text-[11px] font-mono text-cyan-400/60">
            <span>Voice command: &ldquo;Call {contacts[0]?.name || 'Pepper'}&rdquo;</span>
            <span className="text-emerald-400">CALL_PHONE Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
};
