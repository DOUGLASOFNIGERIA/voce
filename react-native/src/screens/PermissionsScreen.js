import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, Alert } from 'react-native';
import Voice from '@react-native-voice/voice';
import { colors, spacing, radius, shadow } from '../theme/theme';
import PrimaryButton from '../components/PrimaryButton';

export default function PermissionsScreen({ navigation }) {
  const [micGranted, setMicGranted] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const requestMic = async () => {
    setRequesting(true);
    try {
      // @react-native-voice/voice will prompt for speech/mic permission on first use.
      // We trigger a quick start/stop to surface the OS prompt.
      const available = await Voice.isAvailable();
      if (available) {
        await Voice.start('en-US');
        await Voice.stop();
        setMicGranted(true);
      } else {
        // On some environments (e.g. web/unsupported emulator) voice isn't available,
        // but we still let the user continue; they'll use typed commands.
        setMicGranted(true);
        Alert.alert('Voice not available', 'Voice recognition is not available on this device. You can still type commands.');
      }
    } catch (e) {
      // Permission may have been granted even if start threw; allow continue.
      setMicGranted(true);
    } finally {
      setRequesting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>Step 1 of 2</Text>
        <Text style={styles.title}>Allow microphone access</Text>
        <Text style={styles.body}>
          Voce needs to hear you to help you. Your voice is used to understand your commands.
          You can still type commands if you prefer.
        </Text>

        <View style={styles.card}>
          <View style={styles.iconWrap}><Text style={styles.icon}>🎤</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Microphone & speech</Text>
            <Text style={styles.cardBody}>
              {micGranted ? 'Permission granted. You are ready to go.' : 'Required to listen to your "Voce" commands.'}
            </Text>
          </View>
          <View style={[styles.status, micGranted ? styles.statusOn : styles.statusOff]}>
            <Text style={styles.statusText}>{micGranted ? 'ON' : 'OFF'}</Text>
          </View>
        </View>

        <View style={styles.tip}>
          <Text style={styles.tipText}>
            Try saying: <Text style={styles.tipBold}>"Voce, help me order my favourite food from Chowdeck."</Text>
          </Text>
        </View>

        <View style={styles.spacer} />

        {!micGranted ? (
          <PrimaryButton title="Allow microphone" onPress={requestMic} loading={requesting} />
        ) : (
          <PrimaryButton title="Continue" onPress={() => navigation.replace('ProfileSetup')} />
        )}
        <PrimaryButton title="Continue without voice" variant="ghost" onPress={() => navigation.replace('ProfileSetup')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: spacing.xl },
  eyebrow: { color: colors.primary, fontWeight: '700', marginBottom: spacing.sm, marginTop: spacing.md },
  title: { fontSize: 30, fontWeight: '800', color: colors.text, marginBottom: spacing.md, lineHeight: 38 },
  body: { fontSize: 16, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  iconWrap: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  icon: { fontSize: 26 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  cardBody: { fontSize: 13, color: colors.textMuted, marginTop: 4, lineHeight: 18 },
  status: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, marginLeft: spacing.sm },
  statusOn: { backgroundColor: '#DCFCE7' },
  statusOff: { backgroundColor: '#FEE2E2' },
  statusText: { fontSize: 11, fontWeight: '800', color: colors.text },
  tip: { marginTop: spacing.lg, backgroundColor: '#FFFBEB', borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: '#FDE68A' },
  tipText: { color: '#92400E', fontSize: 14, lineHeight: 20 },
  tipBold: { fontWeight: '700' },
  spacer: { flex: 1 },
});
