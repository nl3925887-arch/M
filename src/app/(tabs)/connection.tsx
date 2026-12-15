import Ionicons from '@expo/vector-icons/Ionicons';
import { useNetworkState } from 'expo-network';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Card, TextField } from '@/components/ui';
import { spacing, useColors } from '@/constants/theme';
import { useSession } from '@/lib/session';
import { normaliseUrl, useSettings, validateServerUrl } from '@/lib/settings';

export default function ConnectionScreen() {
  const colors = useColors();
  const [settings, setSettings, status] = useSettings();
  const { state, connect, disconnect } = useSession(settings);
  const network = useNetworkState();
  const [urlError, setUrlError] = useState<string | null>(null);

  const onConnect = useCallback(() => {
    const error = validateServerUrl(settings.serverUrl);
    setUrlError(error);
    if (error) return;
    setSettings((prev) => ({ ...prev, serverUrl: normaliseUrl(prev.serverUrl) }));
    void connect();
  }, [settings.serverUrl, setSettings, connect]);

  if (status === 'loading') {
    return (
      <Screen scroll={false}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  const networkLabel =
    network.type === 'WIFI'
      ? 'Wi-Fi'
      : network.type === 'CELLULAR'
        ? 'Mobile data'
        : network.isConnected
          ? String(network.type ?? 'Connected')
          : 'Offline';

  const connected = state.status === 'connected';

  return (
    <Screen>
      <Card>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Your cloud Android server</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          Enter the address of a server you are authorized to use. The app checks it with a real
          HTTPS request to /health and shows the result.
        </Text>
        <TextField
          label="Server address"
          placeholder="https://cloud.example.com"
          value={settings.serverUrl}
          onChangeText={(text) => {
            setUrlError(null);
            setSettings((prev) => ({ ...prev, serverUrl: text }));
          }}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          error={urlError}
        />
        <TextField
          label="Access token (optional)"
          placeholder="Token issued by your server"
          value={settings.token}
          onChangeText={(text) => setSettings((prev) => ({ ...prev, token: text }))}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          hint="Sent as a Bearer header. Stored on this phone only."
        />
        <TextField
          label="Stream path"
          placeholder="/stream"
          value={settings.streamPath}
          onChangeText={(text) => setSettings((prev) => ({ ...prev, streamPath: text }))}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </Card>

      <Card>
        <View style={styles.row}>
          <Ionicons
            name={network.isConnected ? 'wifi-outline' : 'cloud-offline-outline'}
            size={20}
            color={network.isConnected ? colors.primary : colors.muted}
          />
          <Text style={[styles.body, { color: colors.text }]}>Network: {networkLabel}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons
            name={connected ? 'checkmark-circle-outline' : 'ellipse-outline'}
            size={20}
            color={connected ? colors.primary : colors.muted}
          />
          <Text style={[styles.body, { color: colors.text }]}>
            {connected
              ? `Connected${state.latencyMs !== null ? ` · ${state.latencyMs} ms` : ''}`
              : state.status === 'connecting'
                ? 'Connecting…'
                : 'Not connected'}
          </Text>
        </View>
        {state.status === 'error' ? (
          <Text style={[styles.body, { color: colors.danger }]}>{state.message}</Text>
        ) : null}
        {connected && state.serverInfo ? (
          <Text style={[styles.body, { color: colors.muted }]}>{state.serverInfo}</Text>
        ) : null}
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              title={connected ? 'Reconnect' : 'Connect'}
              icon="link-outline"
              loading={state.status === 'connecting'}
              onPress={onConnect}
            />
          </View>
          {connected ? (
            <View style={styles.action}>
              <Button title="Disconnect" variant="secondary" onPress={disconnect} />
            </View>
          ) : null}
        </View>
      </Card>

      <Card style={{ borderColor: colors.border }}>
        <View style={styles.row}>
          <Ionicons name="information-circle-outline" size={20} color={colors.muted} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>What this app does not provide</Text>
        </View>
        <Text style={[styles.body, { color: colors.muted }]}>
          This app is a remote screen and controller. It does not provide a cloud server, GPU
          capacity, or any game license. Playing PES/eFootball requires a compatible, authorized
          cloud Android server with GPU acceleration, and a properly licensed copy of the game
          installed on that server. Without one, no session can start.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
