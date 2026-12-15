import Constants from 'expo-constants';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Card } from '@/components/ui';
import { spacing, useColors } from '@/constants/theme';
import { useSettings } from '@/lib/settings';

export default function SettingsScreen() {
  const colors = useColors();
  const [settings, setSettings] = useSettings();

  return (
    <Screen>
      <Card>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Stream quality</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          Requested from your server. Actual quality depends on the server and network.
        </Text>
        <Segmented
          label="Resolution"
          options={['720p', '1080p']}
          value={settings.resolution}
          onChange={(value) => setSettings((prev) => ({ ...prev, resolution: value as '720p' | '1080p' }))}
        />
        <Segmented
          label="Frame rate"
          options={['30', '60']}
          value={String(settings.fps)}
          onChange={(value) => setSettings((prev) => ({ ...prev, fps: Number(value) as 30 | 60 }))}
        />
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Controls</Text>
        <Toggle
          label="On-screen touch controls"
          value={settings.touchControls}
          onChange={(value) => setSettings((prev) => ({ ...prev, touchControls: value }))}
        />
        <Toggle
          label="Xbox controller (Bluetooth)"
          value={settings.controllerEnabled}
          onChange={(value) => setSettings((prev) => ({ ...prev, controllerEnabled: value }))}
        />
        <Toggle
          label="Haptic feedback"
          value={settings.haptics}
          onChange={(value) => setSettings((prev) => ({ ...prev, haptics: value }))}
        />
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          Cloud Phone is a private remote-screen client for one owner. It connects to a cloud
          Android server you are authorized to use, shows its screen, and forwards controller
          input. It does not provide a server, GPU capacity, or game licenses.
        </Text>
        <Text style={[styles.small, { color: colors.muted }]}>
          Version {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </Card>
    </Screen>
  );
}

function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.segmentWrap}>
      <Text style={[styles.body, { color: colors.text }]}>{label}</Text>
      <View style={[styles.segment, { borderColor: colors.border }]}>
        {options.map((option) => {
          const active = option === value;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(option)}
              style={[
                styles.segmentItem,
                { backgroundColor: active ? colors.primary : 'transparent' },
              ]}>
              <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '600' }}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.toggleRow}>
      <Text style={[styles.body, { color: colors.text, flex: 1 }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 19 },
  segmentWrap: { gap: spacing.xs },
  segment: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
