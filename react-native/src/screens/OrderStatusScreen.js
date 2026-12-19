import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { colors, spacing, radius, shadow } from '../theme/theme';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../context/AppContext';
import { formatNaira } from '../services/orderService';

export default function OrderStatusScreen({ navigation }) {
  const { activeOrder } = useApp();

  if (!activeOrder) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>No active order</Text>
          <Text style={styles.body}>When you place an order with Voce, its status will appear here.</Text>
          <PrimaryButton title="Go home" onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
        </View>
      </SafeAreaView>
    );
  }

  // For the demo, we mark the first step done and show the rest as pending.
  const steps = activeOrder.timeline || [
    { label: 'Order received', done: true },
    { label: 'Restaurant confirmed', done: false },
    { label: 'Rider picked up', done: false },
    { label: 'Delivered', done: false },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.successIcon}><Text style={styles.successIconText}>✓</Text></View>
        <Text style={styles.title}>Order placed!</Text>
        <Text style={styles.body}>
          Your {activeOrder.itemName} is being handled by {activeOrder.service}.
        </Text>

        <View style={styles.card}>
          <Row label="Order ID" value={activeOrder.id} />
          <Row label="Item" value={activeOrder.itemName} />
          <Row label="Restaurant" value={activeOrder.restaurant} />
          <Row label="Service" value={activeOrder.service} />
          <Row label="Total" value={formatNaira(activeOrder.price)} bold />
          <Row label="Estimated delivery" value={activeOrder.eta} />
        </View>

        <Text style={styles.sectionTitle}>Tracking</Text>
        <View style={styles.trackCard}>
          {steps.map((step, idx) => (
            <View key={idx} style={styles.stepRow}>
              <View style={styles.stepLeft}>
                <View style={[styles.dot, step.done ? styles.dotDone : styles.dotPending]}>
                  {step.done ? <Text style={styles.dotText}>✓</Text> : <Text style={styles.dotTextPending}>{idx + 1}</Text>}
                </View>
                {idx < steps.length - 1 ? <View style={[styles.line, step.done && styles.lineDone]} /> : null}
              </View>
              <View style={styles.stepBody}>
                <Text style={[styles.stepLabel, step.done && styles.stepLabelDone]}>{step.label}</Text>
                <Text style={styles.stepSub}>{step.done ? 'Completed' : 'Pending'}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.note}>
          <Text style={styles.noteText}>
            Demo tracking: in a real integration, Voce would poll Chowdeck for live updates and notify you.
          </Text>
        </View>

        <View style={{ height: spacing.lg }} />
        <PrimaryButton title="Back to home" onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
        <PrimaryButton title="View order history" variant="outline" onPress={() => navigation.navigate('MainTabs', { screen: 'History' })} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, bold }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={[rowStyles.value, bold && rowStyles.bold]} numberOfLines={1}>{value}</Text>
    </View>
  );
}
const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  label: { fontSize: 14, color: colors.textMuted, marginRight: 12 },
  value: { fontSize: 14, color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  bold: { fontWeight: '800', color: colors.primaryDark },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, paddingBottom: spacing.xxl },
  successIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#DCFCE7', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: spacing.lg, marginBottom: spacing.md },
  successIconText: { fontSize: 34, color: '#16A34A', fontWeight: '800' },
  title: { fontSize: 30, fontWeight: '800', color: colors.text, textAlign: 'center', marginBottom: spacing.sm },
  body: { fontSize: 16, color: colors.textMuted, textAlign: 'center', lineHeight: 24, marginBottom: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
  trackCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card },
  stepRow: { flexDirection: 'row', minHeight: 56 },
  stepLeft: { width: 36, alignItems: 'center' },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: colors.primary },
  dotPending: { backgroundColor: '#E5E7EB' },
  dotText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  dotTextPending: { color: '#6B7280', fontSize: 12, fontWeight: '700' },
  line: { width: 2, flex: 1, backgroundColor: '#E5E7EB', marginVertical: 4 },
  lineDone: { backgroundColor: colors.primaryLight },
  stepBody: { paddingLeft: spacing.sm, paddingBottom: spacing.md, flex: 1 },
  stepLabel: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
  stepLabelDone: { color: colors.text },
  stepSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  note: { marginTop: spacing.lg, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  noteText: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
});

