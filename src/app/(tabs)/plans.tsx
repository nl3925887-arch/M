import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Button, Card } from '@/components/ui';
import { spacing, useColors } from '@/constants/theme';
import { useSettings } from '@/lib/settings';

export default function PlansScreen() {
  const colors = useColors();
  const [settings, setSettings] = useSettings();

  return (
    <Screen>
      <Card>
        <Text style={[styles.title, { color: colors.text }]}>Plans</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          This app is a client. It does not sell server capacity, GPU time or game licenses, and
          no payment is taken here. A plan only records which kind of server you intend to use.
        </Text>
      </Card>

      <Card style={{ borderColor: settings.tier === 'free' ? colors.primary : colors.border }}>
        <View style={styles.row}>
          <Ionicons name="leaf-outline" size={22} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Free tier</Text>
        </View>
        <Text style={[styles.body, { color: colors.muted }]}>
          For a server you already have access to, with limited resources. No GPU capacity is
          included or promised. Performance depends entirely on your server.
        </Text>
        <Button
          title={settings.tier === 'free' ? 'Current selection' : 'Select free tier'}
          variant={settings.tier === 'free' ? 'secondary' : 'primary'}
          disabled={settings.tier === 'free'}
          onPress={() => setSettings((prev) => ({ ...prev, tier: 'free' }))}
        />
      </Card>

      <Card style={{ borderColor: settings.tier === 'paid' ? colors.primary : colors.border }}>
        <View style={styles.row}>
          <Ionicons name="diamond-outline" size={22} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Paid upgrade (optional)</Text>
        </View>
        <Text style={[styles.body, { color: colors.muted }]}>
          A paid plan is arranged with your own cloud server provider, not with this app. If you
          choose a higher-tier server from that provider, select it here so the app knows to
          request the higher stream quality.
        </Text>
        <Text style={[styles.small, { color: colors.muted }]}>
          No price, billing or activation is handled by this app.
        </Text>
        <Button
          title={settings.tier === 'paid' ? 'Current selection' : 'Select paid tier'}
          variant={settings.tier === 'paid' ? 'secondary' : 'primary'}
          disabled={settings.tier === 'paid'}
          onPress={() => setSettings((prev) => ({ ...prev, tier: 'paid' }))}
        />
      </Card>

      <Card>
        <View style={styles.row}>
          <Ionicons name="warning-outline" size={20} color={colors.muted} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Honest limits</Text>
        </View>
        <Text style={[styles.body, { color: colors.muted }]}>
          A working session needs a compatible, authorized cloud Android server with GPU
          acceleration. This app provides neither that server nor any game license. PES/eFootball
          must be properly licensed and installed on the server by you or your provider.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '700' },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 19 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
