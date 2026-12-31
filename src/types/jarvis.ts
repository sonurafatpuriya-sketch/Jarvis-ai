export type CommandType =
  | 'FLASHLIGHT_ON'
  | 'FLASHLIGHT_OFF'
  | 'BATTERY_STATUS'
  | 'OPEN_APP'
  | 'CALL'
  | 'VIDEO_CALL'
  | 'LAPTOP_SCREENSHOT'
  | 'WIKIPEDIA'
  | 'AI_CHAT'
  | 'UNKNOWN'
  | 'NONE';

export interface JarvisMessage {
  id: string;
  sender: 'user' | 'jarvis';
  text: string;
  timestamp: string;
  actionType?: CommandType;
  targetParam?: string;
  thoughtNote?: string;
  isError?: boolean;
}

export interface DeviceTelemetry {
  batteryLevel: number;
  isCharging: boolean;
  isTorchOn: boolean;
  isScreenTorchActive: boolean;
  networkOnline: boolean;
  microphoneActive: boolean;
  isSpeaking: boolean;
  volumeLevel: number;
}

export interface ContactItem {
  id: string;
  name: string;
  phone: string;
  avatarColor: string;
  relation?: string;
}

export interface MobileAppItem {
  id: string;
  name: string;
  hindiName?: string;
  packageName: string;
  iconName: string;
  webUrl: string;
  category: 'social' | 'media' | 'utility' | 'tools';
}

export interface LaptopConfig {
  baseUrl: string;
  token: string;
  isConnected: boolean;
  lastScreenshot?: string;
}
