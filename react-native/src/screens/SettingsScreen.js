import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Switch, TextInput, Alert } from 'react-native';
import { colors, spacing, radius, shadow } from '../theme/theme';
import { useApp } from '../context/AppContext';
import PrimaryButton from '../components/PrimaryButton';

export default function SettingsScreen() {
  const { profile, updateProfile, integrations, toggleIntegration, clearHistory, resetAll } = useApp();
  const [name, setName] = useState(profile.name || '');
  const [contact, setContact] = useState(profile.emergencyContact || '');

  const saveProfile = async () => {
    await updateProfile({ name: name.trim(), emergencyContact: contact.trim() });
    Alert.alert('Saved', 'Your profile has been updated.');
  };

  const onClearHistory = () => {
    Alert.alert('Clear history', 'Remove all order history?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ]);
  };

  const onReset = () => {
    Alert.alert('Reset Voce', 'This will erase your profile, favourites, and history and return to onboarding.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: resetAll },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Settings</Text>

        <Text style={styles.sectionTitle}>Profile</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor="#9CA3AF" />
          <Text style={styles.label}>Emergency contact</Text>
          <TextInput style={styles.input} value={contact} onChangeText={setContact} placeholder="Name or phone number" placeholderTextColor="#9CA3AF" />
          <PrimaryButton title="Save profile" onPress={saveProfile} style={{ marginTop: spacing.sm }} />
        </View>

        <Text style={styles.sectionTitle}>Connected services</Text>
        <View style={styles.card}>
          {Object.entries(integrations).map(([key, val]) => (
            <View key={key} style={styles.integrationRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.integrationName}>{val.label}</Text>
                <Text style={styles.integrationNote}>{val.note}</Text>
              </View>
              <Switch
                value={val.connected}
                onValueChange={() => toggleIntegration(key)}
                trackColor={{ false: '#D1D5DB', true: '#99F6E4' }}
                thumbColor={val.connected ? colors.primary : '#F3F4F6'}
              />
            </View>
          ))}
          <Text style={styles.integrationHint}>
            Chowdeck must be connected for food ordering commands. (Demo: toggles are local only.)
          </Text>
        </View>

        <Text style={styles.sectionTitle}>About Voce</Text>
        <View style={styles.card}>
          <Text style={styles.aboutText}>
            Voce is a voice-first assistant that helps you get things done hands-free. Say "Voce" followed by your request.
          </Text>
          <Text style={[styles.aboutText, { marginTop: 8 }]}>Version 1.0.0 (demo)</Text>
        </View>

        <Text style={styles.sectionTitle}>Data</Text>
        <View style={styles.card}>
          <PrimaryButton title="Clear order history" variant="outline" onPress={onClearHistory} />
          <PrimaryButton title="Reset Voce (erase all data)" variant="danger" onPress={onReset} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: spacing.sm, marginBottom: spacing.sm },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: colors.textMuted, marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.6 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, ...shadow.card },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 6, marginTop: 6 },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    marginBottom: 6,
  },
  integrationRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  integrationName: { fontSize: 15, fontWeight: '700', color: colors.text },
  integrationNote: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  integrationHint: { fontSize: 12, color: colors.textMuted, marginTop: spacing.md, lineHeight: 18 },
  aboutText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
});
