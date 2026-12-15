/**
 * Xbox controller support.
 *
 * A Bluetooth Xbox pad paired with the phone is read through the browser Gamepad API
 * inside the stream WebView. The WebView reports which buttons are pressed; the app
 * shows that state and forwards it to the server as a small JSON message. Nothing is
 * reported as "detected" until the Gamepad API actually returns a pad.
 */

export type PadState = {
  connected: boolean;
  id: string;
  /** Indices of buttons currently held. */
  buttons: number[];
  /** Left stick, each axis in -1..1. */
  axes: [number, number];
};

export const EMPTY_PAD: PadState = { connected: false, id: '', buttons: [], axes: [0, 0] };

/** Injected into the stream page. Polls navigator.getGamepads() and posts state up. */
export const GAMEPAD_BRIDGE = `
(function () {
  if (window.__cloudPhonePad) return;
  window.__cloudPhonePad = true;
  var last = '';
  function post(pad) {
    var payload = pad
      ? {
          connected: true,
          id: pad.id || 'Gamepad',
          buttons: pad.buttons.map(function (b, i) { return b.pressed ? i : -1; }).filter(function (i) { return i >= 0; }),
          axes: [pad.axes[0] || 0, pad.axes[1] || 0]
        }
      : { connected: false, id: '', buttons: [], axes: [0, 0] };
    var json = JSON.stringify(payload);
    if (json === last) return;
    last = json;
    try {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'gamepad', pad: payload }));
    } catch (e) {}
  }
  function tick() {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    var pad = null;
    for (var i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) { pad = pads[i]; break; }
    }
    post(pad);
    requestAnimationFrame(tick);
  }
  window.addEventListener('gamepadconnected', function () { tick(); });
  tick();
})();
true;
`;

/** Parses a message posted by the WebView. Returns null when it is not a pad update. */
export function parsePadMessage(data: string): PadState | null {
  try {
    const parsed = JSON.parse(data) as { type?: string; pad?: Partial<PadState> };
    if (parsed.type !== 'gamepad' || !parsed.pad) return null;
    const pad = parsed.pad;
    return {
      connected: !!pad.connected,
      id: typeof pad.id === 'string' ? pad.id : '',
      buttons: Array.isArray(pad.buttons) ? pad.buttons.filter((n) => typeof n === 'number') : [],
      axes: Array.isArray(pad.axes) && pad.axes.length >= 2 ? [pad.axes[0] ?? 0, pad.axes[1] ?? 0] : [0, 0],
    };
  } catch {
    return null;
  }
}

/** Human names for the standard Gamepad API button indices. */
export const BUTTON_NAMES: Record<number, string> = {
  0: 'A',
  1: 'B',
  2: 'X',
  3: 'Y',
  4: 'LB',
  5: 'RB',
  6: 'LT',
  7: 'RT',
  8: 'View',
  9: 'Menu',
  10: 'LS',
  11: 'RS',
  12: 'D-pad ↑',
  13: 'D-pad ↓',
  14: 'D-pad ←',
  15: 'D-pad →',
};
