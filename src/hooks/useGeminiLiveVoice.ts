import { useState, useRef, useCallback, useEffect } from 'react';
import { soundEffects } from '../utils/audioEffects';

export function useGeminiLiveVoice() {
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isLiveConnecting, setIsLiveConnecting] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [statusMessage, setStatusMessage] = useState('Idle');

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);
  const manualCloseRef = useRef(false);
  const hasErrorRef = useRef(false);

  // Stop any currently scheduled output audio chunks (e.g. on interruption)
  const clearPlaybackQueue = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  // Play incoming 24kHz PCM audio chunks with gapless precision
  const playAudioChunk = useCallback((base64Data: string) => {
    try {
      const outputCtx = outputAudioCtxRef.current;
      if (!outputCtx || outputCtx.state === 'closed') return;

      const binaryString = atob(base64Data);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const pcm16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(pcm16.length);
      for (let i = 0; i < pcm16.length; i++) {
        float32[i] = pcm16[i] / 32768.0;
      }

      const audioBuffer = outputCtx.createBuffer(1, float32.length, 24000);
      audioBuffer.copyToChannel(float32, 0);

      const source = outputCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputCtx.destination);

      const currentTime = outputCtx.currentTime;
      if (nextStartTimeRef.current < currentTime) {
        nextStartTimeRef.current = currentTime;
      }

      activeSourcesRef.current.add(source);
      source.onended = () => {
        activeSourcesRef.current.delete(source);
      };

      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioBuffer.duration;
    } catch (e) {
      console.warn('Error playing Live audio chunk:', e);
    }
  }, []);

  // Downsample Float32 PCM to 16kHz if browser AudioContext uses a higher native sample rate
  const downsampleTo16k = (buffer: Float32Array, inputSampleRate: number): Float32Array => {
    if (inputSampleRate === 16000) return buffer;
    const ratio = inputSampleRate / 16000;
    const newLength = Math.max(1, Math.round(buffer.length / ratio));
    const result = new Float32Array(newLength);
    let offsetResult = 0;
    let offsetBuffer = 0;
    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
      let accum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
        accum += buffer[i];
        count++;
      }
      result[offsetResult] = count > 0 ? accum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return result;
  };

  const pcmToBase64 = (float32Array: Float32Array): string => {
    const pcm16 = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(pcm16.buffer);
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const cleanupResources = useCallback(() => {
    clearPlaybackQueue();

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (sourceRef.current) {
      try {
        sourceRef.current.disconnect();
      } catch {
        // ignore
      }
      sourceRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        try {
          ws.close(1000, 'Client closed session');
        } catch {
          // ignore
        }
      }
    }
    if (inputAudioCtxRef.current) {
      if (inputAudioCtxRef.current.state !== 'closed') {
        inputAudioCtxRef.current.close().catch(() => {});
      }
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      if (outputAudioCtxRef.current.state !== 'closed') {
        outputAudioCtxRef.current.close().catch(() => {});
      }
      outputAudioCtxRef.current = null;
    }
  }, [clearPlaybackQueue]);

  const stopLiveSession = useCallback(() => {
    manualCloseRef.current = true;
    cleanupResources();
    setIsLiveActive(false);
    setIsLiveConnecting(false);
    setStatusMessage('Live session ended.');
    soundEffects.playClick();
  }, [cleanupResources]);

  const connectWebSocketWithRetry = useCallback(
    (stream: MediaStream, attempt = 1) => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/live`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      let opened = false;

      ws.onopen = () => {
        opened = true;
        hasErrorRef.current = false;
        setIsLiveConnecting(false);
        setIsLiveActive(true);
        setStatusMessage('Gemini Live Voice Active & Listening');
        soundEffects.playConfirm();

        const inputCtx = inputAudioCtxRef.current;
        if (!inputCtx || inputCtx.state === 'closed') return;

        const source = inputCtx.createMediaStreamSource(stream);
        sourceRef.current = source;

        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN) {
            const rawData = e.inputBuffer.getChannelData(0);
            const resampled = downsampleTo16k(rawData, inputCtx.sampleRate);
            const base64 = pcmToBase64(resampled);
            ws.send(JSON.stringify({ audio: base64 }));
          }
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.audio) {
            playAudioChunk(msg.audio);
          }
          if (msg.interrupted) {
            clearPlaybackQueue();
          }
          if (msg.error) {
            hasErrorRef.current = true;
            setStatusMessage(`Live Error: ${msg.error}`);
          }
        } catch (e) {
          console.warn('WebSocket message parse error:', e);
        }
      };

      ws.onerror = () => {
        // Avoid logging raw DOM Event (`{"isTrusted":true}`); handle gracefully via retry or status message
        if (!opened && attempt < 2 && !manualCloseRef.current) {
          return;
        }
        hasErrorRef.current = true;
        setStatusMessage('Live WebSocket connection error. Please retry.');
        setIsLiveConnecting(false);
      };

      ws.onclose = (event) => {
        if (manualCloseRef.current) return;

        // Retry once automatically if initial handshake failed due to cold start / transient proxy error
        if (!opened && attempt < 2) {
          setStatusMessage('Reconnecting to Gemini Live...');
          window.setTimeout(() => {
            if (!manualCloseRef.current && mediaStreamRef.current) {
              connectWebSocketWithRetry(mediaStreamRef.current, attempt + 1);
            }
          }, 500);
          return;
        }

        cleanupResources();
        setIsLiveActive(false);
        setIsLiveConnecting(false);

        if (!hasErrorRef.current && event.code !== 1000) {
          setStatusMessage('Live connection closed unexpectedly. Please retry.');
        } else if (!hasErrorRef.current) {
          setStatusMessage('Live session ended.');
        }
      };
    },
    [cleanupResources, clearPlaybackQueue, playAudioChunk]
  );

  const startLiveSession = useCallback(async () => {
    if (isLiveActive || isLiveConnecting) return;
    manualCloseRef.current = false;
    hasErrorRef.current = false;
    setIsLiveConnecting(true);
    setStatusMessage('Connecting to Gemini Live (gemini-3.8-live)...');
    soundEffects.playWakeChime();

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone API is unavailable in this browser context.');
      }

      // 1. Request microphone permission explicitly with friendly error handling
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: { ideal: 16000 },
            echoCancellation: true,
            noiseSuppression: true,
          },
        });
      } catch (micErr: any) {
        console.warn('Microphone permission or hardware access denied:', micErr);
        throw new Error(
          'Microphone permission denied. Please allow microphone access in your browser settings to use Gemini Live voice.'
        );
      }
      mediaStreamRef.current = stream;

      // 2. Setup AudioContexts (Input 16kHz, Output 24kHz)
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      inputAudioCtxRef.current = new AudioCtx({ sampleRate: 16000 });
      outputAudioCtxRef.current = new AudioCtx({ sampleRate: 24000 });

      if (inputAudioCtxRef.current.state === 'suspended') {
        await inputAudioCtxRef.current.resume();
      }
      if (outputAudioCtxRef.current.state === 'suspended') {
        await outputAudioCtxRef.current.resume();
      }

      // 3. Connect WebSocket with retry protection
      connectWebSocketWithRetry(stream, 1);
    } catch (err: any) {
      console.warn('Failed to start Live session:', err?.message || err);
      setStatusMessage(err?.message || 'Microphone or Live connection failed.');
      setIsLiveConnecting(false);
      setIsLiveActive(false);
      cleanupResources();
    }
  }, [isLiveActive, isLiveConnecting, cleanupResources, connectWebSocketWithRetry]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      manualCloseRef.current = true;
      cleanupResources();
    };
  }, [cleanupResources]);

  return {
    isLiveActive,
    isLiveConnecting,
    liveTranscript,
    statusMessage,
    startLiveSession,
    stopLiveSession,
  };
}
