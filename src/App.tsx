import React, { useState, useEffect, useCallback } from 'react';
import { HeaderNav } from './components/HeaderNav';
import { ArcReactorVisualizer } from './components/ArcReactorVisualizer';
import { VoiceChatFeed } from './components/VoiceChatFeed';
import { QuickActionPills } from './components/QuickActionPills';
import { HudDashboard } from './components/HudDashboard';
import { TermuxSuite } from './components/TermuxSuite';
import { AndroidProjectSuite } from './components/AndroidProjectSuite';
import { ScreenTorchOverlay } from './components/ScreenTorchOverlay';
import { ContactsModal } from './components/ContactsModal';
import { SettingsModal } from './components/SettingsModal';
import { GeminiLiveWidget } from './components/GeminiLiveWidget';
import { JarvisMemorySuite } from './components/JarvisMemorySuite';
import { useDeviceActions } from './hooks/useDeviceActions';
import { useJarvisVoice } from './hooks/useJarvisVoice';
import { useGeminiLiveVoice } from './hooks/useGeminiLiveVoice';
import { useJarvisMemoryStore } from './hooks/useJarvisMemoryStore';
import { JarvisMessage, CommandType } from './types/jarvis';
import { soundEffects } from './utils/audioEffects';

export default function App() {
  const [activeTab, setActiveTab] = useState<'hud' | 'tools' | 'termux' | 'android' | 'memory'>('hud');
  const [messages, setMessages] = useState<JarvisMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isContactsModalOpen, setIsContactsModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Device actions & hardware hook
  const {
    telemetry,
    contacts,
    laptopConfig,
    setLaptopConfig,
    setTorch,
    openApp,
    callContact,
    startVideoCall,
    captureLaptopScreenshot,
    addContact,
    deleteContact,
  } = useDeviceActions();

  // SQLite / JSON Memory & Quick Tasks hook
  const {
    memories,
    projects,
    features,
    quickTasks,
    remember,
    searchMemory,
    addProject,
    addFeature,
    addQuickTask,
    updateQuickTaskStatus,
    deleteQuickTask,
  } = useJarvisMemoryStore();

  // Voice synthesis & recognition hook (fallback browser STT/TTS + JARVIS AI 2.0 Background Listener)
  const {
    isListening,
    isSpeaking,
    isBackgroundServiceActive,
    interimText,
    audioLevel,
    voiceConfig,
    setVoiceConfig,
    startListening,
    stopListening,
    toggleBackgroundService,
    speak,
    stopSpeaking,
  } = useJarvisVoice((spokenText) => {
    handleProcessUserCommand(spokenText);
  });

  // Gemini Live Voice hook (gemini-3.8-live real-time bidirectional WebSocket API)
  const {
    isLiveActive,
    isLiveConnecting,
    statusMessage,
    startLiveSession,
    stopLiveSession,
  } = useGeminiLiveVoice();

  // Local Intent Rule Parser (Fast client-side parity with JarvisEngine.kt)
  const parseLocalIntent = (text: string): { type: CommandType; target?: string } => {
    const cmd = text.toLowerCase().trim();
    if (
      cmd.includes('flashlight on') ||
      cmd.includes('torch on') ||
      cmd.includes('torch chalu') ||
      cmd.includes('batti jalao') ||
      cmd.includes('टॉर्च चालू')
    ) {
      return { type: 'FLASHLIGHT_ON' };
    }
    if (
      cmd.includes('flashlight off') ||
      cmd.includes('torch off') ||
      cmd.includes('torch band') ||
      cmd.includes('batti bujhao') ||
      cmd.includes('टॉर्च बंद')
    ) {
      return { type: 'FLASHLIGHT_OFF' };
    }
    if (
      cmd.includes('battery') ||
      cmd.includes('बैटरी') ||
      cmd.includes('charge') ||
      cmd.includes('kitni hai')
    ) {
      return { type: 'BATTERY_STATUS' };
    }
    if (cmd.includes('screenshot') || cmd.includes('स्क्रीनशॉट') || cmd.includes('screen capture')) {
      return { type: 'LAPTOP_SCREENSHOT' };
    }
    if (cmd.includes('open') || cmd.includes('खोलो') || cmd.includes('kholo')) {
      const appName = cmd.replace(/(open|the|app|please|खोलो|खोल|दो|ऐप|एप|kholo)/g, '').trim();
      return { type: 'OPEN_APP', target: appName || 'youtube' };
    }
    if (cmd.includes('call') || cmd.includes('कॉल') || cmd.includes('dial') || cmd.includes('phone')) {
      const target = cmd.replace(/(call|कॉल|karo|kar|do|ko|to|please|करो|कर|को|dial|phone)/g, '').trim();
      return { type: 'CALL', target: target || 'Pepper Potts' };
    }
    if (cmd.includes('video call') || cmd.includes('meet') || cmd.includes('वीडियो कॉल')) {
      return { type: 'VIDEO_CALL' };
    }
    return { type: 'NONE' };
  };

  // Main command processing pipeline
  const handleProcessUserCommand = useCallback(
    async (text: string) => {
      const cleanPrompt = text.replace(/^jarvis\s*,?/i, '').trim();
      if (!cleanPrompt) {
        speak('Yes, sir? How may I assist you today?');
        return;
      }

      // Add user message to history
      const userMsg: JarvisMessage = {
        id: Date.now().toString(),
        sender: 'user',
        text: cleanPrompt,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsProcessing(true);

      // Check local immediate hardware action
      const localIntent = parseLocalIntent(cleanPrompt);

      try {
        // Query Gemini 3.8 Flash backend via Express proxy
        const res = await fetch('/api/jarvis/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: cleanPrompt,
            clientTelemetry: {
              batteryLevel: telemetry.batteryLevel,
              isCharging: telemetry.isCharging,
              isTorchOn: telemetry.isTorchOn,
            },
          }),
        });

        const data = await res.json();
        const actionType: CommandType =
          localIntent.type !== 'NONE' ? localIntent.type : data.actionType || 'NONE';
        const targetParam: string = localIntent.target || data.targetParam || '';

        // Execute device hardware action
        let actionResponseText = data.reply || 'Right away, sir.';

        if (actionType === 'FLASHLIGHT_ON') {
          const result = await setTorch(true);
          actionResponseText = result.message;
        } else if (actionType === 'FLASHLIGHT_OFF') {
          const result = await setTorch(false);
          actionResponseText = result.message;
        } else if (actionType === 'BATTERY_STATUS') {
          soundEffects.playBatteryChime();
          actionResponseText = telemetry.isCharging
            ? `Battery ${telemetry.batteryLevel} percent hai aur charge ho rahi hai, sir.`
            : `Battery ${telemetry.batteryLevel} percent hai, sir. All power conduits nominal.`;
        } else if (actionType === 'OPEN_APP') {
          const result = openApp(targetParam || 'youtube');
          actionResponseText = result.message;
        } else if (actionType === 'CALL') {
          const result = callContact(targetParam || 'Pepper Potts');
          actionResponseText = result.message;
        } else if (actionType === 'VIDEO_CALL') {
          const result = startVideoCall();
          actionResponseText = result.message;
        } else if (actionType === 'LAPTOP_SCREENSHOT') {
          const result = await captureLaptopScreenshot();
          actionResponseText = result.message || 'Laptop screenshot captured successfully, sir.';
        }

        // Add Jarvis response to history
        const botMsg: JarvisMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'jarvis',
          text: actionResponseText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionType: actionType !== 'NONE' ? actionType : undefined,
          targetParam: targetParam || undefined,
          thoughtNote: data.thoughtNote,
        };

        setMessages((prev) => [...prev, botMsg]);

        // Synthesize spoken audio aloud
        speak(actionResponseText);
      } catch (err: any) {
        console.error('Command processing failed:', err);
        const fallbackText = "I'm having a brief telemetry synchronization issue, sir. All core diagnostics remain intact.";
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'jarvis',
            text: fallbackText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isError: true,
          },
        ]);
        speak(fallbackText);
      } finally {
        setIsProcessing(false);
      }
    },
    [
      telemetry,
      setTorch,
      openApp,
      callContact,
      startVideoCall,
      captureLaptopScreenshot,
      speak,
    ]
  );

  // Toggle Torch button
  const handleToggleTorch = () => {
    setTorch(!telemetry.isTorchOn);
  };

  return (
    <div className="min-h-screen bg-[#050b14] text-cyan-50 hud-grid-bg relative selection:bg-cyan-500 selection:text-black">
      {/* Top Tactical HUD Navigation Bar */}
      <HeaderNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        telemetry={telemetry}
        onToggleTorch={handleToggleTorch}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        isSpeaking={isSpeaking}
        onStopSpeaking={stopSpeaking}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* VIEW 1: HUD Core Voice Assistant */}
        {activeTab === 'hud' && (
          <div className="space-y-6 animate-fade-in">
            {/* Gemini Live API Real-Time Voice Widget */}
            <GeminiLiveWidget
              isLiveActive={isLiveActive}
              isLiveConnecting={isLiveConnecting}
              statusMessage={statusMessage}
              onStartLive={startLiveSession}
              onStopLive={stopLiveSession}
            />

            {/* Quick Action Pills Strip */}
            <QuickActionPills
              telemetry={telemetry}
              onCommand={handleProcessUserCommand}
              onToggleTorch={handleToggleTorch}
              onOpenContacts={() => setIsContactsModalOpen(true)}
              onTriggerScreenshot={captureLaptopScreenshot}
            />

            {/* Split Grid: Central Arc Reactor + Chat Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left Column: Arc Reactor Core */}
              <div className="lg:col-span-5 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-6 flex flex-col items-center justify-center min-h-[440px] shadow-2xl relative overflow-hidden">
                <div className="absolute top-3 left-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300/70">
                    MK-85 NEURAL CORE
                  </span>
                </div>

                <div className="absolute top-3 right-4 text-[10px] font-mono text-cyan-400/60">
                  FREQ: 44.1 kHz &bull; PCM
                </div>

                <ArcReactorVisualizer
                  isListening={isListening || isLiveActive}
                  isSpeaking={isSpeaking || isLiveActive}
                  isProcessing={isProcessing}
                  audioLevel={audioLevel}
                  interimText={interimText}
                  onToggleMic={() => {
                    if (isLiveActive) {
                      stopLiveSession();
                    } else if (isListening) {
                      stopListening();
                    } else {
                      startListening();
                    }
                  }}
                />
              </div>

              {/* Right Column: Conversational Neural Chat Feed */}
              <div className="lg:col-span-7">
                <VoiceChatFeed
                  messages={messages}
                  onSendMessage={handleProcessUserCommand}
                  onReplayVoice={(text) => speak(text)}
                  onClearHistory={() => setMessages([])}
                  isProcessing={isProcessing}
                />
              </div>
            </div>

            {/* Bottom Status Ticker + JARVIS AI 2.0 Background Voice Service Toggle */}
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-cyan-400/70">
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">&bull; SYSTEM NOMINAL</span>
                <span>Termux:API Socket Ready</span>
                <span className="hidden sm:inline">
                  &bull; {isBackgroundServiceActive ? 'JARVIS AI 2.0: Sir, I am listening in background.' : 'Microphone Standby'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-cyan-300">
                <button
                  onClick={() => {
                    const active = toggleBackgroundService();
                    if (active) {
                      speak('Sir, I am listening in background.');
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-semibold transition-all ${
                    isBackgroundServiceActive
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                      : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300 hover:border-cyan-400'
                  }`}
                >
                  {isBackgroundServiceActive ? 'BG SERVICE: ON (JARVIS AI 2.0)' : 'ENABLE BG VOICE SERVICE'}
                </button>
                <span className="hidden md:inline">Model: Gemini 3.8 Live</span>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: Memory & Quick Tasks Suite */}
        {activeTab === 'memory' && (
          <div className="animate-fade-in">
            <JarvisMemorySuite
              memories={memories}
              projects={projects}
              features={features}
              quickTasks={quickTasks}
              onRemember={remember}
              onSearch={searchMemory}
              onAddProject={addProject}
              onAddFeature={addFeature}
              onAddQuickTask={addQuickTask}
              onUpdateTaskStatus={updateQuickTaskStatus}
              onDeleteTask={deleteQuickTask}
            />
          </div>
        )}

        {/* VIEW 3: Device Controls & Hardware Diagnostics */}
        {activeTab === 'tools' && (
          <div className="animate-fade-in">
            <HudDashboard
              telemetry={telemetry}
              contacts={contacts}
              laptopConfig={laptopConfig}
              onToggleTorch={handleToggleTorch}
              onOpenApp={(appName) => openApp(appName)}
              onCallContact={(contactName) => callContact(contactName)}
              onStartVideoCall={startVideoCall}
              onTriggerScreenshot={captureLaptopScreenshot}
              onOpenAddContact={() => setIsContactsModalOpen(true)}
            />
          </div>
        )}

        {/* VIEW 4: Termux Suite (Zero-pip script, installer, and interactive shell) */}
        {activeTab === 'termux' && (
          <div className="animate-fade-in">
            <TermuxSuite
              telemetry={telemetry}
              onSpeak={(text) => speak(text)}
              onToggleTorch={handleToggleTorch}
            />
          </div>
        )}

        {/* VIEW 5: Native Android Studio Code Project */}
        {activeTab === 'android' && (
          <div className="animate-fade-in">
            <AndroidProjectSuite />
          </div>
        )}
      </main>

      {/* Screen Torch Overlay (Max-luminance spotlight when flashlight engaged) */}
      <ScreenTorchOverlay
        isActive={telemetry.isScreenTorchActive}
        onClose={() => setTorch(false)}
      />

      {/* Add Contact Modal */}
      <ContactsModal
        isOpen={isContactsModalOpen}
        onClose={() => setIsContactsModalOpen(false)}
        onAddContact={addContact}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        voiceConfig={voiceConfig}
        setVoiceConfig={setVoiceConfig}
        laptopConfig={laptopConfig}
        setLaptopConfig={setLaptopConfig}
        onTestVoice={(text) => speak(text)}
      />
    </div>
  );
}
