import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { colors, spacing, radius } from '../theme/theme';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../context/AppContext';

export default function ProfileSetupScreen() {
  const { completeOnboarding } = useApp();
  const [name, setName] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [saving, setSaving] = useState(false);

  const canContinue = name.trim().length >= 2;

  const onContinue = async () => {
    if (!canContinue) return;
    setSaving(true);
    try {
      await completeOnboarding({ name: name.trim(), emergencyContact: emergencyContact.trim() });
      // Root navigator will switch to main app when hasOnboarded becomes true.
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.eyebrow}>Step 2 of 2</Text>
          <Text style={styles.title}>Make Voce yours</Text>
          <Text style={styles.body}>
            Tell Voce what to call you. This helps personalize responses and orders.
          </Text>

          <Text style={styles.label}>Your name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Ada"
            placeholderTextColor="#9CA3AF"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            returnKeyType="next"
          />

          <Text style={styles.label}>Emergency contact (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Name or phone number"
            placeholderTextColor="#9CA3AF"
            value={emergencyContact}
            onChangeText={setEmergencyContact}
            returnKeyType="done"
          />
          <Text style={styles.hint}>
            You can say "Voce, help me call my emergency contact" anytime.
          </Text>

          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>Your default favourite (you can change later)</Text>
            <Text style={styles.summaryItem}>🍲 Jollof Rice & Chicken — The Place (Chowdeck)</Text>
          </View>

          <View style={{ height: 24 }} />
          <PrimaryButton title="Finish setup" onPress={onContinue} disabled={!canContinue} loading={saving} />
          <Text style={styles.footerNote}>By continuing, you agree to use Voce for personal assistance.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, paddingBottom: spacing.xxl },
  eyebrow: { color: colors.primary, fontWeight: '700', marginBottom: spacing.sm, marginTop: spacing.md },
  title: { fontSize: 30, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  body: { fontSize: 16, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.xl },
  label: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: spacing.sm, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
  },
  hint: { fontSize: 13, color: colors.textMuted, marginTop: spacing.sm, lineHeight: 18 },
  summary: { marginTop: spacing.xl, backgroundColor: colors.primaryLight, padding: spacing.md, borderRadius: radius.md },
  summaryTitle: { fontSize: 13, fontWeight: '700', color: colors.primaryDark, marginBottom: 6 },
  summaryItem: { fontSize: 14, color: colors.text },
  footerNote: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
