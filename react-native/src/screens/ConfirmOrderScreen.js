import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { colors, spacing, radius, shadow } from '../theme/theme';
import PrimaryButton from '../components/PrimaryButton';
import { useApp } from '../context/AppContext';
import { formatNaira } from '../services/orderService';

export default function ConfirmOrderScreen({ navigation }) {
  const { pendingOrder, confirmPendingOrder, cancelPendingOrder, isProcessing } = useApp();

  if (!pendingOrder) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>No pending order</Text>
          <Text style={styles.body}>Go back home and ask Voce to order your favourite food.</Text>
          <PrimaryButton title="Go home" onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
        </View>
      </SafeAreaView>
    );
  }

  const { item, service } = pendingOrder;

  const onConfirm = async () => {
    const result = await confirmPendingOrder();
    if (result.ok) {
      navigation.replace('OrderStatus');
    }
  };

  const onCancel = () => {
    cancelPendingOrder();
    navigation.navigate('MainTabs', { screen: 'Home' });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>Confirm your order</Text>
        <Text style={styles.title}>Does this look right?</Text>
        <Text style={styles.body}>Voce will place this order for you on {service}.</Text>

        <View style={styles.card}>
          <View style={styles.mealRow}>
            <View style={styles.avatar}><Text style={styles.avatarText}>🍲</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mealName}>{item.name}</Text>
              <Text style={styles.mealMeta}>{item.restaurant}</Text>
            </View>
          </View>

          <View style={styles.divider} />
          <Row label="Service" value={service} />
          <Row label="Delivery to" value="Home" />
          <Row label="Estimated time" value={item.eta || '25-35 min'} />
          <Row label="Total" value={formatNaira(item.price)} bold />
        </View>

        <View style={styles.note}>
          <Text style={styles.noteText}>
            This is a demo flow: no real payment is taken and no real delivery is dispatched.
            In production, this step would connect to your Chowdeck account securely.
          </Text>
        </View>

        <View style={{ height: spacing.lg }} />
        <PrimaryButton title={isProcessing ? 'Placing order...' : 'Place order'} onPress={onConfirm} loading={isProcessing} />
        <PrimaryButton title="Cancel" variant="outline" onPress={onCancel} disabled={isProcessing} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, bold }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={[rowStyles.value, bold && rowStyles.bold]}>{value}</Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  label: { fontSize: 14, color: colors.textMuted },
  value: { fontSize: 14, color: colors.text, fontWeight: '600' },
  bold: { fontSize: 16, fontWeight: '800', color: colors.primaryDark },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, paddingBottom: spacing.xxl },
  eyebrow: { color: colors.primary, fontWeight: '700', marginBottom: spacing.sm, marginTop: spacing.sm },
  title: { fontSize: 30, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  body: { fontSize: 16, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card },
  mealRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  avatar: { width: 60, height: 60, borderRadius: 18, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  avatarText: { fontSize: 30 },
  mealName: { fontSize: 20, fontWeight: '800', color: colors.text },
  mealMeta: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  note: { marginTop: spacing.lg, backgroundColor: '#FFFBEB', borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: '#FDE68A' },
  noteText: { color: '#92400E', fontSize: 13, lineHeight: 19 },
});

