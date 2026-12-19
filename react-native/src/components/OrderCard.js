import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, radius, spacing, shadow } from '../theme/theme';

export default function OrderCard({ order, onPress, compact }) {
  const date = order.placedAt ? new Date(order.placedAt) : null;
  const when = date ? date.toLocaleString() : '';
  return (
    <TouchableOpacity activeOpacity={onPress ? 0.85 : 1} onPress={onPress} style={[styles.card, compact && styles.compact]}>
      <View style={styles.row}>
        <View style={styles.avatar}><Text style={styles.avatarText}>🍲</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{order.itemName}</Text>
          <Text style={styles.meta}>{order.restaurant} · {order.service}</Text>
          {!compact && when ? <Text style={styles.time}>{when}</Text> : null}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.price}>{typeof order.price === 'number' ? `₦${order.price.toLocaleString()}` : order.price}</Text>
          <View style={[styles.badge, order.status === 'confirmed' ? styles.badgeOk : styles.badgeMuted]}>
            <Text style={styles.badgeText}>{order.status || 'placed'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md, ...shadow.card },
  compact: { padding: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  avatarText: { fontSize: 22 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  time: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  price: { fontSize: 14, fontWeight: '700', color: colors.primaryDark },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, marginTop: 6 },
  badgeOk: { backgroundColor: '#DCFCE7' },
  badgeMuted: { backgroundColor: '#F3F4F6' },
  badgeText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark, textTransform: 'capitalize' },
});
