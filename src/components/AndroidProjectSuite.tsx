import React, { useState } from 'react';
import { 
  FileCode, 
  Copy, 
  Check, 
  Download, 
  FolderTree, 
  Sparkles,
  Layers,
  ShieldAlert
} from 'lucide-react';
import { ANDROID_FILES, KotlinFile } from '../utils/androidCode';

export const AndroidProjectSuite: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<KotlinFile>(ANDROID_FILES[0]);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const handleCopy = (content: string, name: string) => {
    navigator.clipboard.writeText(content);
    setCopiedFile(name);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const handleDownloadCurrentFile = () => {
    const blob = new Blob([selectedFile.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    // Generate combined bundle or iterate download
    ANDROID_FILES.forEach((f, idx) => {
      setTimeout(() => {
        const blob = new Blob([f.content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = f.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, idx * 250);
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold font-mono tracking-wide text-cyan-200">
              Native Android Studio Project (JARVIS AI 2.0 &bull; Kotlin Foreground Service)
            </h2>
          </div>
          <p className="text-xs text-cyan-400/70 font-mono mt-1 max-w-2xl">
            Complete Android Studio production code for <code className="text-amber-300">com.sonu.jarvis.BackgroundVoiceService</code> &amp; core engine. Features <code className="text-amber-300">FOREGROUND_SERVICE_TYPE_MICROPHONE</code>, hardware flashlight torch, contacts dialer, battery stats, and British &amp; Hindi TTS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadAll}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500 text-black font-mono text-xs font-semibold hover:bg-cyan-400 transition-all shadow-[0_0_12px_rgba(6,182,212,0.4)]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export All Kotlin Files</span>
          </button>
        </div>
      </div>

      {/* Main File Explorer & Code Viewer */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left: File Tree */}
        <div className="md:col-span-4 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-4 space-y-2">
          <div className="flex items-center gap-2 pb-2.5 mb-2 border-b border-cyan-500/20 text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
            <FolderTree className="w-4 h-4" />
            <span>Project Explorer</span>
          </div>

          <div className="space-y-1.5">
            {ANDROID_FILES.map((file) => {
              const isSelected = selectedFile.name === file.name;
              return (
                <button
                  key={file.name}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs font-mono transition-all flex flex-col gap-1 ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                      : 'bg-cyan-950/30 border-cyan-500/20 text-cyan-300/70 hover:border-cyan-500/50 hover:text-cyan-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-cyan-200 flex items-center gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                      {file.name}
                    </span>
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />}
                  </div>
                  <span className="text-[10px] text-cyan-400/50 truncate font-sans">
                    {file.description}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-cyan-500/20 text-[11px] font-mono text-cyan-400/60 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span>Requires RECORD_AUDIO, FOREGROUND_SERVICE_MICROPHONE, POST_NOTIFICATIONS</span>
          </div>
        </div>

        {/* Right: Code Viewer */}
        <div className="md:col-span-8 rounded-2xl border border-cyan-500/30 bg-[#050e1c] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-cyan-500/20 flex-wrap gap-2">
              <div>
                <span className="font-mono text-xs text-cyan-300 font-bold block">
                  {selectedFile.path}
                </span>
                <span className="text-[10px] text-cyan-400/60 font-mono">
                  {selectedFile.description}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(selectedFile.content, selectedFile.name)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500 hover:text-black font-mono text-xs transition-all"
                >
                  {copiedFile === selectedFile.name ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedFile === selectedFile.name ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={handleDownloadCurrentFile}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/50 font-mono text-xs transition-all"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            {/* Code Content */}
            <pre className="p-4 rounded-xl bg-black/70 border border-cyan-500/20 text-cyan-100 font-mono text-xs overflow-x-auto max-h-[500px] leading-relaxed">
              {selectedFile.content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
