import React, { useState } from 'react';
import { Send, Volume2, Bot, User, Trash2, Sparkles, CheckCircle2, CornerDownRight } from 'lucide-react';
import { JarvisMessage } from '../types/jarvis';

interface VoiceChatFeedProps {
  messages: JarvisMessage[];
  onSendMessage: (text: string) => void;
  onReplayVoice: (text: string) => void;
  onClearHistory: () => void;
  isProcessing: boolean;
}

export const VoiceChatFeed: React.FC<VoiceChatFeedProps> = ({
  messages,
  onSendMessage,
  onReplayVoice,
  onClearHistory,
  isProcessing,
}) => {
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && !isProcessing) {
      onSendMessage(inputText.trim());
      setInputText('');
    }
  };

  const samplePrompts = [
    'Jarvis, battery kitni hai?',
    'Torch chalu karo',
    'Open YouTube',
    'Call Pepper Potts',
    'Start video call',
    'Who is Iron Man?',
  ];

  return (
    <div className="flex flex-col h-[440px] rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md overflow-hidden shadow-xl">
      {/* Top Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-cyan-500/20 bg-cyan-950/40">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider font-mono text-cyan-200">
            Tactical Neural Feed
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-mono">
            {messages.length} logs
          </span>
        </div>
        {messages.length > 0 && (
          <button
            onClick={onClearHistory}
            className="text-[11px] font-mono text-cyan-400/60 hover:text-cyan-300 flex items-center gap-1 transition-colors"
            title="Clear logs"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-cyan-400/60">
            <Sparkles className="w-8 h-8 text-cyan-400/40 mb-2 animate-pulse" />
            <p className="text-xs font-mono uppercase tracking-widest text-cyan-300">
              JARVIS CORE STANDBY
            </p>
            <p className="text-xs text-cyan-400/60 max-w-xs mt-1">
              Speak aloud using the Arc Reactor or type your command below. Both English and Hinglish are natively supported.
            </p>

            {/* Quick Prompts */}
            <div className="mt-4 flex flex-wrap justify-center gap-1.5 max-w-sm">
              {samplePrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(p)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-900/60 transition-all font-mono"
                >
                  &ldquo;{p}&rdquo;
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center flex-shrink-0 text-cyan-300">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-xs ${
                    isUser
                      ? 'bg-cyan-950/80 border border-cyan-500/50 text-cyan-100 rounded-br-xs'
                      : 'bg-[#091e36]/90 border border-cyan-500/30 text-cyan-100 rounded-bl-xs shadow-md'
                  }`}
                >
                  {/* Action Badge if executed */}
                  {!isUser && msg.actionType && msg.actionType !== 'NONE' && (
                    <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-mono text-cyan-300 bg-cyan-900/50 px-2 py-0.5 rounded border border-cyan-500/40 w-fit">
                      <CheckCircle2 className="w-3 h-3 text-cyan-400" />
                      <span>COMMAND: {msg.actionType}</span>
                      {msg.targetParam && <span className="text-amber-300">({msg.targetParam})</span>}
                    </div>
                  )}

                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                  {/* Footer with timestamp and replay */}
                  <div className="mt-1.5 flex items-center justify-between gap-3 text-[10px] text-cyan-400/50 font-mono">
                    <span>{msg.timestamp}</span>
                    {!isUser && (
                      <button
                        onClick={() => onReplayVoice(msg.text)}
                        className="flex items-center gap-1 text-cyan-300 hover:text-cyan-100 transition-colors"
                        title="Replay spoken voice"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Voice</span>
                      </button>
                    )}
                  </div>
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-full bg-cyan-400/30 border border-cyan-300 flex items-center justify-center flex-shrink-0 text-cyan-100">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Input bar */}
      <form onSubmit={handleSubmit} className="p-2.5 border-t border-cyan-500/30 bg-[#050e1c] flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter command or Hindi/Hinglish query (e.g. 'battery status', 'torch on')..."
          disabled={isProcessing}
          className="flex-1 bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3.5 py-2 text-xs text-cyan-100 placeholder-cyan-400/40 focus:outline-none focus:border-cyan-400 transition-colors font-mono"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isProcessing}
          className="p-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-semibold"
          title="Send command"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
