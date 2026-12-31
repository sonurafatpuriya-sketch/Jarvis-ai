import { useState, useEffect, useRef, useCallback } from 'react';
import { soundEffects } from '../utils/audioEffects';

interface VoiceConfig {
  pitch: number;
  rate: number;
  wakeWordEnabled: boolean;
  voiceGender: 'british-butler' | 'hindi' | 'default';
}

export function useJarvisVoice(onRecognizedCommand: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isBackgroundServiceActive, setIsBackgroundServiceActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0);

  const [voiceConfig, setVoiceConfig] = useState<VoiceConfig>({
    pitch: 0.75, // British calm deep tone as in Kotlin code
    rate: 0.95,
    wakeWordEnabled: true,
    voiceGender: 'british-butler',
  });

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const backgroundActiveRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const restartTimerRef = useRef<number | null>(null);
  const onRecognizedRef = useRef(onRecognizedCommand);

  useEffect(() => {
    onRecognizedRef.current = onRecognizedCommand;
  }, [onRecognizedCommand]);

  useEffect(() => {
    backgroundActiveRef.current = isBackgroundServiceActive;
  }, [isBackgroundServiceActive]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  // Initialize SpeechSynthesis & Voices
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      return;
    }

    const recognizer = new SpeechRec();
    recognizer.continuous = false;
    recognizer.interimResults = true;
    recognizer.lang = 'en-IN'; // Supports English, Indian English, and Hinglish transliteration

    recognizer.onstart = () => {
      setIsListening(true);
      if (!backgroundActiveRef.current) {
        soundEffects.playWakeChime();
      }
    };

    recognizer.onresult = (event: any) => {
      let finalTranscript = '';
      let currentInterim = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          currentInterim += event.results[i][0].transcript;
        }
      }

      setInterimText(currentInterim);

      if (finalTranscript) {
        const cleaned = finalTranscript.trim();
        setTranscript(cleaned);
        setInterimText('');
        setIsListening(false);
        soundEffects.playConfirm();

        if (backgroundActiveRef.current) {
          const lower = cleaned.toLowerCase();
          if (lower.includes('jarvis')) {
            onRecognizedRef.current(lower.replace(/jarvis/g, '').trim());
          }
        } else {
          onRecognizedRef.current(cleaned);
        }
      }
    };

    recognizer.onerror = (event: any) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        backgroundActiveRef.current = false;
        setIsBackgroundServiceActive(false);
      } else if (event.error !== 'no-speech') {
        console.warn('Speech recognition error:', event.error);
      }
      setIsListening(false);
      setInterimText('');
    };

    recognizer.onend = () => {
      setIsListening(false);
      setInterimText('');

      if (backgroundActiveRef.current && !isSpeakingRef.current) {
        if (restartTimerRef.current) {
          window.clearTimeout(restartTimerRef.current);
        }
        restartTimerRef.current = window.setTimeout(() => {
          if (backgroundActiveRef.current && !isSpeakingRef.current && recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch {
              // ignore already started
            }
          }
        }, 600);
      }
    };

    recognitionRef.current = recognizer;

    return () => {
      if (restartTimerRef.current) {
        window.clearTimeout(restartTimerRef.current);
      }
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  // Simulated visualizer fluctuations when speaking or listening
  useEffect(() => {
    let active = true;

    const updateAudioLevel = () => {
      if (!active) return;
      if (isListening) {
        setAudioLevel(0.4 + Math.random() * 0.55);
      } else if (isSpeaking) {
        setAudioLevel(0.5 + Math.random() * 0.5);
      } else {
        setAudioLevel(0.08 + Math.random() * 0.05);
      }
      animFrameRef.current = requestAnimationFrame(updateAudioLevel);
    };

    updateAudioLevel();

    return () => {
      active = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isListening, isSpeaking]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      recognitionRef.current.abort();
      recognitionRef.current.start();
    } catch (e) {
      console.warn('Recognition start exception:', e);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  const toggleBackgroundService = useCallback(() => {
    const nextState = !backgroundActiveRef.current;
    backgroundActiveRef.current = nextState;
    setIsBackgroundServiceActive(nextState);

    if (nextState) {
      soundEffects.playWakeChime();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
          recognitionRef.current.start();
        } catch {
          // ignore
        }
      }
    } else {
      soundEffects.playClick();
      if (restartTimerRef.current) {
        window.clearTimeout(restartTimerRef.current);
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
    }
    return nextState;
  }, []);

  // Text-To-Speech Output
  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      if (!synthRef.current) return;

      synthRef.current.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = voiceConfig.pitch;
      utterance.rate = voiceConfig.rate;

      // Select voice: check if text has Devanagari / Hindi
      const hasHindi = /[\u0900-\u097F]/.test(text);
      const voices = synthRef.current.getVoices();

      if (hasHindi) {
        const hindiVoice = voices.find(v => v.lang.startsWith('hi') || v.name.toLowerCase().includes('hindi'));
        if (hindiVoice) {
          utterance.voice = hindiVoice;
          utterance.lang = 'hi-IN';
        }
      } else {
        // Look for British Butler voice (en-GB, UK English Male, Daniel, George, Oliver)
        const britishMale = voices.find(
          v => (v.lang === 'en-GB' || v.lang.startsWith('en-GB')) &&
               (v.name.toLowerCase().includes('male') ||
                v.name.toLowerCase().includes('daniel') ||
                v.name.toLowerCase().includes('george') ||
                v.name.toLowerCase().includes('uk'))
        ) || voices.find(v => v.lang.startsWith('en-GB')) || voices.find(v => v.lang.startsWith('en'));

        if (britishMale) {
          utterance.voice = britishMale;
        }
      }

      utterance.onstart = () => {
        isSpeakingRef.current = true;
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        if (backgroundActiveRef.current && recognitionRef.current) {
          window.setTimeout(() => {
            if (backgroundActiveRef.current && !isSpeakingRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch {
                // ignore
              }
            }
          }, 500);
        }
        if (onEnd) onEnd();
      };

      utterance.onerror = () => {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };

      synthRef.current.speak(utterance);
    },
    [voiceConfig]
  );

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      isSpeakingRef.current = false;
      setIsSpeaking(false);
    }
  }, []);

  return {
    isListening,
    isSpeaking,
    isBackgroundServiceActive,
    transcript,
    interimText,
    audioLevel,
    speechSupported,
    voiceConfig,
    setVoiceConfig,
    startListening,
    stopListening,
    toggleBackgroundService,
    speak,
    stopSpeaking,
  };
}
