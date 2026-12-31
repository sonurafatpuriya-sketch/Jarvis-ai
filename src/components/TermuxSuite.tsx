import React, { useState, useRef, useEffect } from 'react';
import { 
  Terminal, 
  Copy, 
  Check, 
  Download, 
  Play, 
  ShieldCheck, 
  HelpCircle, 
  ExternalLink,
  Code2,
  Cpu,
  Sparkles
} from 'lucide-react';
import { TERMUX_PYTHON_SCRIPT, TERMUX_SETUP_SH } from '../utils/termuxCode';
import { DeviceTelemetry } from '../types/jarvis';

interface TermuxSuiteProps {
  telemetry: DeviceTelemetry;
  onSpeak: (text: string) => void;
  onToggleTorch: () => void;
}

export const TermuxSuite: React.FC<TermuxSuiteProps> = ({
  telemetry,
  onSpeak,
  onToggleTorch,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'terminal' | 'script' | 'setup'>('terminal');
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedSetup, setCopiedSetup] = useState(false);

  // Interactive Terminal State
  const [termOutput, setTermOutput] = useState<string[]>([
    'Welcome to Termux Android Terminal Simulator (v0.118)',
    'Type "help" for a list of commands or "python jarvis_phone.py" to run Jarvis.',
    '~ $'
  ]);
  const [termInput, setTermInput] = useState('');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const handleCopyScript = () => {
    navigator.clipboard.writeText(TERMUX_PYTHON_SCRIPT);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const handleCopySetup = () => {
    navigator.clipboard.writeText(TERMUX_SETUP_SH);
    setCopiedSetup(true);
    setTimeout(() => setCopiedSetup(false), 2000);
  };

  const handleDownloadScript = () => {
    const blob = new Blob([TERMUX_PYTHON_SCRIPT], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jarvis_phone.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = termInput.trim();
    if (!cmd) return;

    const newLogs = [...termOutput, `~ $ ${cmd}`];

    if (cmd === 'clear') {
      setTermOutput(['~ $']);
      setTermInput('');
      return;
    } else if (cmd === 'help') {
      newLogs.push(
        'Available commands:',
        '  python jarvis_phone.py       Launch J.A.R.V.I.S. phone voice assistant',
        '  termux-battery-status        Get JSON power status',
        '  termux-torch on / off        Control phone camera flashlight',
        '  termux-tts-speak <text>      Speak text aloud via Android TTS',
        '  termux-contact-list          Query Android contacts',
        '  pkg update && pkg install... Check dependencies',
        '  clear                        Clear terminal screen'
      );
    } else if (cmd === 'termux-battery-status') {
      newLogs.push(
        JSON.stringify({
          percentage: telemetry.batteryLevel,
          status: telemetry.isCharging ? 'CHARGING' : 'DISCHARGING',
          health: 'GOOD',
          temperature: 31.4,
          plugged: telemetry.isCharging ? 'AC' : 'UNPLUGGED'
        }, null, 2)
      );
    } else if (cmd === 'termux-torch on') {
      onToggleTorch();
      newLogs.push('[✓] Torch status: ON');
    } else if (cmd === 'termux-torch off') {
      onToggleTorch();
      newLogs.push('[✓] Torch status: OFF');
    } else if (cmd.startsWith('termux-tts-speak')) {
      const text = cmd.replace('termux-tts-speak', '').replace(/"/g, '').trim() || 'Jarvis vocal test, sir.';
      onSpeak(text);
      newLogs.push(`[Audio Synthesizer]: Spoken -> "${text}"`);
    } else if (cmd === 'termux-contact-list') {
      newLogs.push(
        JSON.stringify([
          { name: 'Pepper Potts', number: '+12125550142' },
          { name: 'Col. James Rhodes', number: '+12025550188' },
          { name: 'Bruce Banner', number: '+13125550199' },
          { name: 'Rahul Sharma', number: '+919876543210' }
        ], null, 2)
      );
    } else if (cmd === 'python jarvis_phone.py') {
      newLogs.push(
        '==================================================',
        '  J.A.R.V.I.S. Mobile Intelligence Terminal',
        '  Platform: Android Termux + Termux:API',
        '==================================================',
        '[Audio]: Jarvis online and listening, sir.',
        '[*] Listening for "Jarvis" voice command (Say "Jarvis battery kitni hai")...'
      );
      onSpeak('Jarvis online and listening, sir.');
    } else {
      newLogs.push(`bash: ${cmd}: command not found. Type "help" for supported commands.`);
    }

    setTermOutput(newLogs);
    setTermInput('');
  };

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [termOutput]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold font-mono tracking-wide text-cyan-200">
              Termux + Termux:API Phone Suite (Zero Pip Installs)
            </h2>
          </div>
          <p className="text-xs text-cyan-400/70 font-mono mt-1 max-w-2xl">
            Runs standalone in Android Termux using only Python built-in standard libraries (<code className="text-amber-300">urllib</code>, <code className="text-amber-300">json</code>, <code className="text-amber-300">subprocess</code>). Controls battery, torch, contacts, calls, and voice without pip setup!
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleDownloadScript}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500 text-black font-mono text-xs font-semibold hover:bg-cyan-400 transition-all shadow-[0_0_12px_rgba(6,182,212,0.4)]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download jarvis_phone.py</span>
          </button>
          <button
            onClick={handleCopyScript}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-cyan-500/40 bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 font-mono text-xs font-medium transition-all"
          >
            {copiedScript ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedScript ? 'Copied Script' : 'Copy Script'}</span>
          </button>
        </div>
      </div>

      {/* Sub tabs */}
      <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-2">
        <button
          onClick={() => setActiveSubTab('terminal')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
            activeSubTab === 'terminal'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-bold'
              : 'text-cyan-400/60 hover:text-cyan-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Interactive Termux Terminal</span>
        </button>
        <button
          onClick={() => setActiveSubTab('setup')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
            activeSubTab === 'setup'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
              : 'text-cyan-400/60 hover:text-cyan-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Setup Guide & Permissions</span>
        </button>
        <button
          onClick={() => setActiveSubTab('script')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
            activeSubTab === 'script'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
              : 'text-cyan-400/60 hover:text-cyan-200'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Python Source Code</span>
        </button>
      </div>

      {/* Content 1: Interactive Terminal */}
      {activeSubTab === 'terminal' && (
        <div className="rounded-2xl border border-emerald-500/40 bg-[#040d10] p-4 shadow-2xl font-mono text-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-500/30 text-emerald-400/80">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span>TERMUX_SESSION: root@localhost (~/)</span>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="text-emerald-400/60">Tip: Try</span>
              <button
                onClick={() => { setTermInput('python jarvis_phone.py'); }}
                className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900"
              >
                python jarvis_phone.py
              </button>
              <button
                onClick={() => { setTermInput('termux-battery-status'); }}
                className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900"
              >
                termux-battery-status
              </button>
            </div>
          </div>

          {/* Terminal log output */}
          <div className="h-[320px] overflow-y-auto space-y-1 text-emerald-300 pr-2">
            {termOutput.map((line, idx) => (
              <div key={idx} className="whitespace-pre-wrap leading-relaxed">
                {line}
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          {/* Terminal Input Line */}
          <form onSubmit={handleTerminalSubmit} className="mt-3 pt-3 border-t border-emerald-500/30 flex items-center gap-2">
            <span className="text-emerald-400 font-bold">~ $</span>
            <input
              type="text"
              value={termInput}
              onChange={(e) => setTermInput(e.target.value)}
              placeholder="type 'python jarvis_phone.py' or 'help'..."
              className="flex-1 bg-transparent text-emerald-200 focus:outline-none font-mono text-xs placeholder-emerald-700"
              autoFocus
            />
            <button
              type="submit"
              className="px-3 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500 hover:text-black font-semibold text-xs transition-all"
            >
              Enter
            </button>
          </form>
        </div>
      )}

      {/* Content 2: Setup Guide & Permissions */}
      {activeSubTab === 'setup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5 space-y-4">
            <h3 className="font-mono text-sm font-bold text-cyan-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Step-by-Step Android Setup (Takes 2 Mins)
            </h3>

            <ol className="space-y-3 font-mono text-xs text-cyan-300/80">
              <li className="p-2.5 rounded-xl border border-cyan-500/20 bg-cyan-950/40">
                <span className="text-cyan-400 font-bold block mb-1">1. Install Termux & Termux:API</span>
                Download both from <a href="https://f-droid.org" target="_blank" rel="noreferrer" className="text-cyan-300 underline">F-Droid</a> or GitHub releases (they MUST be signed with the same developer key).
              </li>
              <li className="p-2.5 rounded-xl border border-cyan-500/20 bg-cyan-950/40">
                <span className="text-cyan-400 font-bold block mb-1">2. Install Python & API Bridge</span>
                In Termux terminal, run:
                <div className="mt-1 flex items-center justify-between p-2 rounded bg-black/50 border border-cyan-500/40 text-emerald-400">
                  <code>pkg update -y && pkg install -y python termux-api</code>
                  <button
                    onClick={() => navigator.clipboard.writeText('pkg update -y && pkg install -y python termux-api')}
                    className="text-[10px] text-cyan-300 hover:text-white"
                  >
                    Copy
                  </button>
                </div>
              </li>
              <li className="p-2.5 rounded-xl border border-cyan-500/20 bg-cyan-950/40">
                <span className="text-cyan-400 font-bold block mb-1">3. Grant Android Permissions</span>
                Go to: Android Settings &gt; Apps &gt; Termux:API &gt; Permissions.
                Turn ON: <b>Microphone, Contacts, Phone, Camera</b> (for flashlight).
              </li>
              <li className="p-2.5 rounded-xl border border-cyan-500/20 bg-cyan-950/40">
                <span className="text-cyan-400 font-bold block mb-1">4. Set API Key & Run</span>
                <div className="mt-1 p-2 rounded bg-black/50 border border-cyan-500/40 text-emerald-400">
                  <code>echo 'export GEMINI_API_KEY="key"' &gt;&gt; ~/.bashrc && source ~/.bashrc</code>
                </div>
                Launch with:
                <div className="mt-1 p-2 rounded bg-black/50 border border-cyan-500/40 text-emerald-400">
                  <code>python jarvis_phone.py</code>
                </div>
              </li>
            </ol>
          </div>

          {/* Quick Bash Installer */}
          <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-mono text-sm font-bold text-cyan-200 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-amber-400" />
                  1-Click Automated setup.sh
                </h3>
                <button
                  onClick={handleCopySetup}
                  className="text-xs font-mono text-cyan-300 hover:text-white flex items-center gap-1"
                >
                  {copiedSetup ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedSetup ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-xs text-cyan-400/60 font-mono mb-3">
                Paste this single script in Termux to automatically create <code className="text-amber-300">jarvis_phone.py</code>, set permissions, and setup environment:
              </p>
              <pre className="p-3 rounded-xl bg-black/60 border border-cyan-500/30 text-emerald-300 font-mono text-[11px] overflow-x-auto max-h-[220px]">
                {TERMUX_SETUP_SH}
              </pre>
            </div>

            <div className="mt-4 pt-3 border-t border-cyan-500/20 text-xs font-mono text-cyan-400/70">
              Zero pip dependencies needed &bull; Uses pure Android Termux:API native sockets.
            </div>
          </div>
        </div>
      )}

      {/* Content 3: Python Source Code Viewer */}
      {activeSubTab === 'script' && (
        <div className="rounded-2xl border border-cyan-500/30 bg-[#050e1c] p-4">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-cyan-500/20">
            <span className="font-mono text-xs text-cyan-300 font-semibold">
              ~/jarvis_phone.py (Pure Python 3 Standard Library)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyScript}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500 hover:text-black font-mono text-xs font-medium transition-all"
              >
                {copiedScript ? 'Copied to Clipboard!' : 'Copy Entire Code'}
              </button>
            </div>
          </div>
          <pre className="p-4 rounded-xl bg-black/70 border border-cyan-500/20 text-cyan-100 font-mono text-xs overflow-x-auto max-h-[460px] leading-relaxed">
            {TERMUX_PYTHON_SCRIPT}
          </pre>
        </div>
      )}
    </div>
  );
};
