import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { RemoteScreen } from '@/components/remote-screen';
import { Screen } from '@/components/screen';
import { Button, Card, EmptyState } from '@/components/ui';
import { spacing, useColors } from '@/constants/theme';
import { EMPTY_PAD, type PadState } from '@/lib/controller';
import { streamUrl, useSession } from '@/lib/session';
import { useSettings } from '@/lib/settings';

export default function ScreenTab() {
  const colors = useColors();
  const router = useRouter();
  const [settings, , settingsStatus] = useSettings();
  const { state, connect, disconnect } = useSession(settings);
  const [pad, setPad] = useState<PadState>(EMPTY_PAD);
  const [streamError, setStreamError] = useState<string | null>(null);

  const onPad = useCallback((next: PadState) => setPad(next), []);
  const onError = useCallback((message: string) => setStreamError(message), []);
  const onLoaded = useCallback(() => setStreamError(null), []);

  if (settingsStatus === 'loading') {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (state.status === 'connected') {
    return (
      <Screen scroll={false}>
        <View style={styles.live}>
          <RemoteScreen
            url={streamUrl(settings)}
            onPad={onPad}
            onError={onError}
            onLoaded={onLoaded}
          />
          {streamError ? (
            <Card style={{ borderColor: colors.danger }}>
              <Text style={[styles.errorTitle, { color: colors.danger }]}>Stream error</Text>
              <Text style={[styles.body, { color: colors.muted }]}>{streamError}</Text>
            </Card>
          ) : null}
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.statusText, { color: colors.text }]}>
              {settings.resolution} · {settings.fps} FPS target
            </Text>
            <Text style={[styles.statusText, { color: colors.muted }]}>
              {pad.connected ? 'Controller connected' : 'No controller'}
            </Text>
            <Button title="Disconnect" variant="secondary" onPress={disconnect} />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Card>
        <View style={styles.headerRow}>
          <Ionicons name="cloud-offline-outline" size={28} color={colors.muted} />
          <Text style={[styles.title, { color: colors.text }]}>No cloud session</Text>
        </View>
        <Text style={[styles.body, { color: colors.muted }]}>
          {state.status === 'connecting'
            ? 'Contacting your server…'
            : state.status === 'error'
              ? state.message
              : 'Connect to your own authorized cloud Android server to see its screen here.'}
        </Text>
        {state.status === 'connecting' ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Button
            title="Go to Connection"
            icon="link-outline"
            onPress={() => router.push('/connection')}
          />
        )}
      </Card>

      <EmptyState
        icon="phone-portrait-outline"
        title="The remote screen appears here"
        message="This app does not provide a server, a GPU or game licenses. It only connects to a server you already have access to."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  live: { flex: 1, gap: spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { fontSize: 20, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
  errorTitle: { fontSize: 15, fontWeight: '700' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13 },
});
