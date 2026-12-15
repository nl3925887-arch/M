import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { spacing, useColors } from '@/constants/theme';
import { GAMEPAD_BRIDGE, parsePadMessage, type PadState } from '@/lib/controller';

type Props = {
  /** Stream URL on the owner's server. */
  url: string;
  /** Called when the WebView reports a controller state change. */
  onPad: (pad: PadState) => void;
  /** Called when the stream page fails to load. */
  onError: (message: string) => void;
  /** Called when the stream page finishes loading. */
  onLoaded: () => void;
};

/**
 * The remote Android screen. It is a real WebView pointed at the owner's stream URL —
 * it shows whatever that server sends, and nothing when the server sends nothing.
 * The Android-style navigation bar below sends real key events to the page.
 */
export function RemoteScreen({ url, onPad, onError, onLoaded }: Props) {
  const colors = useColors();
  const webRef = useRef<WebView>(null);
  const [loaded, setLoaded] = useState(false);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      const pad = parsePadMessage(event.nativeEvent.data);
      if (pad) onPad(pad);
    },
    [onPad],
  );

  /** Sends an Android navigation key to the stream page. */
  const sendKey = useCallback((key: 'back' | 'home' | 'recents') => {
    const code = key === 'back' ? 'Escape' : key === 'home' ? 'Home' : 'ContextMenu';
    webRef.current?.injectJavaScript(`
      (function () {
        try {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(code)}, bubbles: true }));
          window.dispatchEvent(new KeyboardEvent('keyup', { key: ${JSON.stringify(code)}, bubbles: true }));
        } catch (e) {}
      })();
      true;
    `);
  }, []);

  return (
    <View style={styles.root}>
      <View style={[styles.screen, { backgroundColor: '#000', borderColor: colors.border }]}>
        <WebView
          ref={webRef}
          source={{ uri: url }}
          style={styles.web}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          injectedJavaScript={GAMEPAD_BRIDGE}
          onMessage={handleMessage}
          onLoadEnd={() => {
            setLoaded(true);
            onLoaded();
          }}
          onError={(e) => onError(e.nativeEvent.description || 'The stream page failed to load.')}
          onHttpError={(e) => onError(`The server answered HTTP ${e.nativeEvent.statusCode}.`)}
        />
        {!loaded ? (
          <View style={styles.loading} pointerEvents="none">
            <Text style={[styles.loadingText, { color: colors.muted }]}>Waiting for the stream…</Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.navBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <NavButton icon="arrow-back" label="Back" onPress={() => sendKey('back')} />
        <NavButton icon="home-outline" label="Home" onPress={() => sendKey('home')} />
        <NavButton icon="square-outline" label="Recents" onPress={() => sendKey('recents')} />
      </View>
    </View>
  );
}

function NavButton({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.navButton, pressed && { opacity: 0.5 }]}>
      <Ionicons name={icon} size={22} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.sm },
  screen: { flex: 1, borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  web: { flex: 1, backgroundColor: '#000' },
  loading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 14 },
  navBar: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.xs,
  },
  navButton: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm },
});
