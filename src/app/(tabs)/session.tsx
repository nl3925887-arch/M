import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Card } from '@/components/ui';
import { spacing, useColors } from '@/constants/theme';
import { useSession } from '@/lib/session';
import { useSettings } from '@/lib/settings';

export default function SessionScreen() {
  const colors = useColors();
  const [settings, , status] = useSettings();
  const { state, ping } = useSession(settings);
  const [pinging, setPinging] = useState(false);

  const onPing = useCallback(async () => {
    setPinging(true);
    await ping();
    setPinging(false);
  }, [ping]);

  if (status === 'loading') {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  const connected = state.status === 'connected';

  return (
    <Screen>
      <Card>
        <View style={styles.row}>
          <Ionicons
            name={connected ? 'checkmark-circle' : 'cloud-offline-outline'}
            size={26}
            color={connected ? colors.primary : colors.muted}
          />
          <Text style={[styles.title, { color: colors.text }]}>
            {connected ? 'Session connected' : 'No cloud session'}
          </Text>
        </View>
        <Text style={[styles.body, { color: colors.muted }]}>{state.message}</Text>
        {state.serverInfo ? (
          <Text style={[styles.body, { color: colors.muted }]}>{state.serverInfo}</Text>
        ) : null}
        {state.checkedAt ? (
          <Text style={[styles.small, { color: colors.muted }]}>
            Last checked {new Date(state.checkedAt).toLocaleTimeString()}
          </Text>
        ) : null}
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Connection quality</Text>
        <Row label="Latency" value={state.latencyMs !== null ? `${state.latencyMs} ms` : '—'} />
        <Row label="Target resolution" value={`${settings.resolution} (target)`} />
        <Row label="Target frame rate" value={`${settings.fps} FPS (target)`} />
        <Text style={[styles.small, { color: colors.muted }]}>
          These are requests sent to your server. Actual resolution and frame rate depend on the
          server's GPU and your network, and are not guaranteed by this app.
        </Text>
        <Button
          title="Measure latency"
          icon="speedometer-outline"
          variant="secondary"
          loading={pinging}
          disabled={!connected}
          onPress={onPing}
        />
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Controller</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          Pair an Xbox controller with this phone over Bluetooth, then open the Screen tab. The
          stream view reads it through the Gamepad API and reports it here when real input is
          detected.
        </Text>
        <Text style={[styles.small, { color: colors.muted }]}>
          Controller support is enabled in Settings: {settings.controllerEnabled ? 'on' : 'off'}.
        </Text>
      </Card>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={styles.kv}>
      <Text style={[styles.body, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.body, { color: colors.text, fontWeight: '600' }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { fontSize: 20, fontWeight: '700' },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 19 },
  kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
