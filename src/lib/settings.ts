import { usePersistentState } from '@/hooks/use-persistent-state';

/** Everything the owner can change. Stored on the phone only. */
export type Settings = {
  /** Base URL of the owner's own cloud Android server, e.g. https://cloud.example.com */
  serverUrl: string;
  /** Optional access token the owner's server expects (sent as a Bearer header). */
  token: string;
  /** Stream path appended to the server URL when a session is connected. */
  streamPath: string;
  /** Target stream quality. These are requests to the server, not guarantees. */
  resolution: '720p' | '1080p';
  fps: 30 | 60;
  /** Show the on-screen gamepad overlay. */
  touchControls: boolean;
  /** Read a Bluetooth Xbox controller through the Gamepad API inside the stream view. */
  controllerEnabled: boolean;
  /** Vibration feedback on button presses. */
  haptics: boolean;
  /** Plan the owner selected. The app does not sell or activate anything. */
  tier: 'free' | 'paid';
};

export const DEFAULT_SETTINGS: Settings = {
  serverUrl: '',
  token: '',
  streamPath: '/stream',
  resolution: '720p',
  fps: 30,
  touchControls: true,
  controllerEnabled: true,
  haptics: true,
  tier: 'free',
};

export const SETTINGS_KEY = 'settings';

export function useSettings() {
  return usePersistentState<Settings>(SETTINGS_KEY, DEFAULT_SETTINGS);
}

/** Normalises a typed address: trims, adds https:// when no scheme was given. */
export function normaliseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.replace(/\/+$/, '');
  return `https://${trimmed.replace(/\/+$/, '')}`;
}

/** True for an address the app is allowed to call (HTTPS only, no localhost). */
export function validateServerUrl(raw: string): string | null {
  const url = normaliseUrl(raw);
  if (!url) return 'Enter the address of your cloud Android server.';
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return 'That is not a valid address.';
  }
  if (parsed.protocol !== 'https:') {
    return 'Use an https:// address. Android release builds block plain http.';
  }
  if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
    return 'localhost is the phone itself, not a cloud server.';
  }
  return null;
}
