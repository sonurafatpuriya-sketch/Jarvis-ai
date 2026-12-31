import { useState, useEffect, useRef, useCallback } from 'react';
import { DeviceTelemetry, ContactItem, MobileAppItem, LaptopConfig } from '../types/jarvis';
import { soundEffects } from '../utils/audioEffects';

const DEFAULT_CONTACTS: ContactItem[] = [
  { id: '1', name: 'Pepper Potts', phone: '+1-212-555-0142', avatarColor: 'from-amber-500 to-orange-600', relation: 'CEO Stark Industries' },
  { id: '2', name: 'Col. James Rhodes', phone: '+1-202-555-0188', avatarColor: 'from-zinc-500 to-slate-700', relation: 'War Machine / Pentagon' },
  { id: '3', name: 'Bruce Banner', phone: '+1-312-555-0199', avatarColor: 'from-emerald-500 to-teal-700', relation: 'Gamma Labs' },
  { id: '4', name: 'Happy Hogan', phone: '+1-718-555-0133', avatarColor: 'from-blue-600 to-indigo-800', relation: 'Security Chief' },
  { id: '5', name: 'Rahul Sharma', phone: '+91-98765-43210', avatarColor: 'from-cyan-500 to-blue-600', relation: 'Field Engineer' },
];

export const MOBILE_APPS: MobileAppItem[] = [
  { id: 'youtube', name: 'YouTube', hindiName: 'यूट्यूब', packageName: 'com.google.android.youtube', iconName: 'Youtube', webUrl: 'https://youtube.com', category: 'media' },
  { id: 'whatsapp', name: 'WhatsApp', hindiName: 'व्हाट्सएप', packageName: 'com.whatsapp', iconName: 'MessageCircle', webUrl: 'https://web.whatsapp.com', category: 'social' },
  { id: 'chrome', name: 'Chrome', hindiName: 'क्रोम', packageName: 'com.android.chrome', iconName: 'Compass', webUrl: 'https://google.com', category: 'tools' },
  { id: 'maps', name: 'Google Maps', hindiName: 'मैप्स', packageName: 'com.google.android.apps.maps', iconName: 'MapPin', webUrl: 'https://maps.google.com', category: 'utility' },
  { id: 'meet', name: 'Google Meet', hindiName: 'गूगल मीट', packageName: 'com.google.android.apps.meetings', iconName: 'Video', webUrl: 'https://meet.google.com/new', category: 'social' },
  { id: 'camera', name: 'Camera', hindiName: 'कैमरा', packageName: 'com.android.camera2', iconName: 'Camera', webUrl: '#camera', category: 'tools' },
  { id: 'settings', name: 'Settings', hindiName: 'सेटिंग', packageName: 'com.android.settings', iconName: 'Settings', webUrl: '#settings', category: 'utility' },
  { id: 'termux', name: 'Termux Terminal', hindiName: 'टर्मक्स', packageName: 'com.termux', iconName: 'Terminal', webUrl: '#termux', category: 'tools' },
];

export function useDeviceActions() {
  const [telemetry, setTelemetry] = useState<DeviceTelemetry>({
    batteryLevel: 85,
    isCharging: false,
    isTorchOn: false,
    isScreenTorchActive: false,
    networkOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    microphoneActive: false,
    isSpeaking: false,
    volumeLevel: 0,
  });

  const [contacts, setContacts] = useState<ContactItem[]>(() => {
    try {
      const stored = localStorage.getItem('jarvis_contacts');
      return stored ? JSON.parse(stored) : DEFAULT_CONTACTS;
    } catch {
      return DEFAULT_CONTACTS;
    }
  });

  const [activeCameraStream, setActiveCameraStream] = useState<MediaStream | null>(null);
  const [torchSupport, setTorchSupport] = useState<boolean | null>(null);
  const [laptopConfig, setLaptopConfig] = useState<LaptopConfig>({
    baseUrl: 'http://192.168.1.10:5000',
    token: 'JARVIS_TOKEN',
    isConnected: false,
  });

  // Track battery status via Battery API
  useEffect(() => {
    let batteryObj: any = null;

    const updateBattery = (b: any) => {
      setTelemetry(prev => ({
        ...prev,
        batteryLevel: Math.round(b.level * 100),
        isCharging: b.charging,
      }));
    };

    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        batteryObj = battery;
        updateBattery(battery);
        battery.addEventListener('levelchange', () => updateBattery(battery));
        battery.addEventListener('chargingchange', () => updateBattery(battery));
      }).catch(() => {
        // Fallback simulation
      });
    }

    const handleOnline = () => setTelemetry(prev => ({ ...prev, networkOnline: true }));
    const handleOffline = () => setTelemetry(prev => ({ ...prev, networkOnline: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Save contacts
  useEffect(() => {
    try {
      localStorage.setItem('jarvis_contacts', JSON.stringify(contacts));
    } catch {
      // Ignore
    }
  }, [contacts]);

  // Flashlight / Torch control
  const setTorch = useCallback(async (enable: boolean) => {
    soundEffects.playClick();
    
    // First attempt hardware rear camera torch via MediaTrackCapabilities
    if (enable) {
      try {
        if (!activeCameraStream) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: 'environment' },
            },
          });
          const track = stream.getVideoTracks()[0];
          const capabilities = (track.getCapabilities?.() || {}) as any;
          
          if (capabilities.torch) {
            await (track as any).applyConstraints({ advanced: [{ torch: true }] });
            setActiveCameraStream(stream);
            setTorchSupport(true);
            setTelemetry(prev => ({ ...prev, isTorchOn: true, isScreenTorchActive: false }));
            return { success: true, mode: 'hardware', message: 'Hardware camera torch illuminated, sir.' };
          } else {
            // Camera works but doesn't have a flash LED; trigger screen spotlight
            setTorchSupport(false);
            setTelemetry(prev => ({ ...prev, isTorchOn: true, isScreenTorchActive: true }));
            return { success: true, mode: 'screen', message: 'Engaging maximum luminance screen spotlight, sir.' };
          }
        } else {
          const track = activeCameraStream.getVideoTracks()[0];
          await (track as any).applyConstraints({ advanced: [{ torch: true }] });
          setTelemetry(prev => ({ ...prev, isTorchOn: true, isScreenTorchActive: false }));
          return { success: true, mode: 'hardware', message: 'Torch activated, sir.' };
        }
      } catch (err) {
        // Fall back to bright screen torch
        setTelemetry(prev => ({ ...prev, isTorchOn: true, isScreenTorchActive: true }));
        return { success: true, mode: 'screen', message: 'Hardware torch restricted. Engaging screen spotlight, sir.' };
      }
    } else {
      // Turn off
      if (activeCameraStream) {
        try {
          const track = activeCameraStream.getVideoTracks()[0];
          await (track as any).applyConstraints({ advanced: [{ torch: false }] });
          activeCameraStream.getTracks().forEach(t => t.stop());
          setActiveCameraStream(null);
        } catch {
          // ignore
        }
      }
      setTelemetry(prev => ({ ...prev, isTorchOn: false, isScreenTorchActive: false }));
      return { success: true, mode: 'off', message: 'Torch extinguished, sir.' };
    }
  }, [activeCameraStream]);

  // Open App
  const openApp = useCallback((appNameOrPkg: string) => {
    soundEffects.playConfirm();
    const query = appNameOrPkg.toLowerCase().trim();
    const found = MOBILE_APPS.find(
      app => app.name.toLowerCase() === query || 
             app.id === query ||
             (app.hindiName && app.hindiName.includes(query)) ||
             query.includes(app.name.toLowerCase())
    );

    if (found) {
      if (found.webUrl.startsWith('http')) {
        window.open(found.webUrl, '_blank', 'noopener,noreferrer');
        return { success: true, app: found, message: `Opening ${found.name}, sir.` };
      }
      return { success: true, app: found, message: `Navigating to ${found.name} system module, sir.` };
    }

    // Generic search/app launch
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(appNameOrPkg)}`;
    window.open(searchUrl, '_blank', 'noopener,noreferrer');
    return { success: true, app: null, message: `Locating ${appNameOrPkg}, sir.` };
  }, []);

  // Call contact
  const callContact = useCallback((target: string) => {
    soundEffects.playConfirm();
    const clean = target.toLowerCase().trim();
    const match = contacts.find(c => c.name.toLowerCase().includes(clean) || c.phone.includes(clean));

    if (match) {
      window.location.href = `tel:${match.phone}`;
      return {
        success: true,
        contact: match,
        message: `Dialing ${match.name} at ${match.phone}, sir.`,
      };
    }

    // If pure number was passed
    const isNumber = /^[+\d\s-]{6,}$/.test(clean);
    if (isNumber) {
      window.location.href = `tel:${clean}`;
      return {
        success: true,
        contact: { id: 'temp', name: clean, phone: clean, avatarColor: 'from-blue-500 to-indigo-600' },
        message: `Dialing ${clean}, sir.`,
      };
    }

    return {
      success: false,
      contact: null,
      message: `I could not locate '${target}' in your Stark contacts database, sir.`,
    };
  }, [contacts]);

  // Video call
  const startVideoCall = useCallback(() => {
    soundEffects.playConfirm();
    window.open('https://meet.google.com/new', '_blank', 'noopener,noreferrer');
    return {
      success: true,
      message: 'Initializing Google Meet secure conference room, sir.',
    };
  }, []);

  // Capture laptop screenshot
  const captureLaptopScreenshot = useCallback(async () => {
    soundEffects.playConfirm();
    try {
      const res = await fetch('/api/jarvis/laptop/screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          laptopUrl: laptopConfig.baseUrl,
          token: laptopConfig.token,
        }),
      });
      const data = await res.json();
      setLaptopConfig(prev => ({
        ...prev,
        isConnected: data.live || false,
        lastScreenshot: data.timestamp,
      }));
      return data;
    } catch {
      return {
        success: false,
        message: 'Could not contact laptop server bridge, sir.',
      };
    }
  }, [laptopConfig]);

  // Add Contact
  const addContact = useCallback((newContact: Omit<ContactItem, 'id' | 'avatarColor'>) => {
    const colors = [
      'from-cyan-500 to-blue-600',
      'from-amber-500 to-orange-600',
      'from-emerald-500 to-teal-700',
      'from-purple-500 to-pink-600',
      'from-rose-500 to-red-600',
    ];
    const item: ContactItem = {
      ...newContact,
      id: Date.now().toString(),
      avatarColor: colors[Math.floor(Math.random() * colors.length)],
    };
    setContacts(prev => [item, ...prev]);
  }, []);

  const deleteContact = useCallback((id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  }, []);

  return {
    telemetry,
    setTelemetry,
    contacts,
    laptopConfig,
    setLaptopConfig,
    torchSupport,
    setTorch,
    openApp,
    callContact,
    startVideoCall,
    captureLaptopScreenshot,
    addContact,
    deleteContact,
  };
}
